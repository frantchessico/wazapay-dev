import { Link } from 'react-router-dom'
import { API, C, Callout, Code, H1, H2, Lead, Next, P, PANEL, Table } from '../kit'
import { OpRef } from '../api'

export default function Autenticacao() {
  return (
    <>
      <H1 kicker="Começar">Autenticação e chaves</H1>
      <Lead>
        Um servidor autentica-se com uma chave de API secreta, no cabeçalho <C>Authorization</C>. As chaves criam-se no{' '}
        <a href={`${PANEL}/programadores`}>painel, em Programadores</a>.
      </Lead>
      <Code lang="curl">{`curl ${API}/ledger/v1/checkouts \\
  -H "Authorization: Bearer sk_test_…"`}</Code>

      <H2>Os quatro prefixos</H2>
      <Table
        head={['Prefixo', 'Onde vive', 'Pode']}
        rows={[
          [<C>sk_live_</C>, 'no seu servidor', 'tudo, com dinheiro real'],
          [<C>sk_test_</C>, 'no seu servidor', 'tudo, contra a sandbox'],
          [<C>pk_live_</C>, 'no browser do cliente', 'só ler o que já é público'],
          [<C>pk_test_</C>, 'no browser do cliente', 'idem, na sandbox'],
        ]}
      />
      <Callout kind="warn" title="A chave secreta nunca vai para o browser">
        A publicável é feita para lá estar: chega sem os escopos de escrita, e por isso não move dinheiro nem lê saldos mesmo que seja copiada.
      </Callout>
      <P>
        Um negócio acabado de registar usa <C>sk_test_</C> de imediato; as chaves <C>live</C> só funcionam depois de o negócio ser verificado. Ver{' '}
        <Link to="/docs/testes">Modo de teste</Link>.
      </P>

      <H2>Escopos</H2>
      <P>
        Cada chave leva escopos; cada operação da <Link to="/referencia">referência</Link> diz o que exige. Sem o escopo, a resposta é{' '}
        <C>403 INSUFFICIENT_SCOPE</C>; com ele mas sobre uma conta que não é do negócio da chave, <C>403 FORBIDDEN</C>.
      </P>
      <Table
        head={['Escopo', 'Dá', 'sk_', 'pk_']}
        rows={[
          [<C>payments:read</C>, 'ler cobranças, depósitos, reembolsos, a loja', 'sim', 'não'],
          [<C>payments:write</C>, 'criar e cancelar cobranças, reembolsar, gerir a loja', 'sim', 'não'],
          [<C>webhooks:manage</C>, 'subscrições e histórico de entregas', 'sim', 'não'],
          [<C>settlement:read</C>, 'saldo, conta de liquidação e levantamentos', 'sim', 'não'],
          [<C>checkout:read</C>, 'ler o que já é público', 'sim', 'sim'],
        ]}
      />
      <P>
        <C>settlement:write</C> e <C>payouts:write</C> <strong>nunca</strong> são dados a chaves: mudar a conta de liquidação e levantar são de pessoas da
        equipa, com PIN e código.
      </P>

      <H2>Rodar uma chave</H2>
      <P>
        O token aparece uma única vez. Se o perder ou suspeitar que foi exposto, rode a chave no painel ou{' '}
        <OpRef method="POST" path="/merchants/v1/merchants/{merchantId}/api-keys/{keyId}/rotate">pela API</OpRef>: a antiga deixa de funcionar e recebe uma nova.
      </P>
      <Next to="/docs/testes">Modo de teste</Next>
    </>
  )
}
