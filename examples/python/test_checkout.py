import json
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer

from checkout import ErroWazaPay, criar_checkout


class API(BaseHTTPRequestHandler):
    visto = {}

    def do_POST(self):
        corpo = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        API.visto = {"path": self.path, "chave": self.headers["Idempotency-Key"], "corpo": corpo}
        if self.headers["Authorization"] != "Bearer sk_test_exemplo":
            self._responder(401, {"error": "invalid_api_key", "request_id": "req-1"})
        else:
            self._responder(201, {"success": True, "data": {"id": "c1", "hostedUrl": "https://exemplo/hosted/checkout/c1"}})

    def _responder(self, estado, dados):
        self.send_response(estado)
        self.send_header("Content-Type", "application/json")
        self.send_header("X-Request-Id", "req-1")
        self.end_headers()
        self.wfile.write(json.dumps(dados).encode())

    def log_message(self, *args):
        pass


class Checkout(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.servidor = HTTPServer(("127.0.0.1", 0), API)
        threading.Thread(target=cls.servidor.serve_forever, daemon=True).start()
        cls.base = f"http://127.0.0.1:{cls.servidor.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.servidor.shutdown()

    def test_cria(self):
        c = criar_checkout("sk_test_exemplo", "ENC-881", "150.00", "chave-1", base=self.base)
        self.assertEqual(c["hostedUrl"], "https://exemplo/hosted/checkout/c1")
        self.assertEqual(API.visto["path"], "/ledger/v1/checkouts")
        self.assertEqual(API.visto["chave"], "chave-1")
        self.assertEqual(API.visto["corpo"]["amount"], "150.00")
        self.assertEqual(API.visto["corpo"]["metadata"], {"orderId": "ENC-881"})

    def test_erro(self):
        with self.assertRaises(ErroWazaPay) as ctx:
            criar_checkout("sk_test_errada", "ENC-881", "150.00", "chave-1", base=self.base)
        self.assertEqual((ctx.exception.status, ctx.exception.code, ctx.exception.request_id), (401, "invalid_api_key", "req-1"))


if __name__ == "__main__":
    unittest.main()
