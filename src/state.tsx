import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { allSteps, type ScreenId } from './flow'
import { stores, type Store } from './data'

type Direction = 'forward' | 'back' | 'none'

type AppState = {
  screen: ScreenId
  direction: Direction
  store: Store | null
  favourite: boolean
  basket: number
  toast: string | null
  go: (screen: ScreenId, opts?: { replace?: boolean }) => void
  back: () => void
  /** false when there is no earlier screen to go back to */
  canGoBack: boolean
  jump: (screen: ScreenId) => void
  reset: () => void
  setStore: (s: Store) => void
  toggleFavourite: () => void
  setFavourite: (v: boolean) => void
  addToBasket: (n: number) => void
  showToast: (msg: string) => void
}

const Ctx = createContext<AppState | null>(null)

const validScreen = (s: string): s is ScreenId => allSteps.some((x) => x.screen === s)

const readHash = (): ScreenId => {
  const s = window.location.hash.replace(/^#\/?/, '')
  return validScreen(s) ? s : 'product'
}

/** Screens that only make sense once a store is chosen */
const needsStore: ScreenId[] = ['storeMode', 'inStore', 'storeMap', 'directions', 'hotCold', 'found', 'scan', 'details', 'buyInStore', 'browse', 'saved', 'buyOnline', 'matching', 'kioskHome', 'kioskSearch', 'kioskScan', 'kioskRoute', 'kioskWalk']

export function AppProvider({ children }: { children: ReactNode }) {
  const initial = readHash()
  const [screen, setScreen] = useState<ScreenId>(initial)
  const [history, setHistory] = useState<ScreenId[]>([])
  const [direction, setDirection] = useState<Direction>('none')
  const [store, setStoreState] = useState<Store | null>(needsStore.includes(initial) ? stores[0] : null)
  const [favourite, setFavourite] = useState(false)
  const [basket, setBasket] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const target = `#/${screen}`
    if (window.location.hash !== target) window.history.replaceState(null, '', target)
  }, [screen])

  const go = useCallback(
    (next: ScreenId, opts?: { replace?: boolean }) => {
      if (!opts?.replace) setHistory((h) => [...h, screen])
      setDirection('forward')
      setScreen(next)
    },
    [screen],
  )

  const back = useCallback(() => {
    if (!history.length) return
    setDirection('back')
    setScreen(history[history.length - 1])
    setHistory(history.slice(0, -1))
  }, [history])

  /** Jump from the flow panel: keeps state sensible (a store is needed for in-store screens) */
  const jump = useCallback(
    (next: ScreenId) => {
      if (needsStore.includes(next) && !store) setStoreState(stores[0])
      setHistory((h) => [...h, screen])
      setDirection('none')
      setScreen(next)
    },
    [screen, store],
  )

  const reset = useCallback(() => {
    setHistory([])
    setDirection('none')
    setScreen('product')
    setStoreState(null)
    setFavourite(false)
    setBasket(0)
  }, [])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2400)
  }, [])

  const value = useMemo<AppState>(
    () => ({
      screen,
      direction,
      store,
      favourite,
      basket,
      toast,
      go,
      back,
      canGoBack: history.length > 0,
      jump,
      reset,
      setStore: setStoreState,
      toggleFavourite: () => setFavourite((f) => !f),
      setFavourite,
      addToBasket: (n) => setBasket((b) => b + n),
      showToast,
    }),
    [screen, direction, store, favourite, basket, toast, go, back, history.length, jump, reset, showToast],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp outside provider')
  return v
}
