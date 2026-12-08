"""Criar um checkout da WazaPay sem SDK (só a biblioteca padrão)."""
import json
import urllib.error
import urllib.request

API = "https://api-wazapay.savanapoint.com"


class ErroWazaPay(Exception):
    """Uma resposta de erro: `code` é estável, `message` é para pessoas."""

    def __init__(self, status, code, message, request_id):
        super().__init__(f"wazapay: {status} {code} (pedido {request_id})")
        self.status, self.code, self.message, self.request_id = status, code, message, request_id


def criar_checkout(chave_secreta, order_id, valor, chave_idempotente, base=API):
    """Cria a página de pagamento de uma encomenda.

    `chave_idempotente` é sua e única por encomenda (um UUID guardado com ela):
    repetir o pedido com a mesma chave devolve o mesmo checkout.
    """
    corpo = json.dumps({
        "title": f"Encomenda {order_id}",
        "amount": valor,  # em texto, em meticais: "150.00"
        "metadata": {"orderId": order_id},
    }).encode()
    pedido = urllib.request.Request(
        base + "/ledger/v1/checkouts",
        data=corpo,
        method="POST",
        headers={
            "Authorization": f"Bearer {chave_secreta}",
            "Content-Type": "application/json",
            "Idempotency-Key": chave_idempotente,
        },
    )
    try:
        with urllib.request.urlopen(pedido, timeout=30) as resposta:
            return json.load(resposta)["data"]  # mande o cliente para ["hostedUrl"]
    except urllib.error.HTTPError as erro:
        try:
            dados = json.load(erro)
        except ValueError:
            dados = {}
        raise ErroWazaPay(erro.code, dados.get("error", ""), dados.get("message", ""), erro.headers.get("X-Request-Id", "")) from None
    # urllib.error.URLError (sem resposta): o checkout PODE ter sido criado.
    # Repita com a MESMA chave.
