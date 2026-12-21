import { Link } from 'react-router-dom'
import { C, Callout, Code, H1, H2, Lead, Next, P, PANEL, SANDBOX, Table } from '../kit'

export default function Testes() {
  return (
    <>
      <H1 kicker="Começar">Modo de teste</H1>
      <Lead>
        Com uma chave <C>sk_test_</C> tudo funciona como em produção — checkouts, páginas, webhooks, subscrições — numa área separada onde nenhum dinheiro se
        move. Integre e teste tudo antes de cobrar a sério.
      </Lead>

      <H2>Chaves de teste e chaves reais</H2>
      <Table
        head={['Chave', 'Para quê', 'Dinheiro']}
        rows={[
          [<C>sk_test_…</C>, 'O seu servidor, enquanto integra.', 'Nenhum: área de teste separada.'],
          [<C>sk_live_…</C>, 'O seu servidor, em produção.', 'Real.'],
          [<C>pk_…</C>, 'Leitura pública (raramente precisa).', 'Não escreve: não cobra nem reembolsa.'],
        ]}
      />
      <P>
        O endereço da API de teste é <C>{SANDBOX}</C> — é com ele que a sua chave <C>sk_test_</C> fala; produção é <C>api.wazapay.co.mz</C>. Cada host só
        aceita chaves do seu modo. Os objectos de um modo não existem no outro — um checkout de teste não se abre com uma chave real.
      </P>
      <P>
        No <a href={PANEL}>painel</a>, o interruptor <strong>Modo teste</strong> mostra os pagamentos, as chaves e os webhooks de cada modo. Os webhooks de teste
        são configurados com o modo de teste ligado.
      </P>

      <H2>Pagar em teste</H2>
      <P>
        Na página de pagamento de um checkout de teste aparece <strong>Modo teste</strong> e o pagamento por M-Pesa simulado. Os últimos quatro dígitos do
        número escolhem o que acontece:
      </P>
      <Table
        head={['Número', 'O que acontece']}
        rows={[
          [<C>84 000 0000</C>, <>Paga logo: <C>payment.succeeded</C>.</>],
          [<C>84 000 0006</C>, <>O cliente recusa no telemóvel: <C>payment.failed</C>.</>],
          [<C>84 000 0003</C>, 'Nunca responde: o pagamento fica pendente até expirar.'],
          [<C>84 000 0005</C>, 'A operadora confirma um valor diferente: o pagamento não é dado como pago.'],
          [<C>84 000 0007</C>, 'Saldo insuficiente na carteira móvel: recusado.'],
          [<C>84 000 0008</C>, 'Número inválido: recusado logo.'],
          [<C>84 000 0009</C>, 'Demora uns segundos e depois paga (para ver o «a aguardar»).'],
        ]}
      />
      <P>Qualquer outro final paga normalmente.</P>
      <Callout kind="tip" title="Pagar sem browser">
        Para testes automáticos, o mesmo pagamento faz-se por API, sem chave (é o que a página faz):
      </Callout>
      <Code lang="curl">{`curl ${SANDBOX}/v1/public/checkouts/<checkoutId>/pay \\
  -H "Content-Type: application/json" \\
  -d '{"provider": "mpesa", "msisdn": "258840000000", "idempotencyKey": "teste-1"}'`}</Code>

      <H2>Cartões de teste</H2>
      <P>Nas páginas de assinatura (e no processador de cartões de teste):</P>
      <Table
        head={['Número', 'O que acontece']}
        rows={[
          [<C>4242 4242 4242 4242</C>, 'Visa: paga, e o cartão fica guardado para as renovações.'],
          [<C>5555 5555 5555 4444</C>, 'Mastercard: paga.'],
          [<C>4000 0000 0000 0002</C>, 'Recusado.'],
        ]}
      />
      <P>Qualquer validade futura, qualquer CVC de 3 números e qualquer nome.</P>

      <H2>Webhooks em teste</H2>
      <P>
        Os webhooks de teste chegam ao seu endereço como os reais, assinados com o segredo do webhook de teste. Para um endereço no seu computador, use um túnel
        (por exemplo <C>cloudflared tunnel --url http://localhost:3000</C> ou <C>ngrok http 3000</C>) e registe o endereço <C>https</C> que ele lhe der — a
        WazaPay só envia para endereços <C>https</C> públicos.
      </P>
      <P>
        O botão <strong>Enviar teste</strong> em <a href={`${PANEL}/programadores/webhooks`}>Programadores › Webhooks</a> envia um <C>webhook.test</C> e mostra o
        que o seu servidor respondeu.
      </P>

      <Next to="/docs/checkout">Criar a página de pagamento</Next>
      <P>
        Pronto para cobrar a sério? Veja <Link to="/docs/producao">Ir para produção</Link>.
      </P>
    </>
  )
}
