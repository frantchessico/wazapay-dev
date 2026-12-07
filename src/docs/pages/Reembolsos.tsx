import { API, C, Callout, Code, Endpoint, H1, H2, Lead, Next, P, Params, Response, Table } from '../kit'

export default function Reembolsos() {
  return (
    <>
      <H1 kicker="Receber pagamentos">Reembolsos</H1>
      <Lead>
        Devolva um pagamento, todo ou em parte. O dinheiro sai do saldo do seu negócio e volta a quem pagou; a WazaPay envia o webhook{' '}
        <C>payment.refunded</C>.
      </Lead>

      <H2>Fazer um reembolso</H2>
      <P>
        Reembolsa-se a cobrança (<C>paymentIntentId</C>), que vem na resposta do checkout e em cada webhook <C>payment.succeeded</C>. Também pode reembolsar no
        painel, na página do pagamento.
      </P>
      <Endpoint method="POST" path="/ledger/v1/payment-intents/{id}/refunds" />
      <Params
        items={[
          {
            name: 'amount',
            type: 'objecto',
            children: (
              <>
                Quanto devolver, em unidades menores (<C>{'{"amountMinorUnits": 400000, "currency": "MZN"}'}</C> = 40,00 MT). Sem ele, devolve-se o que falta.
              </>
            ),
          },
          { name: 'reason', type: 'texto', children: 'O motivo, para o seu registo e para o cliente.' },
          {
            name: 'Idempotency-Key',
            type: 'cabeçalho',
            required: true,
            children: 'Uma chave por reembolso. Repetir com a mesma chave devolve o mesmo reembolso — nunca devolve duas vezes.',
          },
        ]}
      />
      <Code
        tabs={{
          curl: `curl ${API}/ledger/v1/payment-intents/00bccc84-9521-4572-9bf9-017bb990bba1/refunds \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: encomenda-1001-reembolso-1" \\
  -d '{"amount": {"amountMinorUnits": 400000, "currency": "MZN"}, "reason": "produto em falta"}'`,
          node: `const { refund, paymentIntent } = await wazapay.paymentIntents.refund(paymentIntentId, {
  amount: Money.fromString('40.00'),     // sem amount: o que falta devolver
  reason: 'produto em falta',
  idempotencyKey: 'encomenda-1001-reembolso-1',
});
paymentIntent.refundStatus;   // 'partially_refunded' | 'refunded'`,
          php: `$r = $wazapay->paymentIntents->refund($paymentIntentId, [
    'amount' => WazaPay\\Money::fromString('40.00'),
    'reason' => 'produto em falta',
    'idempotencyKey' => 'encomenda-1001-reembolso-1',
]);
$r['paymentIntent']['refundStatus']; // partially_refunded | refunded`,
        }}
      />
      <Response status="201 Created">{`{
  "success": true,
  "data": {
    "refund": {
      "id": "0193a5b2-…",
      "paymentIntentId": "00bccc84-9521-4572-9bf9-017bb990bba1",
      "amount": { "amountMinorUnits": 400000, "currency": "MZN" },
      "feeRefund": { "amountMinorUnits": 6000, "currency": "MZN" },
      "merchantDebit": { "amountMinorUnits": 394000, "currency": "MZN" },
      "reason": "produto em falta",
      "status": "succeeded"
    },
    "paymentIntent": {
      "id": "00bccc84-9521-4572-9bf9-017bb990bba1",
      "status": "succeeded",
      "refundStatus": "partially_refunded",
      "refundedAmount": { "amountMinorUnits": 400000, "currency": "MZN" }
    }
  }
}`}</Response>
      <P>
        O <C>status</C> do pagamento continua <C>succeeded</C>; o que foi devolvido diz-se em <C>refundStatus</C>. Para ver os reembolsos de um pagamento:{' '}
        <C>GET /ledger/v1/payment-intents/{'{id}'}/refunds</C>.
      </P>

      <H2>Quando é recusado</H2>
      <Table
        head={['Código', 'Porquê']}
        rows={[
          [<C>REFUND_EXCEEDS_PAID_AMOUNT</C>, 'Pede mais do que falta devolver.'],
          [<C>MERCHANT_INSUFFICIENT_BALANCE</C>, 'O saldo do negócio não chega para devolver.'],
          [<C>REFUND_METHOD_NOT_SUPPORTED</C>, 'O pagamento veio de fora (M-Pesa, e-Mola, mKesh): devolve-se fora da API, por enquanto.'],
          [<C>PAYMENT_NOT_REFUNDABLE</C>, 'O pagamento não está pago (ou é de outro negócio).'],
        ]}
      />
      <Callout title="Pagamentos por carteira móvel">
        Ainda não há devolução automática para M-Pesa, e-Mola ou mKesh: a API só reembolsa o que foi pago com a app ou o cartão WazaPay. Para os outros, combine
        a devolução com o cliente.
      </Callout>

      <Next to="/docs/subscricoes">Subscrições</Next>
    </>
  )
}
