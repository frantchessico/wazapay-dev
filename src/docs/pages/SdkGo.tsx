import { Link } from 'react-router-dom'
import { API, C, Callout, Code, H1, H2, Lead, Next, P } from '../kit'

export default function SdkGo() {
  return (
    <>
      <H1 kicker="Bibliotecas">Go</H1>
      <Lead>
        A API é HTTP com JSON: em Go chega a biblioteca padrão. Este guia cria um checkout e verifica um webhook só com <C>net/http</C> e <C>crypto/hmac</C>.
      </Lead>
      <Callout title="Guia de integração">
        Ainda não há um pacote WazaPay dedicado a Go. Este guia usa o que já existe e funciona hoje.
      </Callout>

      <H2>Criar um checkout</H2>
      <Code lang="go" title="checkout.go">{`package main

import (
    "bytes"
    "encoding/json"
    "fmt"
    "net/http"
    "os"
)

type resposta struct {
    Data struct {
        ID        string \`json:"id"\`
        HostedURL string \`json:"hostedUrl"\`
    } \`json:"data"\`
}

func criarCheckout(orderID string) (string, error) {
    corpo, _ := json.Marshal(map[string]any{
        "title":    "Camisola do Ferroviário",
        "amount":   "150.00",
        "metadata": map[string]string{"orderId": orderID},
    })
    req, _ := http.NewRequest("POST", "${API}/ledger/v1/checkouts", bytes.NewReader(corpo))
    req.Header.Set("Authorization", "Bearer "+os.Getenv("WAZAPAY_SECRET_KEY"))
    req.Header.Set("Content-Type", "application/json")
    req.Header.Set("Idempotency-Key", "encomenda-"+orderID)

    res, err := http.DefaultClient.Do(req)
    if err != nil {
        return "", err
    }
    defer res.Body.Close()
    if res.StatusCode >= 300 {
        return "", fmt.Errorf("wazapay: %s", res.Status)
    }
    var r resposta
    if err := json.NewDecoder(res.Body).Decode(&r); err != nil {
        return "", err
    }
    return r.Data.HostedURL, nil // mande o cliente para aqui
}`}</Code>
      <P>
        A <C>Idempotency-Key</C> deixa repetir o pedido depois de um erro de rede sem criar dois checkouts. Ver{' '}
        <Link to="/docs/idempotencia">Repetir sem cobrar duas vezes</Link>.
      </P>

      <H2>Verificar o webhook</H2>
      <P>
        O cabeçalho é <C>WazaPay-Signature: t=…,v1=…</C>. A assinatura <C>v1</C> é o HMAC-SHA256, em hexadecimal, de <C>{'<t>.<corpo cru>'}</C>, com o segredo{' '}
        <C>whsec_…</C> inteiro como chave.
      </P>
      <Code lang="go" title="webhook.go">{`package main

import (
    "crypto/hmac"
    "crypto/sha256"
    "encoding/hex"
    "io"
    "net/http"
    "os"
    "strconv"
    "strings"
    "time"
)

func assinaturaValida(corpo []byte, cabecalho, segredo string) bool {
    var t, v1 string
    for _, parte := range strings.Split(cabecalho, ",") {
        k, v, _ := strings.Cut(strings.TrimSpace(parte), "=")
        switch k {
        case "t":
            t = v
        case "v1":
            v1 = v
        }
    }
    ts, err := strconv.ParseInt(t, 10, 64)
    if err != nil {
        return false
    }
    if d := time.Now().Unix() - ts; d > 300 || d < -300 {
        return false // aviso com mais de 5 minutos
    }
    mac := hmac.New(sha256.New, []byte(segredo))
    mac.Write([]byte(t + "."))
    mac.Write(corpo)
    esperada := hex.EncodeToString(mac.Sum(nil))
    return hmac.Equal([]byte(esperada), []byte(v1))
}

func webhook(w http.ResponseWriter, r *http.Request) {
    corpo, _ := io.ReadAll(r.Body) // os bytes, antes de qualquer JSON
    if !assinaturaValida(corpo, r.Header.Get("WazaPay-Signature"), os.Getenv("WAZAPAY_WEBHOOK_SECRET")) {
        w.WriteHeader(http.StatusBadRequest)
        return
    }
    // descodifique o corpo, deduplique pelo "id" e trate o "eventType"
    w.WriteHeader(http.StatusOK)
}`}</Code>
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
