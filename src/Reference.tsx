import { NavLink, Link, Navigate, useParams, useLocation } from 'react-router-dom'
import { api, opPath, type Field, type Op } from './data'
import { useMenu } from './Shell'
import { usePageMeta } from './docs/DocsLayout'
import { API, Code, CopyButton, Response } from './docs/kit'
import { inline, Markdown } from './md'

const AUTH: Record<string, string> = { apiKey: 'chave de API', userJwt: 'sessão de uma pessoa da equipa (JWT)', none: 'nenhuma' }

function Fields({ title, items }: { title: string; items: Field[] }) {
  if (items.length === 0) return null
  return (
    <section className="dx-params">
      <div className="dx-params__title">{title}</div>
      <dl>
        {items.map((f) => (
          <div key={f.name} className="dx-param">
            <dt>
              <code>{f.name}</code>
              <span className="dx-param__type">{f.type}</span>
              {f.required ? <span className="dx-param__req">obrigatório</span> : <span className="dx-param__opt">opcional</span>}
            </dt>
            <dd>
              {f.description ? inline(f.description.replace(/\s*\n\s*/g, ' ')) : null}
              {f.enum ? <span className="wd-enum">{f.description ? ' ' : ''}Valores: {f.enum.map((v, i) => <span key={v}>{i ? ', ' : ''}<code className="dx-inline">{String(v)}</code></span>)}.</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Operation({ op }: { op: Op }) {
  const tag = api.tags.find((t) => t.name === op.tag)
  const inPath = op.params.filter((p) => p.in === 'path')
  const inQuery = op.params.filter((p) => p.in === 'query')
  const inHeader = op.params.filter((p) => p.in === 'header')
  const errors = op.responses.filter((r) => !r.status.startsWith('2'))
  const ok = op.responses.find((r) => r.status.startsWith('2'))
  return (
    <div className="wd-ref">
      <div className="wd-ref__text dx-article" key={op.id}>
        <header className="dx-head">
          <div className="wd-kicker">{op.tag}</div>
          <h1>{op.summary}</h1>
        </header>
        <div className="dx-endpoint">
          <span className={`dx-method dx-method--${op.method.toLowerCase()}`}>{op.method}</span>
          <code>{op.path}</code>
          <CopyButton text={`${API}${op.path}`} label="Copiar o endereço" />
        </div>
        {op.deprecated ? <p className="dx-p"><strong>Em retirada.</strong> Não use em integrações novas.</p> : null}
        {op.description ? <div className="wd-ref__desc"><Markdown text={op.description} /></div> : null}
        <p className="wd-ref__auth">
          Autenticação: {op.auth.map((a, i) => (
            <span key={a.kind + i}>
              {i ? ' ou ' : ''}{AUTH[a.kind] ?? a.kind}
              {a.scopes.length ? <> com o escopo {a.scopes.map((s, j) => <span key={s}>{j ? ', ' : ''}<code className="dx-inline">{s}</code></span>)}</> : null}
            </span>
          ))}.
        </p>
        <Fields title="No caminho" items={inPath} />
        <Fields title="Na query" items={inQuery} />
        <Fields title="Cabeçalhos" items={inHeader} />
        {op.body ? (
          <>
            {op.body.description ? <Markdown text={op.body.description} /> : null}
            {op.body.fields.length ? <Fields title="Corpo do pedido" items={op.body.fields} /> : <p className="dx-p">Corpo do pedido: <code className="dx-inline">{op.body.contentType ?? 'application/json'}</code>.</p>}
          </>
        ) : null}
        {ok?.description ? <section className="dx-params"><div className="dx-params__title">Resposta</div><dl><div className="dx-param"><dt><code>{ok.status}</code></dt><dd>{inline(ok.description.replace(/\s*\n\s*/g, ' '))}</dd></div></dl></section> : null}
        {errors.length ? (
          <section className="dx-params">
            <div className="dx-params__title">Erros</div>
            <dl>
              {errors.map((e) => (
                <div key={e.status} className="dx-param">
                  <dt><code>{e.status}</code></dt>
                  <dd>{inline(e.description.replace(/\s*\n\s*/g, ' '))}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
        <p className="wd-ref__auth">O formato dos erros e os códigos a tratar estão em <Link to="/docs/erros">Erros</Link>.{tag?.description ? '' : ''}</p>
      </div>
      <aside className="wd-ref__code" aria-label="Exemplo">
        <Code lang="curl" title="Pedido · cURL">{op.curl}</Code>
        {op.responseSample?.json ? (
          <>
            <Response status={op.responseSample.status}>{op.responseSample.json}</Response>
            {op.responseSample.fromContract ? null : <p className="wd-ref__note">A forma da resposta, gerada do contrato. Os valores são ilustrativos.</p>}
          </>
        ) : null}
      </aside>
    </div>
  )
}

function Overview() {
  return (
    <div className="wd-ref">
      <div className="wd-ref__text dx-article">
        <header className="dx-head">
          <div className="wd-kicker">API WazaPay · v{api.version}</div>
          <h1>Referência da API</h1>
        </header>
        <p className="dx-lead">Todos os pedidos, parâmetros e respostas, gerados do contrato OpenAPI. Base: <code className="dx-inline">{API}</code>.</p>
        <Markdown text={api.intro} headings />
        <h2 className="dx-h2" id="grupos">Operações</h2>
        {api.tags.map((t) => (
          <section key={t.id} className="wd-group">
            <h3 className="dx-h3" id={t.id}>{t.name}</h3>
            {t.description ? <Markdown text={t.description} /> : null}
            <ul className="wd-oplist">
              {api.ops.filter((o) => o.tag === t.name).map((o) => (
                <li key={o.id}>
                  <Link to={opPath(o)}>
                    <span className={`dx-method dx-method--${o.method.toLowerCase()}`}>{o.method}</span>
                    <code>{o.path}</code>
                    <span>{o.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

export default function Reference() {
  const { id } = useParams()
  const { pathname } = useLocation()
  const { open } = useMenu()
  const op = id ? api.ops.find((o) => o.id === id) : undefined
  usePageMeta(op ? `${op.summary} — Referência da API WazaPay` : 'Referência da API — WazaPay Developers')
  if (id && !op) return <Navigate to="/referencia" replace />
  return (
    <div className="dx wd-refpage">
      <div className="dx-body wd-refbody">
        <aside className={`dx-side${open ? ' is-open' : ''}`} aria-label="Referência da API">
          <div className="dx-side__group">
            <ul><li><NavLink to="/referencia" end className={({ isActive }) => (isActive ? 'is-active' : undefined)}>Introdução</NavLink></li></ul>
          </div>
          {api.tags.map((t) => (
            <div key={t.id} className="dx-side__group">
              <div className="dx-side__title">{t.name}</div>
              <ul>
                {api.ops.filter((o) => o.tag === t.name).map((o) => (
                  <li key={o.id}>
                    <NavLink to={opPath(o)} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
                      <span className={`wd-m wd-m--${o.method.toLowerCase()}`}>{o.method === 'DELETE' ? 'DEL' : o.method}</span>
                      {o.summary}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>
        <main id="conteudo" className="dx-main wd-refmain" key={pathname}>
          {op ? <Operation op={op} /> : <Overview />}
        </main>
      </div>
    </div>
  )
}
