// Gera src/generated/{openapi,changelog}.json a partir de public/wazapay-v1.yaml
// e de content/changelog-publico.md. A referência da API não se escreve à mão:
// o que aparece no site é o que está no contrato.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { parse } from 'yaml'

const root = new URL('..', import.meta.url).pathname
const spec = parse(readFileSync(root + 'public/wazapay-v1.yaml', 'utf8'))
const API = 'https://api-wazapay.savanapoint.com'

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const refName = (r) => r.split('/').pop()
function deref(node, seen = []) {
  if (!node || typeof node !== 'object') return node
  if (node.$ref) {
    if (seen.includes(node.$ref)) return { type: 'object', 'x-ref': refName(node.$ref) }
    const target = node.$ref.replace(/^#\//, '').split('/').reduce((o, k) => o?.[k], spec)
    if (!target) return {}
    const { $ref, ...rest } = node
    return { ...deref(target, [...seen, node.$ref]), ...rest, 'x-ref': refName(node.$ref) }
  }
  return node
}
/** Junta allOf e resolve a referência de cima; as de dentro ficam por resolver. */
function schemaOf(node, seen = []) {
  let s = deref(node, seen)
  if (s?.allOf) {
    const merged = { type: 'object', properties: {}, required: [] }
    for (const part of s.allOf) {
      const p = schemaOf(part, seen)
      Object.assign(merged.properties, p.properties ?? {})
      merged.required.push(...(p.required ?? []))
      if (p.description && !merged.description) merged.description = p.description
    }
    s = { ...s, ...merged, allOf: undefined }
  }
  return s ?? {}
}
function typeLabel(node) {
  const s = schemaOf(node)
  if (s['x-ref'] === 'Money') return 'string ou Money'
  if (s.oneOf || s.anyOf) return (s.oneOf ?? s.anyOf).map(typeLabel).filter((v, i, a) => a.indexOf(v) === i).join(' ou ')
  let t = Array.isArray(s.type) ? s.type.filter((x) => x !== 'null').join(' ou ') : s.type
  if (t === 'array') return `lista de ${typeLabel(s.items ?? {})}`
  if (!t && s.properties) t = 'object'
  const names = { string: 'string', integer: 'inteiro', number: 'número', boolean: 'booleano', object: 'objecto' }
  let out = names[t] ?? t ?? 'qualquer'
  if (t === 'object' && s['x-ref']) out = s['x-ref']
  if (s.format) out += ` · ${s.format}`
  if (s.maxLength) out += ` · até ${s.maxLength}`
  return out
}
function fieldsOf(node, prefix = '', depth = 0, seen = []) {
  const s = schemaOf(node)
  const out = []
  for (const [name, raw] of Object.entries(s.properties ?? {})) {
    const p = schemaOf(raw)
    const item = p.type === 'array' ? schemaOf(p.items ?? {}) : null
    out.push({
      name: prefix + name,
      type: typeLabel(raw),
      required: (s.required ?? []).includes(name),
      description: (p.description ?? '').trim(),
      enum: p.enum ?? item?.enum ?? undefined,
    })
    const inner = item?.properties ? item : p.properties && p['x-ref'] !== 'Money' ? p : null
    const key = raw.$ref ?? raw.items?.$ref
    if (inner && depth < 1 && !(key && seen.includes(key))) out.push(...fieldsOf(inner, `${prefix}${name}${item ? '[]' : ''}.`, depth + 1, key ? [...seen, key] : seen))
  }
  return out
}
/** Um valor de exemplo com a forma do schema — o exemplo do contrato, quando existe. */
function sample(node, name = '', depth = 0, seen = []) {
  const key = node?.$ref
  if (key && seen.includes(key)) return {}
  const s = schemaOf(node)
  const next = key ? [...seen, key] : seen
  if (s.example !== undefined) return s.example
  if (s.examples?.length) return s.examples[0]
  if (s.default !== undefined) return s.default
  if (s.enum) return s.enum[0]
  if (s.const !== undefined) return s.const
  if (s['x-ref'] === 'Money') return { amountMinorUnits: 1500000, currency: 'MZN' }
  if (s.oneOf || s.anyOf) return sample((s.oneOf ?? s.anyOf)[0], name, depth, next)
  const t = Array.isArray(s.type) ? s.type.find((x) => x !== 'null') : s.type ?? (s.properties ? 'object' : undefined)
  if (t === 'object') {
    if (depth > 3) return {}
    const o = {}
    for (const [k, v] of Object.entries(s.properties ?? {})) o[k] = sample(v, k, depth + 1, next)
    return o
  }
  if (t === 'array') return depth > 3 ? [] : [sample(s.items ?? {}, name, depth + 1, next)]
  if (t === 'boolean') return true
  if (t === 'integer' || t === 'number') return /amount|minor/i.test(name) ? 1500000 : 1
  if (t === 'string') {
    if (s.format === 'uuid') return '93dd6f0a-2c5e-4b9d-8f3a-5c7e9b1d2f40'
    if (s.format === 'date-time') return '2026-12-04T10:00:00Z'
    if (s.format === 'date') return '2026-12-04'
    if (s.format === 'uri') return 'https://a-sua-loja.co.mz/obrigado'
    if (s.format === 'email') return 'cliente@exemplo.co.mz'
    if (/currency/i.test(name)) return 'MZN'
    if (/phone|msisdn/i.test(name)) return '840000000'
    if (/title|name/i.test(name)) return 'Camisola do Ferroviário'
    return 'string'
  }
  return null
}
function jsonContent(node) {
  const c = deref(node)?.content ?? {}
  return c['application/json'] ?? null
}

const tagMeta = Object.fromEntries((spec.tags ?? []).map((t) => [t.name, (t.description ?? '').trim()]))
const tagOrder = (spec.tags ?? []).map((t) => t.name)
const used = new Set()
const ops = []
for (const [path, item] of Object.entries(spec.paths)) {
  const shared = (item.parameters ?? []).map((p) => deref(p))
  for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
    const op = item[method]
    if (!op) continue
    let id = slug(op.summary ?? `${method} ${path}`)
    if (used.has(id)) id = `${id}-${slug(path.split('/').filter((x) => x && !x.startsWith('{') && x !== 'ledger' && x !== 'v1').slice(-2).join('-'))}`
    while (used.has(id)) id += '-2'
    used.add(id)
    const security = op.security ?? spec.security ?? []
    const auth = security.length === 0 ? [{ kind: 'none', scopes: [] }] : security.map((s) => { const k = Object.keys(s)[0]; return k ? { kind: k, scopes: s[k] ?? [] } : { kind: 'none', scopes: [] } })
    const params = [...shared, ...(op.parameters ?? []).map((p) => deref(p))].map((p) => ({ name: p.name, in: p.in, type: typeLabel(p.schema ?? {}), required: !!p.required, description: (p.description ?? '').trim(), enum: schemaOf(p.schema ?? {}).enum }))
    const reqBody = op.requestBody ? deref(op.requestBody) : null
    const reqJson = reqBody ? jsonContent(reqBody) : null
    const body = reqJson ? { required: !!reqBody.required, description: (reqBody.description ?? '').trim(), fields: fieldsOf(reqJson.schema ?? {}) } : reqBody ? { required: !!reqBody.required, description: (reqBody.description ?? '').trim(), fields: [], contentType: Object.keys(reqBody.content ?? {})[0] } : null
    const responses = Object.entries(op.responses ?? {}).map(([status, r]) => ({ status, description: (deref(r).description ?? '').trim() }))
    const okStatus = Object.keys(op.responses ?? {}).find((s) => s.startsWith('2'))
    const okJson = okStatus ? jsonContent(op.responses[okStatus]) : null
    const okExample = okJson ? okJson.example ?? (okJson.examples ? Object.values(okJson.examples)[0]?.value : undefined) : undefined
    const responseSample = okJson ? { status: okStatus, fromContract: okExample !== undefined, json: JSON.stringify(okExample ?? sample(okJson.schema ?? {}), null, 2) } : okStatus ? { status: okStatus, fromContract: false, json: '' } : null
    // O pedido de exemplo: só os campos obrigatórios, com o exemplo do contrato quando há.
    let reqSample = null
    if (reqJson) {
      const ex = reqJson.example ?? (reqJson.examples ? Object.values(reqJson.examples)[0]?.value : undefined)
      if (ex !== undefined) reqSample = ex
      else {
        const s = schemaOf(reqJson.schema ?? {})
        reqSample = {}
        for (const k of s.required ?? []) if (s.properties?.[k]) reqSample[k] = k === 'amount' && schemaOf(s.properties[k])['x-ref'] === 'Money' ? '150.00' : sample(s.properties[k], k)
      }
    }
    const kind = auth[0].kind
    const url = API + path.replace(/\{(\w+)\}/g, '{$1}')
    const lines = [`curl ${method === 'get' ? '' : `-X ${method.toUpperCase()} `}${url}`]
    if (kind !== 'none') lines.push(`  -H "Authorization: Bearer ${kind === 'apiKey' ? 'sk_test_…' : '<token>'}"`)
    if (reqSample && Object.keys(reqSample).length) {
      lines.push('  -H "Content-Type: application/json"')
      lines.push(`  -d '${JSON.stringify(reqSample, null, 2).replace(/\n/g, '\n      ')}'`)
    }
    const tag = (op.tags ?? ['Outros'])[0]
    ops.push({ id, tag, method: method.toUpperCase(), path, summary: (op.summary ?? '').replace(/^'|'$/g, ''), description: (op.description ?? '').trim(), deprecated: !!op.deprecated, auth, params, body, responses, responseSample, curl: lines.join(' \\\n') })
  }
}
const tags = [...tagOrder, ...[...new Set(ops.map((o) => o.tag))].filter((t) => !tagOrder.includes(t))].filter((t) => ops.some((o) => o.tag === t)).map((name) => ({ name, id: slug(name), description: tagMeta[name] ?? '' }))
mkdirSync(root + 'src/generated', { recursive: true })
writeFileSync(root + 'src/generated/openapi.json', JSON.stringify({ version: spec.info.version, title: spec.info.title, intro: spec.info.description ?? '', servers: spec.servers ?? [], tags, ops }))

