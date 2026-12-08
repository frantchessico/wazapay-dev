import json
import pathlib
import unittest

from webhook import assinatura_valida

V = json.loads((pathlib.Path(__file__).parent.parent / "vectors.json").read_text(encoding="utf-8"))
AGORA = int(V["t"]) + 10
CORPO = V["body"].encode()


class Assinatura(unittest.TestCase):
    def test_aceita_a_referencia(self):
        self.assertTrue(assinatura_valida(CORPO, V["header"], V["secret"], AGORA))

    def test_aceita_duas_assinaturas(self):
        self.assertTrue(assinatura_valida(CORPO, f"t={V['t']},v1={'0' * 64},v1={V['v1']}", V["secret"], AGORA))

    def test_recusa_corpo_alterado(self):
        self.assertFalse(assinatura_valida(CORPO.replace(b"1500000", b"1"), V["header"], V["secret"], AGORA))

    def test_recusa_outro_segredo(self):
        self.assertFalse(assinatura_valida(CORPO, V["header"], "whsec_outro", AGORA))

    def test_recusa_aviso_velho(self):
        self.assertFalse(assinatura_valida(CORPO, V["header"], V["secret"], AGORA + 301))

    def test_recusa_cabecalho_vazio(self):
        self.assertFalse(assinatura_valida(CORPO, "", V["secret"], AGORA))
        self.assertFalse(assinatura_valida(CORPO, f"t={V['t']}", V["secret"], AGORA))


if __name__ == "__main__":
    unittest.main()
