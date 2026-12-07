const CLIP_L = 'polygon(0 0,100% 18%,100% 82%,0 100%,0 60%,40% 50%,0 40%)'
const CLIP_R = 'polygon(100% 0,0 18%,0 82%,100% 100%,100% 60%,60% 50%,100% 40%)'

/**
 * O símbolo WazaPay: duas barras com o corte em seta, viradas uma para a outra.
 * A marca é só o símbolo, nunca com o nome escrito ao lado.
 */
export function Symbol({ h = 28, color = 'var(--lime)', label }: { h?: number; color?: string; label?: string }) {
  const w = h * 0.6
  return (
    <span role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ display: 'inline-flex', gap: 3 }}>
      <span style={{ width: w, height: h, background: color, clipPath: CLIP_L }} />
      <span style={{ width: w, height: h, background: color, clipPath: CLIP_R }} />
    </span>
  )
}
