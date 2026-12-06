import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { AppProvider, useApp } from './state'
import { flow, isKiosk, type ScreenId } from './flow'
import { ProductPage } from './screens/ProductPage'
import { ChooseStore } from './screens/ChooseStore'
import { InStore } from './screens/InStore'
import { StoreMap } from './screens/StoreMap'
import { Directions } from './screens/Directions'
import { HotCold } from './screens/Explore'
import { KioskHome, KioskRoute, KioskScan, KioskSearch, KioskWalk } from './screens/Kiosk'
import logo from './assets/icons/logo.svg'
import { Browse, BuyInStore, BuyOnline, Details, Found, ImageSearch, Matching, Saved, Scan } from './screens/Journey'
import s from './App.module.css'

const screens: Record<ScreenId, () => ReactNode> = {
  product: () => <ProductPage mode="online" />,
  imageSearch: () => <ImageSearch />,
  chooseStore: () => <ChooseStore />,
  storeMode: () => <ProductPage mode="store" />,
  inStore: () => <InStore />,
  storeMap: () => <StoreMap />,
  directions: () => <Directions />,
  hotCold: () => <HotCold />,
  found: () => <Found />,
  scan: () => <Scan />,
  details: () => <Details />,
  buyInStore: () => <BuyInStore />,
  browse: () => <Browse />,
  saved: () => <Saved />,
  buyOnline: () => <BuyOnline />,
  matching: () => <Matching />,
  kioskHome: () => <KioskHome />,
  kioskSearch: () => <KioskSearch />,
  kioskScan: () => <KioskScan />,
  kioskRoute: () => <KioskRoute />,
  kioskWalk: () => <KioskWalk />,
}

/** Screens that draw under the status bar (maps, camera, game) */
const fullBleed: ScreenId[] = ['directions', 'scan', 'chooseStore']
const darkStatus: ScreenId[] = ['scan']

function StatusBar({ dark }: { dark: boolean }) {
  return (
    <div className={s.status} data-dark={dark} aria-hidden>
      <span>9:41</span>
      <span className={s.island} />
      <span className={s.statusIcons}>
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
          <path d="M8 2.5c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .7C5.2.7 2.6 1.8.8 3.6L2 4.9a8.6 8.6 0 0 1 6-2.4zm0 3.6c1.3 0 2.5.5 3.5 1.3l1.2-1.3A6.9 6.9 0 0 0 8 4.3c-1.8 0-3.4.7-4.7 1.8l1.2 1.3c1-.8 2.2-1.3 3.5-1.3zM8 9.6l1.8-1.9a2.6 2.6 0 0 0-3.6 0z" />
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
          <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" stroke="currentColor" opacity="0.4" />
          <rect x="2" y="2" width="19" height="9" rx="2" fill="currentColor" />
          <path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity="0.4" />
        </svg>
      </span>
    </div>
  )
}

function Phone() {
  const { screen, direction, toast } = useApp()
  const [hints, setHints] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  /** Tapping a dead area briefly highlights the tappable elements, like a Figma prototype. */
  const onClickCapture = (e: MouseEvent) => {
    const t = e.target as HTMLElement
    if (t.closest('button, a, input, label, [data-tap], [role="radio"], [role="tab"]')) return
    setHints(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setHints(false), 900)
  }

  const bleed = fullBleed.includes(screen)
  return (
    <div className={`${s.phone} ${hints ? 'show-hints' : ''}`} onClickCapture={onClickCapture}>
      <StatusBar dark={darkStatus.includes(screen)} />
      <div key={screen} className={s.viewport} data-bleed={bleed} data-dir={direction}>
        {screens[screen]()}
      </div>
      <div className={s.homeIndicator} data-dark={darkStatus.includes(screen)} aria-hidden />
      {toast && (
        <div className={s.toast} role="status" key={toast}>
          {toast}
        </div>
      )}
    </div>
  )
}

/** The in-store kiosk: a portrait 32" totem with a QR scanner, camera and receipt printer under the screen. */
function Kiosk() {
  const { screen, direction, toast } = useApp()
  return (
    <div className={s.kiosk}>
      <div className={s.kioskSign}>
        <img src={logo} alt="" />
        <span>Find it here</span>
      </div>
      <div className={s.kioskScreen}>
        <div key={screen} className={s.kioskViewport} data-dir={direction}>
          {screens[screen]()}
        </div>
        {toast && (
          <div className={s.toast} role="status" key={toast}>
            {toast}
          </div>
        )}
      </div>
      <div className={s.kioskDock} aria-hidden>
        <span className={s.kioskScanner}>
          <i />
          QR &amp; photo scanner
        </span>
        <span className={s.kioskPrinter}>
          <i />
          Receipt printer
        </span>
      </div>
      <div className={s.kioskFoot} aria-hidden />
    </div>
  )
}

/** Width and height of each device including its margins, used to fit it to the window. */
const deviceSize = { phone: { w: 426, h: 898 }, kiosk: { w: 620, h: 1262 } }

function FlowPanel() {
  const { screen, jump, reset } = useApp()
  const current = flow.flatMap((g) => g.steps).find((x) => x.screen === screen)
  return (
    <aside className={s.panel}>
      <header className={s.panelHead}>
        <span className={s.panelTag}>JYSK Omnichannel — User flow</span>
        <h1>Prototype</h1>
        <p>Tap through the phone or the kiosk, or jump to any step of the flow below.</p>
      </header>

      <nav className={s.flow} aria-label="User flow">
        {flow.map((g) => (
          <section key={g.title} className={s.group} data-disabled={!!g.disabled}>
            <h2>
              <span className={s.groupTag} data-tag={g.tag}>
                {g.tag}
              </span>
              {g.title}
            </h2>
            {g.disabled ? (
              <p className={s.disabled}>{g.disabled}</p>
            ) : (
              <ol>
                {g.steps.map((st) => (
                  <li key={st.screen}>
                    <button className={s.step} aria-current={st.screen === screen ? 'step' : undefined} data-alt={st.alt} onClick={() => jump(st.screen)}>
                      <span className={s.stepDot} />
                      <span>{st.label}</span>
                      {st.alt && <span className={s.altTag}>alt</span>}
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
      </nav>

      {current && (
        <div className={s.now}>
          <p className={s.nowKicker}>On this screen</p>
          <p className={s.nowTitle}>{current.label}</p>
          <p className={s.nowNote}>{current.note}</p>
          {current.research && (
            <p className={s.research}>
              <span>Research</span> {current.research}
            </p>
          )}
        </div>
      )}

      <button className={s.restart} onClick={reset}>
        Restart prototype
      </button>
    </aside>
  )
}

function useFitScale(size: { w: number; h: number }) {
  const [win, setWin] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const fit = () => setWin({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return Math.min(1, (win.h - 48) / size.h, (win.w - 340 - 48) / size.w)
}

function Layout() {
  const { screen } = useApp()
  const device = isKiosk(screen) ? 'kiosk' : 'phone'
  const size = deviceSize[device]
  const scale = useFitScale(size)
  return (
    <div className={s.layout}>
      <FlowPanel />
      <main className={s.stage}>
        <div className={s.phoneScaler} data-device={device} style={{ ['--scale' as string]: scale, ['--w' as string]: `${size.w}px`, ['--h' as string]: `${size.h}px` }}>
          {device === 'kiosk' ? <Kiosk key="kiosk" /> : <Phone key="phone" />}
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Layout />
    </AppProvider>
  )
}
