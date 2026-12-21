import { Link } from 'react-router-dom'
import { C, Callout, H1, H2, H3, Lead, Next, P, PANEL, Response, Table } from '../kit'
import { OpRef } from '../api'

const GROUPS: Array<[string, Array<[string, React.ReactNode]>]> = [
  ['Pagamentos', [
    ['payment.succeeded', 'Um pagamento entrou na sua conta. É este que confirma a encomenda.'],
    ['payment.failed', 'O pagamento foi recusado ou cancelado. Pode libertar a encomenda.'],
    ['payment.expired', 'O prazo para pagar passou sem pagamento.'],
    ['payment.refunded', 'Um reembolso (total ou parcial) foi feito. Um evento por reembolso.'],
  ]],
  ['Cobrança directa', [['deposit.confirmed', 'Uma cobrança directa por carteira móvel concluiu.']]],
  ['Subscrições', [
    ['subscription.created', 'Uma subscrição foi criada (ainda por pagar).'],
    ['subscription.activated', 'O primeiro pagamento entrou: dê acesso.'],
    ['subscription.renewed', 'Um novo período foi pago.'],
    ['subscription.payment_failed', 'A cobrança de renovação falhou; a WazaPay volta a tentar.'],
    ['subscription.updated', <>Mudou o plano, a quantidade, o meio de pagamento ou o cancelamento no fim do período. <C>data.change</C> diz o quê.</>],
    ['subscription.paused', 'A subscrição foi pausada.'],
    ['subscription.resumed', 'A subscrição foi retomada.'],
    ['subscription.canceled', 'A subscrição terminou: tire o acesso.'],
  ]],
  ['Faturas', [
    ['invoice.issued', 'Uma fatura foi emitida.'],
    ['invoice.reminded', <>Foi enviado um lembrete. <C>data.remindCount</C> diz quantos.</>],
    ['invoice.paid', 'A fatura foi paga.'],
    ['invoice.voided', <>A fatura foi anulada. <C>data.reason</C> diz porquê.</>],
    ['invoice.refunded', 'A fatura foi reembolsada.'],
  ]],
  ['Loja', [
    ['store_cart.paid', 'Um carrinho da loja do painel foi pago.'],
    ['inventory.low_stock', 'Um produto da loja ficou com pouco stock.'],
  ]],
  ['Transferências (Connect)', [
    ['transfer.created', 'Uma transferência por chave foi aceite (pode estar à espera de aprovação).'],
    ['transfer.paid', 'O dinheiro chegou ao destino.'],
    ['transfer.failed', 'A transferência não saiu.'],
  ]],
]

