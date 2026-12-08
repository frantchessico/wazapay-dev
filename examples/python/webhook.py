"""Verificar um webhook da WazaPay sem SDK (só a biblioteca padrão)."""
import hashlib
import hmac
import time
from typing import Optional

TOLERANCIA = 300  # segundos: a idade máxima de um aviso


def assinatura_valida(corpo_cru: bytes, cabecalho: str, segredo: str, agora: Optional[float] = None) -> bool:
    """Confere `WazaPay-Signature: t=<unix>,v1=<hex>`.

    v1 é o HMAC-SHA256 de "<t>.<corpo cru>", com o segredo whsec_… inteiro.
    """
    pares = [p.strip().split("=", 1) for p in cabecalho.split(",") if "=" in p]
    t = next((v for k, v in pares if k == "t"), "")
    v1 = [v for k, v in pares if k == "v1"]  # pode vir mais do que uma assinatura
    if not segredo or not t.isdigit() or not v1:
        return False
    agora = time.time() if agora is None else agora
    if abs(agora - int(t)) > TOLERANCIA:
        return False
    esperada = hmac.new(segredo.encode(), t.encode() + b"." + corpo_cru, hashlib.sha256).hexdigest()
    return any(hmac.compare_digest(esperada, recebida) for recebida in v1)  # tempo constante
