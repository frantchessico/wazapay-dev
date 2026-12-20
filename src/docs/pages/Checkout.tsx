import { Link } from 'react-router-dom'
import { API, C, Callout, Code, Endpoint, H1, H2, Lead, Next, P, Params, Response, Table } from '../kit'

export default function Checkout() {
  return (
    <>
      <H1 kicker="Receber pagamentos">Página de pagamento</H1>
      <Lead>
        Um checkout é um pagamento com uma página pronta: o seu servidor diz o quê e quanto, a WazaPay mostra a página com a sua marca e trata do pagamento — app
        WazaPay (com QR no computador), cartão WazaPay ou M-Pesa.
      </Lead>

      <H2>Criar o checkout</H2>
      <Endpoint method="POST" path="/ledger/v1/checkouts" />
      <Params
        items={[
          { name: 'title', type: 'texto', required: true, children: 'O que o cliente está a pagar. Aparece na página e no recibo.' },
          {
            name: 'amount',
            type: 'texto ou objecto',
            required: true,
            children: (
              <>
                O valor. Em texto, em meticais: <C>"150.00"</C>. Ou exacto, em unidades menores com 4 casas:{' '}
                <C>{'{"amountMinorUnits": 1500000, "currency": "MZN"}'}</C>.
              </>
            ),
          },
          { name: 'description', type: 'texto', children: 'Uma linha a mais por baixo do título.' },
          {
            name: 'redirectUrl',
            type: 'URL',
            children: 'Para onde o cliente volta depois de pagar. É só navegação: confirme o pagamento pelo webhook.',
          },
          {
            name: 'metadata',
            type: 'objecto',
            children: (
              <>
                Os seus dados (por exemplo <C>{'{"orderId": "1001"}'}</C>). Voltam em <C>data.metadata</C> de cada webhook deste pagamento.
              </>
            ),
          },
          {
            name: 'methods',
            type: 'lista',
            children: (
              <>
                Os meios aceites: <C>wallet</C>, <C>card</C>, <C>mobile_money</C>. Por omissão os três; a página mostra os que pagam no modo da chave.
              </>
            ),
          },
          {
            name: 'appearance',
            type: 'objecto',
            children: (
              <>
                Cores e estilo só deste checkout, por cima da aparência da loja (definida no painel em <strong>Aparência</strong>).
              </>
            ),
          },
          {
            name: 'Idempotency-Key',
            type: 'cabeçalho',
            children: (
              <>
                Uma chave sua, única por encomenda. Repetir o pedido com a mesma chave devolve o mesmo checkout em vez de criar outro. Ver{' '}
                <Link to="/docs/idempotencia">Repetir sem cobrar duas vezes</Link>.
              </>
            ),
          },
        ]}
      />
      <Code
        tabs={{
          curl: `curl ${API}/ledger/v1/checkouts \\
  -H "Authorization: Bearer $WAZAPAY_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: 7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13" \\
  -d '{
    "title": "Encomenda #1001",
    "description": "2 camisolas, tamanho M",
    "amount": "300.00",
    "redirectUrl": "https://a-sua-loja.co.mz/encomendas/1001",
    "metadata": { "orderId": "1001" }
  }'`,
          node: `const checkout = await wazapay.checkouts.create({
  title: 'Encomenda #1001',
  description: '2 camisolas, tamanho M',
  amount: Money.fromString('300.00'),
  redirectUrl: 'https://a-sua-loja.co.mz/encomendas/1001',
  metadata: { orderId: '1001' },
  idempotencyKey: '7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13',
});
res.redirect(303, checkout.hostedUrl);`,
          php: `$checkout = $wazapay->checkouts->create([
    'title' => 'Encomenda #1001',
    'description' => '2 camisolas, tamanho M',
    'amount' => WazaPay\\Money::fromString('300.00'),
    'redirectUrl' => 'https://a-sua-loja.co.mz/encomendas/1001',
    'metadata' => ['orderId' => '1001'],
    'idempotencyKey' => '7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13',
]);
header('Location: ' . $checkout['hostedUrl'], true, 303);`,
          go: `chk, _ := cli.Checkouts.Create(ctx, wazapay.CreateCheckoutParams{
	Title:          "Encomenda #1001",
	Description:    "2 camisolas, tamanho M",
	Amount:         wazapay.MustMoneyFromString("300.00", "MZN"),
	RedirectURL:    "https://a-sua-loja.co.mz/encomendas/1001",
	Metadata:       map[string]any{"orderId": "1001"},
	IdempotencyKey: "7f3c1a52-9d0e-4b6a-8c21-5e4f0a9b7d13",
})
http.Redirect(w, r, chk.HostedURL, http.StatusSeeOther)`,
        }}
      />
      <Response status="201 Created">{`{
  "success": true,
  "data": {
    "id": "93dd563d-f9f4-46c9-8ab3-0b8205a651cf",
    "ownerAccountId": "b80d8cb6-45a7-4b58-b42f-816c098190eb",
    "title": "Encomenda #1001",
    "description": "2 camisolas, tamanho M",
    "amount": { "amountMinorUnits": 3000000, "currency": "MZN" },
    "methods": ["wallet", "card", "mobile_money"],
    "redirectUrl": "https://a-sua-loja.co.mz/encomendas/1001",
    "metadata": { "orderId": "1001" },
    "paymentIntentId": "00bccc84-9521-4572-9bf9-017bb990bba1",
    "createdAt": "2026-10-12T01:52:10.411Z",
    "hostedUrl": "${API}/hosted/checkout/93dd563d-f9f4-46c9-8ab3-0b8205a651cf"
  }
}`}</Response>

      <H2>Prazo, desistência e cancelar</H2>
      <Table
        head={['Para', 'Como']}
        rows={[
          ['Dar um prazo', <>Envie <C>expiresAt</C> ao criar (entre um minuto e um ano). Passado o prazo, pagar responde <C>410 CHECKOUT_EXPIRED</C>, a cobrança expira sozinha e sai <C>payment.expired</C>.</>],
          ['Levar de volta quem desiste', <>Envie <C>cancelUrl</C>: a página mostra uma ligação para lá. <C>successUrl</C> é outro nome para <C>redirectUrl</C>.</>],
          ['Cancelar', <><C>POST /ledger/v1/checkouts/{'{id}'}/cancel</C>. Pagar depois responde <C>410 CHECKOUT_CANCELED</C>. Um checkout já pago não se cancela: faça um reembolso.</>],
          ['Saber em que ponto está', <>O campo <C>status</C> do checkout: <C>open</C>, <C>complete</C>, <C>expired</C> ou <C>canceled</C>.</>],
          ['Saber que métodos aceita', <><C>GET /ledger/v1/public/checkouts/{'{id}'}/methods</C> (sem chave) e <C>GET /ledger/v1/payment-methods</C> (todos, com o que cada um sabe fazer).</>],
        ]}
      />
      <Callout>
        O regresso do cliente à sua loja não prova o pagamento. Confirme sempre pelo webhook <C>payment.succeeded</C> ou pela API.
      </Callout>

      <H2>Mandar o cliente para a página</H2>
      <P>
        Redireccione para o <C>hostedUrl</C> (<C>303</C> depois de um <C>POST</C>), ou abra-o numa janela com o <Link to="/docs/botao">botão wazapay.js</Link>.
        A página funciona no telemóvel e no computador; no computador mostra também um QR para pagar com a app.
      </P>
      <P>
        Um checkout paga-se uma vez. Para vender a mesma coisa a muitas pessoas sem programar, use um <strong>link de pagamento</strong> ou um produto da loja no
        painel.
      </P>

      <H2>Saber se foi pago</H2>
      <P>Duas formas, ambas no seu servidor:</P>
      <Table
        head={['', 'Quando usar']}
        rows={[
          [
            <Link to="/docs/webhooks">Webhook payment.succeeded</Link>,
            'Sempre. Chega mesmo que o cliente feche o browser depois de pagar.',
          ],
          [
            <>
              <C>GET /ledger/v1/public/checkouts/{'{id}'}/status</C>
            </>,
            <>
              Para a página de «obrigado» mostrar o estado já: <C>pending</C>, <C>processing</C>, <C>succeeded</C> ou <C>failed</C>.
            </>,
          ],
        ]}
      />
      <Code
        tabs={{
          curl: `curl ${API}/ledger/v1/public/checkouts/93dd563d-f9f4-46c9-8ab3-0b8205a651cf/status`,
          node: `const { status } = await wazapay.checkouts.status(checkoutId);
if (status === 'succeeded') { /* … */ }`,
          php: `$estado = $wazapay->checkouts->status($checkoutId);
if ($estado['status'] === 'succeeded') { /* … */ }`,
          go: `st, _ := cli.Checkouts.Status(ctx, checkoutID, "")
if st.Status == "succeeded" { /* … */ }`,
        }}
      />
      <Response>{`{ "success": true, "data": { "checkoutId": "93dd563d-…", "status": "succeeded", "redirectUrl": "https://a-sua-loja.co.mz/encomendas/1001" } }`}</Response>
      <Callout kind="warn" title="Antes de despachar">
        Confira que o valor pago (<C>data.amount</C> do webhook) é o total da encomenda e que o <C>checkoutId</C> é o que guardou. Um aviso de 1 MT não paga uma
        encomenda de 5 000.
      </Callout>

      <Next to="/docs/botao">Pagar sem sair do seu site</Next>
    </>
  )
}
