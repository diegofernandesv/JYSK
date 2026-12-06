import bedImage from './assets/img/blog-3.png'
import { img, product } from './data'

/** Shared in-store route (Viby J → display D4), used by the Store map and Directions screens.
 *
 * Everything in map space uses the 1122 × 855 coordinates of the Figma "Viby J · live route map" frame.
 * The floor is drawn isometric: aisles run along A = (0.567, −0.824) and B = (0.960, 0.280). */
export type Pt = { x: number; y: number }
export const MAP = { w: 1122, h: 855 }

/** The inspiration route: a loop past Bedroom, Weekly offers and Dining, ending at display D4. */
export const route: Pt[] = [
  { x: 341, y: 684 }, // entrance, you are here
  { x: 398, y: 601 }, // end of the entrance aisle
  { x: 676, y: 682 }, // through Weekly offers
  { x: 818, y: 475 }, // up the side aisle
  { x: 568, y: 402 }, // between the dining tables
  { x: 520, y: 472 }, // display D4
]

export const sub = (a: Pt, b: Pt) => ({ x: b.x - a.x, y: b.y - a.y })
export const len = (v: Pt) => Math.hypot(v.x, v.y)
/** > 0 when `v` is clockwise of `u` on screen (y points down): to the right. */
export const cross = (u: Pt, v: Pt) => u.x * v.y - u.y * v.x
export const dirs = route.slice(1).map((p, i) => {
  const v = sub(route[i], p)
  const l = len(v)
  return { x: v.x / l, y: v.y / l }
})
export const cum = route.reduce<number[]>((acc, p, i) => (i === 0 ? [0] : [...acc, acc[i - 1] + len(sub(route[i - 1], p))]), [])
export const total = cum[cum.length - 1]
export const legCount = route.length - 1
const headingDeg = (v: Pt) => (Math.atan2(v.x, -v.y) * 180) / Math.PI

/** Position, leg and heading `d` map units along the route. */
export function along(d: number) {
  const dd = Math.max(0, Math.min(total, d))
  let leg = 0
  while (leg < legCount - 1 && dd > cum[leg + 1]) leg++
  const t = dd - cum[leg]
  const v = dirs[leg]
  return { x: route[leg].x + v.x * t, y: route[leg].y + v.y * t, leg, heading: headingDeg(v) }
}

/** One map unit ≈ 10 cm on the floor; people walk ≈ 1.2 m/s. */
export const metres = (units: number) => Math.max(0, Math.round(units / 10))
export const eta = (units: number) => {
  const sec = Math.max(5, Math.ceil(units / 10 / 1.2 / 5) * 5)
  return sec >= 60 ? `${Math.floor(sec / 60)} min ${String(sec % 60).padStart(2, '0')} s` : `${sec} s`
}

/** What each turn is called. Index = the route point the turn happens at. */
const turnCopy = ['', 'Through Weekly offers', 'Up the side aisle, towards Dining', 'Between the dining tables', 'Towards display D4']
export function maneuver(i: number) {
  if (i >= legCount) return { icon: 'target', title: `Arrive at ${product.location.code}`, sub: 'PURHUS is on your left' }
  const right = cross(dirs[i - 1], dirs[i]) > 0
  return { icon: right ? 'turnRight' : 'turnLeft', title: right ? 'Turn right' : 'Turn left', sub: turnCopy[i] }
}

/** Products you walk past. `at` is where they stand on the map; the side is worked out from the route. */
type PickData = { id: string; at: Pt; image: string; fit: 'cover' | 'contain'; name: string; note: string; price: number; was?: number; code: string }
const pickData: PickData[] = [
  { id: 'bed', at: { x: 300, y: 520 }, image: bedImage, fit: 'cover', name: 'Upholstered bed, beige 160x200', note: 'Bedroom · −27% this week', price: 399, was: 549, code: 'B3' },
  { id: 'cushion', at: { x: 505, y: 716 }, image: img.upholstery, fit: 'cover', name: 'Seat cushion boucle off-white', note: 'Same off-white as PURHUS', price: 9, code: 'D6' },
  { id: 'table', at: { x: 790, y: 380 }, image: img.chairTable, fit: 'cover', name: 'Dining table oak look 90x160', note: 'Matches the black PURHUS legs', price: 249, was: 329, code: 'D5' },
  { id: 'grey', at: { x: 650, y: 335 }, image: img.purhusGrey, fit: 'contain', name: 'PURHUS dining chair, dark grey', note: 'Same chair, darker fabric', price: 55, was: 84.99, code: 'D3' },
]
export const picks = pickData.map((p) => {
  // nearest point on the route → how far along it you pass this product, and on which side
  let best = { dist: Infinity, s: 0, side: 'left' as 'left' | 'right' }
  dirs.forEach((v, i) => {
    const r = sub(route[i], p.at)
    const t = Math.max(0, Math.min(cum[i + 1] - cum[i], r.x * v.x + r.y * v.y))
    const q = { x: route[i].x + v.x * t, y: route[i].y + v.y * t }
    const dist = len(sub(q, p.at))
    if (dist < best.dist) best = { dist, s: cum[i] + t, side: cross(v, sub(q, p.at)) > 0 ? 'right' : 'left' }
  })
  return { ...p, s: best.s, side: best.side, from: best.s - 70, to: best.s + 45 }
})
export const pickAt = (d: number) => picks.find((p) => d >= p.from && d <= p.to)

export const labels = [
  { text: 'Entrance', x: 300, y: 730 },
  { text: 'Checkout', x: 664, y: 830 },
  { text: 'Weekly offers', x: 610, y: 612 },
  { text: 'Living', x: 262, y: 74 },
  { text: 'Dining', x: 790, y: 190 },
  { text: 'Bedroom', x: 92, y: 338 },
]


/** Step-by-step version of the route: step `i` is what to do standing at route point `i`. */
export const steps = Array.from({ length: legCount }, (_, i) => {
  const m = i === 0 ? { icon: 'arrowUp', title: 'Walk straight ahead', sub: 'From the entrance, past Bedroom' } : maneuver(i)
  const length = cum[i + 1] - cum[i]
  return { ...m, length, picks: picks.filter((p) => p.s >= cum[i] && p.s < cum[i + 1]) }
})

/** Remembers whether the shopper prefers the live walk or step by step. */
export type DirectionsMode = 'live' | 'steps'
const MODE_KEY = 'jysk.directionsMode'
export const getDirectionsMode = (): DirectionsMode => (sessionStorage.getItem(MODE_KEY) === 'steps' ? 'steps' : 'live')
export const setDirectionsMode = (m: DirectionsMode) => sessionStorage.setItem(MODE_KEY, m)
