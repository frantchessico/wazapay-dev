# Changelog público

O que mudou para quem integra. Uma entrada por mudança visível, na mesma
alteração que a introduziu — a política está em
[`politica-de-versionamento.md`](./politica-de-versionamento.md) e o travão
que confere as versões é `scripts/validate-changelog.sh`.

Cada secção tem a versão mais recente primeiro. Tipos de entrada: **Adicionado**,
**Alterado**, **Retirado** (com a data e o substituto), **Segurança**
(actualização não opcional).

---

## API v1

### 1.13 — 2026-12-21

- **Adicionado** — caminho limpo `/v1/...` para toda a API. O mesmo endpoint
  que vivia em `/ledger/v1/...` responde agora também em `/v1/...` — por
  exemplo `POST /v1/merchants/{merchantId}/transfers` em vez de
  `POST /ledger/v1/merchants/{merchantId}/transfers`. O `/ledger` era o nome
  do serviço interno a vazar para o URL; deixa de aparecer. O antigo
  `/ledger/v1/...` continua a funcionar tal como estava, por isso não há nada
  a mudar em integrações já em uso — só os exemplos, os SDKs e esta referência
  é que passam a `/v1`.

### 1.12 — 2026-12-13

- **Retirado** — `POST /merchants/v1/merchants` responde
  `410 merchant_create_retired` e não cria nada. Substituto: um negócio nasce
  como **loja pessoal** (quem vende em nome próprio, pedida na app WazaPay em
  Perfil → Receber pagamentos como loja) ou como **conta empresarial** (Lda,
  SA, EI, sociedade unipessoal, associação, aberta no painel Commerce), as
  duas aprovadas pela WazaPay. A retirada foi imediata, por decisão da
  WazaPay, sem o aviso prévio de 180 dias da política de versões: a rota
  criava negócios fora das regras de abertura.
- **Alterado** — as chaves de teste deixam de existir antes da aprovação: as
  `sk_test_` e as `sk_live_` emitem-se depois de o negócio ser aprovado, com
  as contas `operating` (real e de teste) já criadas. Os negócios que já
  existem ficam como estão.
- **Adicionado** — na referência, `GET /merchants/v1/me` (os seus negócios e o
  seu papel em cada um) e `GET /merchants/v1/merchants/{merchantId}/accounts`
  (as contas do negócio, com `accountId` e `testAccountId`).

### 1.11 — 2026-12-08

- **Adicionado** — `lifecycleStatus` em cada reembolso: `requires_approval`,
  `processing`, `requires_review`, `succeeded`, `canceled`, `failed`. O
  `status` (`pending`, `succeeded`, `failed`) não muda.
- **Adicionado** — política de reembolsos do negócio
  (`GET`/`PUT /ledger/v1/merchants/{merchantId}/refund-policy`): motivo
  obrigatório e limiar de aprovação. Sem política, nada muda.
- **Adicionado** — com limiar, um reembolso desse valor ou mais responde `202`
  e espera outra pessoa: `POST /ledger/v1/refunds/{id}/approve` e
  `POST /ledger/v1/refunds/{id}/cancel`. Com motivo obrigatório, um pedido
  sem `reason` responde `400 REFUND_REASON_REQUIRED`.
- **Adicionado** — filtros `requires_approval` e `requires_review` nas listas
  de reembolsos.
- **Alterado** — um reembolso por carteira móvel em que a operadora devolve um
  valor diferente do pedido passa a `requires_review` em vez de ficar
  `pending` sem fim.
- **Alterado** — reembolsar e cancelar uma cobrança pedem, a uma pessoa da
  equipa, um papel que mexe em pagamentos; com o papel «ver apenas» respondem
  `403`.

### 1.10 — 2026-12-08

- **Adicionado** — resumo e análise dos pagamentos de um período
  (`GET /ledger/v1/payment-intents/summary` e
  `/merchants/{merchantId}/payments/summary`): totais por estado, volume,
  taxas, líquido, reembolsado, ticket médio, taxa de sucesso, volume por
  método e evolução por dia.
