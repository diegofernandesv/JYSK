import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import { QrCode, Stars } from '../components/Site'
import { RouteOverview } from '../components/RouteOverview'
import logo from '../assets/icons/logo.svg'
import bedImage from '../assets/img/blog-3.png'
import { fmt, img, product } from '../data'
import { eta, metres, picks, steps, total } from '../storeRoute'
import { useApp } from '../state'
import s from './Kiosk.module.css'

/* ---------- shared bits ---------- */

const SCAN_TAB = 'jysk.kioskScanTab'
const QUERY = 'jysk.kioskQuery'

type Result = { id: string; name: string; image: string; fit: 'contain' | 'cover'; price: number; was?: number; rating: number; reviews: number; code: string; dept: string; stock: string; match?: boolean }
const results: Result[] = [
  { id: product.id, name: 'Dining chair PURHUS off-white/black', image: img.purhus1, fit: 'contain', price: product.price, was: product.was, rating: product.rating, reviews: product.reviews, code: product.location.code, dept: 'Dining', stock: 'On display · 12 in the warehouse', match: true },
  { id: 'grey', name: 'Dining chair PURHUS dark grey/black', image: img.purhusGrey, fit: 'contain', price: 55, was: 84.99, rating: 4.9, reviews: 22, code: 'D3', dept: 'Dining', stock: 'On display · 8 in the warehouse' },
  { id: 'tbl-1', name: 'Dining table oak look/black 90x160', image: img.chairTable, fit: 'cover', price: 249, was: 329, rating: 4.6, reviews: 41, code: 'D5', dept: 'Dining', stock: 'On display · 4 in the warehouse' },
  { id: 'cushion-1', name: 'Seat cushion boucle off-white 40x40', image: img.upholstery, fit: 'cover', price: 9, rating: 4.4, reviews: 63, code: 'D6', dept: 'Dining', stock: 'On display · 30 in the warehouse' },
  { id: 'desk', name: 'Desk chair PURHUS off-white/chrome', image: img.purhusDesk, fit: 'contain', price: 60, was: 79.99, rating: 0, reviews: 0, code: 'B2', dept: 'Home office', stock: 'On display · 5 in the warehouse' },
]

const departments = [
  { name: 'Bedroom', codes: 'B1–B6', icon: 'home', tone: '#e8eef8' },
  { name: 'Living', codes: 'L1–L5', icon: 'heart', tone: '#eef4ea' },
  { name: 'Dining', codes: 'D1–D6', icon: 'gift', tone: '#f6efe4' },
  { name: 'Storage', codes: 'S1–S4', icon: 'cube', tone: '#efeef6' },
  { name: 'Garden', codes: 'G1–G3', icon: 'sparkle', tone: '#e6f2ee' },
  { name: 'Weekly offers', codes: 'By the entrance', icon: 'flame', tone: '#fdecec' },
]

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(t)
  }, [])
  return now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

/** Frame every kiosk screen shares: JYSK top bar, content, help bar. */
function KioskShell({ children, home = false }: { children: ReactNode; home?: boolean }) {
  const { go, store, showToast } = useApp()
  const time = useClock()
  const [lang, setLang] = useState<'EN' | 'DA'>('EN')
  return (
    <div className={s.shell}>
      <header className={s.top}>
        <img src={logo} alt="JYSK" className={s.logo} />
        <div className={s.topText}>
          <b>Store guide</b>
          <span>{store?.name ?? 'JYSK Viby, Aarhus'}</span>
        </div>
        <div className={s.lang} role="radiogroup" aria-label="Language">
          {(['EN', 'DA'] as const).map((l) => (
            <button key={l} role="radio" aria-checked={lang === l} onClick={() => setLang(l)}>
              {l}
            </button>
          ))}
        </div>
        <span className={s.time}>{time}</span>
      </header>

      <main className={s.content}>{children}</main>

      <footer className={s.help}>
        {!home && (
          <button className={s.startOver} onClick={() => go('kioskHome')}>
            <Icon name="home" size={18} strokeWidth={2.2} /> Start over
          </button>
        )}
        <button className={s.callBtn} onClick={() => showToast('A colleague is on the way to the kiosk')}>
          <Icon name="info" size={18} strokeWidth={2.2} /> Need help? Call a colleague
        </button>
      </footer>
    </div>
  )
}

function DisplayCode({ code, big = false }: { code: string; big?: boolean }) {
  return (
    <span className={s.code} data-big={big}>
      {code}
    </span>
  )
}

/* ---------- 1. Home ---------- */

