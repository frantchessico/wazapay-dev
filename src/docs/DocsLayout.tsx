import { useEffect, useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useMenu } from '../Shell'
import { PANEL } from './kit'
import { pages, sections } from './nav'

/** «Nesta página»: os h2 do artigo, com o que está à vista marcado. */
export function Toc({ pathname }: { pathname: string }) {
  const [items, setItems] = useState<Array<{ id: string; text: string }>>([])
  const [active, setActive] = useState('')
  useEffect(() => {
    // Os h2, e nos guias por passos o título de cada passo.
    const hs = Array.from(document.querySelectorAll<HTMLElement>('.dx-article h2[id], .dx-article .dx-step[id]'))
    setItems(hs.map((h) => ({ id: h.id, text: ((h.matches('.dx-step') ? h.querySelector('h3')?.textContent : h.textContent) ?? '').replace(/^#/, '') })))
    if (hs.length === 0) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -70% 0px' },
    )
    hs.forEach((h) => io.observe(h))
    return () => io.disconnect()
  }, [pathname])
  if (items.length < 2) return <div className="dx-toc" />
  return (
    <nav className="dx-toc" aria-label="Nesta página">
      <div className="dx-toc__title">Nesta página</div>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} className={active === i.id ? 'is-active' : undefined}>{i.text}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Título da página e posição do scroll, ao mudar de rota. */
export function usePageMeta(title: string) {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    document.title = title
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) { el.scrollIntoView(); return }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash, title])
}

export function DocsLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const { open } = useMenu()
  const index = pages.findIndex((p) => p.path === pathname)
  const page = pages[index]
  const guides = pages.filter((p) => p.path.startsWith('/docs'))
  const gi = guides.findIndex((p) => p.path === pathname)
  usePageMeta(page ? `${page.title} — WazaPay Developers` : 'Documentação — WazaPay Developers')
  return (
    <div className="dx">
      <div className="dx-body">
        <aside className={`dx-side${open ? ' is-open' : ''}`} aria-label="Documentação">
          {sections.map((s) => (
            <div key={s.title} className="dx-side__group">
              <div className="dx-side__title">{s.title}</div>
              <ul>
                {s.pages.map((p) => (
                  <li key={p.path}>
                    <NavLink to={p.path} end className={({ isActive }) => (isActive ? 'is-active' : undefined)}>{p.title}</NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="dx-side__group">
            <div className="dx-side__title">Ajuda</div>
            <ul>
              <li><a href="/wazapay-v1.yaml" download>OpenAPI (wazapay-v1.yaml)</a></li>
              <li><a href={`${PANEL}/programadores`}>Painel Negócios › Programadores</a></li>
            </ul>
          </div>
        </aside>
        <main id="conteudo" className="dx-main">
          <article className="dx-article" key={pathname}>{children}</article>
          {gi >= 0 ? (
            <nav className="wd-pager" aria-label="Páginas vizinhas">
              {gi > 0 ? <NavLink to={guides[gi - 1].path} className="wd-pager__prev">← {guides[gi - 1].title}</NavLink> : <span />}
              {gi < guides.length - 1 ? <NavLink to={guides[gi + 1].path} className="wd-pager__next">{guides[gi + 1].title} →</NavLink> : <span />}
            </nav>
          ) : null}
        </main>
        <Toc pathname={pathname} />
      </div>
    </div>
  )
}