export default function Eventos() {
  return (
    <>
      <H1 kicker="Webhooks">Lista de eventos</H1>
      <Lead>
        Tudo o que o seu endereço pode receber. Subscreva só os que trata: cada endereço escolhe os seus em <C>events</C>.
      </Lead>
      {GROUPS.map(([title, rows]) => (
        <section key={title}>
          <H2>{title}</H2>
          <ul className="wd-evlist">
            {rows.map(([name, text]) => (
              <li key={name}><code>{name}</code><span>{text}</span></li>
            ))}
          </ul>
        </section>
      ))}
      <Callout title="Para confirmar uma encomenda basta um">
        <C>payment.succeeded</C>. Os <C>payment.failed</C> e <C>payment.expired</C> trazem a mesma <C>metadata</C>: é por ela que uma loja encontra a encomenda
        a cancelar.
      </Callout>

      <H2>O corpo de cada evento</H2>
      <P>
        Todos os eventos têm o mesmo envelope (<C>id</C>, <C>eventType</C>, <C>createdAt</C>, <C>occurredAt</C>, <C>apiVersion</C>) e mudam em{' '}
        <C>data</C>. Abaixo está o <C>data</C> de cada um. Os valores são sempre <C>{'{amountMinorUnits, currency}'}</C>, com 4 casas (
        <Link to="/docs/valores">Dinheiro e valores</Link>). Podem aparecer campos novos: ignore os que não conhece.
      </P>

      <H3>payment.succeeded</H3>
      <Response status="data">{`{
  "paymentIntentId": "00bccc84-9521-4572-9bf9-017bb990bba1",
  "checkoutId": "93dd563d-f9f4-46c9-8ab3-0b8205a651cf",
  "metadata": { "orderId": "1001" },
  "amount": { "amountMinorUnits": 1500000, "currency": "MZN" },
  "fee":    { "amountMinorUnits": 22500,   "currency": "MZN" },
  "net":    { "amountMinorUnits": 1477500, "currency": "MZN" },
  "feeBps": 150,
  "receiverAccountId": "5b0c1c4e-…",
  "payerAccountId": "c7d2a9f0-…",
  "ledgerTransactionId": "0199d6a1-…",
  "merchantName": "A Sua Loja"
}`}</Response>
      <Table
        head={['Campo', 'O que é']}
        rows={[
          [<C>paymentIntentId</C>, 'A cobrança paga. É o id para consultar e reembolsar.'],
          [<C>checkoutId</C>, <>O checkout de onde veio, ou <C>null</C>.</>],
          [<C>metadata</C>, <>A sua <C>metadata</C>; <C>{'{}'}</C> se não enviou nenhuma.</>],
          [<><C>amount</C> · <C>fee</C> · <C>net</C></>, 'O que o cliente pagou, a taxa e o que entrou no saldo.'],
          [<C>feeBps</C>, 'A taxa em pontos-base.'],
          [<><C>receiverAccountId</C> · <C>payerAccountId</C></>, 'A conta do negócio e a de quem pagou.'],
          [<C>ledgerTransactionId</C>, 'O lançamento no livro-razão.'],
        ]}
      />
      <P>
        O mesmo valor vem também em <C>money</C>, e há campos internos (<C>type</C>, <C>referenceType</C>, <C>displayId</C>, <C>idempotencyKey</C>,{' '}
        <C>receiverKind</C>). Use <C>amount</C>.
      </P>

      <H3>payment.failed e payment.expired</H3>
      <Response status="data">{`{
  "paymentIntentId": "00bccc84-9521-4572-9bf9-017bb990bba1",
  "checkoutId": "93dd563d-f9f4-46c9-8ab3-0b8205a651cf",
  "metadata": { "orderId": "1001" },
  "status": "failed",
  "reason": "payment_failed",
  "retryable": true,
  "amount": { "amountMinorUnits": 1500000, "currency": "MZN" },
  "method": "mobile_money",
  "failedAt": "2026-10-12T01:58:10.000Z"
}`}</Response>
      <Table
        head={['Campo', 'O que é']}
        rows={[
          [<C>reason</C>, <><C>payment_failed</C> (recusado), <C>canceled</C> (cancelado pelo negócio) ou <C>expired</C> (só em <C>payment.expired</C>).</>],
          [<C>retryable</C>, <><C>false</C> quando foi cancelado; nos outros casos o cliente pode tentar outra vez.</>],
          [<C>status</C>, <>Sempre <C>failed</C>.</>],
          [<C>method</C>, <>O meio tentado, ou <C>null</C>.</>],
          [<C>failedAt</C>, 'Quando falhou.'],
        ]}
      />
      <P>Vêm também <C>receiverAccountId</C>, <C>payerAccountId</C>, <C>qrCodeId</C> e <C>source</C>, que podem ser <C>null</C>.</P>

      <H3>payment.refunded</H3>
      <P>Um evento por reembolso concluído. Num reembolso parcial de 40,00 sobre um pagamento de 150,00:</P>
      <Response status="data">{`{
  "paymentIntentId": "00bccc84-9521-4572-9bf9-017bb990bba1",
  "checkoutId": "93dd563d-f9f4-46c9-8ab3-0b8205a651cf",
  "metadata": { "orderId": "1001" },
  "refundId": "0193a5b2-…",
  "amount":         { "amountMinorUnits": 400000,  "currency": "MZN" },
  "feeRefunded":    { "amountMinorUnits": 6000,    "currency": "MZN" },
  "merchantDebit":  { "amountMinorUnits": 394000,  "currency": "MZN" },
  "refundedAmount": { "amountMinorUnits": 400000,  "currency": "MZN" },
  "paymentAmount":  { "amountMinorUnits": 1500000, "currency": "MZN" },
  "refundStatus": "partially_refunded",
  "reason": "produto em falta"
}`}</Response>
      <Table
        head={['Campo', 'O que é']}
        rows={[
          [<C>amount</C>, 'O valor deste reembolso.'],
          [<C>feeRefunded</C>, 'A parte da taxa que a WazaPay devolveu neste reembolso.'],
          [<C>merchantDebit</C>, <>O que saiu do saldo do negócio (<C>amount − feeRefunded</C>).</>],
          [<C>refundedAmount</C>, 'O total já devolvido deste pagamento, com este reembolso.'],
          [<C>paymentAmount</C>, 'O valor do pagamento original.'],
          [<C>refundStatus</C>, <><C>partially_refunded</C> ou <C>refunded</C> (tudo devolvido).</>],
          [<C>reason</C>, 'A razão que enviou, se enviou.'],
        ]}
      />
      <P>
        Num pagamento por carteira móvel vem <C>method: "mobile_money"</C> e não vem <C>payerAccountId</C>. No objecto do reembolso devolvido pela API,
        o campo da taxa chama-se <C>feeRefund</C>; no evento, <C>feeRefunded</C>.
      </P>

      <H3>deposit.confirmed</H3>
      <Response status="data">{`{
  "depositId": "4c1e0b7a-…",
  "accountId": "5b0c1c4e-…",
  "money": { "amountMinorUnits": 1500000, "currency": "MZN" },
  "method": "mobile_money",
  "ledgerTransactionId": "0199d6a1-…"
}`}</Response>
      <P>
        Aqui o valor vem em <C>money</C>. <C>method</C> é <C>mobile_money</C>, <C>agent_cash_in</C>, <C>qr</C> ou <C>bank_transfer</C>.
      </P>

      <H3>invoice.*</H3>
      <Response status="invoice.paid · data">{`{
  "invoiceId": "a81f…",
  "number": "FT 2026/0042",
  "status": "paid",
  "subtotal": { "amountMinorUnits": 10000000, "currency": "MZN" },
  "vat":      { "amountMinorUnits": 1600000,  "currency": "MZN" },
  "total":    { "amountMinorUnits": 11600000, "currency": "MZN" },
  "vatRateBps": 1600,
  "dueAt": "2026-11-01T00:00:00.000Z",
  "customer": { "name": "Cliente Exemplo", "contact": "cliente@exemplo.co.mz", "channel": "email" },
  "url": "https://…",
  "subscriptionId": null,
  "paymentIntentId": "00bccc84-…",
  "amount": { "amountMinorUnits": 11600000, "currency": "MZN" },
  "fee":    { "amountMinorUnits": 174000,   "currency": "MZN" },
  "net":    { "amountMinorUnits": 11426000, "currency": "MZN" },
  "paidVia": "web"
}`}</Response>
      <ul className="dx-list">
        <li>Todos os eventos de fatura trazem a fatura: <C>invoiceId</C>, <C>number</C>, <C>status</C>, os valores, <C>dueAt</C>, <C>customer</C> e <C>url</C>.</li>
        <li><C>invoice.paid</C> acrescenta o pagamento: <C>paymentIntentId</C>, <C>checkoutId</C>, <C>method</C>, <C>amount</C>, <C>fee</C>, <C>net</C> e <C>paidVia</C> (<C>web</C> ou <C>app</C>).</li>
        <li><C>invoice.reminded</C> acrescenta <C>remindCount</C>.</li>
        <li><C>invoice.voided</C> acrescenta <C>reason</C> e <C>creditNote</C> (<C>id</C>, <C>number</C>, <C>total</C>), ou <C>null</C>.</li>
      </ul>

      <H3>subscription.*</H3>
      <Response status="subscription.renewed · data">{`{
  "subscriptionId": "e2b7…",
  "planId": "9d41…",
  "planName": "Profissional",
  "status": "active",
  "amount": { "amountMinorUnits": 9900000, "currency": "MZN" },
  "interval": "month",
  "quantity": 1,
  "currentPeriodStart": "2026-10-12T00:00:00.000Z",
  "currentPeriodEnd": "2026-11-12T00:00:00.000Z",
  "cancelAtPeriodEnd": false,
  "customer": { "name": "Cliente Exemplo", "phone": "+258840000000", "email": "cliente@exemplo.co.mz" },
  "customerRef": "utilizador-381",
  "chargeId": "77aa…",
  "invoiceId": "a81f…"
}`}</Response>
      <ul className="dx-list">
        <li>Todos trazem a subscrição: <C>subscriptionId</C>, <C>planId</C>, <C>status</C>, o período e o cliente. <C>customerRef</C> e <C>metadata</C> só vêm se os enviou.</li>
        <li><C>subscription.activated</C> e <C>subscription.renewed</C> acrescentam <C>chargeId</C>, <C>invoiceId</C> e <C>paid</C>.</li>
        <li>
          <C>subscription.payment_failed</C> acrescenta <C>attempts</C>, <C>reason</C>, <C>nextRetryAt</C> e <C>payUrl</C>, o endereço onde o cliente pode
          pagar.
        </li>
        <li><C>subscription.updated</C> acrescenta <C>change</C>.</li>
        <li>
          <C>subscription.canceled</C> acrescenta <C>reason</C>: <C>payment_failed</C>, <C>merchant</C>, <C>customer</C>, <C>incomplete_expired</C>,{' '}
          <C>end_of_period</C> ou <C>invoice_voided</C>.
        </li>
      </ul>
      <Callout kind="warn" title="Leia o estado, não só o tipo">
        Quando o cliente retira a autorização de débito, chega <C>subscription.updated</C> com <C>change: "mandate_revoked"</C> e{' '}
        <C>status: "canceled"</C>, e não <C>subscription.canceled</C>. Decida o acesso por <C>data.status</C>.
      </Callout>

      <H3>transfer.*</H3>
      <P>
        As transferências por chave (<Link to="/docs/transferencias">WazaPay Connect</Link>). O <C>data</C> nunca traz o telemóvel nem o nome do destino —
        só o tipo e a referência.
      </P>
      <Response status="transfer.paid · data">{`{
  "transferId": "transf_9a7f…",
  "reference": "TRF-2026-000881",
  "amount": { "amountMinorUnits": 1500000, "currency": "MZN" },
  "destinationKind": "person",
  "status": "paid",
  "requiredApprovals": 0
}`}</Response>
      <P>
        <C>status</C> acompanha a transferência (<C>pending_approval</C>, <C>paid</C>, <C>failed</C>). <C>destinationKind</C> é <C>person</C> ou <C>business</C>.
      </P>

      <H3>store_cart.paid e inventory.low_stock</H3>
      <P>
        Os campos destes dois estão no <a href="/wazapay-v1.yaml" download>OpenAPI</a>, na secção <C>webhooks</C>.
      </P>

      <H2>Um evento de teste</H2>
      <P>
        <C>webhook.test</C> é enviado por <strong>Enviar teste</strong> no <a href={`${PANEL}/programadores/webhooks`}>painel</a>, ou{' '}
        <OpRef method="POST" path="/ledger/v1/webhook-subscriptions/{id}/test">pela API</OpRef>. Não corresponde a nenhum pagamento.
      </P>
      <P>
        A forma do corpo e a verificação da assinatura estão em <Link to="/docs/webhooks#o-que-chega">Receber eventos</Link>.
      </P>
      <Next to="/docs/entregas">Entregas e diagnóstico</Next>
    </>
  )
}
