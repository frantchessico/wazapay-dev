// Tratar cada evento UMA vez, mesmo que chegue duas vezes ao mesmo tempo.
//
// «Ver se já tratei, depois tratar» não chega: duas entregas simultâneas lêem
// ambas «ainda não» e tratam as duas. A decisão tem de ser uma única operação
// atómica — uma inserção com restrição única, na MESMA transacção que marca a
// encomenda:
//
//   CREATE TABLE eventos_wazapay (id text PRIMARY KEY, recebido_em timestamptz DEFAULT now());
//
//   BEGIN;
//   INSERT INTO eventos_wazapay (id) VALUES ($1) ON CONFLICT (id) DO NOTHING;  -- 0 linhas = repetido
//   UPDATE encomendas SET estado = 'paga' WHERE id = $2 AND estado = 'por_pagar';
//   COMMIT;

/**
 * @param {{ transacao: (fn: (tx: { inserirEvento(id: string): Promise<boolean> }) => Promise<void>) => Promise<void> }} bd
 *   `inserirEvento` devolve true se inseriu, false se o id já existia.
 * @param {{ id: string, eventType: string, data: object }} evento  Já verificado.
 * @param {(tx: object, evento: object) => Promise<void>} tratar    O efeito, dentro da transacção.
 * @returns {Promise<'tratado' | 'repetido'>}
 */
export async function tratarUmaVez(bd, evento, tratar) {
  let resultado = 'repetido';
  await bd.transacao(async (tx) => {
    const novo = await tx.inserirEvento(evento.id);
    if (!novo) return; // já tratado (ou a ser tratado noutra entrega): responda 200
    await tratar(tx, evento); // se isto falhar, a transacção desfaz a inserção
    resultado = 'tratado';
  });
  return resultado;
}
