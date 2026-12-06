import { Icon } from '../components/Icon'
import { Carousel, Price, ProductCard, SiteFooter, SiteHeader, Stars } from '../components/Site'
import { collection, img, product } from '../data'
import { useApp } from '../state'
import { ProductTitle, Swatches } from './ProductPage'
import s from './InStore.module.css'

export function InStore() {
  const { go, store } = useApp()
  return (
    <div className={s.page}>
      <SiteHeader variant="instore" />

      <div className={s.photos}>
        <img src={img.instoreChair} alt="PURHUS chair on display" className={s.main} />
        <div className={s.closeups}>
          <img src={img.chairTable} alt="PURHUS at a dining table" />
          <img src={img.upholstery} alt="Upholstery detail" />
        </div>
      </div>

      <div className={`page-pad ${s.title}`}>
        <ProductTitle />
      </div>

      <section className={s.find} aria-label="Where to find it">
        <div className={s.location}>
          <span className={s.code}>{product.location.code}</span>
          <div>
            <p className={s.dept}>{product.location.department}</p>
            <p className="muted">
              {product.location.floor} · {store?.short}
            </p>
          </div>
        </div>
        <hr className="divider" style={{ background: 'var(--border)' }} />
        <p className={s.hint}>At the chair, check the shelf tag for item {product.id}.</p>
        <button className="btn btn--primary btn--block btn--lg" onClick={() => go('storeMap')}>
          Show walking directions
        </button>
        <button className={s.foundRow} onClick={() => go('found')}>
          <span>
            <b>I’ve found PURHUS</b>
            <span className="muted">Try the chair and scan its tag</span>
          </span>
          <Icon name="chevronRight" size={16} />
        </button>
      </section>

      <div className={`page-pad ${s.info}`}>
        <div className={s.rating}>
          <Stars value={product.rating} />
          <span>({product.reviews})</span>
        </div>
        <span className="badge-sale" style={{ alignSelf: 'flex-start' }}>
          -{product.discount}%
        </span>
        <div>
          <Price price={product.price} was={product.was} />
          <p className={s.small}>Same price in store and online</p>
          <p className={s.small}>The price is valid until {product.validUntil}</p>
        </div>
        <Swatches />
      </div>

      <Carousel title={`Articles in same Collection available in ${store?.short ?? 'store'}`}>
        {collection.slice(0, 2).map((p) => (
          <ProductCard key={p.id} p={p} storeTag="In store" />
        ))}
      </Carousel>

      <SiteFooter />
    </div>
  )
}