- **Adicionado** — exportação dos pagamentos em CSV com os filtros da lista
  (`GET /ledger/v1/payment-intents/export` e
  `/merchants/{merchantId}/payments/export`), até 10 000 linhas.

### 1.9 — 2026-12-08

- **Adicionado** — prazo num checkout: `expiresAt` ao criar. Passado o prazo,
  pagar responde `410 CHECKOUT_EXPIRED`, a cobrança por pagar expira sozinha
  e sai `payment.expired`. Sem `expiresAt` nada muda.
- **Adicionado** — `cancelUrl` (para onde vai quem desiste) e `successUrl`
  (outro nome para `redirectUrl`) num checkout. O regresso do cliente não
  prova o pagamento: confirme sempre pelo webhook ou pela API.
- **Adicionado** — `POST /ledger/v1/checkouts/{id}/cancel` (pagar depois
  responde `410 CHECKOUT_CANCELED`) e `status` (`open`, `complete`,
  `expired`, `canceled`) em cada checkout.
- **Adicionado** — `GET /ledger/v1/payment-methods` e
  `GET /ledger/v1/public/checkouts/{id}/methods`: os métodos de pagamento, os
  operadores de cada um, se estão ligados e o que sabem fazer.

### 1.8 — 2026-12-08

- **Adicionado** — eventos `payment.created`, `payment.processing`,
  `payment.canceled` e `payment.partially_refunded`. São eventos a mais: um
  cancelamento continua a mandar `payment.failed` (com `reason: canceled`) e
  um reembolso parcial continua a mandar `payment.refunded` (com
  `refundStatus: partially_refunded`). Só os recebe quem os subscrever.
- **Adicionado** — `POST /ledger/v1/webhook-subscriptions/{id}/rotate-secret`:
  roda o segredo de assinatura sem perder avisos. Durante `overlapHours` (24
  por omissão, até 72) o cabeçalho `WazaPay-Signature` leva uma assinatura por
  cada segredo.
- **Adicionado** — `status` (`delivered`, `retrying`, `exhausted`), `attempts`
  e `nextRetryAt` em cada entrega, o filtro `status` no histórico, e
  `GET …/deliveries/{deliveryId}/attempts` com cada tentativa.
- **Adicionado** — `GET /ledger/v1/refunds` e `GET /ledger/v1/refunds/{id}`
  com a chave do negócio.

### 1.7 — 2026-12-08

- **Adicionado** — `externalReference` (a sua referência) e `customerRef` (o
  seu cliente) nas cobranças, ao criar e ao ler.
- **Adicionado** — `GET /ledger/v1/payment-intents`: a lista das cobranças do
  negócio pela chave, com os filtros `status`, `q`, `from`, `to`,
  `externalReference`, `customerRef`, `method`, `minAmount` e `maxAmount`. Os
  mesmos filtros valem em `/ledger/v1/merchants/{merchantId}/payments`.
- **Adicionado** — `POST /ledger/v1/payment-intents/{id}/cancel`, com `reason`
  opcional. O `PATCH {"status": "failed"}` continua a funcionar.
- **Adicionado** — `GET /ledger/v1/payment-intents/{id}/events`: o histórico
  imutável dos estados de uma cobrança (estado anterior, novo, quando, origem,
  motivo e o `X-Request-Id` do pedido). O detalhe de um pagamento
  (`/merchants/{merchantId}/payments/{id}`) passa a trazê-lo em `events`.
- **Adicionado** — `lifecycleStatus` nas cobranças: o `status` na linguagem
  `requires_payment_method` / `requires_confirmation` / `requires_action` /
  `processing` / `succeeded` / `canceled` / `failed`. O `status` não muda.
- **Segurança** — uma cobrança `succeeded` já não pode ser tirada desse
  estado por uma escrita atrasada (um cancelamento em corrida com o
  pagamento): a base de dados recusa-a.

