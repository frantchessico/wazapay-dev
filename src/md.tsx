import type { ReactNode } from 'react'
import { Code } from './docs/kit'

/**
 * O Markdown do contrato e do changelog (parágrafos, listas, tabelas, blocos
 * de código, `código` e **negrito**), sem HTML cru: cada pedaço é um elemento.
 */
export function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1] !== undefined) out.push(<code key={m.index} className="dx-inline">{m[1]}</code>)
    else if (m[2] !== undefined) out.push(<strong key={m.index}>{m[2]}</strong>)
    else out.push(/^https?:/.test(m[4]) ? <a key={m.index} href={m[4]}>{m[3]}</a> : m[3])
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function Markdown({ text, headings = false }: { text: string; headings?: boolean }) {
  const lines = text.replace(/\r/g, '').split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  const key = () => blocks.length
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3)
      const buf: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) buf.push(lines[i++])
      i++
      blocks.push(<Code key={key()} lang={lang === 'bash' || lang === '' ? 'curl' : 'node'} title={lang === 'json' ? 'JSON' : lang === 'bash' ? 'Terminal' : 'Exemplo'}>{buf.join('\n')}</Code>)
      continue
    }
    const h = /^(#{2,4})\s+(.*)$/.exec(line)
    if (h) {
      blocks.push(headings ? <h2 key={key()} className="dx-h2" id={h[2].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-')}>{h[2]}</h2> : <h3 key={key()} className="dx-h3">{h[2]}</h3>)
      i++
      continue
    }
    if (line.trim().startsWith('|')) {
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const cells = lines[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
        if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells)
        i++
      }
      const [head, ...body] = rows
      blocks.push(
        <div key={key()} className="dx-table"><table><thead><tr>{head.map((c, j) => <th key={j} scope="col">{inline(c)}</th>)}</tr></thead><tbody>{body.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{inline(c)}</td>)}</tr>)}</tbody></table></div>,
      )
      continue
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line)
      const items: string[] = []
      while (i < lines.length && (/^\s*([-*]|\d+\.)\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        if (/^\s*([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ''))
        else items[items.length - 1] += ' ' + lines[i].trim()
        i++
      }
      const L = ordered ? 'ol' : 'ul'
      blocks.push(<L key={key()} className="dx-list">{items.map((t, j) => <li key={j}>{inline(t)}</li>)}</L>)
      continue
    }
    const buf: string[] = []
    while (i < lines.length && lines[i].trim() && !/^\s*([-*]|\d+\.)\s+/.test(lines[i]) && !lines[i].trim().startsWith('|') && !lines[i].trim().startsWith('```') && !/^#{2,4}\s/.test(lines[i])) buf.push(lines[i++].trim())
    blocks.push(<p key={key()} className="dx-p">{inline(buf.join(' '))}</p>)
  }
  return <>{blocks}</>
}
