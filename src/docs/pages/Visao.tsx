import { API, C, Callout, Card, Cards, Code, H1, H2, Lead, P, PANEL, Table } from '../kit'

export default function Visao() {
  return (
    <>
      <H1 kicker="Documentação">Receba pagamentos no seu site ou na sua app</H1>
      <Lead>
        Uma API para cobrar em Moçambique: o cliente paga com a app WazaPay, o cartão WazaPay ou M-Pesa, numa página nossa ou sem sair do seu site. Um pedido
        HTTP cria o pagamento; um webhook diz-lhe quando o dinheiro entrou.
      </Lead>

      <Code
        title="O primeiro pagamento"
        tabs={{
          curl: `curl ${API}/ledger/v1/checkouts \\
  -H "Authorization: Bearer sk_test_..." \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Camisola do Ferroviário", "amount": "150.00"}'`,
          node: `import { WazaPay, Money } from '@wazapay/sdk';

const wazapay = new WazaPay('sk_test_...');
const checkout = await wazapay.checkouts.create({
  title: 'Camisola do Ferroviário',
  amount: Money.fromString('150.00'),
});
// Mande o cliente para checkout.hostedUrl`,
          php: `$wazapay = new WazaPay\\Client('sk_test_...');
$checkout = $wazapay->checkouts->create([
    'title' => 'Camisola do Ferroviário',
    'amount' => WazaPay\\Money::fromString('150.00'),
]);
// Mande o cliente para $checkout['hostedUrl']`,
        }}
      />

      <H2>Por onde começar</H2>
      <Cards>
        <Card to="/docs/inicio-rapido" title="Início rápido" icon="bolt">
          Do zero ao primeiro pagamento de teste em 5 minutos, com curl, Node.js ou PHP.
        </Card>
        <Card to="/docs/botao" title="Botão no seu site" icon="code">
          Duas linhas de HTML e o cliente paga numa janela, sem sair da sua página.
        </Card>
        <Card to="/docs/webhooks" title="Webhooks" icon="bell">
          Confirme cada encomenda no seu servidor, com um aviso assinado.
        </Card>
        <Card to="/docs/subscricoes" title="Subscrições" icon="request">
          Planos mensais ou anuais: a WazaPay cobra, a sua app só dá acesso.
        </Card>
        <Card to="/docs/bibliotecas" title="WooCommerce e SDKs" icon="store">
          Plugin para WordPress, SDK para Node.js e PHP — ou só HTTP.
        </Card>
        <Card to="/referencia" title="Referência da API" icon="terminal">
          Cada pedido, com os parâmetros e a resposta.
        </Card>
      </Cards>

      <H2>Como funciona</H2>
      <Table
        head={['', 'O que acontece']}
        rows={[
          ['1. O seu servidor', <>cria um checkout com a chave secreta e recebe o <C>hostedUrl</C>.</>],
          ['2. O cliente', 'abre a página da WazaPay (ou a janela do botão) e paga com a app, o cartão ou M-Pesa.'],
          ['3. A WazaPay', <>envia o webhook <C>payment.succeeded</C> ao seu servidor, assinado, com a sua <C>metadata</C>.</>],
          ['4. O seu servidor', 'confere a assinatura e o valor e dá a encomenda como paga. O cliente volta ao seu site.'],
        ]}
      />

      <H2>O que precisa</H2>
      <P>
        Uma conta de negócio no painel <a href={PANEL}>WazaPay Negócios</a> (entra com o número de telemóvel). As chaves de teste existem logo, sem esperar pela
        verificação do negócio; as reais (<C>sk_live_</C>) ficam activas quando o negócio for verificado.
      </P>
      <Callout title="Endereço da API">
        Todos os pedidos vão para <C>{API}</C>. É a chave que escolhe o modo: <C>sk_test_</C> trabalha numa área de teste separada, onde nenhum dinheiro se move;{' '}
        <C>sk_live_</C> cobra a sério.
      </Callout>
    </>
  )
}
