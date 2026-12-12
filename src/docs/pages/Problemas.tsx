import { Link } from 'react-router-dom'
import { C, H1, H2, Lead, Next, P, PANEL, Table } from '../kit'

export default function Problemas() {
  return (
    <>
      <H1 kicker="Para produção">Resolução de problemas</H1>
      <Lead>Os tropeços mais comuns de uma integração, pelo sintoma. Para a lista dos códigos, ver <Link to="/docs/erros">Erros</Link>.</Lead>

      <H2>Chaves e acesso</H2>
      <Table
        head={['Sintoma', 'Causa', 'O que fazer']}
        rows={[
          [<C>401 invalid_api_key</C>, 'A chave está mal copiada, foi revogada, ou o período de uma rotação acabou.', <>Confira o cabeçalho <C>Authorization: Bearer sk_…</C> e a chave no <a href={`${PANEL}/programadores`}>painel</a>.</>],
          [<C>401 missing_token</C>, <>Falta o cabeçalho <C>Authorization</C>.</>, 'Alguns proxies retiram-no: confirme que chega à saída do seu servidor.'],
          [<C>403 merchant_inactive</C>, <>Uma chave <C>sk_live_</C> num negócio que não está activo (por aprovar ou suspenso).</>, <>Use <C>sk_test_</C> enquanto o negócio não estiver activo.</>],
          [<C>403 INSUFFICIENT_SCOPE</C>, 'A chave não tem o escopo que a operação exige.', <>Uma <C>pk_</C> não escreve. Ver <Link to="/docs/autenticacao#escopos">Escopos</Link>.</>],
          [<><C>404</C> num objecto que existe</>, 'Foi criado no outro modo.', 'Um checkout de teste não existe para uma chave real, e vice-versa.'],
          [<C>409 MERCHANT_ACCOUNT_NOT_READY</C>, 'A conta de teste ainda está a ser criada.', 'Repita passado um minuto.'],
        ]}
      />

      <H2>Pagamentos</H2>
      <Table
        head={['Sintoma', 'Causa', 'O que fazer']}
        rows={[
          ['O pagamento fica pendente', 'O cliente ainda não confirmou no telemóvel, ou nunca vai confirmar.', <>Esperar pelo webhook. Em teste, o número <C>84 000 0003</C> simula isto.</>],
          [<C>409 PAYMENT_ALREADY_IN_PROGRESS</C>, 'Já há um pagamento em curso para essa cobrança.', 'Não cobrar outra vez nem cancelar: esperar pelo desfecho.'],
          [<C>409 CHECKOUT_ALREADY_PAID</C>, 'O checkout já foi pago.', 'Um checkout paga-se uma vez: crie outro para outra venda.'],
          ['Recebo o mesmo checkout para encomendas diferentes', 'A mesma chave idempotente foi usada em dois pedidos.', <>Uma chave por encomenda. Ver <Link to="/docs/idempotencia">Repetir sem cobrar duas vezes</Link>.</>],
          [<><C>400 VALIDATION_ERROR</C> no <C>amount</C></>, 'Mais de 2 casas decimais no texto, ou um número em vez de texto.', <>Ver <Link to="/docs/valores">Dinheiro e valores</Link>.</>],
          ['O valor do webhook parece 100 vezes maior', 'As unidades menores têm 4 casas, não 2.', 'Divida por 10 000.'],
          [<C>429 rate_limited</C>, 'Demasiados pedidos por minuto.', <>Espere o <C>Retry-After</C>. Ver <Link to="/docs/convencoes#limite-de-pedidos">Limite de pedidos</Link>.</>],
        ]}
      />

      <H2>Webhooks</H2>
      <P>
        Os sintomas e as causas estão em <Link to="/docs/entregas#se-a-verificacao-falha">Entregas e diagnóstico</Link>. Em resumo: verifique sobre os
        bytes crus, com o segredo do endereço e do modo certos, e acerte o relógio do servidor.
      </P>

      <H2>Perguntas frequentes</H2>
      <dl className="wd-faq">
        <dt>Preciso de um SDK?</dt>
        <dd>Não. A API é HTTP com JSON. Há SDKs oficiais para Node.js e PHP; para as outras linguagens há guias com a biblioteca padrão.</dd>
        <dt>Posso testar antes de o negócio ser aprovado?</dt>
        <dd>Não. As chaves, de teste e reais, emitem-se depois da aprovação. Com o negócio aprovado, as <C>sk_test_</C> deixam-no testar tudo sem mover dinheiro.</dd>
        <dt>O código muda entre teste e produção?</dt>
        <dd>Não. Mudam a chave e o segredo do webhook. Ver <Link to="/docs/producao">Ir para produção</Link>.</dd>
        <dt>Como sei que um pagamento entrou?</dt>
        <dd>Pelo webhook <C>payment.succeeded</C>, verificado no seu servidor. Nunca pelo regresso do cliente à sua página.</dd>
        <dt>Posso reembolsar só uma parte?</dt>
        <dd>Sim, várias vezes, até ao valor pago. Ver <Link to="/docs/reembolsos">Reembolsos</Link>.</dd>
        <dt>Um pagamento confirmado já está na minha conta bancária?</dt>
        <dd>Não. Está no saldo WazaPay do negócio. Ver <Link to="/docs/valores#seis-valores-que-nao-sao-o-mesmo">Dinheiro e valores</Link>.</dd>
        <dt>Como peço ajuda?</dt>
        <dd>
          <a href="mailto:apoio@wazapay.co.mz">apoio@wazapay.co.mz</a> ou +258 84 126 1430, com o <C>X-Request-Id</C> da resposta e a hora do pedido. Nunca
          envie a chave.
        </dd>
      </dl>
      <Next to="/referencia">Referência da API</Next>
    </>
  )
}
