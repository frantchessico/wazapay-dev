import { Link } from 'react-router-dom'
import { API, C, Callout, Code, Endpoint, H1, H2, Lead, Next, P, PANEL, Params, Response, Step, Steps, Table } from '../kit'

export default function Subscricoes() {
  return (
    <>
      <H1 kicker="Subscrições">Subscrições na sua app</H1>
      <Lead>
        Cobre todos os meses (ou todos os anos) sem guardar cartões nem correr cobranças. A WazaPay cobra, repete quando falha e avisa-o por webhook; a sua app
        só decide se o cliente tem acesso.
      </Lead>

      <Steps>
        <Step title="Criar o plano">
          <P>
            No painel, em <a href={`${PANEL}/subscricoes`}>Subscrições</a>: nome, preço mensal (e anual, se quiser) e dias grátis. O <C>id</C> do plano aparece
            em <a href={`${PANEL}/programadores/saas`}>Programadores › Subscrições na sua app</a>, onde também pode experimentar uma sessão sem código.
          </P>
          <P>
            Ou pela API, com a chave <C>sk_</C> do negócio. São os mesmos planos: o que cria aqui aparece no painel.
          </P>
          <Code lang="curl">{`curl -X POST ${API}/ledger/v1/subscription-plans \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Ginásio mensal",
    "amount": "1500.00",
    "currency": "MZN",
    "interval": "month",
    "trialPeriodDays": 7,
    "metadata": { "ref": "plano-42" },
    "idempotencyKey": "5f0c1c9e-3a0b-4f6e-9a55-2f1d7c1b8e10"
  }'`}</Code>
        </Step>

        <Step title="Abrir a sessão de assinatura">
          <P>
            Quando o cliente escolhe o plano na sua app, o seu servidor cria uma sessão com o id dele na sua app (<C>customerRef</C>) e manda-o para o <C>url</C>.
            A página já vem com o plano e os dados do cliente.
          </P>
          <Endpoint method="POST" path="/ledger/v1/subscription-checkouts" />
          <Params
            items={[
              { name: 'planId', type: 'uuid', required: true, children: 'O plano.' },
              { name: 'customerRef', type: 'texto', children: 'O id do cliente na sua app. Volta em todos os eventos subscription.*.' },
              { name: 'customer', type: 'objecto', children: <>Os dados que já tem (<C>name</C>, <C>email</C>, <C>phone</C>, <C>company</C>, <C>taxId</C>): a página vem preenchida.</> },
              { name: 'period', type: "'month' | 'year'", children: 'O período, se o plano tiver os dois.' },
              { name: 'quantity', type: 'inteiro', children: 'Utilizadores, nos planos por utilizador.' },
              { name: 'successUrl', type: 'URL', children: <>Para onde volta depois de assinar, com <C>?subscription_id=…</C>.</> },
              { name: 'cancelUrl', type: 'URL', children: 'Para onde volta se desistir.' },
              { name: 'metadata', type: 'objecto', children: 'Os seus dados (até 20 chaves). Voltam nos eventos.' },
            ]}
          />
          <Code
            tabs={{
              curl: `curl ${API}/ledger/v1/subscription-checkouts \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "planId": "f0b7eb49-db9b-4b1c-a783-b3cd7063fb53",
    "customerRef": "utilizador_42",
    "customer": { "name": "Ana Mussa", "email": "ana@exemplo.co.mz" },
    "successUrl": "https://app.exemplo.co.mz/bem-vindo",
    "cancelUrl": "https://app.exemplo.co.mz/precos"
  }'`,
              node: `const sessao = await wazapay.subscriptionCheckouts.create({
  planId,
  customerRef: utilizador.id,
  customer: { name: utilizador.nome, email: utilizador.email },
  successUrl: 'https://app.exemplo.co.mz/bem-vindo',
  cancelUrl: 'https://app.exemplo.co.mz/precos',
});
res.redirect(303, sessao.url);`,
              php: `$sessao = $wazapay->subscriptionCheckouts->create([
    'planId' => $planId,
    'customerRef' => (string) $utilizador->id,
    'customer' => ['name' => $utilizador->nome, 'email' => $utilizador->email],
    'successUrl' => 'https://app.exemplo.co.mz/bem-vindo',
    'cancelUrl' => 'https://app.exemplo.co.mz/precos',
]);
header('Location: ' . $sessao['url'], true, 303);`,
            }}
          />
          <Response status="201 Created">{`{
  "success": true,
  "data": {
    "id": "subcs_9a7f…",
    "url": "https://wazapay-negocios.vercel.app/s/f0b7eb49-…?session=t.…",
    "planId": "f0b7eb49-db9b-4b1c-a783-b3cd7063fb53",
    "customerRef": "utilizador_42",
    "mode": "test",
    "expiresAt": "2026-10-13T01:58:00Z"
  }
}`}</Response>
          <P>A sessão vale 24 horas e cria uma só subscrição.</P>
        </Step>

        <Step title="Dar e tirar acesso pelos webhooks">
          <P>
            Subscreva os eventos <C>subscription.*</C> (ver <Link to="/docs/webhooks">Webhooks</Link>). Todos trazem <C>data.customerRef</C> e{' '}
            <C>data.status</C>:
          </P>
          <Table
            head={['Evento', 'Na sua app']}
            rows={[
              [<C>subscription.activated</C>, 'Dar acesso ao customerRef.'],
              [<C>subscription.renewed</C>, 'Manter (o período seguinte está pago).'],
              [<C>subscription.payment_failed</C>, <>Avisar o cliente; a WazaPay volta a tentar. <C>data.payUrl</C> é a página para ele pagar.</>],
              [<C>subscription.updated</C>, <>Sincronizar com <C>GET /ledger/v1/subscriptions/{'{id}'}</C>. <C>data.change</C> diz o quê, por exemplo <C>payment_method</C>, <C>cancel_at_period_end</C>, <C>resumed</C> ou <C>mandate_revoked</C> (o cliente deixou de pagar automaticamente; a subscrição acaba no fim do período pago).</>],
              [<C>subscription.canceled</C>, 'Tirar o acesso.'],
            ]}
          />
          <Callout kind="warn" title="Não dê acesso pelo regresso ao successUrl">
            O cliente volta ao seu <C>successUrl</C> com <C>?subscription_id=…</C> logo a seguir a assinar, mas esse endereço abre-se sem pagar — qualquer pessoa o
            pode escrever. Dê acesso só pelo webhook <C>subscription.activated</C> (assinado), ou, quando ele volta, confirme no seu servidor com{' '}
            <C>GET /ledger/v1/subscriptions/{'{id}'}</C> que o <C>status</C> é <C>active</C> ou <C>trialing</C> e que o <C>customerRef</C> é o dele.
          </Callout>
          <Code
            tabs={{
              node: `switch (evento.eventType) {
  case 'subscription.activated':
  case 'subscription.renewed':
    await darAcesso(evento.data.customerRef, evento.data.currentPeriodEnd);
    break;
  case 'subscription.canceled':
    await tirarAcesso(evento.data.customerRef);
    break;
}`,
              php: `switch ($evento['eventType']) {
    case 'subscription.activated':
    case 'subscription.renewed':
        dar_acesso($evento['data']['customerRef'], $evento['data']['currentPeriodEnd']);
        break;
    case 'subscription.canceled':
        tirar_acesso($evento['data']['customerRef']);
        break;
}`,
            }}
          />
        </Step>

        <Step title="O botão «Faturação»">
          <P>
            O portal do cliente deixa-o ver as faturas, mudar o meio de pagamento (sem cobrar nada) e cancelar. Crie o link quando ele carregar no botão — o link
            vale <strong>uma hora</strong>, por isso não o guarde nem o mande por email: crie um novo de cada vez.
          </P>
          <Code
            tabs={{
              curl: `curl -X POST ${API}/ledger/v1/subscriptions/<subscriptionId>/portal-session \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY"`,
              node: `const { portalUrl } = await wazapay.subscriptions.portalSession(subscriptionId);
res.redirect(303, portalUrl);`,
              php: `$portal = $wazapay->subscriptions->portalSession($subscriptionId);
header('Location: ' . $portal['portalUrl'], true, 303);`,
            }}
          />
          <P>
            O cliente também chega ao portal pelas faturas que lhe enviamos. Como esse link vai por SMS e pode ser reencaminhado, por ele só se vê e paga: para
            mudar ou cancelar, o portal pede um código de 6 algarismos que enviamos ao telemóvel da subscrição (ou à app WazaPay do cliente).
          </P>
        </Step>
      </Steps>

      <H2>Consultar e gerir</H2>
      <Table
        head={['Pedido', 'Para quê']}
        rows={[
          [<C>GET /ledger/v1/subscriptions?customerRef=utilizador_42</C>, 'As subscrições de um cliente da sua app.'],
          [<C>GET /ledger/v1/subscriptions/{'{id}'}</C>, 'Uma subscrição.'],
          [<C>POST /ledger/v1/subscriptions/{'{id}'}/cancel</C>, <>Cancelar. Também <C>pause</C>, <C>resume</C> e <C>change-plan</C>.</>],
        ]}
      />
      <H2>Planos pela API</H2>
      <Table
        head={['Pedido', 'Para quê']}
        rows={[
          [<C>POST /ledger/v1/subscription-plans</C>, 'Criar um plano.'],
          [<C>GET /ledger/v1/subscription-plans</C>, <>Listar. Filtros <C>status</C> (<C>active</C>, <C>archived</C>, <C>all</C>), <C>currency</C> e <C>interval</C>; páginas com <C>limit</C> e <C>cursor</C>.</>],
          [<C>GET /ledger/v1/subscription-plans/{'{id}'}</C>, 'Um plano, arquivado ou não.'],
          [<C>PATCH /ledger/v1/subscription-plans/{'{id}'}</C>, 'Mudar o nome, a descrição, o preço, os dias grátis, o número de cobranças ou a metadata.'],
          [<C>POST /ledger/v1/subscription-plans/{'{id}'}/archive</C>, 'Arquivar.'],
          [<C>GET /ledger/v1/subscription-plans/{'{id}'}/versions</C>, 'O histórico das condições: o que mudou, quando e quem mudou.'],
        ]}
      />
      <Table
        head={['Regra', 'O que acontece']}
        rows={[
          ['Valor', <>Em texto com até duas casas (<C>"1500.00"</C>) ou em <C>amountMinorUnits</C> inteiro (1500.00 MZN = 15000000). Um número com casas decimais é recusado. Com IVA incluído.</>],
          ['Ciclo', <><C>interval</C> (<C>day</C>, <C>week</C>, <C>month</C>, <C>quarter</C>, <C>year</C>) × <C>intervalCount</C>: <C>week</C> × 2 cobra de duas em duas semanas. Um ciclo não passa de um ano.</>],
          ['Número de cobranças', <><C>cycles</C>: a subscrição acaba depois de N cobranças. <C>null</C> = sem fim.</>],
          ['Mudar o preço', 'Vale de imediato para as subscrições novas e, para as que já existem, a partir do período seguinte. As cobranças e faturas já emitidas não mudam, e as condições anteriores ficam no histórico.'],
          ['Mudar o ciclo', <>Só enquanto o plano não tiver subscrições (<C>409 PLAN_CYCLE_LOCKED</C>). Depois disso, crie um plano novo.</>],
          ['Arquivar', <>O plano deixa de aceitar subscrições novas; as que existem continuam a ser cobradas. Não se desarquiva, e um plano arquivado já não se altera (<C>409 PLAN_ARCHIVED</C>).</>],
          ['De outro negócio', <>O plano de outro negócio responde <C>404 PLAN_NOT_FOUND</C>, como se não existisse.</>],
        ]}
      />
      <H2>Como o cliente paga</H2>
      <Table
        head={['Meio', 'Como renova']}
        rows={[
          ['Conta WazaPay (na app)', 'O cliente paga a primeira com o PIN na app e autoriza as seguintes; cada renovação debita a conta sozinha, até ao valor autorizado.'],
          ['Cartão WazaPay', 'O cliente escreve o cartão e aprova a primeira cobrança na app, que lhe diz que autoriza as seguintes. Cada renovação é uma compra do cartão — se estiver bloqueado, sem saldo ou sem compras online, a cobrança falha e ele recebe o link.'],
          ['Cartão Visa ou Mastercard', 'O cartão fica guardado no processador de cartões (a WazaPay nunca vê o número); cada renovação cobra-se sozinha. Em produção fica disponível quando o processador de cartões estiver ligado.'],
        ]}
      />
      <P>
        Um valor acima do autorizado (subir de plano, mais utilizadores) não se cobra sozinho: vai pelo link, e pagá-lo renova a autorização. O cliente WazaPay vê
        e cancela os pagamentos automáticos na app (Perfil › Pagamentos automáticos) — recebe <C>subscription.updated</C> com <C>change: mandate_revoked</C>.
      </P>
      <P>
        M-Pesa, e-Mola e mKesh não servem para subscrições: pedem confirmação no telemóvel em cada cobrança. Continuam a servir para pagamentos únicos (checkouts).
      </P>
      <Callout title="Em teste">
        Assine com o cartão de teste <C>4242 4242 4242 4242</C> (qualquer validade futura e CVC); um que acabe em <C>0002</C> é recusado. No portal aberto pela
        fatura, o código de confirmação é sempre <C>424242</C> (o SMS sai na mesma). Os eventos chegam ao seu webhook de teste como chegariam em produção.
      </Callout>

      <Next to="/docs/producao">Ir para produção</Next>
    </>
  )
}
