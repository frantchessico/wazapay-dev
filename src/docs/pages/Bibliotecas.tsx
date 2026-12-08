import { Link } from 'react-router-dom'
import pyCheckout from '../../../examples/python/checkout.py?raw'
import { C, Callout, Code, H1, H2, H3, Lead, Next, P, PANEL, SITE, Table } from '../kit'
import { NODE_SDK, PHP_SDK, WOO_PLUGIN } from '../downloads'
import { LibGrid } from '../LibGrid'

export default function Bibliotecas() {
  return (
    <>
      <H1 kicker="Bibliotecas">Bibliotecas e plugins</H1>
      <Lead>
        A API é HTTP com JSON e funciona com qualquer linguagem. Para Node.js e PHP há SDKs oficiais, sem dependências; para WordPress, um plugin WooCommerce; e para Go, Next.js, NestJS, React e Angular, guias com o que já existe.
      </Lead>
      <LibGrid />
      <Table
        head={['', 'Corre', 'Usa a chave']}
        rows={[
          ['Node.js, PHP, Go, NestJS', 'no servidor', <><C>sk_</C> (secreta)</>],
          ['Next.js', 'no servidor', <><C>sk_</C>, em Server Actions e Route Handlers</>],
          ['React, Angular', 'no browser', <>nenhuma: o checkout cria-se no seu servidor</>],
          ['WooCommerce', 'no WordPress', <><C>sk_</C>, nas definições do plugin</>],
        ]}
      />

      <H2 id="oficiais">O que é oficial</H2>
      <Table
        head={['Linguagem', 'O que existe', 'Versão']}
        rows={[
          ['Node.js / TypeScript', <>SDK oficial <C>@wazapay/sdk</C></>, NODE_SDK.version],
          ['PHP', <>SDK oficial <C>wazapay-php</C></>, PHP_SDK.version],
          ['WordPress', 'Plugin oficial para WooCommerce', WOO_PLUGIN.version],
          ['Python', <>Sem SDK. Exemplos HTTP com a biblioteca padrão, <a href="#outras">abaixo</a>.</>, 'n/a'],
          ['Go', <>Sem SDK. <Link to="/docs/bibliotecas/go">Exemplos HTTP</Link> com a biblioteca padrão.</>, 'n/a'],
          ['Next.js, NestJS', 'Guias que usam o SDK de Node.js.', 'n/a'],
          ['React, Angular', 'Guias para o browser; o checkout cria-se no seu servidor.', 'n/a'],
        ]}
      />
      <P>
        Um SDK oficial trata por si a autenticação, a repetição com a mesma chave idempotente, os erros por classe e a verificação dos webhooks. Nas outras
        linguagens faz esses passos à mão, como nos exemplos. Os exemplos em Python e Go não são SDKs: são código seu, que copia e mantém.
      </P>

      <H2 id="woocommerce">WooCommerce</H2>
      <P>Sem programar: o plugin põe a WazaPay na finalização da compra e confirma as encomendas pelo webhook.</P>
      <ol className="dx-list">
        <li>
          Descarregue <a href={WOO_PLUGIN.file} download>wazapay-for-woocommerce.zip</a> (versão {WOO_PLUGIN.version}).
        </li>
        <li>
          No WordPress: <strong>Plugins › Adicionar novo › Carregar plugin</strong>, escolha o ficheiro e active.
        </li>
        <li>
          Em <strong>WooCommerce › Definições › Pagamentos › WazaPay</strong>, cole a chave <C>sk_test_</C> (e mais tarde a <C>sk_live_</C>).
        </li>
        <li>
          Registe o endereço de webhook que a página do plugin mostra em <a href={`${PANEL}/programadores/webhooks`}>Programadores › Webhooks</a>, com os eventos{' '}
          <C>payment.succeeded</C>, <C>payment.refunded</C>, <C>payment.failed</C> e <C>payment.expired</C>, e cole o segredo <C>whsec_</C> no plugin.
        </li>
      </ol>
      <P>A loja tem de estar em meticais (MZN). Os reembolsos feitos no WooCommerce vão à WazaPay.</P>

      <H2 id="node">Node.js</H2>
      <P>Node 18 ou mais recente, ESM e CommonJS, com tipos.</P>
      <Code lang="curl" title="Instalar">{`npm install ${SITE}${NODE_SDK.file}`}</Code>
      <Code title="servidor.js" lang="node">{`import { WazaPay, Money, Webhook } from '@wazapay/sdk';

const wazapay = new WazaPay(process.env.WAZAPAY_SECRET_KEY);

const checkout = await wazapay.checkouts.create({
  title: 'Encomenda #1001',
  amount: Money.fromString('150.00'),
  metadata: { orderId: '1001' },
});`}</Code>
      <P>
        O que o SDK faz por si: repete os pedidos sem resposta com a mesma chave idempotente, faz contas de dinheiro sem arredondamentos (<C>Money</C>),
        verifica os webhooks em tempo constante e avisa se usar uma chave secreta no browser.
      </P>

      <H2 id="php">PHP</H2>
      <P>PHP 8.1 ou mais recente, só com <C>ext-curl</C> e <C>ext-json</C> — funciona em alojamento partilhado.</P>
      <H3>Sem Composer</H3>
      <P>
        Descarregue <a href={PHP_SDK.file} download>wazapay-php-{PHP_SDK.version}.zip</a>, descompacte ao lado do seu código e:
      </P>
      <Code lang="php">{`require __DIR__ . '/wazapay-php/src/autoload.php';

$wazapay = new WazaPay\\Client(getenv('WAZAPAY_SECRET_KEY'));`}</Code>
      <H3>Com Composer</H3>
      <P>Acrescente ao seu <C>composer.json</C> e corra <C>composer update</C>:</P>
      <Code lang="node" title="composer.json">{`{
  "repositories": [
    {
      "type": "package",
      "package": {
        "name": "wazapay/wazapay-php",
        "version": "${PHP_SDK.version}",
        "dist": { "url": "${SITE}${PHP_SDK.file}", "type": "zip" },
        "autoload": { "psr-4": { "WazaPay\\\\": "src/" } }
      }
    }
  ],
  "require": { "wazapay/wazapay-php": "${PHP_SDK.version}" }
}`}</Code>
      <Callout title="npm e Packagist">
        Os SDKs ainda não estão publicados no npm nem no Packagist: instale-os a partir destes ficheiros, que são os mesmos pacotes.
      </Callout>

      <H2 id="outras">Outras linguagens</H2>
      <P>
        Python, Java, C#, Ruby: chame a API directamente. São pedidos HTTPS com <C>Authorization: Bearer sk_…</C> e JSON. O{' '}
        <a href="/wazapay-v1.yaml" download>
          OpenAPI (wazapay-v1.yaml)
        </a>{' '}
        descreve todos — pode gerar um cliente com o <C>openapi-generator</C> — e a <Link to="/docs/webhooks#verificar-a-assinatura-sem-sdk">verificação dos webhooks</Link>{' '}
        tem exemplo em Python.
      </P>
      <Code lang="python" title="checkout.py">{pyCheckout}</Code>
      <P>
        Este ficheiro e o verificador de webhooks em Python estão na pasta <C>examples/python</C> do portal, com testes automáticos.
      </P>
      <Next to="/referencia">Referência da API</Next>
    </>
  )
}
