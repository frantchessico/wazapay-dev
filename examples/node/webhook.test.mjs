import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assinaturaValida } from './webhook.mjs';

const v = JSON.parse(readFileSync(new URL('../vectors.json', import.meta.url), 'utf8'));
const agora = Number(v.t) + 10;

test('aceita a assinatura de referência', () => assert.equal(assinaturaValida(Buffer.from(v.body), v.header, v.secret, agora), true));
test('aceita quando vêm duas assinaturas', () => assert.equal(assinaturaValida(v.body, `t=${v.t},v1=${'0'.repeat(64)},v1=${v.v1}`, v.secret, agora), true));
test('recusa o corpo alterado', () => assert.equal(assinaturaValida(v.body.replace('1500000', '1'), v.header, v.secret, agora), false));
test('recusa outro segredo', () => assert.equal(assinaturaValida(v.body, v.header, 'whsec_outro', agora), false));
test('recusa um aviso velho', () => assert.equal(assinaturaValida(v.body, v.header, v.secret, agora + 301), false));
test('recusa cabeçalho vazio ou sem v1', () => {
  assert.equal(assinaturaValida(v.body, '', v.secret, agora), false);
  assert.equal(assinaturaValida(v.body, undefined, v.secret, agora), false);
  assert.equal(assinaturaValida(v.body, `t=${v.t}`, v.secret, agora), false);
});
