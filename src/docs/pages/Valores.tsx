import { Link } from 'react-router-dom'
import { C, Callout, Code, H1, H2, Lead, Next, P, Response, Table } from '../kit'
import { OpRef } from '../api'

export default function Valores() {
  return (
    <>
      <H1 kicker="Começar">Dinheiro e valores</H1>
      <Lead>
        A WazaPay guarda dinheiro em números inteiros de <strong>unidades menores com 4 casas decimais</strong>: 1 MZN são 10 000 unidades. É por isso que um
        checkout de <C>"150.00"</C> volta como <C>1500000</C>.
      </Lead>

      <H2>As duas formas de escrever um valor</H2>
      <Table
        head={['Forma', 'Exemplo (150,00 MZN)', 'Onde']}
        rows={[
          ['Texto, em meticais', <C>"150.00"</C>, 'Nos pedidos de criação feitos com uma chave sk_: checkouts, cobranças, links, QR, códigos e cobrança directa.'],
          ['Objecto, em unidades menores', <C>{'{"amountMinorUnits": 1500000, "currency": "MZN"}'}</C>, 'Em qualquer pedido, e em todas as respostas e webhooks.'],
        ]}
      />
      <Code lang="curl" title="150,00 MZN, das duas formas">{`"amount": "150.00"
"amount": { "amountMinorUnits": 1500000, "currency": "MZN" }`}</Code>
      <ul className="dx-list">
        <li>
          O texto aceita até <strong>2 casas decimais</strong> (<C>"150"</C>, <C>"150.5"</C>, <C>"150.00"</C>). Com mais, a resposta é{' '}
          <C>400 VALIDATION_ERROR</C>: a API não arredonda por si.
        </li>
        <li>
          O objecto leva sempre um inteiro. Para converter: <C>unidades = meticais × 10 000</C>. Faça a conta com inteiros ou com o <C>Money</C> dos SDKs,
          nunca com números de vírgula flutuante.
        </li>
        <li>
          Um <Link to="/docs/reembolsos">reembolso</Link> pede o valor em objecto (ou um número inteiro de unidades menores). O texto <C>"40.00"</C> não é
          aceite nesse pedido.
        </li>
        <li>
          A única moeda é <C>MZN</C>. Outra responde <C>400 CURRENCY_NOT_SUPPORTED</C>.
        </li>
      </ul>
      <Callout kind="warn" title="1500000 não são 15 000 meticais">
        Quem vem de APIs com 2 casas lê <C>1500000</C> como cêntimos. Aqui são 4 casas: divida por 10 000.
      </Callout>

      <H2>Taxa e valor líquido</H2>
      <P>
        Cada pagamento traz três valores. A taxa é a do seu negócio, em pontos-base (<C>feeBps</C>: 150 são 1,5%), arredondada à unidade menor mais próxima.
      </P>
      <Response status="payment.succeeded · data">{`{
  "amount": { "amountMinorUnits": 1500000, "currency": "MZN" },
  "fee":    { "amountMinorUnits": 22500,   "currency": "MZN" },
  "net":    { "amountMinorUnits": 1477500, "currency": "MZN" },
  "feeBps": 150
}`}</Response>
      <P>
        <C>net = amount − fee</C>, sempre. No exemplo: o cliente pagou 150,00; a taxa foi 2,25; entraram 147,75 no saldo do negócio. Os valores são
        ilustrativos: a taxa real é a que vem no seu webhook.
      </P>

      <H2>Reembolsos parciais</H2>
      <P>
        Num reembolso, a taxa volta na mesma proporção do que se devolve. O reembolso diz quanto voltou ao cliente (<C>amount</C>), quanto da taxa a WazaPay
        devolveu (<C>feeRefund</C>) e quanto saiu do saldo do negócio (<C>merchantDebit = amount − feeRefund</C>).
      </P>
      <P>
        O pagamento guarda o total já devolvido em <C>refundedAmount</C> e o estado em <C>refundStatus</C>: <C>none</C>, <C>partially_refunded</C> ou{' '}
        <C>refunded</C>. Vários parciais somam-se até ao valor pago; o último devolve exactamente o que faltar da taxa.
      </P>

      <H2>Seis valores que não são o mesmo</H2>
      <Table
        head={['O quê', 'Onde o lê']}
        rows={[
          ['1. O que o cliente pagou', <><C>data.amount</C> do <C>payment.succeeded</C>.</>],
          ['2. A taxa da WazaPay', <><C>data.fee</C> (e <C>data.feeBps</C>).</>],
          ['3. O valor líquido do pagamento', <><C>data.net</C>.</>],
          ['4. O saldo do negócio', <><OpRef method="GET" path="/ledger/v1/merchants/{merchantId}/balance">GET …/balance</OpRef>: <C>available</C>, <C>pending</C> e <C>processing</C>. O líquido entra no saldo no mesmo lançamento do pagamento.</>],
          ['5. O que pode levantar', <><C>available</C>, a partir do mínimo em <C>payoutMinimum</C>.</>],
          ['6. O que chegou à sua conta', <>Só um levantamento concluído. Os levantamentos pede-os uma pessoa da equipa, no painel; lêem-se em <OpRef method="GET" path="/ledger/v1/merchants/{merchantId}/payouts">GET …/payouts</OpRef>.</>],
        ]}
      />
      <Callout kind="warn" title="Pago não é liquidado no banco">
        Um <C>payment.succeeded</C> diz que o dinheiro entrou no saldo WazaPay do negócio. Não diz que chegou a uma conta bancária: isso só acontece com um
        levantamento, e levantar para um banco responde <C>409 BANK_PAYOUTS_UNAVAILABLE</C> enquanto nenhum banco estiver ligado. Ver{' '}
        <Link to="/docs/saldo">Saldo e levantamentos</Link>.
      </Callout>

      <H2>Limites de valor</H2>
      <ul className="dx-list">
        <li>Um valor tem de ser maior do que zero.</li>
        <li>
          Pagamentos por carteira móvel (M-Pesa, e-Mola, mKesh) usam no máximo 2 casas decimais. A <Link to="/docs/cobranca-directa">cobrança directa</Link>{' '}
          tem mínimo e máximo por pedido: fora deles responde <C>422 AMOUNT_TOO_LOW</C> ou <C>422 AMOUNT_TOO_HIGH</C>.
        </li>
        <li>O seu negócio pode ter um limite por pagamento e por mês, definidos na verificação.</li>
      </ul>
      <Next to="/docs/testes">Modo de teste</Next>
    </>
  )
}
