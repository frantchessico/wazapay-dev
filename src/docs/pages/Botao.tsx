import { Link } from 'react-router-dom'
import { PAY, SANDBOX, C, Callout, Code, H1, H2, Lead, Next, P, Params } from '../kit'

export default function Botao() {
  return (
    <>
      <H1 kicker="Receber pagamentos">Botão no seu site</H1>
      <Lead>
        O <C>wazapay.js</C> põe um botão «Pagar com WazaPay» na sua página. No computador o pagamento abre numa janela por cima do seu site; no telemóvel abre
        na mesma página e volta ao seu <C>redirectUrl</C>.
      </Lead>

      <H2>Duas partes</H2>
      <P>
        O checkout cria-se <strong>no seu servidor</strong>, com a chave secreta (ver <Link to="/docs/checkout">Página de pagamento</Link>). O browser só recebe
        o <C>id</C> — a chave nunca sai do servidor.
      </P>
      <Code
        title="checkout.html"
        lang="html"
      >{`<script src="${PAY}/hosted/wazapay.js"></script>

<div id="pagar"></div>

<script>
  WazaPay.button('#pagar', {
    // Pede o checkout ao SEU servidor quando o cliente carrega no botão.
    checkoutId: () =>
      fetch('/api/checkout', { method: 'POST' })
        .then((r) => r.json())
        .then((r) => r.id),
    onPaid: (e) => { location.href = '/obrigado?checkout=' + e.checkoutId },
    onClose: () => { /* o cliente fechou a janela sem pagar */ },
  })
</script>`}</Code>
      <Code
        title="O seu servidor: /api/checkout"
        tabs={{
          node: `app.post('/api/checkout', async (req, res) => {
  const checkout = await wazapay.checkouts.create({
    title: 'Encomenda #1001',
    amount: Money.fromString('150.00'),
    redirectUrl: 'https://a-sua-loja.co.mz/obrigado',
    metadata: { orderId: '1001' },
  });
  res.json({ id: checkout.id });
});`,
          php: `// api/checkout.php
$checkout = $wazapay->checkouts->create([
    'title' => 'Encomenda #1001',
    'amount' => WazaPay\\Money::fromString('150.00'),
    'redirectUrl' => 'https://a-sua-loja.co.mz/obrigado',
    'metadata' => ['orderId' => '1001'],
]);
header('Content-Type: application/json');
echo json_encode(['id' => $checkout['id']]);`,
          curl: `curl ${SANDBOX}/v1/checkouts \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Encomenda #1001", "amount": "150.00", "metadata": {"orderId": "1001"}}'
# → devolva ao browser só o "id"`,
        }}
      />

      <H2>Opções</H2>
      <Params
        title="WazaPay.button(elemento, opções)"
        items={[
          { name: 'checkoutId', type: 'texto ou função', required: true, children: 'O id do checkout, ou uma função que o devolve (pode devolver uma Promise).' },
          { name: 'label', type: 'texto', children: 'O texto do botão. Por omissão «Pagar com WazaPay».' },
          { name: 'block', type: 'booleano', children: 'O botão ocupa a largura toda.' },
          { name: 'onPaid', type: 'função', children: 'Chamada quando o pagamento termina, com { checkoutId, paymentIntentId }. Serve para a página avançar.' },
          { name: 'onClose', type: 'função', children: 'Chamada quando o cliente fecha a janela sem pagar.' },
          { name: 'onError', type: 'função', children: 'Chamada se a função checkoutId falhar.' },
          { name: 'mode', type: "'popup' | 'redirect'", children: 'Força a janela ou a mesma página. Por omissão: janela no computador, mesma página no telemóvel.' },
        ]}
      />
      <P>
        Prefere o seu próprio botão? <C>WazaPay.open(checkoutId, {'{ onPaid, onClose }'})</C> abre o pagamento a partir de qualquer clique.
      </P>
      <Callout kind="warn" title="O onPaid não é a confirmação">
        É uma mensagem do browser — qualquer pessoa a pode imitar. Dê a encomenda como paga só com o <Link to="/docs/webhooks">webhook</Link> ou com a consulta do
        estado no seu servidor.
      </Callout>

      <Next to="/docs/webhooks">Confirmar com webhooks</Next>
    </>
  )
}
