import type { CSSProperties } from 'react'
import search from '../assets/icons/search.svg'
import basket from '../assets/icons/basket.svg'
import account from '../assets/icons/account.svg'
import favourite from '../assets/icons/favourite.svg'
import menu from '../assets/icons/menu.svg'
import pin from '../assets/icons/pin.svg'
import chevronDown from '../assets/icons/chevron-down.svg'
import store from '../assets/icons/store.svg'
import minus from '../assets/icons/minus.svg'
import plus from '../assets/icons/plus.svg'
import star from '../assets/icons/star.svg'
import starEmpty from '../assets/icons/star-empty.svg'
import check from '../assets/icons/check.svg'
import ret from '../assets/icons/return.svg'
import guarantee from '../assets/icons/guarantee.svg'
import truck from '../assets/icons/truck.svg'

/** Icons exported from the JYSK Figma import. Some were imported upside-down (font glyphs), so `flip` corrects them. */
const jysk = {
  search: { src: search, flip: false },
  basket: { src: basket, flip: false },
  account: { src: account, flip: false },
  favourite: { src: favourite, flip: false },
  menu: { src: menu, flip: false },
  pin: { src: pin, flip: true },
  chevronDown: { src: chevronDown, flip: true },
  store: { src: store, flip: false },
  minus: { src: minus, flip: false },
  plus: { src: plus, flip: false },
  star: { src: star, flip: true },
  starEmpty: { src: starEmpty, flip: true },
  check: { src: check, flip: true },
  return: { src: ret, flip: true },
  guarantee: { src: guarantee, flip: true },
  truck: { src: truck, flip: true },
} as const

type JyskName = keyof typeof jysk

const line: Record<string, string> = {
  chevronRight: 'M9 6l6 6-6 6',
  chevronLeft: 'M15 6l-6 6 6 6',
  arrowLeft: 'M19 12H5m6-6-6 6 6 6',
  close: 'M6 6l12 12M18 6 6 18',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2zM16 16h2v2h-2z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  navigate: 'M12 2 5 21l7-4 7 4z',
  flame: 'M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z',
  cube: 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
  palette: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-1.2-1-1.5-1-2.5S13 15.5 14 15.5h2a5 5 0 0 0 5-5C21 6.4 17 3 12 3zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01',
  sparkle: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
  nfc: 'M6 8a8 8 0 0 1 0 8M10 6a12 12 0 0 1 0 12M14 4a16 16 0 0 1 0 16',
  home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z',
  arrowUp: 'M12 20V5m-6 6 6-6 6 6',
  turnRight: 'M6 20v-7a4 4 0 0 1 4-4h9m-4-4 4 4-4 4',
  turnLeft: 'M18 20v-7a4 4 0 0 0-4-4H5m4-4-4 4 4 4',
  pause: 'M9 5v14M15 5v14',
  tick: 'M5 12.5l4.5 4.5L19 7.5',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  thermo: 'M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0zM12 17v-6',
  play: 'M8 5v14l11-7z',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  flag: 'M5 21V4h11l-2 4 2 4H5',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01',
  checkCircle: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6',
  barcode: 'M4 5v14M7 5v14M10 5v14M12 5v14M15 5v14M18 5v14M20 5v14',
  cart: 'M3 4h2l2 11h11l2-8H6M9 20h.01M17 20h.01',
  share: 'M12 3v12M7 8l5-5 5 5M5 14v6h14v-6',
  gift: 'M4 10h16v10H4zM2 7h20v3H2zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0',
  walk: 'M13 4a1.5 1.5 0 1 0 0-.01M10 21l2-6 2 2v4M8 11l3-3 3 2 2 3M11 8l-1 5',
  arrowRight: 'M5 12h14m-6-6 6 6-6 6',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  headset: 'M4 15v-3a8 8 0 0 1 16 0v3M4 13h3v6H5a1 1 0 0 1-1-1zM20 13h-3v6h2a1 1 0 0 0 1-1zM19 19c0 2-3 2.5-6 2.5',
}

export type IconName = JyskName | keyof typeof line

export function Icon({ name, size = 24, className, style, strokeWidth = 1.8 }: { name: IconName; size?: number; className?: string; style?: CSSProperties; strokeWidth?: number }) {
  if (name in jysk) {
    const j = jysk[name as JyskName]
    return (
      <img
        src={j.src}
        width={size}
        height={size}
        alt=""
        aria-hidden
        className={className}
        style={{ width: size, height: size, transform: j.flip ? 'scaleY(-1)' : undefined, flex: 'none', ...style }}
      />
    )
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      style={{ flex: 'none', ...style }}
    >
      <path d={line[name]} />
    </svg>
  )
}
