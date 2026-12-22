import { Link } from 'react-router-dom'
import { API, C, Callout, Code, H1, H2, Lead, Next, P, PANEL, SANDBOX, Table } from '../kit'
import { OpRef } from '../api'

export default function Autenticacao() {
  return (
    <>
      <H1 kicker="Começar">Autenticação e chaves</H1>
      <Lead>
        Um servidor autentica-se com uma chave de API secreta, no cabeçalho <C>Authorization</C>. As chaves criam-se no{' '}
        <a href={`${PANEL}/programadores`}>painel, em Programadores</a>.
      </Lead>
      <Code lang="curl">{`curl ${SANDBOX}/v1/checkouts \\
  -H "Authorization: Bearer sk_test_…"`}</Code>

      <H2>Os quatro prefixos</H2>
      <Table
        head={['Prefixo', 'Onde vive', 'Pode']}
        rows={[
          [<C>sk_live_</C>, 'no seu servidor', 'tudo, com dinheiro real'],
          [<C>sk_test_</C>, 'no seu servidor', 'tudo, em modo de teste'],
          [<C>pk_live_</C>, 'no browser do cliente', 'só ler o que já é público'],
          [<C>pk_test_</C>, 'no browser do cliente', 'o mesmo, em modo de teste'],
        ]}
      />
      <Callout kind="warn" title="A chave secreta nunca vai para o browser">
        A publicável é feita para lá estar: chega sem os escopos de escrita, e por isso não move dinheiro nem lê saldos mesmo que seja copiada.
      </Callout>
      <P>
        As chaves, de teste e <C>live</C>, emitem-se depois de o negócio ser aprovado. Ver{' '}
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

      <H2>Obter uma chave</H2>
      <ol className="dx-list">
        <li>
          Tenha um negócio aprovado: a <strong>loja pessoal</strong>, pedida na app WazaPay (Perfil › Receber pagamentos como loja), ou a{' '}
          <strong>conta empresarial</strong>, aberta no <a href={PANEL}>painel Commerce</a>. As chaves só existem depois da aprovação.
        </li>
        <li>Em <a href={`${PANEL}/programadores`}>Programadores</a>, crie uma chave e escolha o modo: teste ou real.</li>
        <li>Copie-a nesse momento: a chave aparece uma única vez. A WazaPay não a consegue mostrar de novo.</li>
      </ol>
      <P>
        As chaves criam-se, rodam-se e revogam-se com a sessão de uma pessoa da equipa, no painel. Uma chave de API não cria nem revoga outras chaves.
      </P>

      <H2>Teste e produção</H2>
      <P>
        Cada modo tem o seu endereço: as chaves de teste falam com <C>{SANDBOX}</C>, as reais com <C>{API}</C>. Cada host só aceita chaves do seu
        modo — uma <C>sk_test_</C> enviada ao endereço de produção é recusada com <C>wrong_mode_for_host</C>, e uma <C>sk_live_</C> no endereço de teste
        também. Os dois ambientes não se misturam: o que cria com <C>sk_test_</C> não existe para <C>sk_live_</C>, e os endereços de webhook e os seus
        segredos também são de cada modo.
      </P>
      <Table
        head={['', 'Teste', 'Produção']}
        rows={[
          ['Chave', <C>sk_test_…</C>, <C>sk_live_…</C>],
          ['Endereço', <C>{SANDBOX}</C>, <C>{API}</C>],
          ['Dinheiro', 'Nenhum se move', 'Real'],
          ['Disponível', 'Depois de o negócio ser aprovado', 'Depois de o negócio ser aprovado'],
        ]}
      />
      <P>
        As páginas de pagamento alojadas (o <C>hostedUrl</C> das respostas) e o <C>wazapay.js</C> saem do mesmo host das suas chamadas à API:{' '}
        <C>{SANDBOX}</C> em teste, <C>{API}</C> em produção. Para passar a produção
        trocam-se a chave, o endereço e o segredo do webhook; com um SDK o endereço vem da chave, por isso basta trocar a chave. A lista completa está em{' '}
        <Link to="/docs/producao">Ir para produção</Link>.
      </P>

      <H2>Guardar a chave</H2>
      <ul className="dx-list">
        <li>Numa variável de ambiente ou num cofre de segredos do servidor. Nunca no código nem no repositório.</li>
        <li>Nunca numa app móvel nem no browser: o que lá está pode ser lido por qualquer pessoa.</li>
        <li>Uma chave por sistema, para poder revogar uma sem parar os outros.</li>
      </ul>

      <H2>Rodar ou revogar uma chave</H2>
      <Table
        head={['', 'O que acontece', 'Quando usar']}
        rows={[
          ['Rodar', 'Recebe uma chave nova. A antiga continua a funcionar durante um período de transição: 24 horas por omissão, 7 dias no máximo.', 'Troca de rotina: instale a nova em todos os servidores dentro do período.'],
          ['Revogar', 'A chave deixa de funcionar. Pode levar até cerca de meio minuto a ser recusada em todo o lado.', 'A chave foi exposta: revogue e crie outra.'],
        ]}
      />
      <P>
        Uma chave real só se cria ou roda num negócio activo (<C>409 merchant_not_active</C>). A operação está na referência:{' '}
        <OpRef method="POST" path="/merchants/v1/merchants/{merchantId}/api-keys/{keyId}/rotate">rodar uma chave</OpRef>.
      </P>

      <H2>Erros de autenticação</H2>
      <Table
        head={['Resposta', 'Causa']}
        rows={[
          [<C>401 missing_token</C>, <>Falta o cabeçalho <C>Authorization</C>.</>],
          [<C>401 invalid_api_key</C>, 'A chave não existe, está mal copiada ou foi revogada.'],
          [<C>403 merchant_inactive</C>, 'Chave real num negócio que não está activo (por aprovar ou suspenso).'],
          [<C>403 INSUFFICIENT_SCOPE</C>, 'A chave não tem o escopo da operação.'],
          [<C>403 FORBIDDEN</C>, 'O objecto é de outro negócio.'],
        ]}
      />
      <P>
        Todos os códigos em <Link to="/docs/erros">Erros</Link>; boas práticas em <Link to="/docs/seguranca">Segurança</Link>.
      </P>
      <Next to="/docs/valores">Dinheiro e valores</Next>
    </>
  )
}
