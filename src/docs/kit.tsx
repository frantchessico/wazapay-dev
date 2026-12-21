import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { highlight } from './highlight'

/**
 * As peças das páginas da documentação. A linguagem escolhida num bloco de
 * código vale para todos (como no Stripe) e fica guardada no browser.
 */

export type Lang = 'curl' | 'node' | 'php' | 'html' | 'python' | 'go'
const LANG_LABEL: Record<Lang, string> = { curl: 'curl', node: 'Node.js', php: 'PHP', html: 'HTML', python: 'Python', go: 'Go' }
const STORE = 'wazapay-docs-lang'

type LangCtx = { lang: Lang; setLang: (l: Lang) => void }
const LangContext = createContext<LangCtx>({ lang: 'curl', setLang: () => {} })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(STORE) as Lang | null
      return saved && saved in LANG_LABEL ? saved : 'curl'
    } catch {
      return 'curl'
    }
  })
  const setLang = (l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem(STORE, l)
    } catch {
      // modo privado: fica só nesta página
    }
  }
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)

export function CopyButton({ text, label = 'Copiar' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(t)
  }, [copied])
  return (
    <button
      type="button"
      className={`dx-copy${copied ? ' is-done' : ''}`}
      aria-label={copied ? 'Copiado' : label}
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => setCopied(true), () => setCopied(false))
      }}
    >
      <Icon name={copied ? 'check' : 'copy'} size={15} />
      <span>{copied ? 'Copiado' : 'Copiar'}</span>
    </button>
  )
}

/**
 * Um bloco de código. Com várias linguagens mostra separadores; a escolha é
 * global. `title` é o nome do ficheiro ou o pedido.
 */
export function Code({ tabs, title, lang: only, children }: { tabs?: Partial<Record<Lang, string>>; title?: string; lang?: Lang; children?: string }) {
  const { lang, setLang } = useLang()
  const options = tabs ? (Object.keys(tabs) as Lang[]) : []
  const current: Lang = tabs ? (options.includes(lang) ? lang : options[0]) : (only ?? 'curl')
  const text = (tabs ? tabs[current] : children ?? '')!.replace(/^\n+|\s+$/g, '')
  return (
    <div className="dx-code">
      <div className="dx-code__bar">
        {options.length > 1 ? (
          <div role="tablist" aria-label="Linguagem" className="dx-tabs">
            {options.map((o) => (
              <button key={o} type="button" role="tab" aria-selected={o === current} className="dx-tab" onClick={() => setLang(o)}>
                {LANG_LABEL[o]}
              </button>
            ))}
          </div>
        ) : (
          <span className="dx-code__title">{title ?? LANG_LABEL[current]}</span>
        )}
        {options.length > 1 && title ? <span className="dx-code__title dx-code__title--right">{title}</span> : null}
        <CopyButton text={text} />
      </div>
      <pre>
        <code>{highlight(text, current)}</code>
      </pre>
    </div>
  )
}

/** Uma resposta JSON de exemplo. */
export function Response({ status = '200 OK', children }: { status?: string; children: string }) {
  return (
    <div className="dx-code dx-code--response">
      <div className="dx-code__bar">
        <span className="dx-code__title">
          Resposta <b>{status}</b>
        </span>
        <CopyButton text={children.trim()} />
      </div>
      <pre>
        <code>{highlight(children.trim(), 'node')}</code>
      </pre>
    </div>
  )
}

export function H1({ children, kicker }: { children: ReactNode; kicker?: string }) {
  return (
    <header className="dx-head">
      {kicker ? <div className="dx-kicker">{kicker}</div> : null}
      <h1>{children}</h1>
    </header>
  )
}

export function Lead({ children }: { children: ReactNode }) {
  return <p className="dx-lead">{children}</p>
}

export function slug(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function H2({ children, id }: { children: string; id?: string }) {
  const anchor = id ?? slug(children)
  return (
    <h2 id={anchor} className="dx-h2">
      <a href={`#${anchor}`} className="dx-anchor" aria-label={`Ligação para «${children}»`}>
        #
      </a>
      {children}
    </h2>
  )
}

export function H3({ children, id }: { children: string; id?: string }) {
  const anchor = id ?? slug(children)
  return (
    <h3 id={anchor} className="dx-h3">
      {children}
    </h3>
  )
}

export function P({ children }: { children: ReactNode }) {
  return <p className="dx-p">{children}</p>
}

export function C({ children }: { children: ReactNode }) {
  return <code className="dx-inline">{children}</code>
}

export function Callout({ kind = 'info', title, children }: { kind?: 'info' | 'warn' | 'tip'; title?: string; children: ReactNode }) {
  return (
    <aside className={`dx-callout dx-callout--${kind}`} role="note">
      {title ? <strong>{title}</strong> : null}
      <div>{children}</div>
    </aside>
  )
}

/** Passos numerados de um guia. */
export function Steps({ children }: { children: ReactNode }) {
  return <ol className="dx-steps">{children}</ol>
}

export function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="dx-step" id={slug(title)}>
      <h3 className="dx-step__title">{title}</h3>
      <div className="dx-step__body">{children}</div>
    </li>
  )
}

export type Param = { name: string; type: string; required?: boolean; children: ReactNode }

export function Params({ items, title = 'Parâmetros' }: { items: Param[]; title?: string }) {
  return (
    <div className="dx-params">
      <div className="dx-params__title">{title}</div>
      <dl>
        {items.map((p) => (
          <div key={p.name} className="dx-param">
            <dt>
              <code>{p.name}</code>
              <span className="dx-param__type">{p.type}</span>
              {p.required ? <span className="dx-param__req">obrigatório</span> : <span className="dx-param__opt">opcional</span>}
            </dt>
            <dd>{p.children}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function Endpoint({ method, path }: { method: 'GET' | 'POST' | 'PATCH' | 'DELETE'; path: string }) {
  return (
    <div className="dx-endpoint">
      <span className={`dx-method dx-method--${method.toLowerCase()}`}>{method}</span>
      <code>{path}</code>
      <CopyButton text={`https://api.wazapay.co.mz${path}`} label="Copiar o endereço" />
    </div>
  )
}

export function Cards({ children }: { children: ReactNode }) {
  return <div className="dx-cards">{children}</div>
}

export function Card({ to, title, icon, children }: { to: string; title: string; icon?: Parameters<typeof Icon>[0]['name']; children: ReactNode }) {
  return (
    <Link to={to} className="dx-card">
      {icon ? (
        <span className="dx-card__icon">
          <Icon name={icon} size={20} />
        </span>
      ) : null}
      <span className="dx-card__title">{title}</span>
      <span className="dx-card__text">{children}</span>
      <span className="dx-card__go" aria-hidden="true">
        <Icon name="arrow" size={16} />
      </span>
    </Link>
  )
}

/** Duas colunas: explicação à esquerda, código à direita (em ecrã largo). */
export function Split({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <div className="dx-split">
      <div className="dx-split__text">{children}</div>
      <div className="dx-split__code">{aside}</div>
    </div>
  )
}

export function Next({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="dx-next">
      <span className="dx-next__label">A seguir</span>
      <span className="dx-next__title">
        {children} <Icon name="arrow" size={18} />
      </span>
    </Link>
  )
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="dx-table">
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Os endereços que a documentação repete. */
export const API = 'https://api.wazapay.co.mz'
export const SANDBOX = 'https://sandbox.wazapay.co.mz'
export const PAY = 'https://pay.wazapay.co.mz'
export const PANEL = 'https://b2b.wazapay.co.mz'
export const SITE = 'https://www.wazapay.co.mz'
