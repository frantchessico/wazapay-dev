import { Link } from 'react-router-dom'
import { LIBS } from './libs'

export function LibGrid() {
  return (
    <div className="wd-tiles wd-libs">
      {LIBS.map((l) => (
        <Link key={l.name} to={l.to} className="wd-tile wd-tile--link wd-lib">
          <span className="wd-lib__head"><span className="wd-tile__t">{l.name}</span><span className={`wd-tag${l.tag === 'Guia' ? '' : ' wd-tag--lime'}`}>{l.tag}</span></span>
          <span className="wd-tile__d">{l.text}</span>
          <span className="wd-lib__cmd"><code>{l.cmd}</code></span>
        </Link>
      ))}
    </div>
  )
}
