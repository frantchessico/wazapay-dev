import type { ReactNode } from 'react'

/**
 * Realce de sintaxe mínimo para os exemplos da documentação: comentários,
 * texto entre aspas, números e palavras-chave. Sem dependências e sem HTML
 * cru — cada pedaço é um <span>, por isso nada no exemplo se executa.
 */

type Kind = 'c' | 's' | 'k' | 'n' | 'p'

const KEYWORDS: Record<string, string[]> = {
  node: ['import', 'from', 'const', 'let', 'await', 'async', 'return', 'if', 'else', 'try', 'catch', 'throw', 'new', 'function', 'export', 'default', 'true', 'false', 'null', 'instanceof', 'require'],
  php: ['use', 'new', 'return', 'if', 'else', 'try', 'catch', 'throw', 'function', 'echo', 'true', 'false', 'null', 'require', 'exit', 'instanceof'],
  python: ['import', 'from', 'def', 'return', 'if', 'else', 'try', 'except', 'raise', 'True', 'False', 'None', 'not', 'and', 'or', 'with', 'as'],
  go: ['package', 'import', 'func', 'return', 'if', 'else', 'for', 'range', 'switch', 'case', 'var', 'const', 'type', 'struct', 'map', 'defer', 'nil', 'true', 'false', 'string', 'bool', 'byte', 'error'],
  curl: ['curl'],
  html: [],
}

const COMMENT: Record<string, RegExp> = {
  node: /\/\/[^\n]*/y,
  go: /\/\/[^\n]*/y,
  php: /(\/\/|#)[^\n]*/y,
  python: /#[^\n]*/y,
  curl: /#[^\n]*/y,
  html: /<!--[\s\S]*?-->/y,
}

export function tokens(code: string, lang: string): Array<[Kind | null, string]> {
  const out: Array<[Kind | null, string]> = []
  const words = new Set(KEYWORDS[lang] ?? [])
  const comment = COMMENT[lang] ?? COMMENT.node
  let plain = ''
  const flush = () => {
    if (plain) out.push([null, plain])
    plain = ''
  }
  let i = 0
  while (i < code.length) {
    comment.lastIndex = i
    const atLineStart = i === 0 || code[i - 1] === '\n' || /\s/.test(code[i - 1])
    const cm = (lang !== 'curl' || atLineStart) && (lang !== 'php' || code[i] !== '#' || atLineStart) ? comment.exec(code) : null
    if (cm && cm.index === i) {
      flush()
      out.push(['c', cm[0]])
      i += cm[0].length
      continue
    }
    const ch = code[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      let j = i + 1
      while (j < code.length && code[j] !== ch && !(ch !== '`' && code[j] === '\n')) {
        if (code[j] === '\\') j++
        j++
      }
      flush()
      out.push(['s', code.slice(i, j + 1)])
      i = j + 1
      continue
    }
    if (/[0-9]/.test(ch) && !/[A-Za-z0-9_$]/.test(code[i - 1] ?? '')) {
      const m = /^[0-9][0-9_.]*/.exec(code.slice(i))!
      flush()
      out.push(['n', m[0]])
      i += m[0].length
      continue
    }
    if (/[A-Za-z_$]/.test(ch) && !/[A-Za-z0-9_$-]/.test(code[i - 1] ?? '')) {
      const m = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(code.slice(i))!
      if (words.has(m[0])) {
        flush()
        out.push(['k', m[0]])
      } else {
        plain += m[0]
      }
      i += m[0].length
      continue
    }
    plain += ch
    i++
  }
  flush()
  return out
}

export function highlight(code: string, lang: string): ReactNode[] {
  return tokens(code, lang).map(([kind, text], i) => (kind ? <span key={i} className={`t-${kind}`}>{text}</span> : text))
}
