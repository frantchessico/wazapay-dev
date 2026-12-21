import { SANDBOX, C, Callout, Code, H1, H2, Lead, Next, P } from '../kit'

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
        Envie o cabeçalho <C>Idempotency-Key</C> com uma chave sua, única para aquela operação. Gere um UUID quando cria a encomenda, guarde-o com ela e
        repita com a <strong>mesma</strong> chave.
      </P>
      <Code
        tabs={{
          curl: `curl ${SANDBOX}/v1/checkouts \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY" \\
  -H "Idempotency-Key: 7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Encomenda #1001", "amount": "150.00"}'`,
          node: `// O SDK repete sozinho (sem resposta, 5xx, 429) com a mesma chave.
await wazapay.checkouts.create({ title: 'Encomenda #1001', amount: Money.fromString('150.00'), idempotencyKey: '7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13' });`,
          php: `// O SDK repete sozinho (sem resposta, 5xx, 429) com a mesma chave.
$wazapay->checkouts->create(['title' => 'Encomenda #1001', 'amount' => WazaPay\\Money::fromString('150.00'), 'idempotencyKey' => '7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13']);`,
          go: `// O SDK repete sozinho (sem resposta, 5xx, 429) com a mesma chave.
cli.Checkouts.Create(ctx, wazapay.CreateCheckoutParams{
	Title:          "Encomenda #1001",
	Amount:         wazapay.MustMoneyFromString("150.00", "MZN"),
	IdempotencyKey: "7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13",
})`,
        }}
      />
      <Callout title="Sem chave">
        Com uma chave <C>sk_</C> a <C>Idempotency-Key</C> é opcional nos pedidos de criação: a WazaPay gera uma. Mas assim cada repetição é um pedido novo.
        Envie a sua sempre que o pedido mexe em dinheiro. Nos reembolsos é obrigatória.
      </Callout>
      <H2>As regras</H2>
      <ul className="dx-list">
        <li>
          <strong>Use uma chave imprevisível.</strong> Um UUID, nunca um número curto ou sequencial como <C>1001</C>.
        </li>
        <li>
          <strong>Uma chave, um pedido.</strong> Ao criar um checkout ou uma cobrança, a mesma chave devolve sempre o primeiro objecto criado, mesmo que o
          corpo seja diferente: o segundo corpo é ignorado, sem erro. Mudou o valor? Use uma chave nova.
        </li>
        <li>
          Nos reembolsos a regra é mais apertada: a mesma chave com outro valor responde <C>409 IDEMPOTENCY_KEY_REUSED</C>.
        </li>
        <li>A chave pode ir no cabeçalho <C>Idempotency-Key</C> ou no campo <C>idempotencyKey</C> do corpo. Envie só uma das duas.</li>
        <li>Use até 128 caracteres. As chaves não caducam: não reutilize uma chave antiga para uma operação nova.</li>
        <li>As chaves de teste e as reais são independentes.</li>
      </ul>

      <H2>O que repetir, e o que não</H2>
      <ul className="dx-list">
        <li>
          <strong>Repita</strong> quando não houve resposta, com <C>5xx</C> ou <C>429</C>, sempre com a mesma chave e com espera crescente.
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
