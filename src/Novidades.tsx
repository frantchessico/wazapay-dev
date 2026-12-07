import { longDate, news } from './data'
import { usePageMeta } from './docs/DocsLayout'
import { inline } from './md'

export function Entry({ kind, text }: { kind: string; text: string }) {
  return (
    <li className="wd-entry">
      <span className={`wd-badge wd-badge--${kind === 'Adicionado' ? 'add' : kind === 'Retirado' || kind === 'Segurança' ? 'warn' : 'chg'}`}>{kind}</span>
      <span>{inline(text.charAt(0).toUpperCase() + text.slice(1))}</span>
    </li>
  )
}

export default function Novidades() {
  usePageMeta('Novidades — WazaPay Developers')
  return (
    <main id="conteudo" className="wd-page">
      <div className="wd-kicker">Novidades</div>
      <h1 className="wd-h1">O que mudou para quem integra</h1>
      <p className="wd-lead">Uma entrada por mudança visível, com a versão mais recente primeiro.</p>
      <nav className="wd-chips" aria-label="Produtos">
        {news.map((p) => <a key={p.id} href={`#${p.id}`}>{p.name}</a>)}
      </nav>
      {news.map((p) => (
        <section key={p.id} className="wd-news">
          <h2 id={p.id} className="wd-h2">{p.name}</h2>
          {p.releases.map((r) => (
            <article key={r.version} className="wd-release" id={`${p.id}-${r.version.replace(/\./g, '-')}`}>
              <header><span className="wd-release__v">{r.version}</span><span className="wd-release__d">{longDate(r.date)}</span></header>
              <ul>{r.entries.map((e, i) => <Entry key={i} {...e} />)}</ul>
            </article>
          ))}
        </section>
      ))}
    </main>
  )
}
