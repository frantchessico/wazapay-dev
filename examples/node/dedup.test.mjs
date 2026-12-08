import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tratarUmaVez } from './dedup.mjs';

// Uma base de dados de brincar com a mesma garantia: a inserção é atómica e
// uma transacção que falha desfaz o que inseriu.
function bdDeTeste() {
  const ids = new Set();
  return {
    ids,
    async transacao(fn) {
      const inseridos = [];
      const tx = { async inserirEvento(id) { if (ids.has(id)) return false; ids.add(id); inseridos.push(id); return true; } };
      try { await fn(tx); } catch (erro) { inseridos.forEach((id) => ids.delete(id)); throw erro; }
    },
  };
}
const evento = { id: 'evt-1', eventType: 'payment.succeeded', data: {} };

test('duas entregas simultâneas: o efeito acontece uma vez', async () => {
  const bd = bdDeTeste();
  let efeitos = 0;
  const tratar = async () => { await new Promise((r) => setTimeout(r, 5)); efeitos += 1; };
  const resultados = await Promise.all([tratarUmaVez(bd, evento, tratar), tratarUmaVez(bd, evento, tratar)]);
  assert.equal(efeitos, 1);
  assert.deepEqual(resultados.sort(), ['repetido', 'tratado']);
});

test('se o tratamento falha, a repetição volta a tentar', async () => {
  const bd = bdDeTeste();
  await assert.rejects(tratarUmaVez(bd, evento, async () => { throw new Error('em baixo'); }));
  assert.equal(bd.ids.has('evt-1'), false);
  assert.equal(await tratarUmaVez(bd, evento, async () => {}), 'tratado');
});
