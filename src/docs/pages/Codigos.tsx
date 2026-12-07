import { Link } from 'react-router-dom'
import { API, C, Callout, Code, Endpoint, H1, H2, Lead, Next, P } from '../kit'
import { OpFields, OpRef } from '../api'

export default function Codigos() {
  return (
    <>
      <H1 kicker="Receber pagamentos">Códigos de pagamento</H1>
      <Lead>Seis dígitos, para ditar ao balcão ou por telefone. O cliente escreve-os na app WazaPay e paga.</Lead>
      <Endpoint method="POST" path="/ledger/v1/payment-codes" />
      <P>
        Autenticação: chave <C>sk_</C> com o escopo <C>payments:write</C>. Todos os campos estão na{' '}
        <OpRef method="POST" path="/ledger/v1/payment-codes">referência</OpRef>.
      </P>

      <H2>Criar</H2>
      <Code lang="curl">{`curl ${API}/ledger/v1/payment-codes \\
  -H "Authorization: Bearer sk_test_…" \\
  -H "Content-Type: application/json" \\
  -d '{"amount": "150.00"}'`}</Code>
      <OpFields method="POST" path="/ledger/v1/payment-codes" />

      <Callout title="Vive horas">
        O campo <C>code</C> da resposta é o que dita ao cliente. Vale o prazo da plataforma, ou até <C>expiresAt</C>.
      </Callout>
      <H2>Saber que foi pago</H2>
      <P>
        O pagamento chega ao seu servidor por <Link to="/docs/webhooks">webhook</Link>: <C>payment.succeeded</C> traz a <C>metadata</C> que enviou. Guarde o{' '}
        <C>id</C> do evento: o mesmo pode chegar duas vezes.
      </P>
      <Next to="/docs/cobranca-directa">Cobrança directa</Next>
    </>
  )
}
