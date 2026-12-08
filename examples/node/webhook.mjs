// Verificar um webhook da WazaPay sem SDK (só node:crypto).
import { createHmac, timingSafeEqual } from 'node:crypto';

const TOLERANCIA = 300; // segundos: a idade máxima de um aviso

/**
 * Confere `WazaPay-Signature: t=<unix>,v1=<hex>`.
 * v1 é o HMAC-SHA256 de "<t>.<corpo cru>", com o segredo whsec_… inteiro.
 */
export function assinaturaValida(corpoCru, cabecalho, segredo, agora = Date.now() / 1000) {
  let t = '';
  const v1 = []; // pode vir mais do que uma assinatura
  for (const parte of String(cabecalho ?? '').split(',')) {
    const i = parte.indexOf('=');
    if (i < 0) continue;
    const k = parte.slice(0, i).trim();
    const v = parte.slice(i + 1).trim();
    if (k === 't') t = v;
    else if (k === 'v1') v1.push(v);
  }
  if (!segredo || !/^\d+$/.test(t) || v1.length === 0) return false;
  if (Math.abs(agora - Number(t)) > TOLERANCIA) return false;
  const esperada = createHmac('sha256', segredo).update(`${t}.`).update(corpoCru).digest('hex');
  const a = Buffer.from(esperada);
  return v1.some((recebida) => {
    const b = Buffer.from(recebida);
    return a.length === b.length && timingSafeEqual(a, b); // comparação em tempo constante
  });
}
