import { Link } from 'react-router-dom'
import nodeVerificar from '../../../examples/node/webhook.mjs?raw'
import nodeDedup from '../../../examples/node/dedup.mjs?raw'
import pyVerificar from '../../../examples/python/webhook.py?raw'
import goWebhook from '../../../examples/go/webhook.go?raw'
import { API, C, Callout, Code, H1, H2, H3, Lead, Next, P, PANEL, Response, Table } from '../kit'

const EVENTS: Array<[string, string]> = [
  ['payment.succeeded', 'Um pagamento entrou na sua conta. É este que confirma a encomenda.'],
  ['payment.failed', 'O pagamento foi recusado ou cancelado. Pode libertar a encomenda.'],
  ['payment.expired', 'O prazo para pagar passou sem pagamento.'],
  ['payment.refunded', 'Um reembolso (total ou parcial) foi feito.'],
  ['payment.partially_refunded', 'Sai com o payment.refunded quando o reembolso foi só de uma parte.'],
  ['payment.canceled', 'A cobrança foi cancelada por si. Sai com o payment.failed, que continua a ser enviado.'],
  ['payment.created', 'Uma cobrança foi criada.'],
  ['payment.processing', 'O cliente está a pagar (por exemplo, a aprovar no telemóvel).'],
  ['subscription.created', 'Uma subscrição foi criada (ainda por pagar).'],
  ['subscription.activated', 'O primeiro pagamento entrou: dê acesso.'],
  ['subscription.renewed', 'Um novo período foi pago.'],
  ['subscription.payment_failed', 'A cobrança de renovação falhou; a WazaPay volta a tentar.'],
  ['subscription.updated', 'Mudou o plano, a quantidade, o meio de pagamento ou o cancelamento no fim do período. data.change diz o quê (ex.: payment_method, mandate_revoked).'],
  ['subscription.paused / resumed', 'A subscrição foi pausada ou retomada.'],
  ['subscription.canceled', 'A subscrição terminou: tire o acesso.'],
  ['invoice.issued / paid / voided / refunded', 'As faturas emitidas pelo painel.'],
  ['deposit.confirmed', 'Uma cobrança directa por carteira móvel concluiu.'],
  ['store_cart.paid', 'Um carrinho da loja do painel foi pago.'],
  ['inventory.low_stock', 'Um produto da loja ficou com pouco stock.'],
]

