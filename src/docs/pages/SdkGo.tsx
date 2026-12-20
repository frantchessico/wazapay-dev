import { Link } from 'react-router-dom'
import goCheckout from '../../../examples/go/checkout.go?raw'
import goWebhook from '../../../examples/go/webhook.go?raw'
import { C, Callout, Code, H1, H2, Lead, Next, P } from '../kit'

export default function SdkGo() {
  return (
    <>
      <H1 kicker="Bibliotecas">Go</H1>
      <Lead>
        SDK oficial para Go, só com a biblioteca padrão e sem dependências. Trata por si a autenticação, a repetição com a mesma chave idempotente, as contas
        de dinheiro e a verificação dos webhooks.
      </Lead>

      <H2 id="instalar">Instalar</H2>
      <P>Go 1.21 ou mais recente.</P>
      <Code lang="curl" title="Instalar">{`go get github.com/WazaPay/go-sdk`}</Code>

      <H2 id="cobrar">Criar um checkout</H2>
      <Code lang="go" title="main.go">{`import wazapay "github.com/WazaPay/go-sdk"

cli, err := wazapay.New(os.Getenv("WAZAPAY_SECRET_KEY"))
if err != nil {
	log.Fatal(err)
}

chk, err := cli.Checkouts.Create(ctx, wazapay.CreateCheckoutParams{
	Title:    "Encomenda #1001",
	Amount:   wazapay.MustMoneyFromString("150.00", "MZN"),
	Metadata: map[string]any{"orderId": "1001"},
})
if err != nil {
	log.Fatal(err)
}
fmt.Println(chk.HostedURL)`}</Code>
      <ul className="dx-list">
        <li>A chave decide o servidor: <C>sk_test_</C> em teste, <C>sk_live_</C> em produção — o mesmo <C>New</C>, sem configurar URL.</li>
        <li><C>Money</C> guarda o valor em unidades menores de 4 casas, sem arredondamentos. Ver <Link to="/docs/valores">Dinheiro e valores</Link>.</li>
        <li>
          Um erro da API vem tipado: <C>errors.Is(err, wazapay.ErrConflict)</C>, <C>wazapay.ErrValidation</C>, <C>wazapay.ErrRateLimit</C>… com o código, a
          mensagem e o <C>X-Request-Id</C>. Ver <Link to="/docs/erros">Erros</Link>.
        </li>
        <li>
          O SDK repete sozinho os pedidos sem resposta (rede, <C>429</C>, <C>5xx</C>) com a mesma <C>Idempotency-Key</C>, sem cobrar duas vezes. Ver{' '}
          <Link to="/docs/idempotencia">Repetir sem cobrar duas vezes</Link>.
        </li>
      </ul>

      <H2 id="webhook">Verificar o webhook</H2>
      <P>
        Passe o <strong>corpo cru</strong> (os bytes como chegaram) e o cabeçalho <C>WazaPay-Signature</C> a <C>VerifyWebhook</C>. Ele confere o HMAC em tempo
        constante e recusa um evento fora da janela de tolerância.
      </P>
      <Code lang="go" title="webhook.go">{`body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20))
if err != nil {
	http.Error(w, "corpo grande demais", http.StatusRequestEntityTooLarge)
	return
}

ev, err := wazapay.VerifyWebhook(body, r.Header.Get(wazapay.TimedSignatureHeader), secret, wazapay.DefaultWebhookTolerance)
if err != nil {
	http.Error(w, "assinatura inválida", http.StatusBadRequest)
	return
}

// ev.EventType e ev.Data — deduplique pelo ev.ID e responda 200.
w.WriteHeader(http.StatusOK)`}</Code>
      <Callout kind="warn" title="Responda 400, não 500, a uma assinatura errada">
        Um <C>500</C> faz a WazaPay repetir a entrega. Em <C>ev.ID</C>, deduplique com uma inserção única. Ver{' '}
        <Link to="/docs/webhooks#tratar-cada-evento-uma-vez">Tratar cada evento uma vez</Link>.
      </Callout>

      <H2 id="sem-sdk">Sem o SDK</H2>
      <P>
        Se preferir não acrescentar dependências, a API é HTTP com JSON e chega a biblioteca padrão. Estes dois ficheiros fazem o mesmo só com <C>net/http</C>{' '}
        e <C>crypto/hmac</C>, e estão na pasta <C>examples/go</C> do portal, com testes (<C>go vet</C> e <C>go test</C>).
      </P>
      <Code lang="go" title="checkout.go (sem SDK)">{goCheckout}</Code>
      <Code lang="go" title="webhook.go (sem SDK)">{goWebhook}</Code>
      <P>
        Para gerar um cliente a partir do contrato, use o <a href="/wazapay-v1.yaml" download>OpenAPI (wazapay-v1.yaml)</a> com o <C>openapi-generator</C>.
      </P>
      <Next to="/docs/webhooks">Receber eventos</Next>
    </>
  )
}