// ---- Novidades ----
const md = readFileSync(root + 'content/changelog-publico.md', 'utf8')
const products = []
let product = null, release = null, entry = null
for (const line of md.split('\n')) {
  let m
  if ((m = /^## (.+)$/.exec(line))) { product = { name: m[1].trim(), id: slug(m[1]), releases: [] }; products.push(product); release = null; entry = null }
  else if (product && (m = /^### (\S+) — (\d{4}-\d{2}-\d{2})/.exec(line))) { release = { version: m[1], date: m[2], entries: [] }; product.releases.push(release); entry = null }
  else if (release && (m = /^- \*\*([^*]+)\*\* — (.*)$/.exec(line))) { entry = { kind: m[1].trim(), text: m[2].trim() }; release.entries.push(entry) }
  else if (release && entry && /^\s{2,}\S/.test(line)) entry.text += ' ' + line.trim()
  else if (line.trim() === '' ) { /* parágrafo acaba; a entrada continua só com indentação */ }
  else entry = null
}
writeFileSync(root + 'src/generated/changelog.json', JSON.stringify(products.filter((p) => p.releases.length)))
console.log(`referência: ${ops.length} operações em ${tags.length} grupos · novidades: ${products.map((p) => `${p.name} (${p.releases.length})`).join(', ')}`)
