import { useReducer, type CSSProperties } from 'react'
import { Icon } from '../components/Icon'
import { img, product } from '../data'
import { useApp } from '../state'
import { AppBar } from './Journey'
import s from './Explore.module.css'

/* The game works in floor metres from the entrance: u = straight ahead, v = to the right.
 * In the real thing u/v would come from indoor positioning; here each tap moves you. */
type Spot = { u: number; v: number }
const TARGET: Spot = { u: 27, v: 3 } // display D4, measured from the entrance on the store map
const STEP = 3 // metres per "walk"
const BOUNDS = { u: [0, 48], v: [-12, 36] }
const FAR = 34 // distance that counts as ice cold
const headings: Spot[] = [
  { u: 1, v: 0 },
  { u: 0, v: 1 },
  { u: -1, v: 0 },
  { u: 0, v: -1 },
]

const distTo = (p: Spot) => Math.hypot(TARGET.u - p.u, TARGET.v - p.v)
const heatOf = (p: Spot) => Math.max(0, Math.min(1, 1 - distTo(p) / FAR))

/* JYSK blue when cold, through sky blue and offer yellow, to JYSK red when you're there. */
const stops = [
  [20, 60, 138],
  [52, 128, 214],
  [246, 186, 20],
  [232, 118, 43],
  [192, 41, 49],
]
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const heatColor = (t: number) => {
  const x = Math.max(0, Math.min(0.999, t)) * (stops.length - 1)
  const i = Math.floor(x)
  return `rgb(${mix(stops[i], stops[i + 1], x - i).join(',')})`
}
const heatWord = (t: number) => (t < 0.2 ? 'Ice cold' : t < 0.4 ? 'Cold' : t < 0.6 ? 'Getting warm' : t < 0.8 ? 'Warm' : t < 0.94 ? 'Hot' : 'On fire!')
const degrees = (t: number) => Math.round(2 + t * 38)

/** Gauge arc from 135° (bottom left) clockwise through `t` of 270°, around (150, 150). */
const arcPath = (r: number, t: number) => {
  const a0 = (135 * Math.PI) / 180
  const a1 = ((135 + t * 270) * Math.PI) / 180
  const p = (a: number) => `${(150 + Math.cos(a) * r).toFixed(2)} ${(150 + Math.sin(a) * r).toFixed(2)}`
  return `M ${p(a0)} A ${r} ${r} 0 ${t * 270 > 180 ? 1 : 0} 1 ${p(a1)}`
}

type Feedback = 'start' | 'warmer' | 'colder' | 'same' | 'turned' | 'wall' | 'hint'
const feedbackCopy: Record<Exclude<Feedback, 'hint'>, string> = {
  start: 'Walk around the store. Your phone gets warmer the closer you are to PURHUS.',
  warmer: 'Warmer! Keep going this way.',
  colder: 'Colder. Try turning.',
  same: 'About the same. Try another direction.',
  turned: 'Turned. Take a few steps to feel the difference.',
  wall: 'That’s a wall. Turn around.',
}

type Game = { pos: Spot; facing: number; feedback: Feedback; hint: string; trail: number[]; colderInARow: number; moves: number }
type Action = { type: 'turn'; dir: 1 | -1 } | { type: 'walk' } | { type: 'hint' }

const start: Game = { pos: { u: 0, v: 0 }, facing: 0, feedback: 'start', hint: '', trail: [heatOf({ u: 0, v: 0 })], colderInARow: 0, moves: 0 }

function play(g: Game, a: Action): Game {
  if (a.type === 'turn') return { ...g, facing: (g.facing + a.dir + 4) % 4, feedback: 'turned' }
  if (a.type === 'hint') {
    // which way is warmer, relative to where you are facing
    const f = headings[g.facing]
    const r = headings[(g.facing + 1) % 4]
    const du = TARGET.u - g.pos.u
    const dv = TARGET.v - g.pos.v
    const ahead = du * f.u + dv * f.v
    const right = du * r.u + dv * r.v
    const hint =
      Math.abs(ahead) >= Math.abs(right)
        ? ahead > 0
          ? 'Hint: it’s warmer straight ahead.'
          : 'Hint: it’s warmer behind you.'
        : right > 0
          ? 'Hint: it’s warmer to your right.'
          : 'Hint: it’s warmer to your left.'
    return { ...g, feedback: 'hint', hint, colderInARow: 0 }
  }
  const h = headings[g.facing]
  const next = { u: g.pos.u + h.u * STEP, v: g.pos.v + h.v * STEP }
  const moves = g.moves + 1
  if (next.u < BOUNDS.u[0] || next.u > BOUNDS.u[1] || next.v < BOUNDS.v[0] || next.v > BOUNDS.v[1]) return { ...g, moves, feedback: 'wall' }
  const change = distTo(g.pos) - distTo(next)
  const feedback: Feedback = change > 0.5 ? 'warmer' : change < -0.5 ? 'colder' : 'same'
  return {
    ...g,
    pos: next,
    moves,
    feedback,
    trail: [...g.trail, heatOf(next)].slice(-16),
    colderInARow: feedback === 'colder' ? g.colderInARow + 1 : 0,
  }
}

