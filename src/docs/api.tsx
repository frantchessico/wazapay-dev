import { Link } from 'react-router-dom'
import { api, opPath, type Op } from '../data'
import { C, Params, Response } from './kit'

/** Peças dos guias que se lêem do contrato OpenAPI, para não divergirem dele. */
export const findOp = (method: string, path: string): Op | undefined => api.ops.find((o) => o.method === method && o.path === path)

/** `código` dentro das descrições do contrato. */
function inline(text: string) {
  return text.split(/(`[^`]+`)/g).map((part, i) => (part.startsWith('`') ? <C key={i}>{part.slice(1, -1)}</C> : part.replace(/\*\*/g, '')))
}

export function OpFields({ method, path, only, title = 'Corpo do pedido' }: { method: string; path: string; only?: string[]; title?: string }) {
  const op = findOp(method, path)
  const fields = (op?.body?.fields ?? []).filter((f) => !f.name.includes('.') && (!only || only.includes(f.name)))
  if (fields.length === 0) return null
  return (
    <Params
      title={title}
      items={fields.map((f) => ({
        name: f.name,
        type: f.type,
        required: f.required,
        children: (
          <>
            {inline(f.description.replace(/\s*\n\s*/g, ' '))}
            {f.enum?.length ? <> Valores: {f.enum.map((v, i) => <span key={v}>{i ? ', ' : ''}<C>{v}</C></span>)}.</> : null}
          </>
        ),
      }))}
    />
  )
}

export function OpResponse({ method, path }: { method: string; path: string }) {
  const op = findOp(method, path)
  if (!op?.responseSample?.json) return null
  return (
    <>
      <Response status={op.responseSample.status}>{op.responseSample.json}</Response>
      {op.responseSample.fromContract ? null : <p className="wd-ref__note">A forma da resposta, gerada do contrato. Os valores são ilustrativos.</p>}
    </>
  )
}

export function OpRef({ method, path, children }: { method: string; path: string; children: React.ReactNode }) {
  const op = findOp(method, path)
  return <Link to={op ? opPath(op) : '/referencia'}>{children}</Link>
}

/** As operações de um grupo, com ligação à referência. */
export function OpList({ tag, methods, limit }: { tag: string; methods?: string[]; limit?: number }) {
  const ops = api.ops.filter((o) => o.tag === tag && (!methods || methods.includes(o.method))).slice(0, limit)
  return (
    <ul className="wd-evlist wd-evlist--ops">
      {ops.map((o) => (
        <li key={o.id}>
          <Link to={opPath(o)}><code>{o.method} {o.path.replace('/ledger/v1', '')}</code></Link>
          <span>{o.summary}</span>
        </li>
      ))}
    </ul>
  )
}
