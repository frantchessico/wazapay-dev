import { Link } from 'react-router-dom'
import { API, C, Code, Endpoint, H1, H2, Lead, Next, P, Table } from '../kit'
import { OpFields, OpRef } from '../api'

export default function QR() {
  return (
    <>
      <H1 kicker="Receber pagamentos">QR</H1>
      <Lead>Um QR para o balcão ou para a factura: fica impresso e serve para sempre, ou leva o valor de uma venda.</Lead>
      <Endpoint method="POST" path="/ledger/v1/qr-codes" />
      <P>
        Autenticação: chave <C>sk_</C> com o escopo <C>payments:write</C>. Todos os campos estão na{' '}
        <OpRef method="POST" path="/ledger/v1/qr-codes">referência</OpRef>.
      </P>

      <H2>Criar</H2>
      <Code lang="curl">{`curl ${API}/ledger/v1/qr-codes \\
  -H "Authorization: Bearer sk_test_…" \\
  -H "Content-Type: application/json" \\
  -d '{"type": "dynamic", "amount": "150.00", "label": "Banca da Mafalala"}'`}</Code>
      <OpFields method="POST" path="/ledger/v1/qr-codes" />

      <Table
        head={['Tipo', 'Para quê']}
        rows={[
          [<C>static</C>, 'O QR impresso no balcão.'],
          [<C>dynamic</C>, 'Uma venda: a factura, o ecrã do POS.'],
        ]}
      />
      <P>
        O campo <C>payload</C> da resposta é o conteúdo a pôr no QR. Para o retirar de circulação,{' '}
        <OpRef method="POST" path="/ledger/v1/qr-codes/{id}/disable">desactive-o</OpRef>.
      </P>
      <H2>Saber que foi pago</H2>
      <P>
        O pagamento chega ao seu servidor por <Link to="/docs/webhooks">webhook</Link>: <C>payment.succeeded</C> traz a <C>metadata</C> que enviou. Guarde o{' '}
        <C>id</C> do evento: o mesmo pode chegar duas vezes.
      </P>
      <Next to="/docs/codigos">Códigos de pagamento</Next>
    </>
  )
}
