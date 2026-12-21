import { Link } from 'react-router-dom'
import { C, Callout, Code, H1, Lead, Next, P, PANEL, Response, SANDBOX, SITE, Step, Steps } from '../kit'
import { NODE_SDK, PHP_SDK } from '../downloads'

export default function InicioRapido() {
  return (
    <>
      <H1 kicker="Começar">Início rápido</H1>
      <Lead>
        Em cinco passos: obter a chave, criar um pagamento, mandar o cliente pagar, confirmar no seu servidor e passar para produção. Tudo em modo de teste,
        sem dinheiro real.
      </Lead>

      <Steps>
        <Step title="Obter a chave de teste">
          <P>
            Entre no <a href={`${PANEL}/entrar`}>painel Negócios</a> com o número da sua conta WazaPay (precisa de um negócio aprovado: uma loja pessoal, pedida na app WazaPay, ou uma conta empresarial, aberta no painel).
            Ligue o <strong>Modo teste</strong> no topo, abra <a href={`${PANEL}/programadores`}>Programadores</a> e carregue em <strong>Criar</strong> na linha da
            chave secreta. Copie a chave <C>sk_test_…</C>: só aparece uma vez.
          </P>
          <Callout kind="warn" title="A chave secreta fica no servidor">
            Uma <C>sk_</C> cobra em nome do seu negócio. Guarde-a numa variável de ambiente (<C>WAZAPAY_SECRET_KEY</C>), nunca no código do browser nem no git.
          </Callout>
        </Step>

        <Step title="Instalar (opcional)">
          <P>
            A API é HTTP com JSON: funciona com qualquer linguagem, sem instalar nada. Se usa Node.js ou PHP, os SDKs tratam das retentativas, do dinheiro sem
            arredondamentos e da assinatura dos webhooks.
          </P>
          <Code
            tabs={{
              curl: `# Nada a instalar: só curl (ou o fetch/HTTP da sua linguagem).`,
              node: `npm install ${SITE}${NODE_SDK.file}`,
              php: `# Sem Composer: descarregue e descompacte ${SITE}${PHP_SDK.file}
require __DIR__ . '/wazapay-php/src/autoload.php';`,
              go: `go get github.com/WazaPay/go-sdk`,
            }}
          />
        </Step>

        <Step title="Criar um pagamento">
          <P>
            No seu servidor, quando o cliente carrega em «Pagar», crie um <strong>checkout</strong>: o que se paga e quanto. Ponha em <C>metadata</C> o número
            da encomenda — volta no webhook. O valor vai em meticais, em texto (<C>"150.00"</C>).
          </P>
          <Code
            tabs={{
              curl: `curl ${SANDBOX}/v1/checkouts \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: 7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13" \\
  -d '{
    "title": "Encomenda #1001",
    "amount": "150.00",
    "redirectUrl": "https://a-sua-loja.co.mz/obrigado",
    "metadata": { "orderId": "1001" }
  }'`,
              node: `import { WazaPay, Money } from '@wazapay/sdk';

const wazapay = new WazaPay(process.env.WAZAPAY_SECRET_KEY);

const checkout = await wazapay.checkouts.create({
  title: 'Encomenda #1001',
  amount: Money.fromString('150.00'),
  redirectUrl: 'https://a-sua-loja.co.mz/obrigado',
  metadata: { orderId: '1001' },
  idempotencyKey: '7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13',
});`,
              php: `$wazapay = new WazaPay\\Client(getenv('WAZAPAY_SECRET_KEY'));

$checkout = $wazapay->checkouts->create([
    'title' => 'Encomenda #1001',
    'amount' => WazaPay\\Money::fromString('150.00'),
    'redirectUrl' => 'https://a-sua-loja.co.mz/obrigado',
    'metadata' => ['orderId' => '1001'],
    'idempotencyKey' => '7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13',
]);`,
              go: `import wazapay "github.com/WazaPay/go-sdk"

cli, _ := wazapay.New(os.Getenv("WAZAPAY_SECRET_KEY"))

chk, _ := cli.Checkouts.Create(ctx, wazapay.CreateCheckoutParams{
	Title:          "Encomenda #1001",
	Amount:         wazapay.MustMoneyFromString("150.00", "MZN"),
	RedirectURL:    "https://a-sua-loja.co.mz/obrigado",
	Metadata:       map[string]any{"orderId": "1001"},
	IdempotencyKey: "7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13",
})`,
            }}
          />
          <Response status="201 Created">{`{
  "success": true,
  "data": {
    "id": "93dd563d-f9f4-46c9-8ab3-0b8205a651cf",
    "title": "Encomenda #1001",
    "amount": { "amountMinorUnits": 1500000, "currency": "MZN" },
    "methods": ["wallet", "card", "mobile_money"],
    "redirectUrl": "https://a-sua-loja.co.mz/obrigado",
    "metadata": { "orderId": "1001" },
    "paymentIntentId": "00bccc84-9521-4572-9bf9-017bb990bba1",
    "hostedUrl": "${SANDBOX}/hosted/checkout/93dd563d-f9f4-46c9-8ab3-0b8205a651cf"
  }
}`}</Response>
          <P>
            Guarde o <C>id</C> junto da encomenda. Nas respostas o dinheiro vem em <strong>unidades menores com 4 casas</strong>: <C>1500000</C> são 150,00 MT.
          </P>
        </Step>

        <Step title="Mandar o cliente pagar">
          <P>
            Redireccione o browser para o <C>hostedUrl</C>. Em teste, a página paga com o M-Pesa simulado: use o número <C>840000000</C> (acaba em{' '}
            <C>0000</C>, paga logo). Depois de pagar, o cliente volta ao seu <C>redirectUrl</C>.
          </P>
          <Code
            tabs={{
              curl: `# No browser, abra o hostedUrl da resposta:
open "${SANDBOX}/hosted/checkout/93dd563d-f9f4-46c9-8ab3-0b8205a651cf"`,
              node: `// Express
res.redirect(303, checkout.hostedUrl);`,
              php: `header('Location: ' . $checkout['hostedUrl'], true, 303);
exit;`,
              go: `// net/http
http.Redirect(w, r, chk.HostedURL, http.StatusSeeOther)`,
            }}
          />
          <P>
            Prefere que o cliente não saia do seu site? O <Link to="/docs/botao">botão wazapay.js</Link> abre a mesma página numa janela.
          </P>
        </Step>

        <Step title="Confirmar no seu servidor">
          <P>
            O regresso ao <C>redirectUrl</C> <strong>não prova</strong> que o cliente pagou — qualquer pessoa pode abrir esse endereço. Confirme com o webhook{' '}
            <C>payment.succeeded</C>: em <a href={`${PANEL}/programadores/webhooks`}>Programadores › Webhooks</a> adicione o endereço do seu servidor (por exemplo{' '}
            <C>https://a-sua-loja.co.mz/webhooks/wazapay</C>), escolha <C>payment.succeeded</C> e copie o segredo <C>whsec_…</C>.
          </P>
          <Code
            tabs={{
              node: `import express from 'express';
import { Webhook, SignatureVerificationError } from '@wazapay/sdk';

const app = express();

// O corpo CRU: a assinatura é sobre os bytes que chegaram.
app.post('/webhooks/wazapay', express.raw({ type: 'application/json' }), (req, res) => {
  let evento;
  try {
    evento = Webhook.verify(req.body, req.headers['wazapay-signature'], process.env.WAZAPAY_WEBHOOK_SECRET);
  } catch (erro) {
    if (erro instanceof SignatureVerificationError) return res.status(400).end();
    throw erro;
  }

  if (evento.eventType === 'payment.succeeded') {
    const { orderId } = evento.data.metadata;
    // Confira o valor (evento.data.amount) e dê a encomenda orderId como paga.
    // Guarde evento.id: o mesmo aviso pode chegar duas vezes.
  }
  res.status(200).end();
});`,
              php: `$corpo = file_get_contents('php://input');
$assinatura = $_SERVER['HTTP_WAZAPAY_SIGNATURE'] ?? '';

try {
    $evento = WazaPay\\Webhook::verify($corpo, $assinatura, getenv('WAZAPAY_WEBHOOK_SECRET'));
} catch (WazaPay\\Exception\\SignatureVerificationException $e) {
    http_response_code(400);
    exit;
}

if ($evento['eventType'] === 'payment.succeeded') {
    $orderId = $evento['data']['metadata']['orderId'];
    // Confira o valor ($evento['data']['amount']) e dê a encomenda como paga.
    // Guarde $evento['id']: o mesmo aviso pode chegar duas vezes.
}
http_response_code(200);`,
              go: `http.HandleFunc("/webhooks/wazapay", func(w http.ResponseWriter, r *http.Request) {
	body, _ := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20)) // o corpo CRU

	ev, err := wazapay.VerifyWebhook(body, r.Header.Get(wazapay.TimedSignatureHeader), os.Getenv("WAZAPAY_WEBHOOK_SECRET"), wazapay.DefaultWebhookTolerance)
	if err != nil {
		w.WriteHeader(http.StatusBadRequest)
		return
	}

	if ev.EventType == "payment.succeeded" {
		// ev.Data["metadata"] traz o orderId. Confira o valor (ev.Data["amount"])
		// e dê a encomenda como paga. Guarde ev.ID: o aviso pode chegar duas vezes.
	}
	w.WriteHeader(http.StatusOK)
})`,
            }}
          />
          <P>
            Para experimentar sem esperar por um pagamento, use <strong>Enviar teste</strong> na página dos webhooks: chega um <C>webhook.test</C> assinado da
            mesma forma. Os pormenores (e o código sem SDK) estão em <Link to="/docs/webhooks">Webhooks</Link>.
          </P>
        </Step>

        <Step title="Passar para produção">
          <P>
            Quando estiver pronto, crie uma chave <C>sk_live_</C> e um webhook no modo real (desligue o modo de teste no painel), e troque as duas
            variáveis de ambiente. Com um SDK o endereço vem da chave, por isso o código não muda; em HTTP direto troque também o endereço (
            <C>sandbox.wazapay.co.mz</C> → <C>api.wazapay.co.mz</C>). Veja a <Link to="/docs/producao">lista de verificação</Link>.
          </P>
        </Step>
      </Steps>

      <Next to="/docs/checkout">A página de pagamento em pormenor</Next>
    </>
  )
}