### 1.6 — 2026-12-08

- **Adicionado** — planos de subscrição pela API, com a chave do negócio:
  `POST`, `GET` (com filtros `status`, `currency`, `interval` e páginas por
  `cursor`), `GET /{id}`, `PATCH /{id}`, `POST /{id}/archive` (ou `DELETE`) e
  `GET /{id}/versions` em `/ledger/v1/subscription-plans`. São os mesmos
  planos do painel.
- **Adicionado** — ciclo diário (`interval: day`) e ciclo «a cada N»
  (`intervalCount`: `week` × 2 = de duas em duas semanas; um ciclo não passa
  de um ano). Os planos e as subscrições passam a trazer `intervalCount`.
- **Adicionado** — `metadata` e `idempotencyKey` nos planos criados pela API, e
  o histórico das condições de cada plano (`/versions`): quem mudou o quê e
  quando.
- **Alterado** — arquivar um plano pela API não exige cancelar quem já
  assinou: o plano deixa de aceitar subscrições novas e as existentes
  continuam. (A rota do painel, `DELETE /v1/merchants/{merchantId}/plans/{id}`,
  mantém a regra antiga: `409 PLAN_HAS_SUBSCRIBERS`.)

### 1.5 — 2026-10-12

- **Alterado** — com uma chave `sk_`, cobrar já não pede ids internos:
  `ownerAccountId`, `receiverAccountId` e `accountId` passam a opcionais
  (o servidor usa a conta operacional do negócio no modo da chave, ou responde
  `409 MERCHANT_ACCOUNT_NOT_READY` enquanto a conta de teste é criada). O
  mesmo para `ownerAccountId` nas rotas de webhooks (`GET`, `DELETE`,
  `/test`, o histórico de entregas).
- **Alterado** — `idempotencyKey` passa a opcional com uma chave `sk_` (gera-se
  uma); envie a sua para poder repetir sem cobrar duas vezes. `methods` de um
  checkout passa a opcional (`wallet`, `card`, `mobile_money`).
- **Adicionado** — `amount` em texto, nas unidades principais: `"150.00"` é
  `{"amountMinorUnits": 1500000, "currency": "MZN"}`.
- **Alterado** — as subscrições pagam-se com a WazaPay ou com cartão
  Visa/Mastercard (guardado no PSP; as renovações cobram-se sozinhas, sem o
  cliente). M-Pesa, e-Mola e mKesh deixam de abrir subscrições novas
  (`400`): pedem confirmação no telemóvel em cada cobrança. As subscrições
  já existentes com carteira móvel continuam a renovar como até aqui.
- **Alterado** — o dinheiro de um negócio levanta-se só para a carteira
  WazaPay do dono, na hora. Levantar para um banco, juntar a conta bancária e
  o levantamento automático semanal respondem `409 BANK_PAYOUTS_UNAVAILABLE`
  enquanto nenhum banco estiver ligado.
- **Adicionado** — a subscrição traz `card` (`brand`, `last4`) quando se paga
  com cartão; a página pública de um plano diz os meios em `paymentMethods`.
- **Alterado** — `GET /v1/subscriptions` com uma chave `sk_` (ou com
  `customerRef`) devolve as subscrições de todos os planos, também os SaaS;
  antes, sem `kind=all`, só as dos planos normais.

### 1.4 — 2026-10-11

- **Adicionado** — subscrições para a app do integrador:
  `POST /v1/subscription-checkouts` cria a sessão de assinatura de um plano,
  com o id do cliente na sua app (`customerRef`), `metadata`, os dados para
  preencher a página e `successUrl`/`cancelUrl`; responde com o `url` da
  página. A sessão vale 24 horas e cria uma só subscrição (um segundo uso
  responde `409 SUBSCRIPTION_SESSION_USED`). Também com o negócio no caminho
  (`/v1/merchants/{merchantId}/subscription-checkouts`).
