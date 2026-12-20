import { NODE_SDK, PHP_SDK, WOO_PLUGIN } from './downloads'
import { SITE } from './kit'

/** As bibliotecas e os guias por stack: a mesma lista no Início e em Bibliotecas. */
export type Lib = { name: string; tag: 'SDK oficial' | 'Plugin' | 'Guia'; text: string; cmd: string; to: string }
export const LIBS: Lib[] = [
  { name: 'Node.js', tag: 'SDK oficial', text: 'Node 18+, sem dependências, ESM e CommonJS com tipos.', cmd: `npm install ${SITE}${NODE_SDK.file}`, to: '/docs/bibliotecas#node' },
  { name: 'Go', tag: 'SDK oficial', text: 'Go 1.21+, só com a biblioteca padrão, sem dependências.', cmd: 'go get github.com/WazaPay/go-sdk', to: '/docs/bibliotecas/go' },
  { name: 'PHP', tag: 'SDK oficial', text: 'PHP 8.1+, só com ext-curl e ext-json. Com ou sem Composer.', cmd: `curl -LO ${SITE}${PHP_SDK.file}`, to: '/docs/bibliotecas#php' },
  { name: 'Next.js', tag: 'Guia', text: 'Server Action para o checkout e Route Handler para o webhook, com o SDK Node.js.', cmd: `npm install ${SITE}${NODE_SDK.file}`, to: '/docs/bibliotecas/nextjs' },
  { name: 'NestJS', tag: 'Guia', text: 'O SDK Node.js como provider e o webhook com o corpo cru.', cmd: `npm install ${SITE}${NODE_SDK.file}`, to: '/docs/bibliotecas/nestjs' },
  { name: 'React', tag: 'Guia', text: 'O botão «Pagar com WazaPay» num componente, com o wazapay.js.', cmd: 'wazapay.js', to: '/docs/bibliotecas/react' },
  { name: 'Angular', tag: 'Guia', text: 'O botão «Pagar com WazaPay» num componente standalone, com o wazapay.js.', cmd: 'wazapay.js', to: '/docs/bibliotecas/angular' },
  { name: 'WooCommerce', tag: 'Plugin', text: 'Plugin WordPress: carregue o zip, cole a chave e o checkout WazaPay aparece na loja.', cmd: `curl -LO ${SITE}${WOO_PLUGIN.file}`, to: '/docs/bibliotecas#woocommerce' },
]
