import { API, C, Callout, Code, H1, H2, Lead, Next, P } from '../kit'

export default function Idempotencia() {
  return (
    <>
      <H1 kicker="Para produção">Repetir sem cobrar duas vezes</H1>
      <Lead>
        A rede falha. Se um pedido que cria dinheiro ficou sem resposta, não sabe se foi feito. Com uma <C>Idempotency-Key</C> pode repeti-lo à vontade: a
        WazaPay faz-o uma vez e devolve sempre o mesmo resultado.
      </Lead>
      <H2>Como usar</H2>
      <P>
        Envie o cabeçalho <C>Idempotency-Key</C> com uma chave sua, única para aquela operação — o número da encomenda é ideal. Repita com a <strong>mesma</strong>{' '}
        chave.
      </P>
      <Code
        tabs={{
          curl: `curl ${API}/ledger/v1/checkouts \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY" \\
  -H "Idempotency-Key: encomenda-1001" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Encomenda #1001", "amount": "150.00"}'`,
          node: `// O SDK repete sozinho (sem resposta, 5xx, 429) com a mesma chave.
await wazapay.checkouts.create({ title: 'Encomenda #1001', amount: Money.fromString('150.00'), idempotencyKey: 'encomenda-1001' });`,
          php: `// O SDK repete sozinho (sem resposta, 5xx, 429) com a mesma chave.
$wazapay->checkouts->create(['title' => 'Encomenda #1001', 'amount' => WazaPay\\Money::fromString('150.00'), 'idempotencyKey' => 'encomenda-1001']);`,
        }}
      />
      <Callout title="Sem chave">
        Com uma chave <C>sk_</C> a <C>Idempotency-Key</C> é opcional nos pedidos de criação — a WazaPay gera uma. Mas assim cada repetição é um pedido novo: envie
        a sua sempre que o pedido mexe em dinheiro. Nos reembolsos é obrigatória.
      </Callout>
      <H2>O que repetir, e o que não</H2>
      <ul className="dx-list">
        <li>
          <strong>Repita</strong> quando não houve resposta, com <C>5xx</C> ou <C>429</C> — sempre com a mesma chave e com espera crescente.
        </li>
        <li>
          <strong>Não repita</strong> um <C>4xx</C>: a resposta não muda. Corrija o pedido.
        </li>
        <li>
          <strong>Um pagamento pendente não é falhado.</strong> Pode estar a acontecer no telemóvel do cliente: espere pelo webhook antes de cobrar outra vez.
        </li>
      </ul>
      <Next to="/docs/bibliotecas">Bibliotecas e plugins</Next>
    </>
  )
}