- **Adicionado** — `GET /v1/subscriptions` (com `customerRef`, `kind=all`),
  `GET /v1/subscriptions/{id}` e `POST /v1/subscriptions/{id}/{action}`
  (`portal-session`, `cancel`, `pause`, `resume`, `change-plan`, …), com o
  negócio da chave `sk_`.
- **Adicionado** — os eventos `subscription.*` e a subscrição levam
  `customerRef` e `metadata` quando vieram de uma sessão.
- **Adicionado** — `POST /v1/webhook-subscriptions/{id}/test`: envia um aviso
  `webhook.test` assinado e devolve o que o seu servidor respondeu.
- **Adicionado** — `hostedUrl` nas respostas de `/v1/checkouts`.
- **Adicionado** — documentado o evento `invoice.refunded`, que o servidor já
  enviava.
- **Adicionado** — documentada a assinatura `WazaPay-Signature: t=<unix>,v1=<hex>`
  (HMAC de `<t>.<corpo>`), que o servidor já enviava ao lado da antiga
  `X-WazaPay-Signature`; é a que os SDKs conferem primeiro.
- **Segurança** — o token da sessão de assinatura (no `url`) vai cifrado: os
  dados do cliente e a `metadata` já não se lêem no link. A página recusa logo
  uma sessão que já criou a sua subscrição (`409`).
- **Alterado** — `GET /v1/subscriptions?customerRef=` procura na base todas
  as subscrições do cliente (antes, só entre as 500 mais recentes).
- **Alterado** — o destino de um webhook tem de ser `https` num endereço
  público; os redireccionamentos não se seguem.
- **Alterado** — o modo de teste passa a estar mesmo separado dos dados reais
  (até aqui, por um erro de configuração, as chaves `sk_test_` escreviam no
  espaço real).

### 1.3 — 2026-10-04

O contrato passa a descrever o servidor tal como ele é (T155, T157, T158,
T159). Nenhuma resposta do servidor muda; o que muda é o que está escrito.

- **Adicionado** — documentadas as rotas que uma chave de API já alcançava e
  o OpenAPI omitia: `POST`/`GET /v1/payment-intents/{id}/refunds`, `GET
  /v1/payment-links/{id}`, `/payment-codes/{id}`, `/qr-codes/{id}` e
  `/checkouts/{id}`, `POST /v1/qr-codes/{id}/disable`, `DELETE
  /v1/webhook-subscriptions/{id}`, o histórico de entregas (`GET
  /v1/webhook-subscriptions/deliveries`, `/export`, `POST
  …/deliveries/{deliveryId}/retry`), o dinheiro do negócio
  (`/v1/merchants/{merchantId}/balance`, `/payments`, `/payments/{id}`,
  `/refunds`, `/settlement`, `/payouts`, `/payouts/{payoutId}`), o câmbio
  (`/v1/fx/rates`, `/quote`, `/convert`), a loja (`/v1/merchant-stores/…`) e,
  sem autenticação, a montra e o carrinho (`/v1/public/stores/{slug}`,
  `/v1/public/store-carts/…`). Cada operação diz o escopo que exige.
- **Adicionado** — a entrega dos webhooks especificada: cabeçalhos
  (`X-WazaPay-Signature`, `X-WazaPay-Event`; sem cabeçalho de id nem de hora —
  estão no corpo, assinados), o que conta como sucesso (2xx em 5 s), a
  repetição (varrimento periódico, sem limite de tentativas, enquanto a
  subscrição estiver activa), a deduplicação por `id`, e o `data` dos cinco
  eventos (`deposit.confirmed`, `store_cart.paid` e `inventory.low_stock`
  incluídos).
