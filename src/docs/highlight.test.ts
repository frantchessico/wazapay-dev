import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { tokens } from './highlight'

describe('realce', () => {
  it('não perde nem acrescenta caracteres', () => {
    const code = `const x = await wazapay.checkouts.create({ title: 'Camisola', amount: Money.fromString("150.00") }) // nota\n$y = 'a\\'b';`
    for (const lang of ['node', 'php', 'curl', 'python', 'html']) {
      expect(tokens(code, lang).map(([, t]) => t).join('')).toBe(code)
    }
  })
  it('separa comentários, texto e palavras-chave', () => {
    const t = tokens(`const a = 'x' // fim`, 'node')
    expect(t).toContainEqual(['k', 'const'])
    expect(t).toContainEqual(['s', "'x'"])
    expect(t).toContainEqual(['c', '// fim'])
  })
  it('num URL do curl, o # não é comentário', () => {
    const t = tokens(`curl https://x.test/a#b # comentário`, 'curl')
    expect(t.filter(([k]) => k === 'c').map(([, s]) => s)).toEqual(['# comentário'])
  })
})

// No repositório do site (subtree, sem docs/) não há com que comparar.
const REPO = new URL('../../../docs/openapi/wazapay-v1.yaml', import.meta.url)
describe.skipIf(!existsSync(REPO))('o OpenAPI publicado no site', () => {
  it('é o do repositório', () => {
    const site = readFileSync(new URL('../../public/wazapay-v1.yaml', import.meta.url), 'utf8')
    const repo = readFileSync(REPO, 'utf8')
    expect(site === repo, 'copie docs/openapi/wazapay-v1.yaml para wazapay-site/public/').toBe(true)
  })
})

describe('a barra lateral', () => {
  it('cada página da navegação tem rota, e vice-versa', async () => {
    const { pages } = await import('./nav')
    const routes = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8').match(/\['(\/docs[^']*)'/g)!.map((m) => m.slice(2, -1))
    expect(new Set(pages.map((p) => p.path).filter((p) => p.startsWith('/docs')))).toEqual(new Set(routes))
  })
})
