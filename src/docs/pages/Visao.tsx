import { Link } from 'react-router-dom'
import { API, SANDBOX, C, Callout, Card, Cards, Code, H1, H2, Lead, P, PANEL, Table } from '../kit'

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
          curl: `curl ${SANDBOX}/v1/checkouts \\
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
          go: `import wazapay "github.com/WazaPay/go-sdk"

cli, _ := wazapay.New("sk_test_...")
chk, _ := cli.Checkouts.Create(ctx, wazapay.CreateCheckoutParams{
	Title:  "Camisola do Ferroviário",
	Amount: wazapay.MustMoneyFromString("150.00", "MZN"),
})
// Mande o cliente para chk.HostedURL`,
        }}
      />

      <H2>Por onde começar</H2>
      <Cards>
        <Card to="/docs/inicio-rapido" title="Início rápido" icon="bolt">
          Do zero ao primeiro pagamento de teste em 5 minutos, com curl, Node.js ou PHP.
        </Card>
        <Card to="/docs/autenticacao" title="Autenticação e chaves" icon="lock">
          Obter, guardar, rodar e revogar chaves. Teste e produção.
        </Card>
        <Card to="/docs/valores" title="Dinheiro e valores" icon="card">
          Porque <C>"150.00"</C> volta como <C>1500000</C>, e o que é taxa, líquido e saldo.
        </Card>
      </Cards>

      <H2>Receber um pagamento</H2>
      <Cards>
        <Card to="/docs/ciclo-de-vida" title="Ciclo de vida" icon="request">
          Os estados de um pagamento, do checkout criado ao reembolso.
        </Card>
        <Card to="/docs/checkout" title="Página de pagamento" icon="link">
          Crie um checkout e mande o cliente para a página da WazaPay.
        </Card>
        <Card to="/docs/botao" title="Botão no seu site" icon="code">
          Duas linhas de HTML e o cliente paga numa janela, sem sair da sua página.
        </Card>
        <Card to="/docs/webhooks" title="Webhooks" icon="bell">
          Confirme cada encomenda no seu servidor, com um aviso assinado.
        </Card>
        <Card to="/docs/reembolsos" title="Reembolsos" icon="send">
          Devolver um pagamento, todo ou em parte.
        </Card>
        <Card to="/docs/subscricoes" title="Subscrições" icon="check">
          Planos mensais ou anuais: a WazaPay cobra, a sua app só dá acesso.
        </Card>
      </Cards>

      <H2>Antes de ir para produção</H2>
      <Cards>
        <Card to="/docs/erros" title="Erros" icon="bars">
          O formato, os códigos, as causas e o que fazer em cada um.
        </Card>
        <Card to="/docs/idempotencia" title="Repetir sem cobrar duas vezes" icon="copy">
          A chave idempotente e as suas regras.
        </Card>
        <Card to="/docs/seguranca" title="Segurança" icon="shield">
          Proteger as chaves, os webhooks e a confirmação de pagamento.
        </Card>
        <Card to="/docs/convencoes" title="Convenções e limites" icon="search">
          Paginação, limite de pedidos, metadata e versões.
        </Card>
        <Card to="/docs/producao" title="Ir para produção" icon="home">
          A lista do que verificar antes de usar <C>sk_live_</C>.
        </Card>
        <Card to="/docs/problemas" title="Resolução de problemas" icon="chat">
          Os tropeços comuns, pelo sintoma, e perguntas frequentes.
        </Card>
      </Cards>

      <H2>Bibliotecas e referência</H2>
      <Cards>
        <Card to="/docs/bibliotecas" title="SDKs e plugin" icon="store">
          SDK oficial para Node.js, PHP e Go; plugin para WooCommerce.
        </Card>
        <Card to="/docs/bibliotecas/go" title="Go, Python e outras" icon="terminal">
          SDK oficial para Go; Python e outras com exemplos HTTP testados.
        </Card>
        <Card to="/referencia" title="Referência da API" icon="download">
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
      <P>
        O fluxo completo, com os estados e o que fazer quando o pagamento falha ou expira, está em{' '}
        <Link to="/docs/ciclo-de-vida">O ciclo de vida de um pagamento</Link>.
      </P>
      <Table
        head={['Convenção', 'Em resumo']}
        rows={[
          ['Dinheiro', <>Texto em meticais (<C>"150.00"</C>) nos pedidos; unidades menores com 4 casas (<C>1500000</C>) nas respostas. <Link to="/docs/valores">Dinheiro e valores</Link></>],
          ['Erros', <>Um código HTTP e um <C>error</C> estável; o <C>X-Request-Id</C> identifica o pedido. <Link to="/docs/erros">Erros</Link></>],
          ['Confirmação', <>Só o webhook <C>payment.succeeded</C> confirma. Pago não é liquidado no banco.</>],
        ]}
      />

      <H2>O que precisa</H2>
      <P>
        Um negócio aprovado pela WazaPay: uma loja pessoal, pedida na app WazaPay, ou uma conta empresarial, aberta no painel{' '}
        <a href={PANEL}>WazaPay Negócios</a> (entra com o número de telemóvel). As chaves de teste e as reais (<C>sk_live_</C>) emitem-se depois da aprovação.
      </P>
      <Callout title="Endereço da API">
        Todos os pedidos vão para <C>{API}</C>. É a chave que escolhe o modo: <C>sk_test_</C> trabalha numa área de teste separada, onde nenhum dinheiro se move;{' '}
        <C>sk_live_</C> cobra a sério.
      </Callout>
    </>
  )
}
