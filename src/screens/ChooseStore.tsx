import { useState } from 'react'
import { Icon } from '../components/Icon'
import { stores } from '../data'
import { useApp } from '../state'
import { ProductPage } from './ProductPage'
import s from './ChooseStore.module.css'

export function ChooseStore() {
  const { back, setStore, go, store: current } = useApp()
  const [locating, setLocating] = useState<'idle' | 'busy' | 'done'>('idle')
  const [query, setQuery] = useState('')

  const list = (locating === 'done' ? stores : [...stores.slice(1), stores[0]]).filter((st) => st.name.toLowerCase().includes(query.trim().toLowerCase()))

  const locate = () => {
    setLocating('busy')
    window.setTimeout(() => setLocating('done'), 900)
  }

  return (
    <div className={s.wrap}>
      <div className={s.under} aria-hidden>
        <ProductPage mode="online" />
      </div>
      <div className={s.scrim} onClick={back} />
      <div className={s.sheet} role="dialog" aria-label="Choose your JYSK store">
        <div className={s.head}>
          <h2>Choose your JYSK store</h2>
          <button aria-label="Close" onClick={back} className={s.close}>
            <Icon name="close" size={20} strokeWidth={2.2} />
          </button>
        </div>

        <div className={s.body}>
          <label className={s.search}>
            <span className="sr">City, address or postal code</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="City, address or postal code" />
            <Icon name="search" size={22} />
          </label>

          <button className={s.locate} onClick={locate} disabled={locating !== 'idle'} data-state={locating}>
            <Icon name="navigate" size={18} />
            {locating === 'idle' && 'Use my location – I’m in a store now'}
            {locating === 'busy' && 'Finding the nearest store…'}
            {locating === 'done' && 'Location found · JYSK Viby is closest'}
          </button>

          <ul className={s.list}>
            {list.map((st) => {
              const here = locating === 'done' && st.id === 'viby'
              return (
                <li key={st.id} className={s.card} data-selected={current?.id === st.id || here}>
                  <div className={s.cardTop}>
                    <div>
                      <h3>{st.name}</h3>
                      {here && (
                        <span className={s.here}>
                          <span className="dot dot--green" /> You are here · {st.distance}
                        </span>
                      )}
                    </div>
                    <button
                      className="btn btn--primary"
                      disabled={!st.hasStock}
                      onClick={() => {
                        setStore(st)
                        go('storeMode', { replace: true })
                      }}
                    >
                      Select store
                    </button>
                  </div>
                  <div className={s.hours}>
                    <span>
                      {here ? 'open' : 'closed'} • <b>{here ? 'Closes 18:00' : 'Opens 10:00'}</b>
                    </span>
                    <span className={s.hoursLink}>
                      Opening hours <Icon name="chevronDown" size={14} />
                    </span>
                  </div>
                  {!st.hasStock && (
                    <p className={s.warn}>
                      <span className="dot dot--red" /> PURHUS is not on display in this store.
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
