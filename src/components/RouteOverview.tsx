import mapBase from '../assets/img/map-base.svg'
import mapFurniture from '../assets/img/map-furniture.svg'
import { product } from '../data'
import { MAP, labels, legCount, picks, route, type Pt } from '../storeRoute'
import s from './RouteOverview.module.css'

/** The part of the 1122 × 855 map the store floor occupies. */
const view = { x: 0, y: 70, w: 1060, h: 770 }
const at = (p: Pt) => ({ left: `${((p.x - view.x) / view.w) * 100}%`, top: `${((p.y - view.y) / view.h) * 100}%` })

/** Static whole-store map with the walking route to D4 and the products picked along it. */
export function RouteOverview({ label, hereLabel }: { label: string; hereLabel?: string }) {
  const points = route.map((p) => `${p.x},${p.y}`).join(' ')
  const end = route[legCount]
  return (
    <div className={s.map} style={{ aspectRatio: `${view.w} / ${view.h}` }} role="img" aria-label={label}>
      <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} className={s.svg} aria-hidden>
        <image href={mapBase} width={MAP.w} height={MAP.h} />
        <ellipse cx={end.x} cy={end.y} rx={34} ry={20} className={s.floorGlow} />
        <polyline points={points} className={s.casing} />
        <polyline points={points} className={s.line} />
        <polyline points={points} className={s.dots} />
        <image href={mapFurniture} width={MAP.w} height={MAP.h} />
      </svg>

      {labels.map((l) => (
        <span key={l.text} className={s.label} style={at(l)}>
          {l.text}
        </span>
      ))}

      {picks.map((p) => (
        <span key={p.id} className={s.pick} style={at(p.at)}>
          <img src={p.image} alt="" data-fit={p.fit} />
        </span>
      ))}

      <span className={s.pin} style={at(end)}>
        <span>
          <b>{product.location.code}</b>
          {product.name}
        </span>
      </span>

      <span className={s.you} style={at(route[0])}>
        {hereLabel && <span className={s.hereTag}>{hereLabel}</span>}
      </span>
    </div>
  )
}
