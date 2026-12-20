import { Link } from 'react-router-dom'
import { C, Code, H1, H2, Lead, Next, P, Response, Table } from '../kit'

export default function Erros() {
  return (
    <>
      <H1 kicker="Para produção">Erros</H1>
      <Lead>
        Um erro responde com um código HTTP e um corpo JSON com <C>error</C>, um código estável para o seu programa. Programe contra o código HTTP e contra{' '}
        <C>error</C>; a <C>message</C> é para pessoas e pode mudar.
      </Lead>

      <H2>O formato</H2>
      <P>O corpo tem duas formas, conforme quem responde. O campo <C>error</C> existe sempre e é sempre texto.</P>
      <Response status="409 · da API">{`{
  "success": false,
  "error": "CHECKOUT_ALREADY_PAID",
  "message": "Este checkout já foi pago."
}`}</Response>
      <Response status="401 · da entrada da API">{`{
  "error": "invalid_api_key",
  "request_id": "1defe5b73cba9a897fe49c2ffeba809a"
}`}</Response>
      <ul className="dx-list">
        <li>
          Os erros de chave, de limite de pedidos e de serviço indisponível vêm da entrada da API: código em minúsculas, sem <C>success</C> nem{' '}
          <C>message</C>, com <C>request_id</C>.
        </li>
        <li>Os outros vêm em maiúsculas, com <C>success: false</C> e, quase sempre, <C>message</C>.</li>
        <li>Compare o código tal como está escrito nas tabelas abaixo, e trate um código que não conhece pelo código HTTP.</li>
      </ul>

      <H2 id="request-id">O identificador do pedido</H2>
      <P>
        Todas as respostas, com erro ou sem ele, trazem o cabeçalho <C>X-Request-Id</C>. Guarde-o nos seus registos e envie-o ao apoio: é por ele que se
        encontra o pedido. No corpo, só alguns erros o repetem (<C>request_id</C> ou <C>requestId</C>): leia sempre o cabeçalho.
      </P>

      <H2>Códigos HTTP</H2>
      <Table
        head={['HTTP', 'Quer dizer', 'O que fazer']}
        rows={[
          [<C>400</C>, 'Pedido inválido: falta um campo ou tem o formato errado.', 'Corrija o pedido; a mensagem diz o campo. Não repita igual.'],
          [<C>401</C>, 'Chave em falta, inválida ou revogada.', <>Confira o cabeçalho <C>Authorization: Bearer sk_…</C>.</>],
          [<C>402</C>, 'O pagamento por cartão foi recusado.', 'Mostre a recusa ao cliente.'],
          [<C>403</C>, 'A chave não pode fazer isto.', 'Confira o escopo, o negócio e o modo da chave.'],
          [<C>404</C>, 'Não existe, ou existe no outro modo (um checkout de teste com uma chave real).', 'Confira o id e o modo da chave.'],
          [<C>409</C>, 'Conflito com o estado actual.', 'Ver as tabelas abaixo. Não é uma avaria.'],
          [<C>422</C>, 'Pedido válido, mas não se pode fazer (por exemplo, reembolsar mais do que foi pago).', 'Mostre a razão ao utilizador.'],
          [<C>429</C>, 'Demasiados pedidos.', <>Espere os segundos do cabeçalho <C>Retry-After</C> e repita, com a mesma <C>Idempotency-Key</C>.</>],
          [<C>5xx</C>, 'Falha do nosso lado.', <>Repita com a mesma <C>Idempotency-Key</C>, com espera crescente.</>],
        ]}
      />

      <H2>Chave e permissões</H2>
      <Table
        head={['HTTP', 'error', 'Causa', 'Solução']}
        rows={[
          ['401', <C>missing_token</C>, <>O pedido chegou sem <C>Authorization</C>.</>, <>Envie <C>Authorization: Bearer sk_…</C>.</>],
          ['401', <C>invalid_api_key</C>, 'A chave não existe, está mal copiada ou foi revogada.', 'Confira a chave no painel; crie outra se foi revogada.'],
          ['403', <C>merchant_inactive</C>, <>Uma chave <C>live</C> num negócio que não está activo (por aprovar ou suspenso).</>, <>Use <C>sk_test_</C> enquanto o negócio não estiver activo.</>],
          ['403', <C>INSUFFICIENT_SCOPE</C>, <>A chave não tem o escopo da operação; a <C>message</C> diz qual.</>, <>Use a chave secreta. Uma <C>pk_</C> só lê.</>],
          ['403', <C>FORBIDDEN</C>, 'O objecto é de outro negócio.', 'Use a chave do negócio certo.'],
          ['403', <C>USER_CONTEXT_REQUIRED</C>, 'A operação é de uma pessoa da equipa (por exemplo, levantar).', 'Faça-a no painel.'],
          ['503', <C>merchant_auth_unavailable</C>, 'Não foi possível verificar a chave agora.', 'Repita daí a pouco.'],
        ]}
      />

      <H2>Validação</H2>
      <Table
        head={['HTTP', 'error', 'Causa', 'Solução']}
        rows={[
          ['400', <C>VALIDATION_ERROR</C>, <>Um campo em falta ou mal formado; a <C>message</C> diz qual.</>, 'Corrija o campo.'],
          ['400', <C>INVALID_ID</C>, 'O id no endereço não é um UUID.', 'Confira o id.'],
          ['400', <C>CURRENCY_NOT_SUPPORTED</C>, <>Moeda diferente de <C>MZN</C>.</>, <>Use <C>MZN</C>.</>],
          ['400', <C>IDEMPOTENCY_KEY_REQUIRED</C>, 'O pedido exige uma chave idempotente (por exemplo, um reembolso).', <>Envie <C>Idempotency-Key</C>.</>],
          ['400', <C>INVALID_REFUND_AMOUNT</C>, 'O valor do reembolso não é positivo ou vem noutra moeda.', 'Corrija o valor.'],
        ]}
      />

      <H2>Não encontrado</H2>
      <P>
        <C>404</C> com <C>PAYMENT_INTENT_NOT_FOUND</C>, <C>CHECKOUT_NOT_FOUND</C>, <C>DEPOSIT_NOT_FOUND</C> ou <C>DELIVERY_NOT_FOUND</C>. O id não existe, é
        de outro negócio, ou foi criado no outro modo.
      </P>

      <H2>Conflitos e idempotência</H2>
      <Table
        head={['HTTP', 'error', 'Causa', 'Solução']}
        rows={[
          ['409', <C>IDEMPOTENCY_KEY_REUSED</C>, 'A chave idempotente já serviu um pedido diferente (por exemplo, um reembolso de outro valor).', 'Use uma chave nova para um pedido novo.'],
          ['409', <C>PAYMENT_ALREADY_IN_PROGRESS</C>, 'Já há um pagamento à espera de confirmação no telemóvel do cliente.', 'Não cobre outra vez nem cancele: espere pelo webhook.'],
          ['409', <C>CHECKOUT_ALREADY_PAID</C>, 'O checkout já foi pago.', 'Crie outro para outra venda.'],
          ['409', <C>PAYMENT_INTENT_TERMINAL</C>, 'A cobrança já está paga ou falhada; não se pode cancelar.', 'Se está paga, reembolse.'],
          ['409', <C>PAYMENT_NOT_REFUNDABLE</C>, 'A cobrança não está paga.', 'Só se reembolsa um pagamento com sucesso.'],
          ['409', <C>REFUND_FAILED</C>, 'Um reembolso com esta chave já foi recusado.', 'Tente com outra chave idempotente.'],
          ['409', <C>MERCHANT_ACCOUNT_NOT_READY</C>, 'A conta de teste do negócio ainda está a ser criada.', 'Repita passado cerca de um minuto.'],
          ['409', <C>SUBSCRIPTION_SESSION_USED</C>, 'A sessão de assinatura já criou a sua subscrição.', 'Crie outra sessão.'],
          ['409', <C>OUT_OF_STOCK</C>, 'O produto da loja esgotou.', 'Reponha o stock ou retire o produto.'],
        ]}
      />

      <H2>Pagamentos recusados</H2>
      <Table
        head={['HTTP', 'error', 'Causa', 'Solução']}
        rows={[
          ['409', <C>DEPOSIT_FAILED</C>, 'A cobrança directa falhou: o cliente recusou, não tem saldo ou a operadora recusou.', 'Mostre a recusa; o cliente pode tentar outra vez.'],
          ['422', <C>PROVIDER_UNAVAILABLE</C>, 'A carteira móvel desse número não está disponível agora.', 'Tente mais tarde ou ofereça outro meio.'],
          ['422', <C>WRONG_PROVIDER</C>, 'O número não é da carteira indicada.', 'Confira o número e a operadora.'],
          ['422', <><C>AMOUNT_TOO_LOW</C> · <C>AMOUNT_TOO_HIGH</C></>, 'O valor está fora dos limites da cobrança directa.', 'Ajuste o valor.'],
          ['402', <C>CARD_CHARGE_DECLINED</C>, 'O cartão foi recusado.', 'O cliente usa outro meio.'],
          ['422', <C>REFUND_EXCEEDS_PAID_AMOUNT</C>, 'O reembolso pede mais do que falta devolver.', <>Leia <C>refundedAmount</C> e devolva só o que falta.</>],
          ['422', <C>MERCHANT_INSUFFICIENT_BALANCE</C>, 'O saldo do negócio não chega para o reembolso.', 'Espere por mais recebimentos.'],
          ['422', <C>REFUND_METHOD_NOT_SUPPORTED</C>, 'O meio com que se pagou não permite reembolso pela API.', <>Ver <Link to="/docs/reembolsos">Reembolsos</Link>.</>],
        ]}
      />
      <P>
        Um pagamento que o cliente recusa <strong>depois</strong> de criado não é um erro HTTP: chega como o evento <C>payment.failed</C>. Ver{' '}
        <Link to="/docs/ciclo-de-vida">O ciclo de vida de um pagamento</Link>.
      </P>

      <H2>Limite de pedidos e falhas</H2>
      <Table
        head={['HTTP', 'error', 'Causa', 'Solução']}
        rows={[
          ['429', <C>rate_limited</C>, 'Passou o limite de pedidos por minuto.', <>Espere o <C>Retry-After</C>. Ver <Link to="/docs/convencoes#limite-de-pedidos">Limite de pedidos</Link>.</>],
          ['500', <C>INTERNAL_ERROR</C>, 'Falha inesperada do nosso lado.', <>Repita com a mesma chave idempotente; se persistir, envie o <C>X-Request-Id</C> ao apoio.</>],
          ['502 · 503 · 504', '(vários)', 'Um serviço não respondeu a tempo.', 'Repita com espera crescente e a mesma chave idempotente.'],
        ]}
      />
      <P>
        Os códigos de cada operação estão na <Link to="/referencia">referência</Link>. Para tropeços por sintoma, ver{' '}
        <Link to="/docs/problemas">Resolução de problemas</Link>.
      </P>

      <H2>Nos SDKs</H2>
      <P>
        Em Node.js e PHP cada tipo de erro é uma classe, com o código em <C>errorCode</C>; em Go são sentinelas para <C>errors.Is</C> e um <C>*APIError</C> com o
        código em <C>Code</C>:
      </P>
      <Code
        tabs={{
          node: `import { ConflictError, ConnectionError, ApiError } from '@wazapay/sdk';

try {
  await wazapay.checkouts.create({ /* … */ });
} catch (erro) {
  if (erro instanceof ConflictError && erro.errorCode === 'PAYMENT_ALREADY_IN_PROGRESS') {
    // à espera do cliente — não é uma avaria
  } else if (erro instanceof ConnectionError) {
    // sem resposta: PODE ter sido feito. Repita com a MESMA idempotencyKey.
  } else if (erro instanceof ApiError) {
    console.error(erro.statusCode, erro.errorCode, erro.requestId);
  } else {
    throw erro;
  }
}`,
          php: `use WazaPay\\Exception\\{ApiException, ConflictException, ConnectionException};

try {
    $wazapay->checkouts->create([/* … */]);
} catch (ConflictException $e) {
    if ($e->errorCode === 'PAYMENT_ALREADY_IN_PROGRESS') { /* à espera do cliente */ }
} catch (ConnectionException $e) {
    // sem resposta: PODE ter sido feito. Repita com a MESMA idempotencyKey.
} catch (ApiException $e) {
    error_log($e->statusCode . ' ' . $e->errorCode);
}`,
          go: `import (
	"errors"
	wazapay "github.com/WazaPay/go-sdk"
)

_, err := cli.Checkouts.Create(ctx, wazapay.CreateCheckoutParams{ /* … */ })

var apiErr *wazapay.APIError
switch {
case errors.Is(err, wazapay.ErrConflict) && errors.As(err, &apiErr) && apiErr.Code == "PAYMENT_ALREADY_IN_PROGRESS":
	// à espera do cliente — não é uma avaria
case errors.Is(err, wazapay.ErrConnection):
	// sem resposta: PODE ter sido feito. Repita com a MESMA IdempotencyKey.
case errors.As(err, &apiErr):
	log.Println(apiErr.StatusCode, apiErr.Code, apiErr.RequestID)
}`,
        }}
      />
      <Next to="/docs/idempotencia">Repetir sem cobrar duas vezes</Next>
    </>
  )
}