- **Alterado** — corrigido no contrato: o QR é `static` | `dynamic` (não
  `fixed`), com valor aberto num `static` sem `amount`; a resolução de um
  código é `GET /v1/payment-codes/resolve/{code}` (seis dígitos, com limite de
  tentativas), não um `POST`; as resoluções públicas devolvem a vista mínima
  de quem paga (§43); o `PATCH` de uma cobrança só aceita `status` (cancelar)
  e `metadata`; `methods` de um checkout e `events` de uma subscrição são
  obrigatórios (sempre foram, no servidor).
- **Retirado** — `metadata` em `POST /v1/deposits`: estava documentada mas o
  servidor nunca a guardou nem devolveu. Enviá-la continua a não dar erro (é
  ignorada, como sempre). Em vez dela, guarde o `id` do depósito e a sua
  `idempotencyKey`.

### 1.2 — 2026-10-04

Tudo aditivo: nenhum campo existente muda de forma.

- **Adicionado** — subscrever `payment.refunded` em
  `POST /v1/webhook-subscriptions` (a subscrição aceita exactamente os eventos
  que são entregues).
- **Adicionado** — o `data` do `payment.succeeded` (e do `payment.refunded`)
  traz `amount {amountMinorUnits, currency}`, `metadata` (a do checkout de
  origem, ou a da cobrança) e `checkoutId`. O `payment.refunded` não tem
  `status` no topo.
- **Adicionado** — `GET /v1/merchants/{merchantId}/balance`, `/payments`,
  `/payments/{id}` e `/refunds` para chaves de API do próprio negócio com os
  escopos `settlement:read` / `payments:read`.
- **Adicionado** — os `401` de sessão levam um campo `code` estável
  (`MISSING_TOKEN`, `INVALID_TOKEN`, `TOKEN_EXPIRED`, `TOKEN_REVOKED`); o
  `error` fica como era. Ver `docs/contratos/erros-de-sessao.md`.

### 1.1 — 2026-09-24

Artigos da montra da loja: cada compra passa a ser uma cobrança própria, com
uma unidade de stock reservada. Tudo aditivo para quem não vende pela montra.

- **Adicionado** — `POST /v1/public/checkouts/{id}/pay` devolve
  `paymentIntentId` quando o checkout é um artigo da montra: a cobrança DESTA
  compra. Num pagamento único o campo não vem, e a resposta fica como era.
- **Adicionado** — `GET /v1/public/checkouts/{id}/status?paymentIntentId=…`
  diz como acabou uma compra concreta. Sem o parâmetro, o estado é o do
  checkout, como antes. Uma cobrança que não seja uma compra desse checkout
  responde `404 PAYMENT_INTENT_NOT_FOUND`.
- **Alterado** — um artigo da montra esgotado responde `409 OUT_OF_STOCK`
  (antes, o segundo comprador recebia `409 PAYMENT_INTENT_TERMINAL` fosse qual
  fosse o stock). Mesmo status, código mais preciso (política, §2).
- **Alterado** — a cobrança-modelo de um artigo da montra (o `paymentIntentId`
  do próprio checkout) já não se paga por fora de uma compra: avançá-la para
  paga responde `409 STORE_LISTING_REQUIRES_PURCHASE`. Corrige um defeito:
  pagá-la vendia o artigo sem tocar no stock, mesmo esgotado.
- **Alterado** — uma compra por telemóvel sem desfecho bloqueia outra no mesmo
  artigo durante até 15 minutos (`409 PAYMENT_ALREADY_IN_PROGRESS`), em vez de
  uma por checkout; uma compra recusada devolve a unidade, e tenta-se outra vez
  com uma `idempotencyKey` nova.

### 1.0 — 2026-08-05

Primeira versão pública, verificada a correr. Contrato completo em
[`openapi/wazapay-v1.yaml`](./openapi/wazapay-v1.yaml); guia executável em
[`guia-integracao.md`](./guia-integracao.md).

- **Adicionado** — negócios (`POST /v1/merchants`, membros, contas de
  negócio), chaves de API `sk_live_`/`sk_test_` com escopos, rotação e
  revogação.
