/** A barra lateral e o índice da pesquisa da documentação. */

export type DocPage = { path: string; title: string; summary: string; keywords?: string }
export type DocSection = { title: string; pages: DocPage[] }

export const sections: DocSection[] = [
  {
    title: 'Começar',
    pages: [
      { path: '/docs', title: 'Visão geral', summary: 'O que pode construir com a WazaPay.' },
      { path: '/docs/inicio-rapido', title: 'Início rápido', summary: 'O primeiro pagamento em 5 minutos.', keywords: 'chave sk_test começar primeiro pagamento quickstart' },
      { path: '/docs/autenticacao', title: 'Autenticação e chaves', summary: 'sk_, pk_, escopos e onde cada chave vive.', keywords: 'authorization bearer sk_live pk_test escopos scopes rodar chave api key' },
      { path: '/docs/valores', title: 'Dinheiro e valores', summary: 'Unidades menores com 4 casas, taxa, líquido e saldo.', keywords: 'amount amountMinorUnits 1500000 150.00 minor units fee net taxa líquido casas decimais mzn arredondamento liquidação' },
      { path: '/docs/testes', title: 'Modo de teste', summary: 'Chaves de teste e números que simulam cada desfecho.', keywords: 'sandbox sk_test 0000 simulador m-pesa números de teste' },
    ],
  },
  {
    title: 'Receber pagamentos',
    pages: [
      { path: '/docs/ciclo-de-vida', title: 'Ciclo de vida de um pagamento', summary: 'Estados, consulta, prazos e cancelamento.', keywords: 'estado status pending processing succeeded failed expired canceled cancelar histórico consultar fluxo' },
      { path: '/docs/checkout', title: 'Página de pagamento', summary: 'Crie um checkout e mande o cliente para a página da WazaPay.', keywords: 'checkout hostedUrl redirectUrl metadata orderId página alojada' },
      { path: '/docs/botao', title: 'Botão no seu site', summary: 'O wazapay.js abre o pagamento numa janela, sem sair do site.', keywords: 'wazapay.js popup botão embed javascript html' },
      { path: '/docs/links', title: 'Links de pagamento', summary: 'Um link com valor fixo, para partilhar por WhatsApp ou SMS.', keywords: 'payment-links link whatsapp sms partilhar' },
      { path: '/docs/qr', title: 'QR', summary: 'QR fixo ou com valor, para o balcão ou a factura.', keywords: 'qr-codes qr code static dynamic balcão' },
      { path: '/docs/codigos', title: 'Códigos de pagamento', summary: 'Seis dígitos que o cliente escreve na app.', keywords: 'payment-codes código seis dígitos' },
      { path: '/docs/cobranca-directa', title: 'Cobrança directa', summary: 'Cobrar um número M-Pesa, e-Mola ou mKesh.', keywords: 'deposits mobile money mpesa emola mkesh push ussd' },
      { path: '/docs/reembolsos', title: 'Reembolsos', summary: 'Devolver um pagamento, todo ou em parte.', keywords: 'refund devolver reembolso parcial' },
    ],
  },
  {
    title: 'Webhooks',
    pages: [
      { path: '/docs/webhooks', title: 'Receber eventos', summary: 'Saber, no seu servidor, que um pagamento entrou.', keywords: 'webhooks assinatura signature whsec WazaPay-Signature hmac' },
      { path: '/docs/eventos', title: 'Lista de eventos', summary: 'Tudo o que o seu endereço pode receber.', keywords: 'webhooks eventos payment.succeeded payment.failed invoice subscription deposit.confirmed' },
      { path: '/docs/entregas', title: 'Entregas e diagnóstico', summary: 'Tentativas, histórico e o que fazer quando a verificação falha.', keywords: 'webhooks entregas repetir tentativas deliveries falhou assinatura' },
    ],
  },
  {
    title: 'Subscrições e faturas',
    pages: [
      { path: '/docs/subscricoes', title: 'Subscrições na sua app', summary: 'Cobrança mensal ou anual, com a WazaPay a cobrar por si.', keywords: 'planos saas subscription customerRef portal mensal anual' },
      { path: '/docs/faturas', title: 'Faturas', summary: 'Emitir, enviar e receber o pagamento de uma fatura.', keywords: 'invoice fatura faturação lembrete anular' },
    ],
  },
  {
    title: 'O seu negócio',
    pages: [
      { path: '/docs/loja', title: 'Loja e catálogo', summary: 'Produtos, stock, cupões e a montra da loja.', keywords: 'produtos catálogo stock cupões montra encomendas csv' },
      { path: '/docs/saldo', title: 'Saldo e levantamentos', summary: 'Ler o saldo, os recebimentos, os levantamentos e o câmbio.', keywords: 'settlement saldo payouts levantar liquidação câmbio fx' },
    ],
  },
  {
    title: 'Enviar dinheiro',
    pages: [
      { path: '/docs/transferencias', title: 'Transferências (Connect)', summary: 'Enviar dinheiro para uma pessoa ou empresa, por API.', keywords: 'transfers transferências connect payout payouts:write b2c b2b enviar dinheiro recipients resolve beneficiary circuito fechado' },
    ],
  },
  {
    title: 'Para produção',
    pages: [
      { path: '/docs/producao', title: 'Ir para produção', summary: 'A lista do que verificar antes de usar sk_live_.', keywords: 'live checklist sk_live verificação' },
      { path: '/docs/erros', title: 'Erros', summary: 'O formato dos erros e os códigos a tratar.', keywords: 'error 400 401 403 404 409 422 429 códigos' },
      { path: '/docs/idempotencia', title: 'Repetir sem cobrar duas vezes', summary: 'A chave Idempotency-Key.', keywords: 'idempotency-key retry repetir timeout' },
      { path: '/docs/convencoes', title: 'Convenções e limites', summary: 'Paginação, limite de pedidos, metadata e versões.', keywords: 'paginação cursor limit nextCursor rate limit 429 retry-after versão v1 apiVersion metadata filtros ordenação' },
      { path: '/docs/seguranca', title: 'Segurança', summary: 'Proteger as chaves, os webhooks e a confirmação de pagamento.', keywords: 'segurança https chave segredo whsec replay rotação browser frontend' },
      { path: '/docs/problemas', title: 'Resolução de problemas', summary: 'Os tropeços comuns, pelo sintoma, e perguntas frequentes.', keywords: 'troubleshooting faq perguntas frequentes problema não funciona ajuda apoio' },
    ],
  },
  {
    title: 'Bibliotecas',
    pages: [
      { path: '/docs/bibliotecas', title: 'Bibliotecas e plugins', summary: 'Node.js, PHP, Go e WooCommerce, e guias para Next.js, NestJS, React e Angular.', keywords: 'sdk npm composer go get woocommerce wordpress node php golang instalar' },
      { path: '/docs/bibliotecas/go', title: 'Go', summary: 'O SDK oficial com go get, e os exemplos com a biblioteca padrão.', keywords: 'golang go go get github.com/WazaPay/go-sdk net/http hmac sdk oficial' },
      { path: '/docs/bibliotecas/nextjs', title: 'Next.js', summary: 'Server Action e Route Handler com o SDK Node.js.', keywords: 'nextjs next app router server action route handler sdk' },
      { path: '/docs/bibliotecas/nestjs', title: 'NestJS', summary: 'O SDK Node.js como provider e o webhook com o corpo cru.', keywords: 'nestjs nest provider rawBody sdk' },
      { path: '/docs/bibliotecas/react', title: 'React', summary: 'O botão «Pagar com WazaPay» num componente.', keywords: 'react reactjs componente botão wazapay.js sdk' },
      { path: '/docs/bibliotecas/angular', title: 'Angular', summary: 'O botão «Pagar com WazaPay» num componente standalone.', keywords: 'angular componente botão wazapay.js sdk' },
      { path: '/referencia', title: 'Referência da API', summary: 'Todos os pedidos, parâmetros e respostas.', keywords: 'endpoints referência openapi rotas' },
    ],
  },
]

export const pages: DocPage[] = sections.flatMap((s) => s.pages)

/** A pesquisa: título, resumo e palavras-chave, sem acentos. */
export function search(query: string): DocPage[] {
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const terms = norm(query).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return pages
  return pages
    .map((p) => {
      const title = norm(p.title)
      const rest = norm(`${p.summary} ${p.keywords ?? ''}`)
      let score = 0
      for (const t of terms) {
        if (title.includes(t)) score += 3
        else if (rest.includes(t)) score += 1
        else return null
      }
      return { p, score }
    })
    .filter((x): x is { p: DocPage; score: number } => x !== null)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p)
}
