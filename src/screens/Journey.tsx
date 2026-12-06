import { useEffect, useState, type ReactNode } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { QrCode, Stars } from '../components/Site'
import { fmt, img, matching, product, variants } from '../data'
import { useApp } from '../state'
import s from './Journey.module.css'

/* ---------- App-style top bar used by the in-store journey ---------- */
export function AppBar({ title, kicker }: { title: string; kicker?: string }) {
  const { back, store } = useApp()
  return (
    <div className={s.appBar}>
      <button className={s.backBtn} onClick={back} aria-label="Back">
        <Icon name="arrowLeft" size={22} />
      </button>
      <div className={s.appBarText}>
        <span className={s.appBarKicker}>{kicker ?? `JYSK ${store?.short ?? ''} · Store mode`}</span>
        <h1>{title}</h1>
      </div>
    </div>
  )
}

function MiniProduct({ children }: { children?: ReactNode }) {
  return (
    <div className={s.mini}>
      <img src={img.purhus1} alt="" />
      <div>
        <p className={s.miniName}>PURHUS dining chair</p>
        <p className="muted">Off-white / black · {product.id}</p>
        {children}
      </div>
    </div>
  )
}

/* ---------- Find and try ---------- */
export function Found() {
  const { go, back, canGoBack } = useApp()
  const [feel, setFeel] = useState<string | null>(null)
  return (
    <div className={s.page}>
      <div className={s.hero}>
        <img src={img.instoreChair} alt="PURHUS on display" />
        <div className={s.heroBar}>
          <button className={s.heroBtn} onClick={() => (canGoBack ? back() : go('storeMap'))} aria-label="Back to the store map">
            <Icon name="arrowLeft" size={20} strokeWidth={2.2} />
          </button>
          <button className={s.heroBtn} onClick={() => go('inStore')} aria-label="Close and go back to PURHUS in store">
            <Icon name="close" size={20} strokeWidth={2.2} />
          </button>
        </div>
        <span className={s.heroBadge}>
          <Icon name="checkCircle" size={18} /> You found it · Display {product.location.code}
        </span>
      </div>
      <div className={s.body}>
        <div>
          <p className={s.kicker} style={{ color: 'var(--green)' }}>
            Find and try
          </p>
          <h1 className={s.h1}>Take a seat on PURHUS</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Try it like you would at home. Here is what to check:
          </p>
        </div>
        <ul className={s.checklist}>
          <li>
            <Icon name="checkCircle" size={20} /> Seat height 47 cm – feet flat on the floor?
          </li>
          <li>
            <Icon name="checkCircle" size={20} /> Armrests – do they slide under your table?
          </li>
          <li>
            <Icon name="checkCircle" size={20} /> Padded seat and backrest in off-white fabric
          </li>
        </ul>
        <div>
          <p className={s.label}>How does it feel?</p>
          <div className={s.chips} role="radiogroup">
            {['Comfortable', 'Too firm', 'Not sure yet'].map((f) => (
              <button key={f} role="radio" aria-checked={feel === f} className={s.chip} onClick={() => setFeel(f)}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className={s.stack}>
          <button className="btn btn--primary btn--lg btn--block" onClick={() => go('scan')}>
            <Icon name="qr" size={20} /> Tap or scan the shelf tag
          </button>
          <button className="btn btn--secondary btn--lg btn--block" onClick={() => go('buyInStore')}>
            Continue without phone
          </button>
          <p className={s.note}>Without the phone: note item {product.id} on the shelf tag and pick it up in the warehouse.</p>
        </div>
      </div>
    </div>
  )
}

/* ---------- Tap or scan tag ---------- */
export function Scan() {
  const { go, back } = useApp()
  const [mode, setMode] = useState<'scan' | 'nfc'>('scan')
  const [state, setState] = useState<'idle' | 'ok'>('idle')

  useEffect(() => {
    if (state !== 'ok') return
    const t = window.setTimeout(() => go('details', { replace: true }), 750)
    return () => window.clearTimeout(t)
  }, [state, go])

  const hit = () => setState('ok')

  return (
    <div className={s.camera}>
      <div className={s.cameraShelf} aria-hidden />
      <div className={s.camTop}>
        <button className={s.camBtn} onClick={back} aria-label="Close scanner">
          <Icon name="close" size={20} />
        </button>
        <div className={s.segment} role="tablist">
          <button role="tab" aria-selected={mode === 'scan'} onClick={() => setMode('scan')}>
            Scan QR
          </button>
          <button role="tab" aria-selected={mode === 'nfc'} onClick={() => setMode('nfc')}>
            Tap tag
          </button>
        </div>
      </div>

      <button className={s.tagArea} onClick={hit} aria-label="Scan the PURHUS shelf tag" data-mode={mode} data-state={state}>
        <div className={s.tag}>
          <div className={s.tagInfo}>
            <span className={s.tagBrand}>PURHUS</span>
            <span className={s.tagDesc}>Dining chair off-white/black</span>
            <span className={s.tagPrice}>
              £55<small>/each</small>
            </span>
            <span className={s.tagWas}>Was £84.99</span>
            <span className={s.tagId}>Item {product.id} · Aisle 14-06</span>
          </div>
          <div className={s.tagQr}>
            <QrCode size={86} />
            <span className={s.nfcMark}>
              <Icon name="nfc" size={14} /> NFC
            </span>
          </div>
        </div>
        {mode === 'scan' && (
          <>
            <span className={s.finder} />
            {state === 'idle' && <span className={s.scanLine} />}
          </>
        )}
        {mode === 'nfc' && state === 'idle' && (
          <span className={s.nfcRings}>
            <span />
            <span />
          </span>
        )}
        {state === 'ok' && (
          <span className={s.success}>
            <Icon name="checkCircle" size={44} strokeWidth={2} />
          </span>
        )}
      </button>

      <div className={s.camBottom}>
        <p className={s.camTitle}>{mode === 'scan' ? 'Point the camera at the QR code on the shelf tag' : 'Hold the top of your phone against the tag'}</p>
        <p className={s.camSub}>Prototype: tap the tag to {mode === 'scan' ? 'scan it' : 'tap it'}.</p>
      </div>
    </div>
  )
}

/* ---------- Product details after scanning ---------- */
const outcomes: { icon: IconName; title: string; sub: string; to: Parameters<ReturnType<typeof useApp>['go']>[0] }[] = [
  { icon: 'bag', title: 'Buy in store', sub: 'Pick it up in the warehouse, pay at checkout', to: 'buyInStore' },
  { icon: 'palette', title: 'Browse colours, sizes & online exclusives', sub: '2 colours here · 2 more online', to: 'browse' },
  { icon: 'heart', title: 'Save product and resume later', sub: 'Continue at home on jysk.co.uk', to: 'saved' },
  { icon: 'cart', title: 'Buy online', sub: 'Home delivery, no need to carry it', to: 'buyOnline' },
  { icon: 'sparkle', title: 'Find matching products in store', sub: 'Tables, cushions and more nearby', to: 'matching' },
]

export function Details() {
  const { go, store } = useApp()
  return (
    <div className={s.page}>
      <AppBar title="Product details" />
      <div className={s.body}>
        <span className={s.scanned}>
          <Icon name="checkCircle" size={16} /> Scanned at {store?.short} · Display {product.location.code}
        </span>
        <div className={s.detailHead}>
          <img src={img.purhus1} alt="" />
          <div>
            <h1 className={s.h1}>PURHUS</h1>
            <p>{product.title}</p>
            <div className={s.ratingRow}>
              <Stars value={product.rating} size={15} /> <span>({product.reviews})</span>
            </div>
            <p className={s.priceRed}>
              {fmt(product.price)} <small>/EACH</small>
            </p>
            <p className="muted" style={{ fontSize: 12 }}>
              Was {fmt(product.was)} · same price online
            </p>
          </div>
        </div>

        <div className={s.stockBox}>
          <div className={s.stockLine}>
            <span className="dot dot--green" />
            <b>{product.warehouse.stock} in stock</b> at {store?.short}
          </div>
          <div className={s.warehouse}>
            <div>
              <span>Aisle</span>
              <b>{product.warehouse.aisle}</b>
            </div>
            <div>
              <span>Place</span>
              <b>{String(product.warehouse.place).padStart(2, '0')}</b>
            </div>
            <p>Self-service warehouse, by the checkouts. Flat-packed, 1 chair per box.</p>
          </div>
        </div>

        <div className={s.specRow}>
          {product.specs.slice(0, 4).map(([k, v]) => (
            <div key={k}>
              <span>{k}</span>
              <b>{v}</b>
            </div>
          ))}
        </div>

        <div>
          <p className={s.label}>What would you like to do?</p>
          <ul className={s.actions}>
            {outcomes.map((o) => (
              <li key={o.to}>
                <button onClick={() => go(o.to)}>
                  <span className={s.actionIcon}>
                    <Icon name={o.icon} size={22} />
                  </span>
                  <span className={s.actionText}>
                    <b>{o.title}</b>
                    <span className="muted">{o.sub}</span>
                  </span>
                  <Icon name="chevronRight" size={18} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

/* ---------- Outcome: Buy in store ---------- */
const barcodeBars = (() => {
  const out: { x: number; w: number }[] = []
  let x = 0
  '3640129055110293'.split('').forEach((ch, i) => {
    const d = Number(ch)
    const w1 = (1 + (d % 3)) * 1.6
    const w2 = (1 + ((d + i) % 2)) * 1.6
    out.push({ x, w: w1 })
    x += w1 + w2 + 2
    out.push({ x, w: 1.6 })
    x += 4.4
  })
  return out
})()

function Barcode() {
  return (
    <svg viewBox="0 0 220 64" width="100%" height="64" aria-label="Barcode for checkout">
      {barcodeBars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={64} fill="#111" />
      ))}
    </svg>
  )
}

export function BuyInStore() {
  const { go, showToast, addToBasket } = useApp()
  const [qty, setQty] = useState(4)
  const [ready, setReady] = useState(false)
  return (
    <div className={s.page}>
      <AppBar title="Buy in store" />
      <div className={s.body}>
        <MiniProduct>
          <p className={s.priceRed} style={{ fontSize: 18 }}>
            {fmt(product.price)} <small>/EACH</small>
          </p>
        </MiniProduct>

        <ol className={s.steps}>
          <li>
            <span className={s.stepNum}>1</span>
            <div>
              <b>How many chairs?</b>
              <div className={s.qty}>
                <button aria-label="Fewer" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  <Icon name="minus" size={16} />
                </button>
                <span>{qty}</span>
                <button aria-label="More" onClick={() => setQty((q) => Math.min(product.warehouse.stock, q + 1))}>
                  <Icon name="plus" size={16} />
                </button>
                <span className="muted" style={{ fontSize: 13 }}>
                  {fmt(qty * product.price)} total
                </span>
              </div>
            </div>
          </li>
          <li>
            <span className={s.stepNum}>2</span>
            <div>
              <b>Pick up the boxes in the warehouse</b>
              <div className={s.warehouse} style={{ marginTop: 10 }}>
                <div>
                  <span>Aisle</span>
                  <b>{product.warehouse.aisle}</b>
                </div>
                <div>
                  <span>Place</span>
                  <b>06</b>
                </div>
                <p>By the checkouts. Ask a colleague if you need a trolley.</p>
              </div>
            </div>
          </li>
          <li>
            <span className={s.stepNum}>3</span>
            <div>
              <b>Pay at checkout</b>
              <p className="muted" style={{ fontSize: 14 }}>
                Show this code, or scan the box at self-checkout.
              </p>
            </div>
          </li>
        </ol>

        {ready ? (
          <div className={s.ticket}>
            <p className={s.ticketHead}>
              {qty} × PURHUS · {fmt(qty * product.price)}
            </p>
            <Barcode />
            <p className={s.ticketId}>IN-STORE LIST · VJ-48213</p>
          </div>
        ) : (
          <button
            className="btn btn--primary btn--lg btn--block"
            onClick={() => {
              setReady(true)
              addToBasket(qty)
              showToast('Added to your in-store list')
            }}
          >
            Add to in-store list
          </button>
        )}
        <button className="btn btn--ghost btn--lg btn--block" onClick={() => go('storeMap')}>
          <Icon name="map" size={20} /> Show warehouse on the map
        </button>
      </div>
    </div>
  )
}

/** Duotone filters that recolour the dark-grey PURHUS photo for the online-only colour previews. */
const tints = {
  sage: {
    r: '0.06 0.16 0.26 0.36 0.45 0.55 0.65 0.75 0.85 0.94 0.97',
    g: '0.07 0.19 0.31 0.43 0.55 0.64 0.72 0.80 0.88 0.95 0.97',
    b: '0.05 0.13 0.21 0.29 0.38 0.47 0.58 0.69 0.80 0.92 0.97',
  },
  rust: {
    r: '0.08 0.25 0.42 0.56 0.66 0.74 0.80 0.86 0.91 0.95 0.97',
    g: '0.04 0.10 0.17 0.24 0.31 0.40 0.52 0.66 0.80 0.93 0.97',
    b: '0.03 0.07 0.11 0.16 0.22 0.31 0.45 0.62 0.78 0.92 0.97',
  },
}

function TintFilters() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      {Object.entries(tints).map(([id, t]) => (
        <filter key={id} id={`tint-${id}`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues={t.r} />
            <feFuncG type="table" tableValues={t.g} />
            <feFuncB type="table" tableValues={t.b} />
          </feComponentTransfer>
        </filter>
      ))}
    </svg>
  )
}

/* ---------- Outcome: Browse colours, sizes & online exclusives ---------- */
export function Browse() {
  const { go } = useApp()
  const [v, setV] = useState(variants[0])
  const [size, setSize] = useState('Dining chair')
  const sizes = [
    { label: 'Dining chair', online: false },
    { label: 'Bar stool', online: true },
    { label: 'Bench, 2 seats', online: true },
  ]
  const onlineOnly = v.online || sizes.find((x) => x.label === size)?.online
  return (
    <div className={s.page}>
      <TintFilters />
      <AppBar title="Colours & sizes" />
      <div className={s.variantHero}>
        <img src={v.image} alt={`PURHUS ${v.label}`} style={{ filter: v.filter }} key={v.id} />
        {v.online && <span className={s.exclusive}>Online exclusive</span>}
      </div>
      <div className={s.body}>
        <div>
          <p className={s.label}>
            Colour: <span style={{ fontWeight: 400 }}>{v.label}</span>
          </p>
          <div className={s.variantGrid}>
            {variants.map((x) => (
              <button key={x.id} className={s.variant} aria-pressed={v.id === x.id} onClick={() => setV(x)}>
                <img src={x.image} alt="" style={{ filter: x.filter }} />
                <span>{x.label}</span>
                <small data-online={x.online}>{x.online ? 'Online only' : 'In this store'}</small>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className={s.label}>Type</p>
          <div className={s.chips}>
            {sizes.map((x) => (
              <button key={x.label} className={s.chip} aria-checked={size === x.label} role="radio" onClick={() => setSize(x.label)}>
                {x.label}
                {x.online && <span className={s.chipTag}>online</span>}
              </button>
            ))}
          </div>
        </div>
        <p className={s.availability} data-online={onlineOnly}>
          <span className={`dot ${onlineOnly ? 'dot--yellow' : 'dot--green'}`} />
          {onlineOnly ? 'Online exclusive · home delivery in 3–5 days' : `In this store now · Display ${product.location.code}`}
        </p>
        {onlineOnly ? (
          <button className="btn btn--primary btn--lg btn--block" onClick={() => go('buyOnline')}>
            Buy online
          </button>
        ) : (
          <button className="btn btn--primary btn--lg btn--block" onClick={() => go('buyInStore')}>
            Buy in store
          </button>
        )}
      </div>
    </div>
  )
}

/* ---------- Outcome: Save and resume later ---------- */
export function Saved() {
  const { go, setFavourite } = useApp()
  useEffect(() => setFavourite(true), [setFavourite])
  return (
    <div className={s.page}>
      <AppBar title="Saved for later" />
      <div className={s.body}>
        <div className={s.savedBurst}>
          <span className={s.heart}>
            <Icon name="heart" size={34} style={{ fill: 'var(--red)', color: 'var(--red)' }} />
          </span>
          <h2 className={s.h1}>PURHUS is in your favourites</h2>
          <p className="muted">We kept your store, colour and the display you tried it at.</p>
        </div>
        <MiniProduct>
          <p className={s.savedMeta}>Tried at Viby J · D4 · Today</p>
        </MiniProduct>
        <div className={s.resume}>
          <QrCode size={104} seed={48213} />
          <div>
            <b>Resume at home</b>
            <p className="muted">Scan with your computer’s camera, or log in on jysk.co.uk. Your favourites follow your account.</p>
          </div>
        </div>
        <button className="btn btn--secondary btn--lg btn--block" onClick={() => go('inStore')}>
          Keep shopping in store
        </button>
      </div>
    </div>
  )
}

/* ---------- Outcome: Buy online ---------- */
export function BuyOnline() {
  const { go, store } = useApp()
  const [method, setMethod] = useState<'home' | 'collect'>('home')
  const [placed, setPlaced] = useState(false)
  const qty = 2
  const delivery = method === 'home' ? 4.95 : 0
  const total = qty * product.price + delivery

  if (placed)
    return (
      <div className={s.page}>
        <AppBar title="Order confirmed" kicker="jysk.co.uk" />
        <div className={s.body}>
          <div className={s.savedBurst}>
            <span className={s.heart} style={{ background: '#e7f4ea', color: 'var(--green)' }}>
              <Icon name="checkCircle" size={36} />
            </span>
            <h2 className={s.h1}>Thanks for your order</h2>
            <p className="muted">Order 100-482 13 · confirmation sent to your email</p>
          </div>
          <MiniProduct>
            <p className={s.savedMeta}>
              {qty} × {fmt(product.price)} · {method === 'home' ? 'Home delivery in 3–5 days' : `Ready at ${store?.short} in 30 min`}
            </p>
          </MiniProduct>
          <button className="btn btn--secondary btn--lg btn--block" onClick={() => go('matching')}>
            Find matching products in store
          </button>
        </div>
      </div>
    )

  return (
    <div className={s.page}>
      <AppBar title="Buy online" kicker="jysk.co.uk checkout" />
      <div className={s.body}>
        <MiniProduct>
          <p className={s.savedMeta}>Qty {qty} · sold in multiples of 2 for delivery</p>
        </MiniProduct>
        <div role="radiogroup" className={s.radios}>
          <button role="radio" aria-checked={method === 'home'} className={s.radio} onClick={() => setMethod('home')}>
            <span>
              <b>Home delivery</b>
              <span className="muted">3–5 working days · £4.95</span>
            </span>
            <span className={s.radioDot} />
          </button>
          <button role="radio" aria-checked={method === 'collect'} className={s.radio} onClick={() => setMethod('collect')}>
            <span>
              <b>Click &amp; Collect at {store?.short}</b>
              <span className="muted">Free · ready in 30 minutes, while you shop</span>
            </span>
            <span className={s.radioDot} />
          </button>
        </div>
        <dl className={s.summary}>
          <div>
            <dt>Subtotal</dt>
            <dd>{fmt(qty * product.price)}</dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>{delivery ? fmt(delivery) : 'Free'}</dd>
          </div>
          <div className={s.total}>
            <dt>Total</dt>
            <dd>{fmt(total)}</dd>
          </div>
        </dl>
        <button className="btn btn--primary btn--lg btn--block" onClick={() => setPlaced(true)}>
          Place order
        </button>
        <p className={s.note}>Prototype: no payment is taken.</p>
      </div>
    </div>
  )
}

/* ---------- Outcome: matching products in store ---------- */
export function Matching() {
  const { go, showToast, store } = useApp()
  return (
    <div className={s.page}>
      <AppBar title="Goes with PURHUS" />
      <div className={s.body}>
        <p className="muted">
          In stock at {store?.short} today, close to display {product.location.code}.
        </p>
        <ul className={s.matchList}>
          {matching.map((m) => (
            <li key={m.id}>
              <img src={m.image} alt="" data-fit={m.fit} />
              <div className={s.matchText}>
                <b>{m.title}</b>
                <span className="muted">{m.sub}</span>
                <span className={s.matchPrice}>{fmt(m.price)}</span>
              </div>
              <div className={s.matchSide}>
                <span className={s.matchLoc}>{m.location}</span>
                <button aria-label={`Save ${m.title}`} onClick={() => showToast('Saved to favourites')}>
                  <Icon name="favourite" size={20} />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <button className="btn btn--primary btn--lg btn--block" onClick={() => go('storeMap')}>
          <Icon name="map" size={20} /> Show them on the store map
        </button>
      </div>
    </div>
  )
}

/* ---------- Search by image (at home) ---------- */
export function ImageSearch() {
  const { go } = useApp()
  const [picked, setPicked] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const photos = [img.chairTable, img.purhus3, img.upholstery, img.instoreChair, img.purhus5, img.purhusGrey]

  useEffect(() => {
    if (!picked) return
    const t = window.setTimeout(() => setDone(true), 1100)
    return () => window.clearTimeout(t)
  }, [picked])

  const pick = (p: string | null) => {
    setDone(false)
    setPicked(p)
  }

  const results = [
    { title: 'Dining chair PURHUS off-white/black', image: img.purhus1, match: 96, price: 55 },
    { title: 'Dining chair PURHUS grey/black', image: img.purhusGrey, match: 88, price: 55 },
    { title: 'Desk chair PURHUS off-white fabric/chrome', image: img.purhusDesk, match: 71, price: 60 },
  ]

  return (
    <div className={s.page}>
      <AppBar title="Search by image" kicker="jysk.co.uk" />
      <div className={s.body}>
        {!picked ? (
          <>
            <div className={s.uploadRow}>
              <button className={s.upload} onClick={() => pick(img.chairTable)}>
                <Icon name="camera" size={26} />
                Take a photo
              </button>
              <button className={s.upload} onClick={() => pick(img.purhus3)}>
                <Icon name="qr" size={26} />
                Scan a QR code
              </button>
            </div>
            <p className={s.label}>Recent photos</p>
            <div className={s.photoGrid}>
              {photos.map((p) => (
                <button key={p} onClick={() => pick(p)} aria-label="Use this photo">
                  <img src={p} alt="" />
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className={s.pickedWrap}>
              <img src={picked} alt="Your photo" />
              {!done && <span className={s.analyzing}>Looking for similar products…</span>}
            </div>
            {done && (
              <>
                <p className={s.label}>We found {results.length} matches</p>
                <ul className={s.matchList}>
                  {results.map((r) => (
                    <li key={r.title}>
                      <button className={s.resultBtn} onClick={() => go('product')}>
                        <img src={r.image} alt="" />
                        <span className={s.matchText}>
                          <b>{r.title}</b>
                          <span className={s.matchPrice}>{fmt(r.price)}</span>
                        </span>
                        <span className={s.matchScore}>{r.match}% match</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <button className="btn btn--ghost btn--block" onClick={() => pick(null)}>
                  Try another photo
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