- **Adicionado** — cobranças: intenções de pagamento, links, códigos e QR;
  checkouts com `metadata` para correlação com o `orderId` do integrador.
- **Adicionado** — checkout público no browser
  (`GET /v1/public/checkouts/{id}`, `POST /v1/public/checkouts/{id}/pay`,
  sondagem de estado), para que a app deixe de ser o único caminho.
- **Adicionado** — depósitos por mobile money atrás do porto de rails, com os
  estados `pending`, `succeeded`, `failed`, `expired`, `indeterminate` e
  `mismatched`. Só `expired` é seguro de repetir.
- **Adicionado** — avisos assinados (HMAC sobre o corpo cru), com entregas,
  retentativas e feed de revogações.
- **Adicionado** — modo de teste com espaço de dados separado, escolhido pelo
  prefixo da chave; as rotas públicas descobrem o modo a partir do objecto.
- **Alterado** — uma segunda tentativa de pagar um checkout com cobrança em
  curso responde `409 PAYMENT_ALREADY_IN_PROGRESS`, e não `503`. Repetir não
  ajuda; consultar o estado sim.
- **Alterado** — as rotas de identidade pessoal (`/payment-intents/{id}/pay`,
  `/checkouts/{id}/pay`, carrinho de loja) respondem `403
  USER_CONTEXT_REQUIRED` a uma chave de negócio, em vez de `401`: "isto não é
  para ti" é diferente de "a tua chave está errada".

## SDK PHP

### 2.2.0 — 2026-12-21

Fala a API 1.5.

- **Alterado** — os pedidos passam a sair no caminho limpo `/v1/...` em vez de
  `/ledger/v1/...` (o `/ledger` era o nome do serviço interno). O servidor
  aceita os dois, por isso a actualização não quebra nada; quem inspecciona o
  tráfego deixa de ver o `/ledger`.
- **Alterado** — o endereço por omissão sai do prefixo da chave:
  `sk_test_`/`pk_test_` vão para `https://sandbox.wazapay.co.mz`, as reais para
  `https://api.wazapay.co.mz` (antes era um único host de pré-lançamento). Passe
  `baseUrl` só para apontar a um ambiente próprio.

### 2.1.0 — 2026-10-12

Fala a API 1.5.

- **Alterado** — `webhookSubscriptions->all()`, `->test()` e `->delete()`
  já não pedem a conta: com uma chave `sk_` é a do negócio. Nos `create()`, a
  conta (`ownerAccountId`, `receiverAccountId`, `accountId`) passa a opcional.

- **Alterado** — `checkouts->create()` sem `methods` pede
  `['wallet', 'card', 'mobile_money']` (era só `mobile_money`). A página
  mostra os que pagam no modo da chave; só com `mobile_money` um checkout real
  ficava sem meio de pagamento.
- **Adicionado** — `subscriptionCheckouts->create()`, `subscriptions->all()`
  (por `customerRef`), `->retrieve()`, `->portalSession()`, `->cancel()`,
  `->pause()`, `->resume()`, `->changePlan()`.
- **Adicionado** — `webhookSubscriptions->test()`.
- **Adicionado** — `Webhook::EVENT_INVOICE_REFUNDED` em `EVENT_TYPES`.

### 2.0.1 — 2026-10-04

- **Retirado** — `deposits->collect()` deixa de mandar `metadata`: o servidor
  nunca a guardou (API 1.3). Uma `metadata` passada é descartada antes de
  sair; nada mais muda. Para correlacionar, guarde o `id` do depósito e a
  chave idempotente.

### 2.0.0 — 2026-10-04

- **Alterado (quebra)** — `paymentIntents->update()` só aceita `status` e
  `metadata` (o que o servidor aceita); `payerAccountId` e outros campos são
  recusados antes de sair.
- **Alterado (quebra)** — o tipo de QR `fixed` deixa de existir: `static`
  (com `amount`, valor fixo reutilizável; sem `amount`, valor aberto com
  `currency` e `label`) ou `dynamic` (com `amount`).
