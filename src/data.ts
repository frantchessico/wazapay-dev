import openapi from './generated/openapi.json'
import changelog from './generated/changelog.json'
import { pages } from './docs/nav'

export type Field = { name: string; type: string; required: boolean; description: string; enum?: string[] }
export type Op = {
  id: string; tag: string; method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; path: string; summary: string; description: string; deprecated: boolean
  auth: Array<{ kind: string; scopes: string[] }>
  params: Array<Field & { in: string }>
  body: { required: boolean; description: string; fields: Field[]; contentType?: string } | null
  responses: Array<{ status: string; description: string }>
  responseSample: { status: string; fromContract: boolean; json: string } | null
  curl: string
}
export type Tag = { name: string; id: string; description: string }
export type Release = { version: string; date: string; entries: Array<{ kind: string; text: string }> }
export type Product = { name: string; id: string; releases: Release[] }

export const api = openapi as unknown as { version: string; title: string; intro: string; tags: Tag[]; ops: Op[] }
export const news = changelog as unknown as Product[]
export const opPath = (op: Op) => `/referencia/${op.id}`

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
export const longDate = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return `${d} de ${MONTHS[m - 1]} de ${y}` }

export type Hit = { path: string; title: string; summary: string; kind: 'Guia' | 'API' }
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const INDEX: Array<Hit & { title_: string; rest: string }> = [
  ...pages.map((p) => ({ path: p.path, title: p.title, summary: p.summary, kind: 'Guia' as const, title_: norm(p.title), rest: norm(`${p.summary} ${p.keywords ?? ''}`) })),
  ...api.ops.map((o) => ({ path: opPath(o), title: o.summary, summary: `${o.method} ${o.path}`, kind: 'API' as const, title_: norm(o.summary), rest: norm(`${o.method} ${o.path} ${o.tag}`) })),
]
/** A pesquisa: guias e operações da API, sem acentos. Sem texto, só os guias. */
export function searchAll(query: string): Hit[] {
  const terms = norm(query).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return INDEX.filter((x) => x.kind === 'Guia')
  const out: Array<{ x: Hit; score: number }> = []
  for (const x of INDEX) {
    let score = x.kind === 'Guia' ? 1 : 0
    let ok = true
    for (const t of terms) {
      if (x.title_.includes(t)) score += 3
      else if (x.rest.includes(t)) score += 1
      else { ok = false; break }
    }
    if (ok) out.push({ x, score })
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 30).map((r) => r.x)
}