export function KioskHome() {
  const { go, showToast } = useApp()
  const openScan = (tab: 'wishlist' | 'photo') => {
    sessionStorage.setItem(SCAN_TAB, tab)
    go('kioskScan')
  }
  const search = (q: string) => {
    sessionStorage.setItem(QUERY, q)
    go('kioskSearch')
  }
  return (
    <KioskShell home>
      <section className={s.hero}>
        <p className={s.heroKicker}>Hej! Welcome to JYSK Viby J</p>
        <h1>What are you looking for today?</h1>
        <button className={s.searchField} onClick={() => search('dining chair')}>
          <Icon name="search" size={24} />
          <span>Search products, e.g. “dining chair”</span>
          <span className={s.searchGo}>Search</span>
        </button>
        <div className={s.heroAlt}>
          <button onClick={() => openScan('wishlist')}>
            <span className={s.altIcon}>
              <Icon name="qr" size={26} strokeWidth={2} />
            </span>
            <span>
              <b>Scan your wishlist</b>
              <span>Show the QR from your JYSK account</span>
            </span>
          </button>
          <button onClick={() => openScan('photo')}>
            <span className={s.altIcon}>
              <Icon name="camera" size={26} strokeWidth={2} />
            </span>
            <span>
              <b>Search with a photo</b>
              <span>Hold up a picture or screenshot</span>
            </span>
          </button>
        </div>
      </section>

      <section className={s.section}>
        <h2>Browse departments</h2>
        <div className={s.depts}>
          {departments.map((d) => (
            <button
              key={d.name}
              className={s.dept}
              style={{ background: d.tone }}
              onClick={() => (d.name === 'Dining' ? search('Dining') : showToast(`Prototype: try Dining to see the route to PURHUS`))}
            >
              <Icon name={d.icon} size={24} strokeWidth={2} />
              <b>{d.name}</b>
              <span>{d.codes}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={s.section}>
        <h2>Popular in Viby J this week</h2>
        <div className={s.popular}>
          {results.slice(0, 3).map((r) => (
            <button key={r.id} className={s.popItem} onClick={() => (r.match ? go('kioskRoute') : showToast('Prototype: PURHUS off-white has the full route'))}>
              <img src={r.image} alt="" data-fit={r.fit} />
              <b>{r.name}</b>
              <span className={s.popPrice}>
                <strong data-sale={r.was !== undefined}>{fmt(r.price)}</strong>
                <DisplayCode code={r.code} />
              </span>
            </button>
          ))}
        </div>
      </section>
    </KioskShell>
  )
}

/* ---------- 2. Search results ---------- */

export function KioskSearch() {
  const { go, showToast } = useApp()
  const [query] = useState(() => sessionStorage.getItem(QUERY) ?? 'dining chair')
  const isDept = query === 'Dining'
  const [filter, setFilter] = useState<'all' | 'dining'>(isDept ? 'dining' : 'all')
  const list = filter === 'dining' ? results.filter((r) => r.dept === 'Dining') : results

  return (
    <KioskShell>
      <div className={s.searchBar}>
        <button className={s.backLink} onClick={() => go('kioskHome')} aria-label="Back">
          <Icon name="arrowLeft" size={24} />
        </button>
        <div className={s.searchFieldSm}>
          <Icon name="search" size={22} />
          <span>{isDept ? 'Dining department' : query}</span>
          <span className={s.caret} aria-hidden />
        </div>
      </div>

      <div className={s.resultHead}>
        <p>
          <b>{list.length} results</b> on display in Viby J
        </p>
        <div className={s.chips}>
          <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
            All
          </button>
          <button aria-pressed={filter === 'dining'} onClick={() => setFilter('dining')}>
            Dining · D1–D6
          </button>
        </div>
      </div>

      <div className={s.results}>
        {list.map((r) => (
          <button key={r.id} className={s.result} data-match={r.match} onClick={() => (r.match ? go('kioskRoute') : showToast('Prototype: PURHUS off-white has the full route'))}>
            {r.match && <span className={s.bestMatch}>Best match</span>}
            <span className={s.resultImg}>
              <img src={r.image} alt="" data-fit={r.fit} />
              <DisplayCode code={r.code} />
            </span>
            <b className={s.resultName}>{r.name}</b>
            {r.reviews > 0 && (
              <span className={s.resultStars}>
                <Stars value={r.rating} size={14} /> ({r.reviews})
              </span>
            )}
            <span className={s.resultPrice}>
              <strong data-sale={r.was !== undefined}>{fmt(r.price)}</strong>
              {r.was !== undefined && <s>{fmt(r.was)}</s>}
            </span>
            <span className={s.resultStock}>
              <i className="dot dot--green" /> {r.stock}
            </span>
            <span className={s.resultCta}>
              Show me where <Icon name="chevronRight" size={16} strokeWidth={2.4} />
            </span>
          </button>
        ))}
      </div>

      <p className={s.suggest}>
        Also searched: <span>dining table</span> <span>seat cushion</span> <span>chair pads</span>
      </p>
    </KioskShell>
  )
}

/* ---------- 3. Wishlist QR / photo search ---------- */

export function KioskScan() {
  const { go, showToast, favourite } = useApp()
  const [tab, setTab] = useState<'wishlist' | 'photo'>(() => (sessionStorage.getItem(SCAN_TAB) === 'photo' ? 'photo' : 'wishlist'))
  const [state, setState] = useState<'waiting' | 'scanning' | 'done'>('waiting')

  useEffect(() => {
    if (state !== 'scanning') return
    const t = window.setTimeout(() => setState('done'), 1400)
    return () => window.clearTimeout(t)
  }, [state])

  const switchTab = (t: 'wishlist' | 'photo') => {
    sessionStorage.setItem(SCAN_TAB, t)
    setTab(t)
    setState('waiting')
  }

  const wishlist = [
    { id: product.id, name: 'Dining chair PURHUS off-white/black', image: img.purhus1, fit: 'contain', saved: favourite ? 'Saved today on jysk.dk' : 'Saved 2 Dec on jysk.dk', code: product.location.code, price: product.price, route: true },
    { id: 'cushion', name: 'Seat cushion boucle off-white', image: img.upholstery, fit: 'cover', saved: 'Saved 2 Dec on jysk.dk', code: 'D6', price: 9, route: false },
    { id: 'bed', name: 'Upholstered bed, beige 160x200', image: bedImage, fit: 'cover', saved: 'Saved 28 Nov in the app', code: 'B3', price: 399, route: false },
  ] as const

  return (
    <KioskShell>
      <div className={s.searchBar}>
        <button className={s.backLink} onClick={() => go('kioskHome')} aria-label="Back">
          <Icon name="arrowLeft" size={24} />
        </button>
        <h1 className={s.pageTitle}>Find it with a scan</h1>
      </div>

      <div className={s.tabs} role="tablist">
        <button role="tab" aria-selected={tab === 'wishlist'} onClick={() => switchTab('wishlist')}>
          <Icon name="qr" size={20} strokeWidth={2} /> Wishlist QR
        </button>
        <button role="tab" aria-selected={tab === 'photo'} onClick={() => switchTab('photo')}>
          <Icon name="camera" size={20} strokeWidth={2} /> Photo
        </button>
      </div>

      {state !== 'done' ? (
        <div className={s.scanStage} data-state={state}>
          {tab === 'wishlist' ? (
            <div className={s.phoneMock}>
              <div className={s.phoneMockScreen}>
                <span>My JYSK</span>
                <QrCode size={110} seed={2402} />
                <small>Wishlist · 3 items</small>
              </div>
            </div>
          ) : (
            <div className={s.viewfinder}>
              <img
                src={img.kioskCamera}
                alt="Live kiosk camera view of a shopper holding a phone with a photo of the PURHUS dining chair"
              />
              <span className={s.liveBadge} aria-hidden="true">
                <i /> LIVE
              </span>
              <span className={s.corner} data-c="tl" />
              <span className={s.corner} data-c="tr" />
              <span className={s.corner} data-c="bl" />
              <span className={s.corner} data-c="br" />
              <span className={s.scanLine} />
            </div>
          )}
          <p className={s.scanText}>
            {tab === 'wishlist' ? (
              <>
                Open <b>My JYSK</b> on jysk.dk or in the app and hold your wishlist QR under the scanner <b>below the screen</b>.
              </>
            ) : (
              <>
                Hold a photo, a screenshot or a magazine page up to the <b>camera below the screen</b>. No account needed.
              </>
            )}
          </p>
          <div className={s.pointDown} aria-hidden>
            <Icon name="arrowUp" size={28} strokeWidth={2.6} style={{ transform: 'rotate(180deg)' }} />
          </div>
          <button className="btn btn--primary btn--lg" onClick={() => setState('scanning')} disabled={state === 'scanning'}>
            {state === 'scanning' ? 'Scanning…' : 'Prototype: simulate scan'}
          </button>
        </div>
      ) : tab === 'wishlist' ? (
        <section className={s.section}>
          <h2>Your wishlist · {wishlist.length} items</h2>
          <ul className={s.wishlist}>
            {wishlist.map((w) => (
              <li key={w.id}>
                <img src={w.image} alt="" data-fit={w.fit} />
                <span className={s.wishText}>
                  <b>{w.name}</b>
                  <span>{w.saved}</span>
                  <span className={s.wishStock}>
                    <i className="dot dot--green" /> In Viby J · {fmt(w.price)}
                  </span>
                </span>
                <DisplayCode code={w.code} />
                <button
                  className={`btn ${w.route ? 'btn--primary' : 'btn--secondary'}`}
                  onClick={() => (w.route ? go('kioskRoute') : showToast('Prototype: PURHUS has the full route'))}
                >
                  Show route
                </button>
              </li>
            ))}
          </ul>
          <p className={s.privacy}>
            <Icon name="info" size={16} strokeWidth={2} /> Your wishlist is only shown on this screen and is cleared when you tap Start over.
          </p>
        </section>
      ) : (
        <section className={s.section}>
          <h2>We found a match</h2>
          <button className={s.matchCard} onClick={() => go('kioskRoute')}>
            <img src={img.purhus1} alt="" />
            <span className={s.wishText}>
              <span className={s.matchPct}>96% match</span>
              <b>Dining chair PURHUS off-white/black</b>
              <span className={s.wishStock}>
                <i className="dot dot--green" /> On display in Viby J · {fmt(product.price)}
              </span>
            </span>
            <DisplayCode code={product.location.code} big />
          </button>
          <p className={s.subhead}>Similar</p>
          <div className={s.similar}>
            {results.slice(1, 3).map((r) => (
              <button key={r.id} className={s.popItem} onClick={() => showToast('Prototype: PURHUS off-white has the full route')}>
                <img src={r.image} alt="" data-fit={r.fit} />
                <b>{r.name}</b>
                <span className={s.popPrice}>
                  <strong data-sale={r.was !== undefined}>{fmt(r.price)}</strong>
                  <DisplayCode code={r.code} />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </KioskShell>
  )
}

/* ---------- 4. Product + route from the kiosk ---------- */

export function KioskRoute() {
  const { go, showToast } = useApp()
  const [handoff, setHandoff] = useState(false)

  useEffect(() => {
    if (!handoff) return
    const t = window.setTimeout(() => {
      go('inStore')
      showToast('Opened from the kiosk · route to D4 is ready')
    }, 1300)
    return () => window.clearTimeout(t)
  }, [handoff, go, showToast])

  return (
    <KioskShell>
      <div className={s.searchBar}>
        <button className={s.backLink} onClick={() => go('kioskSearch')} aria-label="Back to results">
          <Icon name="arrowLeft" size={24} />
        </button>
        <h1 className={s.pageTitle}>Your way to PURHUS</h1>
      </div>

      <div className={s.productStrip}>
        <img src={img.purhus1} alt="" />
        <div>
          <b>Dining chair PURHUS off-white/black</b>
          <span className={s.resultPrice}>
            <strong data-sale="true">{fmt(product.price)}</strong>
            <s>{fmt(product.was)}</s>
          </span>
          <span className={s.resultStock}>
            <i className="dot dot--green" /> {product.warehouse.stock} in the warehouse · aisle {product.warehouse.aisle}, place {product.warehouse.place}
          </span>
        </div>
        <div className={s.where}>
          <DisplayCode code={product.location.code} big />
          <span>Dining</span>
        </div>
      </div>

      <div className={s.mapCard}>
        <RouteOverview hereLabel="You are here" label={`Store map with the route from this kiosk past ${picks.length} picks to display ${product.location.code}`} />
        <div className={s.mapMeta}>
          <b>
            {metres(total)} m · about {eta(total)}
          </b>
          <span>Passes {picks.length} picks on the way</span>
        </div>
        <ol className={s.routeSteps}>
          {steps.map((st, i) => (
            <li key={i}>
              <span className={s.routeNum}>{i + 1}</span>
              <span>
                <b>{st.title}</b> {st.sub.toLowerCase()} · {metres(st.length)} m
              </span>
            </li>
          ))}
          <li>
            <span className={s.routeNum} data-end="true">
              <Icon name="flag" size={14} strokeWidth={2.4} />
            </span>
            <span>
              <b>PURHUS on display {product.location.code}</b>, on your left
            </span>
          </li>
        </ol>
      </div>

      <section className={s.takeAlong}>
        <h2>Take the map along?</h2>
        <div className={s.takeGrid}>
          <div className={s.takeCard} data-tone="phone">
            <div className={s.qrBox} data-scanned={handoff}>
              <QrCode size={128} seed={4401} />
              {handoff && (
                <span className={s.qrDone}>
                  <Icon name="checkCircle" size={44} strokeWidth={2.2} />
                </span>
              )}
            </div>
            <b>Scan with your phone</b>
            <span>PURHUS and the route open on your phone, with picks on the way. No app needed.</span>
            <button className="btn btn--primary btn--block" onClick={() => setHandoff(true)} disabled={handoff}>
              {handoff ? 'Opening on your phone…' : 'Prototype: scan with phone'}
            </button>
          </div>
          <div className={s.takeCard}>
            <span className={s.takeIcon}>
              <Icon name="map" size={40} strokeWidth={1.8} />
            </span>
            <b>No phone? No problem</b>
            <span>Follow the kiosk map: remember the route or print it, then follow the green D4 sign.</span>
            <button className="btn btn--secondary btn--block" onClick={() => go('kioskWalk')}>
              Follow the kiosk map
            </button>
          </div>
        </div>
      </section>
    </KioskShell>
  )
}

/* ---------- 5. Without a phone: follow the kiosk map ---------- */

const RESET_AFTER = 60

export function KioskWalk() {
  const { go } = useApp()
  const [printed, setPrinted] = useState(false)
  const ticketRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (printed) ticketRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [printed])
  const [left, setLeft] = useState(RESET_AFTER)

  useEffect(() => {
    const t = window.setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000)
    return () => window.clearInterval(t)
  }, [])
  useEffect(() => {
    if (left === 0) go('kioskHome', { replace: true })
  }, [left, go])

  const landmarks = steps.map((st) => ({ ...st, see: st.picks.map((p) => `${p.name.split(',')[0]} on your ${p.side}`) }))

  return (
    <KioskShell>
      <section className={s.walkHero}>
        <span className={s.walkSign}>
          <DisplayCode code={product.location.code} big />
          Dining
        </span>
        <div>
          <h1>Follow the green D4 sign</h1>
          <p>It hangs above the Dining department. Here is the way in five easy steps.</p>
        </div>
      </section>

      <ol className={s.walkSteps}>
        {landmarks.map((st, i) => (
          <li key={i}>
            <span className={s.walkNum}>{i + 1}</span>
            <span className={s.walkIcon}>
              <Icon name={st.icon} size={30} strokeWidth={2.4} />
            </span>
            <span className={s.walkText}>
              <b>{st.title}</b>
              <span>
                {st.sub} · {metres(st.length)} m
              </span>
              {st.see.length > 0 && <em>You’ll pass: {st.see.join(' · ')}</em>}
            </span>
          </li>
        ))}
        <li data-end="true">
          <span className={s.walkNum}>
            <Icon name="flag" size={16} strokeWidth={2.4} />
          </span>
          <span className={s.walkIcon}>
            <Icon name="target" size={30} strokeWidth={2.4} />
          </span>
          <span className={s.walkText}>
            <b>PURHUS, display {product.location.code}</b>
            <span>Off-white chair on your left. Item {product.id}.</span>
          </span>
        </li>
      </ol>

      <div className={s.printRow}>
        <button className="btn btn--primary btn--lg" onClick={() => setPrinted(true)} disabled={printed}>
          <Icon name="share" size={20} strokeWidth={2.2} /> {printed ? 'Printed, take your receipt' : 'Print the route'}
        </button>
        <button className="btn btn--ghost btn--lg" onClick={() => go('found')}>
          Prototype: I’m at the chair
        </button>
      </div>

      {printed && (
        <div className={s.ticketWrap} ref={ticketRef}>
          <div className={s.ticket}>
            <img src={logo} alt="JYSK" />
            <b>Your route · JYSK Viby J</b>
            <span>PURHUS dining chair · item {product.id}</span>
            <hr />
            {steps.map((st, i) => (
              <span key={i}>
                {i + 1}. {st.title}, {metres(st.length)} m
              </span>
            ))}
            <span>
              <b>→ Display {product.location.code}, on your left</b>
            </span>
            <hr />
            <QrCode size={64} seed={4401} />
            <small>Scan later to see it online</small>
          </div>
        </div>
      )}

      <p className={s.reset}>
        This screen starts over in {left} s ·{' '}
        <button onClick={() => go('kioskHome')}>start over now</button>
      </p>
    </KioskShell>
  )
}
