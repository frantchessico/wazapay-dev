import { C, Code, H1, H2, Lead, Next, P, Response, Table } from '../kit'

export default function Erros() {
  return (
    <>
      <H1 kicker="Para produção">Erros</H1>
      <Lead>
        Um erro responde com um código HTTP e um corpo com <C>error</C>, um código estável para o seu programa, e <C>message</C>, um texto para pessoas que pode
        mudar.
      </Lead>
      <Response status="409 Conflict">{`{
  "success": false,
  "error": "CHECKOUT_ALREADY_PAID",
  "message": "Este checkout já foi pago."
}`}</Response>
      <P>
        Programe contra <C>error</C>. Quando pedir ajuda, envie também o <C>request_id</C> quando vier na resposta.
      </P>

      <H2>Códigos HTTP</H2>
      <Table
        head={['HTTP', 'Quer dizer', 'O que fazer']}
        rows={[
          [<C>400</C>, <>Pedido inválido (<C>VALIDATION_ERROR</C>): falta um campo ou tem o formato errado.</>, 'Corrija o pedido; a mensagem diz o campo.'],
          [<C>401</C>, 'Chave em falta, inválida ou revogada.', <>Confira o cabeçalho <C>Authorization: Bearer sk_…</C>.</>],
          [<C>403</C>, <>A chave não pode (<C>FORBIDDEN</C>, <C>INSUFFICIENT_SCOPE</C>): conta de outro negócio, ou uma <C>pk_</C> a escrever.</>, 'Use a chave secreta do negócio certo.'],
          [<C>404</C>, 'Não existe — ou existe noutro modo (um checkout de teste com uma chave real).', 'Confira o id e o modo da chave.'],
          [<C>409</C>, 'Conflito com o estado actual.', 'Ver a tabela abaixo. Não é uma avaria.'],
          [<C>422</C>, 'Pedido válido, mas não se pode fazer (por exemplo, reembolsar mais do que foi pago).', 'Mostre a razão ao utilizador.'],
          [<C>429</C>, 'Demasiados pedidos.', 'Espere e repita, com a mesma Idempotency-Key.'],
          [<C>5xx</C>, 'Falha do nosso lado.', 'Repita com a mesma Idempotency-Key, com espera crescente.'],
        ]}
      />

      <H2>Os que mais vai ver</H2>
      <Table
        head={['error', 'Porquê']}
        rows={[
          [<C>MERCHANT_ACCOUNT_NOT_READY</C>, 'A conta de teste do negócio ainda está a ser criada (cerca de um minuto depois de o negócio existir). Repita.'],
          [<C>PAYMENT_ALREADY_IN_PROGRESS</C>, 'Já há um pagamento à espera de confirmação no telemóvel do cliente. Não cobre outra vez: espere pelo webhook.'],
          [<C>CHECKOUT_ALREADY_PAID</C>, 'O checkout já foi pago. Crie outro para outra venda.'],
          [<C>OUT_OF_STOCK</C>, 'O produto da loja esgotou.'],
          [<C>SUBSCRIPTION_SESSION_USED</C>, 'A sessão de assinatura já criou a sua subscrição. Crie outra sessão.'],
          [<C>REFUND_EXCEEDS_PAID_AMOUNT</C>, 'O reembolso pede mais do que falta devolver.'],
          [<C>MERCHANT_INSUFFICIENT_BALANCE</C>, 'O saldo do negócio não chega para o reembolso.'],
        ]}
      />

      <H2>Nos SDKs</H2>
      <P>Cada tipo de erro é uma classe, com o código em <C>errorCode</C>:</P>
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
        }}
      />
      <Next to="/docs/idempotencia">Repetir sem cobrar duas vezes</Next>
    </>
  )
}
