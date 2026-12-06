import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Icon } from '../components/Icon'
import logo from '../assets/icons/logo.svg'
import mapBase from '../assets/img/map-base.svg'
import mapFurniture from '../assets/img/map-furniture.svg'
import { fmt, img, product } from '../data'
import {
  MAP,
  along,
  cum,
  dirs,
  eta,
  getDirectionsMode,
  labels,
  legCount,
  maneuver,
  metres,
  pickAt,
  picks,
  route,
  setDirectionsMode,
  steps,
  total,
  type DirectionsMode,
  type Pt,
} from '../storeRoute'
import { useApp } from '../state'
import s from './Directions.module.css'

/* Camera: a map point is centred in the free window between the instruction card and the sheet. */
const WINDOW_TOP = 200
const TOOLS_ROW = 64 // store chip / product card above the sheet
const FOLLOW_ZOOM = 1.45
const SPEED = 62 // map units per second on the live walk
const SPEED_LOOKING = 24 // slow down while a product is pointed out
const SPEED_STEP = 150 // gliding to the next turn in step-by-step mode

type Cam = { x: number; y: number; k: number }
type Frame = { d: number; cam: Cam; heading: number }

export function Directions() {
  const { go, back, store, showToast } = useApp()
  const screenRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const [size, setSize] = useState({ w: 402, h: 874 })
  const [sheetH, setSheetH] = useState(260)
  const [mode, setMode] = useState<DirectionsMode>(getDirectionsMode)
  const [step, setStep] = useState(0) // step-by-step: standing at route point `step`
  const [playing, setPlaying] = useState(false)
  const [overview, setOverview] = useState(false)
  const [saved, setSaved] = useState<string[]>([])
  const [frame, setFrame] = useState<Frame | null>(null)
  const walked = useRef(0)

  useLayoutEffect(() => {
    const el = screenRef.current
    const sheet = sheetRef.current
    if (!el || !sheet) return
    const ro = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight })
      setSheetH(sheet.offsetHeight)
    })
    ro.observe(el)
    ro.observe(sheet)
    return () => ro.disconnect()
  }, [])

  // Live values for the animation loop.
  const live = useRef({ playing, overview, size, sheetH, mode, step })
  useEffect(() => {
    live.current = { playing, overview, size, sheetH, mode, step }
  }, [playing, overview, size, sheetH, mode, step])

  // Start the live walk once the camera has flown in from the store overview.
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (live.current.mode === 'live') setPlaying(true)
    }, 1300)
    return () => window.clearTimeout(t)
  }, [])

  // One requestAnimationFrame loop drives position, heading and a smoothed camera for both modes.
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const start = last
    let heading = along(0).heading
    let cam: Cam | null = null

    const shotFor = (focus: Pt, k: number, dy: number, extraInset = 0): Cam => {
      const { size, sheetH } = live.current
      const winH = Math.max(140, size.h - WINDOW_TOP - sheetH - TOOLS_ROW - extraInset)
      return { k, x: size.w / 2 - k * focus.x, y: WINDOW_TOP + winH * (0.5 + dy) - k * focus.y }
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const { playing, overview, size, sheetH, mode, step } = live.current
      let d = walked.current

      if (mode === 'live') {
        if (playing && d < total) d = Math.min(total, d + dt * (pickAt(d) ? SPEED_LOOKING : SPEED))
      } else {
        const target = cum[Math.min(step, legCount)]
        const delta = target - d
        d += Math.sign(delta) * Math.min(Math.abs(delta), dt * SPEED_STEP)
      }
      walked.current = d

      const pos = along(d)
      const turn = ((pos.heading - heading + 540) % 360) - 180
      heading += turn * (1 - Math.exp(-dt * 7))

      let target: Cam
      if (now - start < 650) {
        target = shotFor({ x: MAP.w / 2, y: MAP.h / 2 }, Math.min(0.36, (size.w - 16) / 1050), 0)
      } else if (overview) {
        target = shotFor({ x: 518, y: 470 }, Math.min(0.6, (size.w - 24) / 1000), 0)
      } else if (d >= total) {
        target = shotFor(route[legCount], 1.75, 0.1)
      } else if (mode === 'steps') {
        // frame the whole stretch you are about to walk
        const a = route[step]
        const b = route[Math.min(step + 1, legCount)]
        const winH = Math.max(140, size.h - WINDOW_TOP - sheetH - TOOLS_ROW)
        const k = Math.max(0.75, Math.min(1.7, (size.w - 70) / (Math.abs(b.x - a.x) + 90), winH / (Math.abs(b.y - a.y) + 110)))
        target = shotFor({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, k, 0)
      } else {
        // look a little ahead, and lean towards a product while it is pointed out
        const ahead = { x: pos.x + dirs[pos.leg].x * 40, y: pos.y + dirs[pos.leg].y * 40 }
        const look = pickAt(d)
        const focus = look ? { x: (ahead.x + look.at.x) / 2, y: (ahead.y + look.at.y) / 2 } : ahead
        // the product card covers the lower part of the map, so frame higher while it shows
        target = shotFor(focus, look ? FOLLOW_ZOOM * 0.82 : FOLLOW_ZOOM, look ? 0.06 : 0.08, look ? 120 : 0)
      }
      if (!cam) cam = target
      const a = 1 - Math.exp(-dt * 2.6)
      cam = { x: cam.x + (target.x - cam.x) * a, y: cam.y + (target.y - cam.y) * a, k: cam.k + (target.k - cam.k) * a }

      setFrame({ d, cam, heading })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const d = frame?.d ?? 0
  const arrived = d >= total - 0.5

  useEffect(() => {
    if (!arrived) return
    const t = window.setTimeout(() => go('found', { replace: true }), 2400)
    return () => window.clearTimeout(t)
  }, [arrived, go])

  // Keep the current step in view in the step list.
  useEffect(() => {
    const list = listRef.current
    const row = list?.querySelector<HTMLElement>('[data-state="current"]')
    if (list && row) list.scrollTo({ top: row.offsetTop - 8, behavior: 'smooth' })
  }, [step, mode])

  const switchMode = (m: DirectionsMode) => {
    if (m === mode) return
    setDirectionsMode(m)
    setOverview(false)
    if (m === 'steps') {
      // continue from the nearest turn
      const here = walked.current
      const { leg } = along(here)
      setStep(here - cum[leg] > (cum[leg + 1] - cum[leg]) / 2 ? leg + 1 : leg)
      setPlaying(false)
    } else {
      setPlaying(!arrived)
    }
    setMode(m)
  }

  const cam = frame?.cam ?? { x: 0, y: 0, k: 0.36 }
  const inv = 1 / cam.k
  const pos = along(d)
  const isLive = mode === 'live'
  const active = arrived || !isLive ? undefined : pickAt(d)
  const passed = picks.filter((p) => d > p.to).length
  const left = total - d
  const legPicks = !isLive && step < legCount ? steps[step].picks.map((p) => p.id) : []

  const toggleSave = (id: string) => {
    const on = !saved.includes(id)
    setSaved((list) => (on ? [...list, id] : list.filter((x) => x !== id)))
    showToast(on ? 'Saved to your list' : 'Removed from your list')
  }

  const points = route.map((p) => `${p.x},${p.y}`).join(' ')

  return (
    <div className={s.screen} ref={screenRef} style={{ '--sheet-h': `${sheetH}px` } as CSSProperties}>
      <div className={s.world} style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.k})`, '--inv': inv } as CSSProperties}>
        <img src={mapBase} alt="" className={s.layer} draggable={false} />

        <svg className={s.layer} viewBox={`0 0 ${MAP.w} ${MAP.h}`} aria-hidden>
          <defs>
            <mask id="route-left" maskUnits="userSpaceOnUse">
              <polyline points={points} className={s.progress} stroke="white" strokeWidth={22} strokeDasharray={`${total} ${total}`} strokeDashoffset={-d} />
            </mask>
          </defs>
          <ellipse cx={route[legCount].x} cy={route[legCount].y} rx={34} ry={20} className={s.floorGlow} data-arrived={arrived} />
          <ellipse cx={route[legCount].x} cy={route[legCount].y} rx={34} ry={20} className={s.floorRing} />
          <polyline points={points} className={s.trail} />
          <g mask="url(#route-left)">
            <polyline points={points} className={s.casing} />
            <polyline points={points} className={s.line} />
            <polyline points={points} className={s.dots} />
          </g>
          {/* step by step: number the turns on the floor */}
          {!isLive &&
            route.slice(1, legCount).map((p, i) => (
              <g key={i} className={s.turnDot} data-state={i + 1 < step ? 'done' : i + 1 === step ? 'current' : 'next'} transform={`translate(${p.x} ${p.y}) scale(${inv})`}>
                <circle r={11} />
                <text dy={4}>{i + 2}</text>
              </g>
            ))}
          {active && (
            <line
              key={active.id}
              x1={pos.x}
              y1={pos.y}
              x2={active.at.x}
              y2={active.at.y}
              className={s.look}
              style={{ strokeWidth: 2.5 * inv, strokeDasharray: `${5 * inv} ${5 * inv}` }}
            />
          )}
        </svg>

        <img src={mapFurniture} alt="" className={s.layer} draggable={false} />

        {labels.map((l) => (
          <span key={l.text} className={s.label} style={{ left: l.x, top: l.y }}>
            {l.text}
          </span>
        ))}

        {picks.map((p) => (
          <span
            key={p.id}
            className={s.pick}
            style={{ left: p.at.x, top: p.at.y }}
            data-state={active?.id === p.id ? 'active' : legPicks.includes(p.id) ? 'leg' : d > p.to ? 'passed' : 'ahead'}
          >
            <span className={s.pickBody}>
              <img src={p.image} alt="" data-fit={p.fit} />
              {saved.includes(p.id) && (
                <i className={s.pickSaved} aria-hidden>
                  <Icon name="heart" size={10} strokeWidth={3} />
                </i>
              )}
            </span>
          </span>
        ))}

        <span className={s.pin} style={{ left: route[legCount].x, top: route[legCount].y }} data-arrived={arrived}>
          <span className={s.pinFlag}>
            <b>{product.location.code}</b>
            {product.name}
          </span>
        </span>

        <span className={s.puck} style={{ left: pos.x, top: pos.y }} data-arrived={arrived}>
          <span className={s.puckBody}>
            <span className={s.halo} />
            <span className={s.cone} style={{ transform: `rotate(${frame?.heading ?? pos.heading}deg)` }} />
            <span className={s.dot} />
          </span>
        </span>
      </div>

      <InstructionCard mode={mode} d={d} step={step} arrived={arrived} />

      {active ? (
        <div className={s.callout} key={active.id} data-side={active.side}>
          <p className={s.calloutSide}>
            {active.side === 'left' && <Icon name="arrowLeft" size={14} strokeWidth={2.6} />}
            Look on your {active.side}
            {active.side === 'right' && <Icon name="arrowLeft" size={14} strokeWidth={2.6} style={{ transform: 'scaleX(-1)' }} />}
          </p>
          <div className={s.calloutBody}>
            <img src={active.image} alt="" data-fit={active.fit} />
            <div className={s.calloutText}>
              <b>{active.name}</b>
              <span>{active.note}</span>
              <span className={s.calloutPrice}>
                <strong data-sale={active.was !== undefined}>{fmt(active.price)}</strong>
                {active.was !== undefined && <s>{fmt(active.was)}</s>}
                <em>{active.code}</em>
              </span>
            </div>
            <SaveButton on={saved.includes(active.id)} name={active.name} onClick={() => toggleSave(active.id)} />
          </div>
        </div>
      ) : (
        <div className={s.mapTools}>
          <div className={s.storeChip}>
            <img src={logo} alt="JYSK" />
            <span>{store?.short ?? 'Viby J'} · Ground floor</span>
          </div>
          <button
            className={s.roundBtn}
            onClick={() => setOverview((o) => !o)}
            aria-label={overview ? 'Follow my position' : 'Show the whole store'}
            disabled={arrived}
          >
            <Icon name={overview ? 'navigate' : 'map'} size={20} strokeWidth={overview ? 0 : 2} style={overview ? { fill: 'currentColor' } : undefined} />
          </button>
        </div>
      )}

      <div className={s.sheet} ref={sheetRef}>
        <div className={s.sheetHead}>
          <div className={s.segment} role="tablist" aria-label="How to guide me">
            <button role="tab" aria-selected={isLive} onClick={() => switchMode('live')}>
              <Icon name="walk" size={16} strokeWidth={2.2} /> Live walk
            </button>
            <button role="tab" aria-selected={!isLive} onClick={() => switchMode('steps')}>
              <Icon name="list" size={16} strokeWidth={2.2} /> Step by step
            </button>
          </div>
          <span className={s.stepCount} title="Picks passed">
            <Icon name="sparkle" size={13} strokeWidth={2.4} />
            {passed}/{picks.length}
          </span>
        </div>

        {isLive ? (
          <>
            <div className={s.eta}>
              <div>
                <p className={s.etaMain} data-arrived={arrived}>
                  {arrived ? 'Arrived' : `${metres(left)} m`}
                  {!arrived && <span> · {eta(left)}</span>}
                </p>
                <p className={s.etaSub}>
                  {arrived
                    ? `You passed ${picks.length} picks${saved.length ? ` · ${saved.length} saved` : ''}`
                    : `Inspiration route to ${product.location.code} · ${picks.length} picks on the way`}
                </p>
              </div>
            </div>
            <div className={s.bar} aria-hidden>
              <span style={{ transform: `scaleX(${d / total})` }} />
            </div>
            <div className={s.product}>
              <img src={img.purhus1} alt="" />
              <div>
                <p className={s.productName}>PURHUS dining chair</p>
                <p className="muted">Off-white / black · item {product.id}</p>
              </div>
            </div>
          </>
        ) : (
          <ol className={s.steps} ref={listRef}>
            {[...steps, null].map((st, i) => {
              const state = arrived || i < step ? 'done' : i === step ? 'current' : 'next'
              const m = st ?? maneuver(legCount)
              return (
                <li key={i} data-state={state}>
                  <button className={s.stepRow} onClick={() => !arrived && setStep(i)} aria-current={state === 'current' ? 'step' : undefined}>
                    <span className={s.stepIcon}>
                      <Icon name={state === 'done' ? 'tick' : m.icon} size={state === 'done' ? 14 : 18} strokeWidth={2.6} />
                    </span>
                    <span className={s.stepText}>
                      <b>{m.title}</b>
                      <span>{m.sub}</span>
                    </span>
                    {st && <span className={s.stepDist}>{metres(st.length)} m</span>}
                  </button>
                  {state === 'current' && st && st.picks.length > 0 && (
                    <div className={s.stepPicks}>
                      <p>Look out for</p>
                      {st.picks.map((p) => (
                        <div key={p.id} className={s.stepPick}>
                          <img src={p.image} alt="" data-fit={p.fit} />
                          <span>
                            <b>{p.name}</b>
                            On your {p.side} · {fmt(p.price)} · {p.code}
                          </span>
                          <SaveButton small on={saved.includes(p.id)} name={p.name} onClick={() => toggleSave(p.id)} />
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        )}

        <div className={s.actions} data-mode={mode}>
          <button className="btn btn--ghost btn--lg" onClick={back}>
            End route
          </button>
          {arrived ? (
            <button className="btn btn--green btn--lg" disabled>
              <Icon name="checkCircle" size={20} /> Arrived
            </button>
          ) : isLive ? (
            <button className="btn btn--primary btn--lg" onClick={() => setPlaying((p) => !p)}>
              <Icon name={playing ? 'pause' : 'play'} size={18} strokeWidth={2.4} />
              {playing ? 'Pause walk' : d > 0 ? 'Keep walking' : 'Start walking'}
            </button>
          ) : (
            <>
              <button className={s.prevBtn} onClick={() => setStep((n) => Math.max(0, n - 1))} disabled={step === 0} aria-label="Previous step">
                <Icon name="chevronLeft" size={20} strokeWidth={2.4} />
              </button>
              <button className="btn btn--primary btn--lg" onClick={() => setStep((n) => Math.min(legCount, n + 1))}>
                {step === legCount - 1 ? `I’m at ${product.location.code}` : step >= legCount ? 'Arriving…' : 'Done, next step'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/** The blue card on top: the next turn on the live walk, or the current step. */
function InstructionCard({ mode, d, step, arrived }: { mode: DirectionsMode; d: number; step: number; arrived: boolean }) {
  if (arrived) {
    return (
      <div className={s.instruction} data-arrived="true" key="arrived">
        <div className={s.instructionMain}>
          <span className={s.insIcon}>
            <Icon name="checkCircle" size={30} strokeWidth={2.6} />
          </span>
          <div>
            <p className={s.insTitle}>You have arrived</p>
            <p className={s.insSub}>PURHUS is on display {product.location.code}, on your left</p>
          </div>
        </div>
        <div className={s.instructionNext}>
          <span>Next</span>
          Sit down and try it
        </div>
      </div>
    )
  }

  if (mode === 'steps') {
    const st = steps[Math.min(step, legCount - 1)]
    const after = step + 1 < legCount ? steps[step + 1] : maneuver(legCount)
    return (
      <div className={s.instruction} key={`step-${step}`}>
        <div className={s.instructionMain}>
          <span className={s.insIcon}>
            <Icon name={st.icon} size={30} strokeWidth={2.6} />
            <small>{metres(st.length)} m</small>
          </span>
          <div>
            <p className={s.insKicker}>
              Step {Math.min(step, legCount - 1) + 1} of {legCount}
            </p>
            <p className={s.insTitle}>{st.title}</p>
            <p className={s.insSub}>{st.sub}</p>
          </div>
        </div>
        <div className={s.instructionNext}>
          <span>Then</span>
          {after.title} · {after.sub}
        </div>
      </div>
    )
  }

  const { leg } = along(d)
  const next = maneuver(leg + 1)
  const after = leg + 2 <= legCount ? maneuver(leg + 2) : null
  const toNext = cum[leg + 1] - d
  return (
    <div className={s.instruction} key={`live-${leg}`}>
      <div className={s.instructionMain}>
        <span className={s.insIcon} data-now={toNext < 25}>
          <Icon name={next.icon} size={30} strokeWidth={2.6} />
          <small>{toNext < 25 ? 'Now' : `${metres(toNext)} m`}</small>
        </span>
        <div>
          <p className={s.insTitle}>{next.title}</p>
          <p className={s.insSub}>{next.sub}</p>
        </div>
      </div>
      {after && (
        <div className={s.instructionNext}>
          <span>Then</span>
          {after.title} · {after.sub}
        </div>
      )}
    </div>
  )
}

function SaveButton({ on, name, onClick, small }: { on: boolean; name: string; onClick: () => void; small?: boolean }) {
  return (
    <button className={s.saveBtn} data-on={on} data-small={small} onClick={onClick} aria-label={on ? `Remove ${name} from your list` : `Save ${name}`}>
      <Icon name="heart" size={small ? 16 : 20} strokeWidth={2} />
    </button>
  )
}
