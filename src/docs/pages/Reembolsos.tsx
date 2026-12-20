import { Link } from 'react-router-dom'
import { API, C, Code, Endpoint, H1, H2, Lead, Next, P, Params, Response, Table } from '../kit'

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
          go: `amount := wazapay.MustMoneyFromString("40.00", "MZN") // sem Amount: o que falta devolver
res, _ := cli.PaymentIntents.Refund(ctx, paymentIntentID, wazapay.RefundParams{
	Amount:         &amount,
	Reason:         "produto em falta",
	IdempotencyKey: "encomenda-1001-reembolso-1",
})
res.PaymentIntent.RefundStatus // "partially_refunded" | "refunded"`,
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

      <H2 id="estados">Estados de um reembolso</H2>
      <P>
        O <C>status</C> do reembolso tem três valores (<C>pending</C>, <C>succeeded</C>, <C>failed</C>). O estado fino vem em <C>lifecycleStatus</C>:
      </P>
      <Table
        head={['lifecycleStatus', 'status', 'Significa']}
        rows={[
          [<C>requires_approval</C>, <C>pending</C>, 'Reservado, à espera de outra pessoa da equipa. Ainda não saiu dinheiro.'],
          [<C>processing</C>, <C>pending</C>, 'A caminho de quem pagou (um envio da operadora).'],
          [<C>requires_review</C>, <C>pending</C>, 'A operadora devolveu um valor diferente do pedido. A WazaPay confere e fecha o reembolso num sentido ou no outro.'],
          [<C>succeeded</C>, <C>succeeded</C>, <>Feito. Sai <C>payment.refunded</C>.</>],
          [<C>canceled</C>, <C>failed</C>, <>Cancelado antes de aprovado. <C>failureReason</C> é <C>REFUND_CANCELED</C>.</>],
          [<C>failed</C>, <C>failed</C>, 'Não se fez. O valor volta a poder ser reembolsado.'],
        ]}
      />

      <H2 id="aprovacao">Aprovação e motivo obrigatório</H2>
      <P>
        Cada negócio pode ter duas regras, que o dono ou um administrador define no painel (Pagamentos › Reembolsos). Sem regras, nada muda.
      </P>
      <ul className="dx-list">
        <li>
          <b>Motivo obrigatório.</b> Um pedido sem <C>reason</C> responde <C>400 REFUND_REASON_REQUIRED</C>.
        </li>
        <li>
          <b>Limiar de aprovação.</b> Um reembolso desse valor ou mais responde <C>202 Accepted</C> com <C>lifecycleStatus: "requires_approval"</C>. O valor
          fica reservado na cobrança (conta para o <C>refundStatus</C>), mas o dinheiro só sai quando outra pessoa da equipa aprovar no painel.
        </li>
      </ul>
      <P>
        Uma chave de API pede e cancela reembolsos, mas não aprova: a aprovação é sempre de uma pessoa, e nunca de quem pediu. Leia as regras com{' '}
        <C>GET /ledger/v1/merchants/{'{merchantId}'}/refund-policy</C> e cancele um reembolso à espera com:
      </P>
      <Endpoint method="POST" path="/ledger/v1/refunds/{id}/cancel" />
      <P>
        Trate <C>201</C> e <C>202</C> como «aceite» e decida pelo <C>lifecycleStatus</C>. Diga ao cliente que o dinheiro voltou só depois do evento{' '}
        <C>payment.refunded</C>. Para ver o que espera aprovação: <C>GET /ledger/v1/refunds?status=requires_approval</C>.
      </P>

      <H2>Quando é recusado</H2>
      <Table
        head={['Código', 'Porquê']}
        rows={[
          [<C>REFUND_EXCEEDS_PAID_AMOUNT</C>, 'Pede mais do que falta devolver.'],
          [<C>REFUND_REASON_REQUIRED</C>, <>O negócio pede motivo em cada reembolso e o pedido não trouxe <C>reason</C>.</>],
          [<C>MERCHANT_INSUFFICIENT_BALANCE</C>, 'O saldo do negócio não chega para devolver.'],
          [<C>REFUND_METHOD_NOT_SUPPORTED</C>, 'O meio com que se pagou não permite devolução pela API neste momento.'],
          [<C>IDEMPOTENCY_KEY_REUSED</C>, 'A mesma chave idempotente já serviu um reembolso de outro valor.'],
          [<C>REFUND_FAILED</C>, 'Um reembolso com esta chave já foi recusado. Tente com outra chave.'],
          [<C>PAYMENT_NOT_REFUNDABLE</C>, 'O pagamento não está pago (ou é de outro negócio).'],
        ]}
      />
      <H2>Para onde volta o dinheiro</H2>
      <Table
        head={['Pago com', 'O reembolso', 'Estado']}
        rows={[
          ['App ou cartão WazaPay', 'Volta à carteira (ou ao cartão) de quem pagou, na hora.', <C>succeeded</C>],
          ['M-Pesa, e-Mola ou mKesh', <>Volta ao número que pagou, por um envio da operadora. Valores com 2 casas decimais, no máximo.</>, <><C>pending</C> até a operadora confirmar; depois <C>succeeded</C> ou <C>failed</C>.</>],
        ]}
      />
      <ul className="dx-list">
        <li>
          O evento <C>payment.refunded</C> só sai quando o reembolso está feito. Num reembolso <C>pending</C>, espere pelo evento antes de dizer ao cliente
          que o dinheiro voltou.
        </li>
        <li>Um reembolso que falha na operadora é desfeito: o valor volta a poder ser reembolsado.</li>
        <li>
          Se a devolução por esse meio não estiver disponível, a resposta é <C>422 REFUND_METHOD_NOT_SUPPORTED</C>: combine a devolução com o cliente.
        </li>
        <li>
          O valor vai em unidades menores, não em texto. A taxa é devolvida em proporção. Ver <Link to="/docs/valores#reembolsos-parciais">Dinheiro e valores</Link>.
        </li>
      </ul>

      <Next to="/docs/subscricoes">Subscrições</Next>
    </>
  )
}
