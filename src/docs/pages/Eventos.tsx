import { Link } from 'react-router-dom'
import { C, Callout, H1, H2, Lead, Next, P, PANEL } from '../kit'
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