/** Hot & cold: find the chair without a map, by following how warm the phone gets. */
export function HotCold() {
  const { go, store } = useApp()
  const [g, dispatch] = useReducer(play, start)

  const t = heatOf(g.pos)
  const found = distTo(g.pos) <= 2.2
  const R = 132
  const knobAngle = (135 + t * 270) * (Math.PI / 180)

  const walk = () => {
    dispatch({ type: 'walk' })
    // a buzz that gets quicker as you get warmer (Android; iOS ignores it)
    if ('vibrate' in navigator) navigator.vibrate(t > 0.75 ? [25, 45, 25, 45, 25] : t > 0.5 ? [25, 60, 25] : 25)
  }

  return (
    <div className={s.game} data-found={found} style={{ '--heat': heatColor(t), '--pulse': `${1.8 - t * 1.35}s` } as CSSProperties}>
      <AppBar title="Hot & cold" kicker={`JYSK ${store?.short ?? 'Viby J'} · Find it without a map`} />

      <div className={s.mission}>
        <img src={img.purhus1} alt="" />
        <div>
          <b>Find {product.name}</b>
          <span>Off-white dining chair · somewhere near you</span>
        </div>
        <span className={s.moves}>{g.moves} moves</span>
      </div>

      <div className={s.stage}>
        <div className={s.orbWrap}>
          <svg className={s.gauge} viewBox="0 0 300 300" aria-hidden>
            <defs>
              <linearGradient id="heat-track" gradientUnits="userSpaceOnUse" x1="20" y1="150" x2="280" y2="150">
                {stops.map((_, i) => (
                  <stop key={i} offset={i / (stops.length - 1)} stopColor={heatColor(i / (stops.length - 1))} />
                ))}
              </linearGradient>
            </defs>
            <path d={arcPath(R, 1)} className={s.track} />
            <path d={arcPath(R, Math.max(0.01, t))} className={s.fill} />
            {Array.from({ length: 19 }, (_, i) => {
              const a = (135 + (i / 18) * 270) * (Math.PI / 180)
              const inner = i % 6 === 0 ? 104 : 109
              return <line key={i} x1={150 + Math.cos(a) * 115} y1={150 + Math.sin(a) * 115} x2={150 + Math.cos(a) * inner} y2={150 + Math.sin(a) * inner} className={s.tick} />
            })}
            <text x="62" y="262" className={s.gaugeEnd}>
              Cold
            </text>
            <text x="238" y="262" className={s.gaugeEnd}>
              Hot
            </text>
            <circle cx={150 + Math.cos(knobAngle) * R} cy={150 + Math.sin(knobAngle) * R} r="10" className={s.knob} />
          </svg>

          <span className={s.ring} />
          <span className={s.ring} style={{ animationDelay: 'calc(var(--pulse) / 2)' }} />
          <div className={s.orb}>
            {found ? (
              <Icon name="checkCircle" size={64} strokeWidth={2} />
            ) : (
              <>
                <span className={s.deg}>
                  {degrees(t)}
                  <small>°</small>
                </span>
                <span className={s.word}>{heatWord(t)}</span>
              </>
            )}
          </div>
        </div>

        <p className={s.feedback} aria-live="polite" key={`${g.moves}-${g.facing}-${g.feedback}`} data-kind={g.feedback}>
          {found ? (
            <>You’re on fire! PURHUS is right here on display {product.location.code}.</>
          ) : (
            <>
              {g.feedback === 'warmer' && <Icon name="arrowUp" size={16} strokeWidth={2.8} />}
              {g.feedback === 'colder' && <Icon name="arrowUp" size={16} strokeWidth={2.8} style={{ transform: 'rotate(180deg)' }} />}
              {g.feedback === 'hint' ? g.hint : feedbackCopy[g.feedback]}
            </>
          )}
        </p>

        <div className={s.trailWrap}>
          <span>Your trail</span>
          <div className={s.trail} aria-label="How warm each step was">
            {g.trail.map((h, i) => (
              <i key={i} style={{ height: `${18 + h * 82}%`, background: heatColor(h) }} />
            ))}
          </div>
        </div>
      </div>

      {found ? (
        <div className={s.foundCard}>
          <img src={img.instoreChair} alt="" />
          <div>
            <b>Found it in {g.moves} moves</b>
            <span>PURHUS · display {product.location.code}, Dining</span>
          </div>
          <button className="btn btn--primary btn--lg" onClick={() => go('found', { replace: true })}>
            Try it
          </button>
        </div>
      ) : (
        <div className={s.controls}>
          <div className={s.pad}>
            <button className="btn btn--secondary" onClick={() => dispatch({ type: 'turn', dir: -1 })} aria-label="Turn left">
              <Icon name="turnLeft" size={22} strokeWidth={2.4} />
              Turn left
            </button>
            <button className="btn btn--primary" onClick={walk} aria-label={`Walk ${STEP} metres`}>
              <Icon name="walk" size={24} strokeWidth={2.2} />
              Walk {STEP} m
            </button>
            <button className="btn btn--secondary" onClick={() => dispatch({ type: 'turn', dir: 1 })} aria-label="Turn right">
              <Icon name="turnRight" size={22} strokeWidth={2.4} />
              Turn right
            </button>
          </div>
          <div className={s.helpRow}>
            <button onClick={() => dispatch({ type: 'hint' })} data-nudge={g.colderInARow >= 2}>
              <Icon name="sparkle" size={15} strokeWidth={2.2} /> Need a hint?
            </button>
            <button onClick={() => go('directions', { replace: true })}>
              <Icon name="map" size={15} strokeWidth={2.2} /> Show me the route
            </button>
          </div>
          <p className={s.protoNote}>Prototype · tap to simulate turning and walking</p>
        </div>
      )}
    </div>
  )
}