export default function Webhooks() {
  return (
    <>
      <H1 kicker="Webhooks">Receber eventos</H1>
      <Lead>
        Um webhook é um pedido <C>POST</C> que a WazaPay faz ao seu servidor quando algo acontece — um pagamento entrou, uma subscrição foi renovada. É assim
        que o seu sistema sabe, com certeza, que pode despachar.
      </Lead>

      <H2>1. Criar o endpoint no seu servidor</H2>
      <P>
        Uma rota <C>POST</C> pública em <C>https</C> que: lê o corpo <strong>cru</strong>, verifica a assinatura, trata o evento e responde <C>200</C> depressa
        (em menos de 5 segundos). Trabalho demorado (e-mails, faturas) faz-se depois, numa fila.
      </P>
      <Code
        tabs={{
          node: `import express from 'express';
import { Webhook, SignatureVerificationError } from '@wazapay/sdk';

const app = express();

app.post('/webhooks/wazapay', express.raw({ type: 'application/json' }), async (req, res) => {
  let evento;
  try {
    evento = Webhook.verify(
      req.body,                              // Buffer: o corpo cru
      req.headers['wazapay-signature'],
      process.env.WAZAPAY_WEBHOOK_SECRET,    // whsec_…
    );
  } catch (erro) {
    if (erro instanceof SignatureVerificationError) return res.status(400).end();
    throw erro;
  }

  // Pode chegar duas vezes, até ao mesmo tempo: registe o id com uma inserção
  // única (INSERT … ON CONFLICT DO NOTHING). false = já tinha chegado.
  if (!(await registarEvento(evento.id))) return res.status(200).end();

  switch (evento.eventType) {
    case 'payment.succeeded': {
      const { metadata, amount, checkoutId } = evento.data;
      // confira amount e checkoutId contra a encomenda metadata.orderId, e marque-a paga
      break;
    }
    case 'payment.failed':
    case 'payment.expired':
      // liberte a encomenda evento.data.metadata.orderId
      break;
  }

  res.status(200).end();
});`,
          php: `<?php
require __DIR__ . '/wazapay-php/src/autoload.php';

$corpo = file_get_contents('php://input');              // o corpo cru
$assinatura = $_SERVER['HTTP_WAZAPAY_SIGNATURE'] ?? '';

try {
    $evento = WazaPay\\Webhook::verify($corpo, $assinatura, getenv('WAZAPAY_WEBHOOK_SECRET'));
} catch (WazaPay\\Exception\\SignatureVerificationException $e) {
    http_response_code(400);
    exit;
}

// INSERT … ON CONFLICT DO NOTHING: false = o id já tinha chegado
if (!registar_evento($evento['id'])) {
    http_response_code(200);
    exit;
}

switch ($evento['eventType']) {
    case 'payment.succeeded':
        $orderId = $evento['data']['metadata']['orderId'];
        // confira $evento['data']['amount'] contra a encomenda e marque-a paga
        break;
    case 'payment.failed':
    case 'payment.expired':
        // liberte a encomenda
        break;
}

http_response_code(200);`,
          python: `# Flask, sem SDK. assinatura_valida está em «Verificar a assinatura sem SDK».
import json, os
from flask import Flask, request, abort
from webhook import assinatura_valida

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 1 << 20           # recusa corpos acima de 1 MiB

@app.post('/webhooks/wazapay')
def webhook():
    corpo = request.get_data()                       # bytes crus
    if not assinatura_valida(corpo, request.headers.get('WazaPay-Signature', ''), os.environ['WAZAPAY_WEBHOOK_SECRET']):
        abort(400)

    evento = json.loads(corpo)
    if not registar_evento(evento['id']):            # inserção única: False = repetido
        return '', 200
    if evento['eventType'] == 'payment.succeeded':
        order_id = evento['data']['metadata'].get('orderId')
        # confira evento['data']['amount'] e marque a encomenda paga
    return '', 200`,
          go: `http.HandleFunc("/webhooks/wazapay", func(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20)) // recusa acima de 1 MiB
	if err != nil {
		w.WriteHeader(http.StatusRequestEntityTooLarge)
		return
	}

	ev, err := wazapay.VerifyWebhook(body, r.Header.Get(wazapay.TimedSignatureHeader), os.Getenv("WAZAPAY_WEBHOOK_SECRET"), wazapay.DefaultWebhookTolerance)
	if err != nil {
		w.WriteHeader(http.StatusBadRequest) // assinatura inválida
		return
	}

	// Pode chegar duas vezes, até ao mesmo tempo: registe o id com uma inserção
	// única (INSERT … ON CONFLICT DO NOTHING). false = já tinha chegado.
	if !registarEvento(ev.ID) {
		w.WriteHeader(http.StatusOK)
		return
	}

	switch ev.EventType {
	case "payment.succeeded":
		// confira ev.Data["amount"] e ev.Data["checkoutId"] contra a encomenda
		// (ev.Data["metadata"]) e marque-a paga
	case "payment.failed", "payment.expired":
		// liberte a encomenda
	}

	w.WriteHeader(http.StatusOK)
})`,
        }}
      />

      <H2>2. Registar o endereço</H2>
      <P>
        No painel, em <a href={`${PANEL}/programadores/webhooks`}>Programadores › Webhooks</a>, escreva o endereço, escolha os eventos e carregue em{' '}
        <strong>Adicionar endereço</strong>. Copie o segredo <C>whsec_…</C> — só aparece nesse momento — para a variável <C>WAZAPAY_WEBHOOK_SECRET</C>.
      </P>
      <P>
        Os webhooks são por modo: os de teste criam-se com o <strong>Modo teste</strong> ligado e recebem os eventos das chaves <C>sk_test_</C>. Também se criam
        pela API:
      </P>
      <Code
        tabs={{
          curl: `curl ${API}/ledger/v1/webhook-subscriptions \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://a-sua-loja.co.mz/webhooks/wazapay",
    "events": ["payment.succeeded", "payment.failed", "payment.expired", "payment.refunded"]
  }'`,
          node: `const sub = await wazapay.webhookSubscriptions.create({
  url: 'https://a-sua-loja.co.mz/webhooks/wazapay',
  events: ['payment.succeeded', 'payment.failed', 'payment.expired', 'payment.refunded'],
});
console.log(sub.signingSecret); // whsec_… — guarde-o já`,
          php: `$sub = $wazapay->webhookSubscriptions->create([
    'url' => 'https://a-sua-loja.co.mz/webhooks/wazapay',
    'events' => ['payment.succeeded', 'payment.failed', 'payment.expired', 'payment.refunded'],
]);
echo $sub['signingSecret']; // whsec_… — guarde-o já`,
          go: `// webhook-subscriptions ainda não tem recurso dedicado no SDK: cliente genérico.
var sub struct {
	SigningSecret string \`json:"signingSecret"\`
}
cli.Do(ctx, http.MethodPost, "/ledger/v1/webhook-subscriptions", map[string]any{
	"url":    "https://a-sua-loja.co.mz/webhooks/wazapay",
	"events": []string{"payment.succeeded", "payment.failed", "payment.expired", "payment.refunded"},
}, nil, &sub)
// sub.SigningSecret — whsec_… — guarde-o já`,
        }}
      />

      <H2>3. Experimentar</H2>
      <P>
        <strong>Enviar teste</strong>, ao lado do endereço no painel, envia um <C>webhook.test</C> assinado e mostra o código HTTP e o corpo que o seu servidor
        respondeu. Pela API: <C>POST /ledger/v1/webhook-subscriptions/{'{id}'}/test</C>. Depois, pague um checkout de teste com o número <C>84 000 0000</C> e veja o{' '}
        <C>payment.succeeded</C> chegar.
      </P>
      <P>
        O histórico das entregas (com o código que o seu servidor devolveu) está na mesma página; uma entrega falhada pode ser repetida à mão.
      </P>

      <H2>Trocar o segredo</H2>
      <P>
        <C>POST /ledger/v1/webhook-subscriptions/{'{id}'}/rotate-secret</C> devolve um segredo novo. Durante as 24 horas seguintes (ou as que indicar em{' '}
        <C>overlapHours</C>, de 0 a 72) cada aviso leva duas assinaturas <C>v1</C> em <C>WazaPay-Signature</C>, uma com cada segredo: troque o segredo no seu
        servidor nesse intervalo e nenhum aviso é recusado. Com <C>overlapHours: 0</C> o segredo antigo deixa de valer de imediato.
      </P>
      <P>
        Cada entrega tem <C>status</C> (<C>delivered</C>, <C>retrying</C> ou <C>exhausted</C>) e pode ler as tentativas uma a uma em{' '}
        <C>GET /ledger/v1/webhook-subscriptions/{'{id}'}/deliveries/{'{deliveryId}'}/attempts</C>.
      </P>

      <H2>O que chega</H2>
      <P>
        Cabeçalhos <C>WazaPay-Signature</C> (a assinatura), <C>X-WazaPay-Event</C> (o tipo) e <C>Content-Type: application/json</C>. O corpo:
      </P>
      <Response status="payment.succeeded">{`{
  "id": "0193a5b0-6c1e-7a4b-9d2f-3e5c7b9a1d20",
  "eventType": "payment.succeeded",
  "createdAt": "2026-10-12T01:53:04.118Z",
  "occurredAt": "2026-10-12T01:53:03.902Z",
  "apiVersion": "2026-10-13",
  "data": {
    "paymentIntentId": "00bccc84-9521-4572-9bf9-017bb990bba1",
    "checkoutId": "93dd563d-f9f4-46c9-8ab3-0b8205a651cf",
    "metadata": { "orderId": "1001" },
    "amount": { "amountMinorUnits": 1500000, "currency": "MZN" },
    "fee": { "amountMinorUnits": 22500, "currency": "MZN" },
    "net": { "amountMinorUnits": 1477500, "currency": "MZN" },
    "merchantName": "A Sua Loja"
  }
}`}</Response>
      <Table
        head={['Campo', 'O que é']}
        rows={[
          [<C>id</C>, 'O id do evento. É o mesmo em todas as tentativas: guarde-o para não tratar o mesmo aviso duas vezes.'],
          [<C>eventType</C>, 'O tipo do evento.'],
          [<C>createdAt</C>, 'Quando esta tentativa saiu (muda a cada tentativa). É o que as bibliotecas conferem para recusar avisos velhos.'],
          [<C>occurredAt</C>, 'Quando o evento aconteceu — o mesmo em todas as tentativas. Use-o para ordenar avisos que chegam fora de ordem.'],
          [<C>apiVersion</C>, <>A forma do corpo (<C>2026-10-13</C>). Acrescentar campos não a muda; só muda se um campo deixar de existir ou mudar de sentido.</>],
          [<C>data.metadata</C>, <>A <C>metadata</C> que pôs no checkout — é aqui que vem o seu <C>orderId</C>.</>],
          [<C>data.amount</C>, 'O que o cliente pagou. Confira-o contra o total da encomenda.'],
          [<C>data.fee</C> , 'A taxa da WazaPay.'],
          [<C>data.net</C>, 'O que entrou na sua conta (amount − fee).'],
        ]}
      />

      <H2>Eventos</H2>
      <P>O corpo de cada evento, com exemplos, está na <Link to="/docs/eventos">Lista de eventos</Link>.</P>
      <Table head={['Evento', 'Quando']} rows={EVENTS.map(([e, w]) => [<C>{e}</C>, w])} />

      <H2>Verificar a assinatura sem SDK</H2>
      <P>
        O cabeçalho é <C>WazaPay-Signature: t=1760233984,v1=5f2b…</C>. A assinatura <C>v1</C> é o HMAC-SHA256, em hexadecimal, de{' '}
        <C>{'<t>.<corpo cru>'}</C>, com o segredo <C>whsec_…</C> inteiro como chave. Recuse se não conferir ou se <C>t</C> tiver mais de 5 minutos.
      </P>
      <Code
        tabs={{
          node: nodeVerificar,
          php: `function wazapay_verificar(string $corpoCru, string $cabecalho, string $segredo): bool
{
    parse_str(str_replace(',', '&', $cabecalho), $partes);
    $t = $partes['t'] ?? '';
    $esperada = hash_hmac('sha256', $t . '.' . $corpoCru, $segredo);
    return ctype_digit($t) && abs(time() - (int) $t) <= 300
        && hash_equals($esperada, $partes['v1'] ?? '');
}`,
          python: pyVerificar,
          go: goWebhook,
        }}
      />
      <P>
        Os exemplos em Node.js, Python e Go são os ficheiros da pasta <C>examples</C> do portal, com testes automáticos sobre a mesma assinatura de
        referência, que o SDK oficial também aceita. O de PHP segue o mesmo algoritmo.
      </P>
      <P>
        Cada aviso leva também o cabeçalho antigo <C>X-WazaPay-Signature: sha256=…</C>, sem carimbo de tempo. Não o use: não protege contra o reenvio de um
        aviso capturado.
      </P>
      <Callout kind="warn" title="O corpo cru, não o JSON">
        A assinatura é sobre os bytes que chegaram. Se o seu framework já transformou o corpo em JSON (<C>express.json()</C>, <C>request.json</C>), voltar a
        serializá-lo dá outros bytes e a verificação falha. Em Express use <C>express.raw()</C> nesta rota; em Next.js, <C>await req.text()</C>; em Laravel,{' '}
        <C>$request-&gt;getContent()</C>.
      </Callout>

      <H2>Tratar cada evento uma vez</H2>
      <P>
        O mesmo evento pode chegar duas vezes, e as duas entregas podem correr ao mesmo tempo. «Ver se já tratei, depois tratar» não chega: as duas lêem
        «ainda não». A decisão tem de ser uma operação atómica: uma inserção com restrição única, na mesma transacção que marca a encomenda.
      </P>
      <Code lang="node" title="dedup.mjs">{nodeDedup}</Code>
      <P>
        Se o tratamento falhar, a transacção desfaz a inserção, o seu servidor responde <C>500</C> e a WazaPay repete a entrega. Torne também o efeito
        seguro por si: <C>UPDATE … WHERE estado = 'por_pagar'</C> não paga uma encomenda duas vezes.
      </P>

      <H2>Entregas e repetições</H2>
      <P>
        Uma resposta <C>2xx</C> é uma entrega. Qualquer outra coisa (erro, redireccionamento, sem resposta em 5 segundos) faz a WazaPay repetir: ao fim de 1 minuto, 5 minutos,
        30 minutos, 2 horas, 6 horas, 12 horas e 24 horas (8 tentativas). Depois disso a entrega fica como falhada no painel, onde a pode repetir. Mais em{' '}
        <Link to="/docs/entregas">Entregas e diagnóstico</Link>.
      </P>
      <H3>Boas práticas</H3>
      <ul className="dx-list">
        <li>
          <strong>Deduplique</strong> pelo <C>id</C> do evento: uma repetição pode chegar depois de já ter tratado o aviso.
        </li>
        <li>
          <strong>Não confie na ordem</strong>: um <C>payment.refunded</C> pode chegar antes do <C>payment.succeeded</C> que o originou, se este foi repetido.
          Guarde, por objecto (o pagamento, a subscrição), o <C>occurredAt</C> do último evento que aplicou e ignore os mais antigos. Na dúvida, leia o estado
          actual na API (<C>GET /ledger/v1/subscriptions/{'{id}'}</C>, <C>GET /ledger/v1/payment-intents/{'{id}'}</C>).
        </li>
        <li>
          <strong>Responda 400</strong> a uma assinatura errada (não 500: um 500 faz a WazaPay repetir).
        </li>
        <li>
          <strong>Confira o valor</strong> antes de despachar.
        </li>
      </ul>

      <Next to="/docs/eventos">Lista de eventos</Next>
      <P>
        Integra com WooCommerce? O <Link to="/docs/bibliotecas#woocommerce">plugin</Link> já faz tudo isto.
      </P>
    </>
  )
}
