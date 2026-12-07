import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { Symbol } from '@/components/Symbol'
import { PANEL } from './docs/kit'
import { searchAll } from './data'

/** O menu lateral (documentação, referência) em ecrãs estreitos: abre-se no cabeçalho. */
const MenuContext = createContext<{ open: boolean; close: () => void }>({ open: false, close: () => {} })
export const useMenu = () => useContext(MenuContext)

function SearchDialog({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const results = useMemo(() => searchAll(q), [q])
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => input.current?.focus(), [])
  useEffect(() => setSel(0), [q])
  const go = (path: string) => { onClose(); navigate(path) }
  return (
    <div className="dx-search" role="dialog" aria-modal="true" aria-label="Procurar na documentação" onMouseDown={onClose}>
      <div className="dx-search__box" onMouseDown={(e) => e.stopPropagation()}>
        <div className="dx-search__field">
          <Icon name="search" size={18} />
          <input
            ref={input}
            value={q}
            placeholder="Procurar: webhooks, reembolso, checkouts…"
            aria-label="Procurar"
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose()
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
              if (e.key === 'Enter' && results[sel]) go(results[sel].path)
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <ul className="dx-search__list" role="listbox">
          {results.length === 0 ? <li className="dx-search__empty">Nada encontrado para «{q}».</li> : null}
          {results.map((p, i) => (
            <li key={p.path} role="option" aria-selected={i === sel}>
              <button type="button" className={i === sel ? 'is-sel' : undefined} onMouseEnter={() => setSel(i)} onClick={() => go(p.path)}>
                <span className="dx-search__t">{p.title} <em className="wd-hit">{p.kind}</em></span>
                <span className="dx-search__s">{p.summary}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const NAV = [
  { to: '/docs', label: 'Documentação', match: (p: string) => p.startsWith('/docs') && !p.startsWith('/docs/bibliotecas') },
  { to: '/referencia', label: 'Referência da API', match: (p: string) => p.startsWith('/referencia') },
  { to: '/docs/bibliotecas', label: 'Bibliotecas', match: (p: string) => p.startsWith('/docs/bibliotecas') },
  { to: '/novidades', label: 'Novidades', match: (p: string) => p.startsWith('/novidades') },
]

export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [searching, setSearching] = useState(false)
  const [open, setOpen] = useState(false)
  const hasSide = pathname.startsWith('/docs') || pathname.startsWith('/referencia')
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setSearching(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <MenuContext.Provider value={{ open, close: () => setOpen(false) }}>
      <a href="#conteudo" className="skip-link">Saltar para o conteúdo</a>
      <header className={`wd-top${pathname === '/' ? ' wd-top--lime' : ''}`}>
        <div className="wd-top__in">
          {hasSide ? (
            <button type="button" className="wd-top__menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
              {open ? <Icon name="close" size={20} /> : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>}
            </button>
          ) : null}
          <Link to="/" className="wd-brand" aria-label="WazaPay Developers — início">
            <Symbol h={24} color={pathname === '/' ? 'var(--ground)' : undefined} />
            <span className="wd-brand__name">WazaPay</span>
            <span className="wd-brand__tag">Developers</span>
          </Link>
          <nav className="wd-nav" aria-label="Principal">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={n.match(pathname) ? 'is-active' : undefined}>{n.label}</NavLink>
            ))}
          </nav>
          <button type="button" className="wd-search" onClick={() => setSearching(true)}>
            <Icon name="search" size={16} />
            <span>Procurar…</span>
            <kbd>/</kbd>
          </button>
          <a href={PANEL} className="wd-top__panel">Entrar no painel</a>
          <a href={`${PANEL}/programadores`} className="wd-top__cta">Obter chave de teste</a>
        </div>
      </header>
      {children}
      <footer className="wd-foot">
        <div className="wd-foot__in">
          <div className="wd-foot__col">
            <div className="wd-brand"><Symbol h={22} /><span className="wd-brand__name">WazaPay</span><span className="wd-brand__tag">Developers</span></div>
            <span className="wd-foot__muted">WAZAPAY, SA · Maputo</span>
          </div>
          <div className="wd-foot__col">
            <div className="wd-kicker wd-kicker--muted">Documentação</div>
            <Link to="/docs/inicio-rapido">Início rápido</Link>
            <Link to="/referencia">Referência da API</Link>
            <Link to="/novidades">Novidades da API</Link>
            <a href="/wazapay-v1.yaml" download>OpenAPI (wazapay-v1.yaml)</a>
          </div>
          <div className="wd-foot__col">
            <div className="wd-kicker wd-kicker--muted">Ajuda para integrar</div>
            <a href="mailto:apoio@wazapay.co.mz">apoio@wazapay.co.mz</a>
            <a href="tel:+258841261430">+258 84 126 1430</a>
          </div>
        </div>
      </footer>
      {searching ? <SearchDialog onClose={() => setSearching(false)} /> : null}
    </MenuContext.Provider>
  )
}
