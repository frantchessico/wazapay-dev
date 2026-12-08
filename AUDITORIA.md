# Auditoria da documentação pública — 2026-12-08

Âmbito: todas as páginas de https://dev.wazapay.co.mz, comparadas com o código da API
(gateway, ledger-service, merchant-service), o OpenAPI `wazapay-v1.yaml` (v1.5, 130 operações)
e os SDKs publicados (Node.js 2.1.0, PHP 2.1.0).

## Como foi verificado

- Cada afirmação nova foi lida no código da API, não inferida.
- O formato dos erros foi confirmado com uma chamada real à API (chave inválida e sem chave).
- Os exemplos sem SDK estão em `examples/` e são importados pelas páginas (`?raw`): o que se lê
  é o que foi testado. `yarn test:examples` corre 8 testes Node.js, 8 Python e os testes Go
  (`go vet` + `go test`).
- A assinatura de referência (`examples/vectors.json`) é aceite pelo SDK oficial de Node.js
  publicado, e o corpo alterado é recusado.

## Lacunas encontradas e corrigidas

| Área | O que faltava ou estava errado | Onde ficou |
|---|---|---|
| Erros | A página mostrava um só formato; há dois (API e entrada da API). Faltavam códigos, causas, soluções e o `X-Request-Id`. | `/docs/erros` |
| Valores | Nada explicava `"150.00"` contra `1500000` (4 casas), a taxa, o líquido, nem a diferença entre pago, saldo e liquidado. | `/docs/valores` (nova) |
| Ciclo de vida | Não havia um fluxo completo nem a lista de estados, prazos e cancelamento. | `/docs/ciclo-de-vida` (nova) |
| Autenticação | Dizia que rodar uma chave desliga a antiga de imediato (há um período de 24 h a 7 dias). Faltava obter, guardar, revogar, teste contra produção e erros. | `/docs/autenticacao` |
| Idempotência | Recomendava o número da encomenda como chave. Faltavam as regras (mesma chave com outro corpo, reembolsos, validade). | `/docs/idempotencia` |
| Webhooks | Sem exemplo de corpo por evento; sem gestão de endereços; sem troca de segredo; deduplicação «ver e depois tratar», insegura com entregas simultâneas. | `/docs/webhooks`, `/docs/eventos`, `/docs/entregas` |
| Reembolsos | Dizia que carteiras móveis não têm devolução pela API; o código tem esse caminho, com estado `pending`. | `/docs/reembolsos` |
| Avançado | Paginação, filtros, limite de pedidos, metadata e versões não estavam documentados. | `/docs/convencoes` (nova) |
| Segurança | Espalhada por várias páginas. | `/docs/seguranca` (nova) |
| SDKs | Não era explícito que Python e Go são exemplos HTTP e não SDKs. | `/docs/bibliotecas`, `/docs/bibliotecas/go` |
| Exemplo Go | Ignorava erros ao montar o pedido, não tinha prazo HTTP e lia o corpo do webhook sem limite. | `examples/go` |
| Exemplo Python | Usava `requests` sem tratar erros da API. | `examples/python` |
| Diagnóstico | Não havia página por sintoma nem perguntas frequentes. | `/docs/problemas` (nova) |

## Sobre as etiquetas de linguagem

A tarefa refere blocos marcados `graphql`, `javascript` e `cpp`. O portal não usa essas
etiquetas: cada bloco é marcado pelo nome do ficheiro ou pelo separador da linguagem. As
etiquetas vêm da detecção automática de quem copiou a página. Nada a corrigir no portal.

## O que não foi validado

- **PHP**: não há PHP nesta máquina. Os exemplos PHP não foram executados; seguem o mesmo
  algoritmo dos testados.
- **Chamadas com dinheiro**: nenhum pagamento, reembolso ou webhook real foi feito para esta
  auditoria. Os corpos de exemplo foram montados a partir do código que os emite.
- **Reembolso por carteira móvel**: o caminho existe no código; não foi confirmado que está
  ligado em produção. A página descreve os dois desfechos.
- `store_cart.paid` e `inventory.low_stock`: sem exemplo de corpo; a página remete para o OpenAPI.

## Fora do âmbito

O OpenAPI não foi alterado. As diferenças entre o contrato e a API foram entregues à equipa
em separado, para decisão.
