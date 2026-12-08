import { Link } from 'react-router-dom'
import { API, C, Callout, Code, H1, H2, Lead, Next, P, Step, Steps, Table } from '../kit'
import { OpRef } from '../api'

export default function CicloDeVida() {
  return (
    <>
      <H1 kicker="Receber pagamentos">O ciclo de vida de um pagamento</H1>
      <Lead>
        Do checkout criado à encomenda despachada: os estados por que um pagamento passa, como os lê e o que fazer em cada desfecho.
      </Lead>

      <H2>Os objectos</H2>
      <Table
        head={['Objecto', 'O que é']}
        rows={[
          ['Checkout', <>A página de pagamento de uma venda. Tem um <C>id</C> e o <C>hostedUrl</C>. Não tem estado próprio: o estado é o da sua cobrança.</>],
          ['Cobrança (payment intent)', <>O pagamento em si. O <C>paymentIntentId</C> vem na resposta do checkout e em cada webhook. É a cobrança que se consulta, cancela e reembolsa.</>],
        ]}
      />

      <H2>Estados de uma cobrança</H2>
      <Table
        head={['Estado', 'Significa', 'O que fazer']}
        rows={[
          [<C>created</C>, 'Criada; ninguém começou a pagar.', 'Esperar.'],
          [<C>pending</C>, 'À espera do cliente.', 'Esperar. Não cobrar outra vez.'],
          [<C>processing</C>, 'O pagamento está a acontecer (por exemplo, o cliente tem o pedido no telemóvel).', 'Esperar pelo desfecho. Não se pode cancelar agora.'],
          [<C>succeeded</C>, 'Pago. Estado final.', <>Despachar, depois de conferir o valor. Chega <C>payment.succeeded</C>.</>],
          [<C>failed</C>, 'Não foi pago. Estado final.', <>Libertar a encomenda. Chega <C>payment.failed</C> ou <C>payment.expired</C>.</>],
        ]}
      />
      <P>
        Não há estados «cancelado» nem «expirado»: ambos acabam em <C>failed</C>, e a razão vem no evento, em <C>data.reason</C>:{' '}
        <C>payment_failed</C>, <C>canceled</C> ou <C>expired</C>. <C>data.retryable</C> diz se faz sentido o cliente tentar outra vez.
      </P>
      <P>
        Um pagamento reembolsado continua <C>succeeded</C>; o que foi devolvido lê-se em <C>refundStatus</C>.
      </P>

      <H2>O fluxo completo</H2>
      <Steps>
        <Step title="Criar o checkout">
          <P>
            No seu servidor, com a chave secreta e uma <Link to="/docs/idempotencia">chave idempotente</Link>. Guarde o <C>id</C> e o{' '}
            <C>paymentIntentId</C> com a encomenda. Ver <Link to="/docs/checkout">Página de pagamento</Link>.
          </P>
        </Step>
        <Step title="Mandar o cliente pagar">
          <P>
            Redireccione para o <C>hostedUrl</C> (ou abra-o com o <Link to="/docs/botao">botão</Link>). Ponha o número da encomenda no seu{' '}
            <C>redirectUrl</C>: o cliente volta a esse endereço tal como o escreveu, sem parâmetros acrescentados.
          </P>
        </Step>
        <Step title="Confirmar pelo webhook">
          <P>
            <C>payment.succeeded</C> é a confirmação. Verifique a assinatura, deduplique pelo <C>id</C> do evento, confira <C>data.amount</C> contra o total
            e só então marque a encomenda paga. Ver <Link to="/docs/webhooks">Receber eventos</Link>.
          </P>
        </Step>
        <Step title="Mostrar o estado ao cliente">
          <P>
            Quando o cliente chega ao <C>redirectUrl</C>, a sua página pergunta ao seu servidor. Se o webhook ainda não chegou, consulte o estado:
          </P>
          <Code lang="curl">{`curl ${API}/ledger/v1/public/checkouts/93dd563d-…/status
# → { "success": true, "data": { "checkoutId": "93dd563d-…", "status": "pending" } }`}</Code>
          <P>
            <C>status</C> é <C>pending</C>, <C>processing</C>, <C>succeeded</C> ou <C>failed</C>. Enquanto for <C>pending</C> ou <C>processing</C>, mostre
            «a confirmar o pagamento» e volte a perguntar daí a uns segundos.
          </P>
        </Step>
        <Step title="Tratar o que não foi pago">
          <P>
            <C>payment.failed</C> e <C>payment.expired</C> trazem a mesma <C>metadata</C> do checkout: é por ela que encontra a encomenda a libertar. Só a
            liberte se ainda estiver por pagar.
          </P>
        </Step>
      </Steps>

      <H2>Consultar</H2>
      <Table
        head={['Para saber', 'Pedido']}
        rows={[
          ['O estado de um checkout', <><OpRef method="GET" path="/ledger/v1/public/checkouts/{id}/status"><C>GET /ledger/v1/public/checkouts/{'{id}'}/status</C></OpRef> (não precisa de chave)</>],
          ['Uma cobrança, com valores e reembolsos', <OpRef method="GET" path="/ledger/v1/payment-intents/{id}"><C>GET /ledger/v1/payment-intents/{'{id}'}</C></OpRef>],
          ['O histórico de pagamentos do negócio', <OpRef method="GET" path="/ledger/v1/merchants/{merchantId}/payments"><C>GET /ledger/v1/merchants/{'{merchantId}'}/payments</C></OpRef>],
          ['As cobranças da sua chave, com filtros', <C>GET /ledger/v1/payment-intents</C>],
          ['As mudanças de estado de uma cobrança', <C>GET /ledger/v1/payment-intents/{'{id}'}/events</C>],
          ['O resumo de um período (totais, taxas, líquido, por método e por dia)', <C>GET /ledger/v1/payment-intents/summary</C>],
          ['Os pagamentos em CSV', <C>GET /ledger/v1/payment-intents/export</C>],
          ['Todos os reembolsos do negócio', <C>GET /ledger/v1/refunds</C>],
          ['Os reembolsos de um pagamento', <OpRef method="GET" path="/ledger/v1/payment-intents/{id}/refunds"><C>GET /ledger/v1/payment-intents/{'{id}'}/refunds</C></OpRef>],
        ]}
      />
      <P>
        O histórico vem do mais recente para o mais antigo e aceita os filtros <C>status</C> (<C>all</C>, <C>succeeded</C>, <C>pending</C>, <C>failed</C>,{' '}
        <C>refunded</C>), <C>checkoutId</C>, <C>from</C> (data) e <C>q</C> (pesquisa). A paginação está em{' '}
        <Link to="/docs/convencoes#paginacao">Convenções e limites</Link>.
      </P>

      <P>
        Também filtra por <C>to</C>, <C>externalReference</C> e <C>customerRef</C> (os que enviou ao criar a cobrança), <C>method</C>, <C>minAmount</C> e{' '}
        <C>maxAmount</C>. Para cancelar uma cobrança por pagar: <C>POST /ledger/v1/payment-intents/{'{id}'}/cancel</C>, com um <C>reason</C> opcional. Uma
        cobrança paga nunca muda de estado.
      </P>

      <H2>Prazos</H2>
      <Table
        head={['Forma de cobrar', 'Expira']}
        rows={[
          ['Checkout', <>Só expira se enviar <C>expiresAt</C>. Sem ele, cancele-o quando a encomenda caducar.</>],
          ['Link de pagamento', <>Ao fim de 30 dias, ou no <C>expiresAt</C> que enviar.</>],
          ['Código de pagamento', <>Ao fim de 24 horas, ou no <C>expiresAt</C> que enviar.</>],
          ['QR dinâmico', <>Ao fim de 15 minutos, ou no <C>expiresAt</C> que enviar.</>],
        ]}
      />
      <P>
        Os prazos por omissão são os de hoje e podem mudar: se o prazo importa para si, envie <C>expiresAt</C>. Uma cobrança que expira fica{' '}
        <C>failed</C> e sai o evento <C>payment.expired</C>.
      </P>

      <H2>Cancelar</H2>
      <Code lang="curl">{`curl -X PATCH ${API}/ledger/v1/payment-intents/00bccc84-… \\
  -H "Authorization: Bearer sk_test_…" \\
  -H "Content-Type: application/json" \\
  -d '{"status": "canceled"}'`}</Code>
      <ul className="dx-list">
        <li>A cobrança fica <C>failed</C> e sai <C>payment.failed</C> com <C>reason: "canceled"</C> e <C>retryable: false</C>.</li>
        <li>
          Com um pagamento em curso no telemóvel do cliente, o cancelamento é recusado com <C>409 PAYMENT_ALREADY_IN_PROGRESS</C>: espere pelo desfecho.
        </li>
        <li>
          Uma cobrança já paga não se cancela (<C>409 PAYMENT_INTENT_TERMINAL</C>): <Link to="/docs/reembolsos">reembolse-a</Link>.
        </li>
      </ul>
      <Callout title="Pending não é failed">
        Um pagamento por confirmar pode estar a acontecer. Nunca volte a cobrar por não ter resposta: consulte o estado ou espere pelo webhook.
      </Callout>
      <Next to="/docs/reembolsos">Reembolsos</Next>
    </>
  )
}
