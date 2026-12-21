import { Link } from 'react-router-dom'
import { API, C, Callout, Code, Endpoint, H1, H2, Lead, Next, P, Params, Response, Step, Steps, Table } from '../kit'

export default function Transferencias() {
  return (
    <>
      <H1 kicker="WazaPay Connect">Transferências</H1>
      <Lead>
        Envie dinheiro de um negócio <strong>para</strong> uma pessoa (B2C) ou outra empresa (B2B), por API. É circuito fechado: o destino tem de ter conta
        WazaPay. É o rail de saída do WazaPay Connect — o <Link to="/docs/saldo">levantamento para o banco</Link> continua a chamar-se payout.
      </Lead>

      <Callout kind="warn" title="Precisa de uma chave com poder de transferir">
        As transferências exigem uma chave <C>sk_</C> com o escopo <C>payouts:write</C>. Por segurança, nenhuma chave nasce com ele: a WazaPay liga-o a uma chave
        sua a pedido, e o dono pode desligá-lo a qualquer momento no painel. Sem o escopo, a API responde <C>403</C>. Todos os pedidos levam o <C>merchantId</C> do
        seu negócio (no painel, em <strong>Programadores</strong>) no caminho.
      </Callout>

      <Steps>
        <Step title="Confirmar o destino (opcional)">
          <P>
            Antes de transferir, confirme a quem vai pagar — sem mover dinheiro. Útil para mostrar «vai pagar a Ana M.» antes de o seu utilizador confirmar. O
            telemóvel volta mascarado.
          </P>
          <Endpoint method="POST" path="/ledger/v1/merchants/{merchantId}/recipients/resolve" />
          <Params
            items={[
              { name: 'kind', type: "'person' | 'business'", required: true, children: <><C>person</C> (B2C) ou <C>business</C> (B2B).</> },
              { name: 'destination', type: 'texto', required: true, children: <>O telemóvel (<C>person</C>) ou o número da conta do negócio (<C>business</C>).</> },
            ]}
          />
          <Code
            tabs={{
              curl: `curl ${API}/ledger/v1/merchants/$MERCHANT_ID/recipients/resolve \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "kind": "person", "destination": "841234321" }'`,
              node: `const quem = await wazapay.transfers.resolveRecipient(merchantId, {
  kind: 'person',
  destination: '841234321',
});
// quem.found === true, quem.resolvedName === 'Ana M.'`,
              php: `$quem = $wazapay->transfers->resolveRecipient($merchantId, [
    'kind' => 'person',
    'destination' => '841234321',
]);`,
              go: `quem, err := client.Transfers.ResolveRecipient(ctx, merchantID, "person", "841234321")`,
            }}
          />
          <Response status="200 OK">{`{
  "success": true,
  "data": {
    "found": true,
    "kind": "person",
    "resolvedName": "Ana M.",
    "ref": "84 ••• 321"
  }
}`}</Response>
          <P>
            Se o destino não tiver conta WazaPay, <C>found</C> é <C>false</C> — e uma transferência para ele seria recusada com <C>BENEFICIARY_NOT_FOUND</C>.
          </P>
        </Step>

        <Step title="Iniciar a transferência">
          <P>
            Dentro dos tectos da sua chave, a transferência liquida logo (<C>paid</C>). Acima do limiar de aprovação, nasce <C>pending_approval</C> e espera que a
            equipa do negócio a aprove no painel. Mande sempre uma <C>Idempotency-Key</C>: repetir com a mesma chave devolve a mesma transferência, sem enviar
            duas vezes.
          </P>
          <Endpoint method="POST" path="/ledger/v1/merchants/{merchantId}/transfers" />
          <Params
            items={[
              { name: 'kind', type: "'person' | 'business'", required: true, children: 'Pessoa (B2C) ou empresa (B2B).' },
              { name: 'destination', type: 'texto', required: true, children: 'O telemóvel ou o número da conta do destino.' },
              { name: 'amount', type: 'texto | objecto', required: true, children: <>Em texto nas unidades principais (<C>"150.00"</C>) ou <C>amountMinorUnits</C> inteiro (150,00 MZN = 1500000).</> },
              { name: 'description', type: 'texto', children: 'Uma nota sua, para o histórico.' },
              { name: 'idempotencyKey', type: 'texto', children: 'A sua chave idempotente. Se faltar, o servidor põe uma.' },
            ]}
          />
          <Code
            tabs={{
              curl: `curl ${API}/ledger/v1/merchants/$MERCHANT_ID/transfers \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: transf-881-1" \\
  -d '{
    "kind": "person",
    "destination": "841234321",
    "amount": "150.00",
    "description": "reembolso do pedido 881"
  }'`,
              node: `const t = await wazapay.transfers.create(merchantId, {
  kind: 'person',
  destination: '841234321',
  amount: '150.00',
  description: 'reembolso do pedido 881',
  idempotencyKey: 'transf-881-1',
});`,
              php: `$t = $wazapay->transfers->create($merchantId, [
    'kind' => 'person',
    'destination' => '841234321',
    'amount' => WazaPay\\Money::fromString('150.00'),
    'description' => 'reembolso do pedido 881',
    'idempotencyKey' => 'transf-881-1',
]);`,
              go: `t, err := client.Transfers.Create(ctx, merchantID, wazapay.CreateTransferParams{
    Kind:        "person",
    Destination: "841234321",
    Amount:      wazapay.Money{AmountMinorUnits: 1500000, Currency: "MZN"},
    Description: "reembolso do pedido 881",
})`,
            }}
          />
          <Response status="201 Created">{`{
  "success": true,
  "data": {
    "id": "transf_9a7f…",
    "reference": "TRF-2026-000881",
    "status": "paid",
    "amount": { "amountMinorUnits": 1500000, "currency": "MZN" },
    "fee": { "amountMinorUnits": 0, "currency": "MZN" },
    "destination": { "kind": "person", "ref": "84 ••• 321", "resolvedName": "Ana M." },
    "requiredApprovals": 0,
    "createdAt": "2026-12-21T09:40:00Z"
  }
}`}</Response>
        </Step>

        <Step title="Saber o desfecho pelos webhooks">
          <P>
            Não fique à espera na resposta: ouça os eventos. Todos trazem o <C>transferId</C>, a <C>reference</C>, o <C>amount</C>, o <C>destinationKind</C> e o
            <C>status</C> — <strong>nunca</strong> o telemóvel nem o nome do destino.
          </P>
          <Table
            head={['Evento', 'Quando', 'Na sua app']}
            rows={[
              [<C>transfer.created</C>, 'A transferência foi aceite (pode ainda estar à espera de aprovação).', 'Registar que saiu o pedido.'],
              [<C>transfer.paid</C>, 'O dinheiro chegou ao destino.', 'Dar por concluído.'],
              [<C>transfer.failed</C>, 'Não saiu (recusada, sem saldo, destino inválido).', 'Avisar e, se quiser, repetir com nova chave idempotente.'],
            ]}
          />
          <P>
            Subscreva-os como qualquer outro evento (ver <Link to="/docs/webhooks">Webhooks</Link> e a <Link to="/docs/eventos">lista de eventos</Link>).
          </P>
        </Step>
      </Steps>

      <H2>Estados de uma transferência</H2>
      <Table
        head={['Estado', 'O que significa']}
        rows={[
          [<C>pending_approval</C>, 'Acima do limiar: à espera de a equipa do negócio aprovar no painel.'],
          [<C>executing</C>, 'Aprovada (ou dentro dos tectos): a sair.'],
          [<C>paid</C>, 'O dinheiro chegou ao destino.'],
          [<C>failed</C>, 'Não saiu. Veja o motivo na transferência.'],
          [<C>cancelled</C>, 'Cancelada enquanto estava pendente.'],
        ]}
      />

      <H2>Consultar e cancelar</H2>
      <Table
        head={['Pedido', 'Para quê']}
        rows={[
          [<C>GET /ledger/v1/merchants/{'{merchantId}'}/transfers/{'{id}'}</C>, 'O estado de uma transferência.'],
          [<C>GET /ledger/v1/merchants/{'{merchantId}'}/transfers</C>, <>As transferências por chave do negócio, das mais recentes. Filtro <C>status</C>; vêm dentro de <C>data.transfers</C>.</>],
          [<C>POST /ledger/v1/merchants/{'{merchantId}'}/transfers/{'{id}'}/cancel</C>, <>Cancelar enquanto está <C>pending_approval</C>. Repetir devolve-a já cancelada.</>],
        ]}
      />

      <H2>Tectos</H2>
      <P>
        Cada negócio tem tectos para as transferências por chave: por operação, diário, e um limiar a partir do qual cada transferência vai à aprovação da
        equipa. A WazaPay afina-os no painel (a pedido do negócio). Uma transferência acima do tecto por operação é recusada; acima do limiar nasce{' '}
        <C>pending_approval</C>.
      </P>

      <Callout kind="warn" title="Produção para terceiros ainda não está aberta">
        Em <C>test</C> pode experimentar tudo. As transferências em produção <strong>para fora do seu próprio negócio</strong> dependem de passos legais que ainda
        decorrem — enquanto não abrir, uma chave <C>sk_live_</C> não as inicia. Falamos consigo quando puder ligar.
      </Callout>

      <Callout title="Em teste">
        Com uma chave <C>sk_test_</C>, transfira para outra conta WazaPay de teste. Dentro dos tectos de teste liquida logo; os eventos <C>transfer.*</C> chegam ao
        seu webhook de teste como chegariam em produção.
      </Callout>

      <Next to="/docs/saldo">Saldo e levantamentos</Next>
    </>
  )
}
