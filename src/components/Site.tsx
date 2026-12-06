import { useMemo, useState, type ReactNode } from 'react'
import logo from '../assets/icons/logo.svg'
import { Icon } from './Icon'
import { collection, fmt, type MiniProduct } from '../data'
import { useApp } from '../state'
import s from './Site.module.css'

/* ---------- Rating stars ---------- */
export function Stars({ value, size = 18 }: { value: number; size?: number }) {
  return (
    <span className={s.stars} aria-label={`${value} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i))
        return (
          <span key={i} className={s.star} style={{ width: size, height: size }}>
            <Icon name="starEmpty" size={size} />
            <span className={s.starFill} style={{ width: `${fill * 100}%` }}>
              <Icon name="star" size={size} />
            </span>
          </span>
        )
      })}
    </span>
  )
}

/* ---------- Price ---------- */
export function Price({ price, was, size = 'lg' }: { price: number; was?: number; size?: 'lg' | 'sm' }) {
  return (
    <div className={s.price} data-size={size}>
      <p className={s.priceNow}>
        <span>{fmt(price)}</span>
        <small>/each</small>
      </p>
      {was && <p className={s.priceWas}>Was: {fmt(was)} /each</p>}
    </div>
  )
}

/* ---------- Header (jysk.co.uk mobile) ---------- */
export function SiteHeader({ variant = 'default' }: { variant?: 'default' | 'store' | 'instore' }) {
  const { store, go, back, basket, favourite, showToast } = useApp()
  return (
    <header className={s.header}>
      <div className={s.topBar} />
      <div className={s.headerGrid}>
        <div className={s.brand}>
          <button aria-label="Menu" onClick={() => showToast('Menu is not part of this prototype')}>
            <Icon name="menu" />
          </button>
          <button aria-label="JYSK home" onClick={() => go('product')}>
            <img src={logo} alt="JYSK" width={80} height={37} />
          </button>
        </div>
        <nav className={s.headerNav}>
          <button aria-label="Favourites" className={s.navIcon}>
            <Icon name="favourite" />
            {favourite && <span className={s.navBadge}>1</span>}
          </button>
          <button aria-label="Log in" className={s.navIcon}>
            <Icon name="account" />
          </button>
          <button aria-label="Basket" className={s.navIcon}>
            <Icon name="basket" />
            {basket > 0 && <span className={s.navBadge}>{basket}</span>}
          </button>
        </nav>
        <div className={s.search}>
          <span className={s.searchPlaceholder}>Search for product, category, brand...</span>
          <button aria-label="Search by image" className={s.searchBtn} onClick={() => go('imageSearch')} data-tap>
            <Icon name="camera" size={22} />
          </button>
          <span className={s.searchBtn} aria-hidden>
            <Icon name="search" />
          </span>
        </div>
      </div>

      {variant === 'default' && (
        <div className={s.secondary}>
          <button className={s.storeSelect} onClick={() => go('chooseStore')}>
            <Icon name="pin" size={20} />
            <span>{store ? store.short : 'Select your JYSK store'}</span>
            <Icon name="chevronDown" size={16} />
          </button>
        </div>
      )}
      {variant === 'store' && (
        <div className={s.secondary} data-variant="store">
          <button className={s.storeSelect} onClick={() => go('chooseStore')}>
            <Icon name="pin" size={20} />
            <span>{store?.short}</span>
            <Icon name="chevronDown" size={16} />
          </button>
          <button className="btn btn--primary btn--sm" onClick={() => go('inStore')}>
            <Icon name="store" size={16} style={{ filter: 'brightness(0) invert(1)' }} />
            In store experience
          </button>
        </div>
      )}
      {variant === 'instore' && (
        <div className={s.secondary} data-variant="instore">
          <button className="btn btn--primary btn--sm" onClick={back}>
            <Icon name="arrowLeft" size={16} />
            Go back
          </button>
          <span className={s.instoreLabel}>
            In store experience at <b>{store?.short}</b>
          </span>
        </div>
      )}
    </header>
  )
}

/* ---------- Breadcrumb ---------- */
export function Breadcrumb() {
  return (
    <ol className={s.breadcrumb}>
      {['Home', 'Dining room', 'Dining chairs', 'Dining chair PURHUS'].map((c, i, a) => (
        <li key={c} aria-current={i === a.length - 1 ? 'page' : undefined}>
          {c}
        </li>
      ))}
    </ol>
  )
}

/* ---------- Product card (carousels) ---------- */
export function ProductCard({ p, width = 248, storeTag }: { p: MiniProduct; width?: number | 'auto'; storeTag?: string }) {
  const { showToast } = useApp()
  return (
    <article className={s.card} style={{ width: width === 'auto' ? undefined : width }}>
      <div className={s.cardMedia} data-fit={p.imageFit ?? 'contain'}>
        <img src={p.image} alt={p.title} loading="lazy" />
        {p.discount && <span className={`badge-sale ${s.cardBadge}`}>-{p.discount}%</span>}
        <button className={s.cardFav} aria-label={`Add ${p.title} to favourites`} onClick={() => showToast('Added to favourites')}>
          <Icon name="favourite" size={22} />
        </button>
      </div>
      <div className={s.cardBody}>
        <h3 className={s.cardBrand}>{p.brand}</h3>
        <p className={s.cardTitle}>{p.title}</p>
        <Stars value={p.rating} size={16} />
        <Price price={p.price} was={p.was} size="sm" />
        <p className={s.cardShip}>Plus possible shipping cost</p>
        <p className={s.cardStock}>
          <span className={`dot dot--${p.delivery}`} /> {p.deliveryText}
        </p>
        <p className={s.cardStock}>
          <span className="dot dot--green" />
          {storeTag ? (
            <span>
              {storeTag} · <b>{p.location}</b>
            </span>
          ) : (
            <span>
              In stock in <span className="link">{p.stockText.replace('In stock in ', '')}</span>
            </span>
          )}
        </p>
      </div>
    </article>
  )
}

export function Carousel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={s.carousel}>
      <h3 className="section-title page-pad">{title}</h3>
      <div className={`scroll-x ${s.carouselTrack}`}>{children}</div>
    </section>
  )
}

/* ---------- Accordion ---------- */
export function Accordion({ title, children, defaultOpen = false, trailing }: { title: ReactNode; children: ReactNode; defaultOpen?: boolean; trailing?: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className={s.accordion} data-open={open}>
      <button className={s.accordionHead} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>{title}</span>
        {trailing}
        <Icon name="chevronRight" size={18} className={s.accordionChevron} />
      </button>
      <div className={s.accordionBody}>
        <div>{children}</div>
      </div>
    </div>
  )
}

/* ---------- Bottom of every jysk.co.uk page ---------- */
export function SiteFooter() {
  const { showToast } = useApp()
  const usps = [
    ['47 years of great offers', 'More than 3300 stores worldwide in 48 countries.'],
    ['Scandinavian roots', 'We are global with Scandinavian roots. Est. Denmark 1979.'],
    ['Mattress guarantee', '25 year guarantee on our GOLD mattresses.'],
    ['Everyday low price', 'We have hundreds of products with a low price. Every day.'],
  ]
  return (
    <>
      <section className={s.usps}>
        {usps.map(([t, d]) => (
          <div key={t} className={s.usp}>
            <Icon name="sparkle" size={26} />
            <h4>{t}</h4>
            <p>{d}</p>
          </div>
        ))}
      </section>

      <section className={s.recent}>
        <Carousel title="Recently viewed">
          <ProductCard p={collection[2]} width={236} />
        </Carousel>
      </section>

      <section className={s.newsletter}>
        <h3>Sign up for newsletter and receive a £5 voucher</h3>
        <p>£5 voucher can only be used in-store on a minimum spend of £25 applies</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            showToast('Newsletter sign-up is not part of this prototype')
          }}
        >
          <p className={s.formNote}>All fields marked with an asterisk (*) are required</p>
          <label className={s.field}>
            <span className="sr">First name</span>
            <input placeholder="First name" autoComplete="off" />
          </label>
          <label className={s.field}>
            <span className="sr">Email</span>
            <input placeholder="Email *" type="email" autoComplete="off" />
          </label>
          <button className="btn btn--primary btn--block">Sign up</button>
          <label className={s.consent}>
            <input type="checkbox" />
            <span>
              I wish to receive communications, including personalised communications tailored previously to me based on my personal behaviour, via email and third-party media, about products, competitions and campaigns within JYSK's entire product range. <span className="link">Terms and Conditions</span>
            </span>
          </label>
        </form>
      </section>

      <footer className={s.footer}>
        {['Product categories', 'Manuals and Support', 'JYSK', 'Head Office'].map((t) => (
          <Accordion key={t} title={t}>
            <p className="muted" style={{ fontSize: 14, paddingBottom: 16 }}>
              Links are not part of this prototype.
            </p>
          </Accordion>
        ))}
        <p className={s.follow}>Follow JYSK</p>
        <div className={s.social}>
          {['f', 'ig', 'in', 'yt', 'p'].map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        <div className={s.payments}>
          <span>Maestro</span>
          <span>Mastercard</span>
          <span>PayPal</span>
          <span>VISA</span>
        </div>
      </footer>
    </>
  )
}

/* ---------- Pseudo QR code (deterministic, decorative) ---------- */
const QR_N = 21

function qrCells(seed: number) {
  let x = seed
  const rnd = () => {
    x = (x * 1103515245 + 12345) & 0x7fffffff
    return x / 0x7fffffff
  }
  const finder = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= QR_N - 7) || (r >= QR_N - 7 && c < 7)
  const cells: [number, number][] = []
  for (let r = 0; r < QR_N; r++)
    for (let c = 0; c < QR_N; c++) {
      if (finder(r, c)) continue
      if (rnd() > 0.52) cells.push([r, c])
    }
  return cells
}

function QrFinder({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width={7} height={7} />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} />
    </g>
  )
}

export function QrCode({ size = 96, seed = 3640129 }: { size?: number; seed?: number }) {
  const cells = useMemo(() => qrCells(seed), [seed])
  return (
    <svg width={size} height={size} viewBox={`-1 -1 ${QR_N + 2} ${QR_N + 2}`} shapeRendering="crispEdges" aria-label="QR code">
      <rect x={-1} y={-1} width={QR_N + 2} height={QR_N + 2} fill="#fff" />
      <g fill="#111">
        {cells.map(([r, c]) => (
          <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} />
        ))}
        <QrFinder x={0} y={0} />
        <QrFinder x={QR_N - 7} y={0} />
        <QrFinder x={0} y={QR_N - 7} />
      </g>
    </svg>
  )
}
