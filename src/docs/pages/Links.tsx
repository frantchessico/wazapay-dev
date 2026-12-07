import { Link } from 'react-router-dom'
import { API, C, Callout, Code, Endpoint, H1, H2, Lead, Next, P } from '../kit'
import { OpFields, OpRef } from '../api'

export default function Links() {
  return (
    <>
      <H1 kicker="Receber pagamentos">Links de pagamento</H1>
      <Lead>Um link com valor fixo, para partilhar por WhatsApp ou SMS. Quem o abre paga na página da WazaPay, sem instalar nada.</Lead>
      <Endpoint method="POST" path="/ledger/v1/payment-links" />
      <P>
        Autenticação: chave <C>sk_</C> com o escopo <C>payments:write</C>. Todos os campos estão na{' '}
        <OpRef method="POST" path="/ledger/v1/payment-links">referência</OpRef>.
      </P>

      <H2>Criar</H2>
      <Code lang="curl">{`curl ${API}/ledger/v1/payment-links \\
  -H "Authorization: Bearer sk_test_…" \\
  -H "Content-Type: application/json" \\
  -d '{"amount": "150.00", "metadata": {"orderId": "ENC-881"}}'`}</Code>
      <OpFields method="POST" path="/ledger/v1/payment-links" />

      <Callout title="O link já vem assinado">
        O campo <C>url</C> da resposta é o link a partilhar. A assinatura é a credencial de quem o abre: conhecer o <C>slug</C> não chega para o resolver. Sem{' '}
        <C>expiresAt</C>, o link vale o prazo por omissão da plataforma.
      </Callout>
      <H2>Saber que foi pago</H2>
      <P>
        O pagamento chega ao seu servidor por <Link to="/docs/webhooks">webhook</Link>: <C>payment.succeeded</C> traz a <C>metadata</C> que enviou. Guarde o{' '}
        <C>id</C> do evento: o mesmo pode chegar duas vezes.
      </P>
      <Next to="/docs/qr">QR</Next>
    </>
  )
}
