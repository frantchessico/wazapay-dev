import { Link } from 'react-router-dom'
import { API, C, Callout, Code, Endpoint, H1, H2, Lead, Next, P } from '../kit'
import { OpFields, OpRef } from '../api'

export default function Cobranca() {
  return (
    <>
      <H1 kicker="Receber pagamentos">Cobrança directa</H1>
      <Lead>Empurra o pedido para um número M-Pesa, e-Mola ou mKesh. O cliente confirma no telemóvel com o PIN da carteira dele.</Lead>
      <Endpoint method="POST" path="/ledger/v1/deposits" />
      <P>
        Autenticação: chave <C>sk_</C> com o escopo <C>payments:write</C>. Todos os campos estão na{' '}
        <OpRef method="POST" path="/ledger/v1/deposits">referência</OpRef>.
      </P>

      <H2>Criar</H2>
      <Code lang="curl">{`curl ${API}/ledger/v1/deposits \\
  -H "Authorization: Bearer sk_test_…" \\
  -H "Content-Type: application/json" \\
  -d '{"amount": "150.00", "method": "mobile_money", "provider": "mpesa",
       "phoneNumber": "840000000", "idempotencyKey": "enc-881"}'`}</Code>
      <OpFields method="POST" path="/ledger/v1/deposits" />

      <Callout kind="warn" title="pending não é failed">
        O depósito nasce <C>pending</C>; o desfecho chega quando o cliente responder, ou quando ficar claro que não vai responder. Não repita a cobrança sem a
        mesma <C>idempotencyKey</C>.
      </Callout>
      <Callout title="Sem metadata">
        Para ligar o depósito ao seu sistema, guarde o <C>id</C> devolvido e a sua <C>idempotencyKey</C>.
      </Callout>

      <H2>Saber que foi pago</H2>
      <P>
        Receba o <Link to="/docs/eventos">evento</Link> <C>deposit.confirmed</C>, ou consulte{' '}
        <OpRef method="GET" path="/ledger/v1/deposits/{id}">o depósito</OpRef>. Em teste, os números do <Link to="/docs/testes">modo de teste</Link> escolhem o
        desfecho.
      </P>
      <Next to="/docs/reembolsos">Reembolsos</Next>
    </>
  )
}