- **Adicionado** — `paymentIntents->cancel()`, `->refund()` (total ou
  parcial) e `->listRefunds()`.
- **Adicionado** — `webhookSubscriptions->delete()` e o evento
  `payment.refunded` (`Webhook::EVENT_PAYMENT_REFUNDED`).

### 1.1.0 — 2026-09-24

Fala a API 1.1. Sem mudanças que partam código existente.

- **Adicionado** — `$wazapay->checkouts->payWithMobileMoney($id, [...])`,
  pela rota pública, com chave idempotente; num artigo da montra devolve a
  cobrança da compra em `paymentIntentId`.
- **Adicionado** — `$wazapay->checkouts->status($id, ['paymentIntentId' => …])`
  para o estado de uma compra da montra. O segundo argumento é opcional.
- **Adicionado** — `OUT_OF_STOCK` e `STORE_LISTING_REQUIRES_PURCHASE` chegam
  como `ConflictException` com esse `errorCode`; testes dos recursos contra um
  servidor local (`php -S`).

### 1.0.0 — 2026-08-05

- **Adicionado** — cliente sem dependências de runtime (só `ext-curl` e
  `ext-json`), com autoloader sem Composer. Chave idempotente em toda a
  escrita, fixada antes das retentativas; `Money` sem construtor público e
  sem float; verificação de webhook em tempo constante sobre o corpo cru;
  `isSafeToRetry()`.

## Plugin WooCommerce

### 1.3.0 — 2026-12-21

- **Alterado** — o plugin chama a API no caminho limpo `/v1/...` em vez de
  `/ledger/v1/...` (o `/ledger` era o nome do serviço interno). O servidor
  aceita os dois, por isso a actualização não quebra lojas já ligadas.
- **Alterado** — o «Ambiente» aponta agora para os endereços reais: Produção
  `https://api.wazapay.co.mz` e Staging `https://sandbox.wazapay.co.mz` (antes
  ambos iam para um único host de pré-lançamento). A página de pagamento usa o
  `hostedUrl` devolvido pela API (no host do modo: `sandbox.wazapay.co.mz` em
  teste, `api.wazapay.co.mz` em produção).

### 1.2.0 — 2026-10-12

- **Alterado** — a «Conta que recebe» passa a opcional (API 1.5): sem ela, o
  dinheiro vai para a conta do negócio da chave — a de teste com `sk_test_`,
  a real com `sk_live_`. Antes era obrigatória e uma só para os dois modos.
- **Alterado** — o checkout pede a app WazaPay, o cartão WazaPay e o M-Pesa
  (só com M-Pesa, a página real ficava sem meio de pagamento).
- **Adicionado** — `payment.failed` e `payment.expired` cancelam a encomenda
  por pagar e repõem o stock, uma vez.

### 1.1.0 — 2026-10-04

- **Segurança** — o webhook confere a assinatura, recusa avisos com mais de
  5 minutos, deduplica pelo id do evento e confere checkout, valor e moeda
  antes de dar a encomenda como paga; um pagamento sem valor fica em espera.
- **Adicionado** — reembolsos: pedidos no WooCommerce vão ao WazaPay (total ou
  parcial); os feitos no painel do WazaPay (`payment.refunded`) registam-se na
  encomenda, e o reembolso total repõe o stock.
- **Adicionado** — o servidor da API é configurável (produção, staging ou outro
  endereço `https`).

### 1.0.0 — 2026-08-05

- **Adicionado** — gateway de pagamento em que o regresso do cliente à loja
  **não** prova pagamento: só um aviso assinado ou uma consulta
  servidor-a-servidor completam a encomenda, e ambas verificam valor e moeda.
  Valor divergente retém a encomenda; estados por decidir não libertam stock.

## SDK Node

### 2.2.0 — 2026-12-21

Fala a API 1.5 (`API_VERSION`).

