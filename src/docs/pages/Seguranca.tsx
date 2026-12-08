import { Link } from 'react-router-dom'
import { C, Callout, H1, H2, Lead, Next, P, PANEL, Table } from '../kit'

export default function Seguranca() {
  return (
    <>
      <H1 kicker="Para produção">Segurança</H1>
      <Lead>O que proteger numa integração: as chaves, o endereço dos webhooks e a decisão de dar uma encomenda como paga.</Lead>

      <H2>As chaves</H2>
      <ul className="dx-list">
        <li>
          A chave secreta (<C>sk_</C>) vive só no servidor, numa variável de ambiente ou num cofre de segredos. Nunca no código, no repositório, numa app
          móvel nem no browser.
        </li>
        <li>Use uma chave por sistema (a loja, o ERP, o ambiente de testes): revogar uma não pára os outros.</li>
        <li>
          Nos registos, escreva só o início da chave. Não a envie por e-mail nem por chat, nem ao apoio: o apoio nunca pede a chave, pede o{' '}
          <C>X-Request-Id</C>.
        </li>
        <li>
          Se uma chave escapou, <Link to="/docs/autenticacao#rodar-ou-revogar-uma-chave">rode-a ou revogue-a</Link> no{' '}
          <a href={`${PANEL}/programadores`}>painel</a>.
        </li>
        <li>Todos os pedidos são <C>https</C>. Não desligue a verificação do certificado no seu cliente HTTP.</li>
      </ul>

      <H2>O browser</H2>
      <Table
        head={['No browser pode estar', 'No browser nunca']}
        rows={[
          [<>O <C>id</C> de um checkout e o <C>hostedUrl</C>.</>, <>Uma chave <C>sk_</C>.</>],
          [<>Uma chave <C>pk_</C>, que só lê o que já é público.</>, <>O segredo <C>whsec_</C> de um webhook.</>],
        ]}
      />
      <P>
        O checkout cria-se no seu servidor. O valor a cobrar decide-o o servidor, a partir da encomenda: nunca aceite o valor que o browser envia.
      </P>

      <H2>Os webhooks</H2>
      <ul className="dx-list">
        <li>
          <strong>Verifique a assinatura</strong> de cada aviso, sobre os bytes crus, com comparação em tempo constante. Sem isso, qualquer pessoa que
          conheça o endereço pode «pagar» uma encomenda.
        </li>
        <li>
          <strong>Recuse avisos velhos.</strong> O carimbo <C>t</C> está dentro da assinatura: recuse se tiver mais de 5 minutos. É o que impede alguém de
          reenviar um aviso antigo que capturou.
        </li>
        <li>
          <strong>Deduplique pelo <C>id</C></strong>, com uma operação atómica. O mesmo aviso pode chegar duas vezes, até ao mesmo tempo. Ver{' '}
          <Link to="/docs/webhooks#tratar-cada-evento-uma-vez">Tratar cada evento uma vez</Link>.
        </li>
        <li>
          <strong>Confira o valor.</strong> <C>data.amount</C> tem de ser o total da encomenda de <C>data.metadata</C>.
        </li>
        <li>Limite o tamanho do corpo que aceita ler e responda depressa.</li>
        <li>
          O segredo <C>whsec_</C> é de cada endereço e aparece uma vez. Para o trocar, ver{' '}
          <Link to="/docs/entregas#trocar-o-segredo-ou-o-endereco">Trocar o segredo</Link>.
        </li>
      </ul>
      <Callout kind="warn" title="O regresso do cliente não é prova">
        Nem o regresso ao <C>redirectUrl</C> nem o <C>onPaid</C> do botão confirmam um pagamento: são navegação, e qualquer pessoa os pode imitar. Só o
        webhook assinado, ou a consulta do estado feita pelo seu servidor.
      </Callout>

      <H2>Não cobrar duas vezes</H2>
      <P>
        Envie uma <Link to="/docs/idempotencia">chave idempotente</Link> em cada pedido que cria dinheiro, e trate <C>pending</C> como «a decorrer». Um
        pedido sem resposta pode ter sido feito.
      </P>

      <H2>Reportar um problema de segurança</H2>
      <P>
        Escreva para <a href="mailto:apoio@wazapay.co.mz">apoio@wazapay.co.mz</a> com o que encontrou e como reproduzir. Não inclua chaves nem dados de
        clientes.
      </P>
      <Next to="/docs/erros">Erros</Next>
    </>
  )
}
