import { useState } from 'react'
import { Icon } from '../components/Icon'
import { SiteHeader } from '../components/Site'
import { RouteOverview } from '../components/RouteOverview'
import { fmt, product } from '../data'
import { eta, metres, picks, setDirectionsMode, total } from '../storeRoute'
import { useApp } from '../state'
import s from './StoreMap.module.css'

export function StoreMap() {
  const { go, store, showToast } = useApp()
  const [missionOn, setMissionOn] = useState(false)

  return (
    <div className={s.page}>
      <SiteHeader variant="instore" />

      <section className={s.mapCard}>
        <div className={s.mapHead}>
          <div>
            <h2>Store map</h2>
            <p className="muted">{store?.short} / Ground floor</p>
          </div>
          <Icon name="store" size={20} />
        </div>
        <div className={s.map}>
          <RouteOverview label={`Map of JYSK ${store?.short ?? 'Viby J'}, ground floor, with a route from the entrance past ${picks.length} picks to display ${product.location.code} in Dining`} />
        </div>
        <p className={s.routeMeta}>
          <b>
            {metres(total)} m · {eta(total)}
          </b>{' '}
          · Inspiration route past {picks.length} picks
        </p>
        <div className={s.legend}>
          <span>
            <i style={{ background: 'var(--blue)' }} /> You are here
          </span>
          <span style={{ color: 'var(--green-map)' }}>
            <i style={{ background: 'var(--green-map)' }} /> Your destination
          </span>
          <span style={{ color: '#46526a' }}>
            <i style={{ background: 'var(--white)', boxShadow: '0 0 0 1.5px #9aa8c4' }} /> Picks on the way
          </span>
        </div>
        <div className={s.dest}>
          <span className={s.destCode}>{product.location.code}</span>
          <div>
            <p className={s.destName}>{product.name}</p>
            <p className="muted">Dining · Off-white / black</p>
          </div>
        </div>
        <button
          className="btn btn--primary btn--block btn--lg"
          onClick={() => {
            setDirectionsMode('live')
            go('directions')
          }}
        >
          Start directions
        </button>
      </section>

      <section className={s.section}>
        <h3>Prefer another way?</h3>
        <div className={s.modes}>
          <button className={s.mode} onClick={() => go('hotCold')}>
            <span className={s.modeIcon} data-tone="warm">
              <Icon name="flame" />
            </span>
            <b>Hot & cold</b>
            <span className="muted">No map, just follow the heat</span>
          </button>
          <button
            className={s.mode}
            onClick={() => {
              setDirectionsMode('steps')
              go('directions')
            }}
          >
            <span className={s.modeIcon} data-tone="steps">
              <Icon name="list" strokeWidth={2.2} />
            </span>
            <b>Step by step</b>
            <span className="muted">One turn at a time</span>
          </button>
        </div>
      </section>

      <section className={s.section}>
        <h3>Picks on your way</h3>
        <ul className={s.nearby}>
          {picks.map((p) => (
            <li key={p.id}>
              <img src={p.image} alt="" data-fit={p.fit} />
              <div>
                <b>{p.name}</b>
                <span className="muted">
                  After {metres(p.s)} m · on your {p.side} · {fmt(p.price)}
                </span>
              </div>
              <span className={s.loc}>{p.code}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.section}>
        <div className={s.mission} data-on={missionOn}>
          <div className={s.missionTop}>
            <span className={s.missionIcon}>
              <Icon name="flag" />
            </span>
            <div>
              <p className={s.missionKicker}>Discovery mission</p>
              <b>Find 3 shelf tags in Dining</b>
              <p className="muted">Scan 3 tags on your way and get 10% off a seat cushion today.</p>
            </div>
          </div>
          {missionOn ? (
            <div className={s.progress}>
              <div className={s.bar}>
                <span style={{ width: '0%' }} />
              </div>
              <span>0 of 3 tags</span>
            </div>
          ) : (
            <button
              className="btn btn--secondary btn--block"
              onClick={() => {
                setMissionOn(true)
                showToast('Mission started · scan tags on your way')
              }}
            >
              Start mission
            </button>
          )}
        </div>
      </section>

      <div style={{ height: 32 }} />
    </div>
  )
}