- **Alterado** — os pedidos passam a sair no caminho limpo `/v1/...` em vez de
  `/ledger/v1/...` (o `/ledger` era o nome do serviço interno). O servidor
  aceita os dois, por isso a actualização não quebra nada; quem inspecciona o
  tráfego deixa de ver o `/ledger`.
- **Alterado** — o endereço por omissão sai do prefixo da chave:
  `sk_test_`/`pk_test_` vão para `https://sandbox.wazapay.co.mz`, as reais para
  `https://api.wazapay.co.mz` (antes era um único host de pré-lançamento). Passe
  `baseUrl` só para apontar a um ambiente próprio.

### 2.1.0 — 2026-10-12

Fala a API 1.5 (`API_VERSION`).

- **Alterado** — a conta (`ownerAccountId`, `receiverAccountId`, `accountId`)
  passa a opcional nos tipos dos `create()`; `webhookSubscriptions.all()`,
  `.all({ status })`, `.test(id)` e `.delete(id)` já não a pedem.

- **Alterado** — `checkouts.create()` sem `methods` pede
  `['wallet', 'card', 'mobile_money']` (era só `mobile_money`). A página
  mostra os que pagam no modo da chave; só com `mobile_money` um checkout real
  ficava sem meio de pagamento.
- **Adicionado** — `subscriptionCheckouts.create()`, `subscriptions.all()`
  (por `customerRef`), `.retrieve()`, `.portalSession()`, `.cancel()`,
  `.pause()`, `.resume()`, `.changePlan()`, com os tipos.
- **Adicionado** — `webhookSubscriptions.test()`.
- **Adicionado** — `invoice.refunded` em `WEBHOOK_EVENT_TYPES`;
  `customerRef` e `metadata` em `SubscriptionWebhookData`.

### 2.0.1 — 2026-10-04

Fala a API 1.3 (`API_VERSION`).

- **Retirado** — `metadata` em `CollectDepositParams`: o servidor nunca a
  guardou. `deposits.collect()` descarta-a antes de sair (o código que a passa
  continua a compilar e a funcionar). Para correlacionar, guarde o `id` do
  depósito e a chave idempotente.

### 2.0.0 — 2026-10-04

- **Alterado (quebra)** — `paymentIntents.update()` só aceita `status` e
  `metadata`; o tipo de QR `fixed` deixa de existir (`static` com ou sem
  `amount`, `dynamic`).
- **Adicionado** — `paymentIntents.cancel()`, `.refund()`, `.listRefunds()`,
  `webhookSubscriptions.delete()` e `payment.refunded` em `WebhookEventType`.

### 1.1.0 — 2026-09-24

Fala a API 1.1 (`API_VERSION`). Sem mudanças que partam código existente.

- **Adicionado** — `wazapay.checkouts.payWithMobileMoney(id, params)`, pela
  rota pública, com chave idempotente; devolve `CheckoutMobileMoneyPayment`,
  com `paymentIntentId` num artigo da montra.
- **Adicionado** — `wazapay.checkouts.status(id, { paymentIntentId })` para o
  estado de uma compra da montra. O segundo argumento é opcional.
- **Adicionado** — tipos `CheckoutMobileMoneyPayment`, `CheckoutStatusParams`
  e `PayCheckoutWithMobileMoneyParams`; `OUT_OF_STOCK` e
  `STORE_LISTING_REQUIRES_PURCHASE` documentados em `ConflictError`.

### 1.0.0 — 2026-09-21

- **Adicionado** — cliente sem dependências de runtime (só o `fetch` nativo do
  Node 18 e o `node:crypto`), publicado em ESM e CommonJS com tipos. Chave
  idempotente em toda a escrita, no corpo e no cabeçalho, fixada antes das
  retentativas; retentativas só em falha de rede, `5xx` e `429`; `Money` sem
  construtor público, em `bigint` e sem vírgula flutuante; verificação de
  webhook em tempo constante sobre o corpo cru; `isSafeToRetry()`.
