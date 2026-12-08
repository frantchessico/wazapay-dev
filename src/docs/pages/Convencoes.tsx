import { Link } from 'react-router-dom'
import { API, C, Callout, Code, H1, H2, Lead, Next, P, Table } from '../kit'

export default function Convencoes() {
  return (
    <>
      <H1 kicker="Para produção">Convenções e limites</H1>
      <Lead>O que é igual em todos os pedidos: o endereço, os formatos, a paginação, os limites de pedidos e as versões.</Lead>

      <H2>Pedidos e respostas</H2>
      <ul className="dx-list">
        <li>O endereço é <C>{API}</C>, sempre em <C>https</C>. É a chave que escolhe entre teste e produção.</li>
        <li>O corpo é JSON (<C>Content-Type: application/json</C>), até 2 MiB.</li>
        <li>Uma resposta com sucesso é <C>{'{"success": true, "data": …}'}</C>. Os erros estão em <Link to="/docs/erros">Erros</Link>.</li>
        <li>Os ids são UUID. As datas são ISO 8601 em UTC (<C>2026-10-12T01:53:04.118Z</C>).</li>
        <li>O dinheiro está em <Link to="/docs/valores">Dinheiro e valores</Link>. A única moeda é <C>MZN</C>.</li>
        <li>Cada resposta traz o cabeçalho <C>X-Request-Id</C>. Guarde-o nos seus registos: é o que o apoio pede.</li>
      </ul>

      <H2 id="paginacao">Paginação</H2>
      <P>
        O histórico de pagamentos do negócio pagina por cursor. Peça com <C>limit</C> (50 por omissão, entre 1 e 200); se a resposta trouxer{' '}
        <C>nextCursor</C>, envie-o em <C>cursor</C> para a página seguinte. Sem <C>nextCursor</C>, acabou.
      </P>
      <Code lang="curl">{`curl "${API}/ledger/v1/merchants/{merchantId}/payments?status=succeeded&limit=100" \\
  -H "Authorization: Bearer sk_test_…"
# página seguinte: o mesmo pedido com &cursor=<nextCursor>`}</Code>
      <ul className="dx-list">
        <li>A ordem é fixa: do mais recente para o mais antigo. Não há parâmetro de ordenação.</li>
        <li>O cursor é opaco: não o construa nem o guarde para outro dia.</li>
        <li>
          O histórico de entregas de webhooks não tem cursor: aceita <C>limit</C> (até 200), <C>since</C>, <C>eventType</C> e <C>failedOnly</C>.
        </li>
        <li>Os filtros de cada lista estão na <Link to="/referencia">referência</Link> da operação.</li>
      </ul>

      <H2>Limite de pedidos</H2>
      <P>
        Os pedidos contam por negócio. Passado o limite, a resposta é <C>429</C> com <C>{'{"error": "rate_limited"}'}</C> e o cabeçalho{' '}
        <C>Retry-After</C>, em segundos.
      </P>
      <Table
        head={['Rotas', 'Por minuto', 'Rajada']}
        rows={[
          [<C>/ledger/v1/…</C>, '120', '60'],
          [<C>/merchants/v1/…</C>, '300', '40'],
        ]}
      />
      <ul className="dx-list">
        <li>Espere o que o <C>Retry-After</C> disser e repita, com a mesma <Link to="/docs/idempotencia">chave idempotente</Link>.</li>
        <li>Não há cabeçalhos com o que resta do limite.</li>
        <li>Estes são os valores de hoje e podem mudar. Para sincronizar muitos pagamentos, use os webhooks em vez de consultar um a um.</li>
      </ul>

      <H2>Metadata</H2>
      <P>
        <C>metadata</C> é um objecto seu, que volta em cada webhook do pagamento. Guarde nele referências (o id da encomenda, do cliente), não dados
        pessoais nem documentos: mantenha-o pequeno, com chaves e valores de texto.
      </P>

      <H2>Versões</H2>
      <ul className="dx-list">
        <li>A versão da API está no caminho: <C>/v1</C>.</li>
        <li>
          Os webhooks trazem <C>apiVersion</C> (hoje <C>2026-10-13</C>): a forma do corpo. Acrescentar campos não a muda; só muda se um campo deixar de
          existir ou mudar de sentido.
        </li>
        <li>
          Dentro da <C>v1</C>, as mudanças são acrescentos: campos, eventos e operações novos. Programe para ignorar o que não conhece.
        </li>
        <li>Cada mudança visível é publicada nas <Link to="/novidades">Novidades</Link>, com a data.</li>
      </ul>
      <Callout title="Leitores tolerantes">
        Não falhe por um campo novo numa resposta, nem por um <C>eventType</C> que não trata: responda <C>200</C> e ignore.
      </Callout>
      <Next to="/docs/seguranca">Segurança</Next>
    </>
  )
}
