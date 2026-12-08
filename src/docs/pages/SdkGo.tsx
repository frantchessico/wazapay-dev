import { Link } from 'react-router-dom'
import goCheckout from '../../../examples/go/checkout.go?raw'
import goWebhook from '../../../examples/go/webhook.go?raw'
import { C, Callout, Code, H1, H2, Lead, Next, P } from '../kit'

export default function SdkGo() {
  return (
    <>
      <H1 kicker="Bibliotecas">Go</H1>
      <Lead>
        A API é HTTP com JSON: em Go chega a biblioteca padrão. Este guia cria um checkout e verifica um webhook só com <C>net/http</C> e <C>crypto/hmac</C>.
      </Lead>
      <Callout title="Guia de integração">
        Não há um SDK oficial para Go. Estes exemplos são pedidos HTTP com a biblioteca padrão, não um pacote WazaPay.
      </Callout>

      <H2>Criar um checkout</H2>
      <Code lang="go" title="checkout.go">{goCheckout}</Code>
      <ul className="dx-list">
        <li>O cliente HTTP tem prazo (30 segundos) e o pedido leva um <C>context</C>, para o poder cancelar.</li>
        <li>Nenhum erro é ignorado: nem ao montar o corpo, nem ao criar o pedido, nem ao ler a resposta.</li>
        <li>Um erro da API vira um <C>erroAPI</C> com o código HTTP, o <C>error</C> e o <C>X-Request-Id</C>. Ver <Link to="/docs/erros">Erros</Link>.</li>
      </ul>
      <P>
        A <C>Idempotency-Key</C> deixa repetir o pedido depois de um erro de rede sem criar dois checkouts. Ver{' '}
        <Link to="/docs/idempotencia">Repetir sem cobrar duas vezes</Link>.
      </P>

      <H2>Verificar o webhook</H2>
      <P>
        O cabeçalho é <C>WazaPay-Signature: t=…,v1=…</C>. A assinatura <C>v1</C> é o HMAC-SHA256, em hexadecimal, de <C>{'<t>.<corpo cru>'}</C>, com o segredo{' '}
        <C>whsec_…</C> inteiro como chave.
      </P>
      <Code lang="go" title="webhook.go">{goWebhook}</Code>
      <ul className="dx-list">
        <li>O corpo é lido com limite (1 MiB): um pedido maior responde <C>413</C> sem ocupar memória.</li>
        <li>O servidor tem prazo para ler os cabeçalhos.</li>
        <li>Em <C>tratar</C>, deduplique pelo <C>id</C> com uma inserção única. Ver <Link to="/docs/webhooks#tratar-cada-evento-uma-vez">Tratar cada evento uma vez</Link>.</li>
      </ul>
      <P>Os dois ficheiros estão na pasta <C>examples/go</C> do portal, com testes (<C>go vet</C> e <C>go test</C>).</P>
      <Callout kind="warn" title="Responda 400, não 500, a uma assinatura errada">
        Um <C>500</C> faz a WazaPay repetir a entrega.
      </Callout>
      <P>
        Para gerar um cliente completo, use o <a href="/wazapay-v1.yaml" download>OpenAPI (wazapay-v1.yaml)</a> com o <C>openapi-generator</C>.
      </P>
      <Next to="/docs/webhooks">Receber eventos</Next>
    </>
  )
}
