import { useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { Accordion, Breadcrumb, Carousel, Price, ProductCard, SiteFooter, SiteHeader, Stars } from '../components/Site'
import { alsoViewed, blogPosts, collection, img, product, reviews } from '../data'
import { useApp } from '../state'
import s from './ProductPage.module.css'

export function Gallery() {
  const [index, setIndex] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const { favourite, toggleFavourite } = useApp()
  return (
    <div className={s.gallery}>
      <div
        ref={ref}
        className={`scroll-x ${s.galleryTrack}`}
        onScroll={(e) => {
          const el = e.currentTarget
          setIndex(Math.round(el.scrollLeft / el.clientWidth))
        }}
      >
        {product.gallery.map((src, i) => (
          <div key={src} className={s.slide} data-full={i === 2 || i === 4}>
            <img src={src} alt={`${product.title}, image ${i + 1}`} draggable={false} />
          </div>
        ))}
      </div>
      <span className={`badge-sale ${s.galleryBadge}`}>-{product.discount}%</span>
      <button className={s.galleryFav} aria-label="Add to favourites" aria-pressed={favourite} onClick={toggleFavourite}>
        {favourite ? <Icon name="heart" size={26} style={{ color: 'var(--red)', fill: 'var(--red)' }} /> : <Icon name="favourite" size={26} />}
      </button>
      <div className={s.dots} aria-hidden>
        {product.gallery.map((_, i) => (
          <span key={i} data-active={i === index} />
        ))}
      </div>
    </div>
  )
}

export function ProductTitle() {
  return (
    <div className={s.titleBlock}>
      <h1>{product.name}</h1>
      <p>{product.title}</p>
    </div>
  )
}

export function Swatches() {
  return (
    <div className={s.colour}>
      <p>
        <b>Colour</b>: {product.colour}
      </p>
      <div className={s.swatches}>
        <button aria-label="Dark grey+Black">
          <img src={img.swatchGrey} alt="" />
        </button>
        <button aria-label="Off-white+Black" aria-current="true">
          <img src={img.swatchOffwhite} alt="" />
        </button>
      </div>
    </div>
  )
}

export function ProductPage({ mode }: { mode: 'online' | 'store' }) {
  const { go, store, addToBasket, showToast } = useApp()
  const [method, setMethod] = useState<'delivery' | 'collect'>('delivery')
  const [qty, setQty] = useState(2)

  return (
    <div className={s.page}>
      <SiteHeader variant={mode === 'store' ? 'store' : 'default'} />
      <Breadcrumb />
      <Gallery />

      <div className={`page-pad ${s.info}`}>
        <ProductTitle />
        <div className={s.rating}>
          <Stars value={product.rating} />
          <span>({product.reviews})</span>
        </div>
        <span className="badge-sale" style={{ alignSelf: 'flex-start' }}>
          -{product.discount}%
        </span>
        <div>
          <Price price={product.price} was={product.was} />
          <p className={s.ship}>Plus possible shipping cost</p>
          <p className={s.valid}>The price is valid until {product.validUntil}</p>
        </div>

        <hr className="divider" />
        <Swatches />
        <hr className="divider" />

        <div className={s.delivery}>
          <p className={s.label}>Delivery or Pickup?</p>
          <div role="radiogroup" className={s.radios}>
            <button role="radio" aria-checked={method === 'delivery'} className={s.radio} onClick={() => setMethod('delivery')}>
              <span className={s.radioText}>
                <b>Delivery</b>
                <span className={s.stock}>
                  <span className="dot dot--green" /> In stock
                </span>
              </span>
              {method === 'delivery' && (
                <span className={s.radioCheck}>
                  <Icon name="check" size={20} />
                </span>
              )}
            </button>
            <button role="radio" aria-checked={method === 'collect'} className={s.radio} onClick={() => setMethod('collect')}>
              <span className={s.radioText}>
                <b>Click &amp; Collect</b>
                <span className={s.stock}>
                  <span className="dot dot--green" /> {store ? <>In stock at {store.short}</> : <>In stock in <span className="link">17 stores</span></>}
                </span>
                <span className="muted">Free and ready for pickup in 30 minutes</span>
              </span>
              {method === 'collect' && (
                <span className={s.radioCheck}>
                  <Icon name="check" size={20} />
                </span>
              )}
            </button>
          </div>

          <div className={s.buyRow}>
            <div className={s.qty}>
              <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(2, q - 2))}>
                <Icon name="minus" size={18} />
              </button>
              <span>{qty}</span>
              <button aria-label="Increase quantity" onClick={() => setQty((q) => q + 2)}>
                <Icon name="plus" size={18} />
              </button>
            </div>
            <button
              className="btn btn--primary btn--lg"
              style={{ flex: 1 }}
              onClick={() => {
                addToBasket(qty)
                showToast(`${qty} × PURHUS added to basket`)
              }}
            >
              Add to basket
            </button>
          </div>
          <p className={s.small}>When selecting Delivery, this product must be purchased in multiples of 2 for a total price of 110 GBP</p>
          <div className={s.display}>
            <Icon name="store" size={20} />
            <span className={s.underline}>{store ? `On display at ${store.short} · ${product.location.code}` : 'On display in 26 stores'}</span>
          </div>
        </div>

        {mode === 'online' ? (
          <div className={s.tryBox}>
            <p className={s.tryTitle}>
              <Icon name="store" size={20} /> Try it in store
            </p>
            <p className="muted">Choose a store to see where you can try PURHUS.</p>
            <button className="btn btn--primary btn--block" onClick={() => go('chooseStore')}>
              Select a store
            </button>
          </div>
        ) : (
          <div className={s.tryBox} data-variant="store">
            <p className={s.tryTitle}>
              <Icon name="pin" size={20} /> You're at JYSK {store?.short}
            </p>
            <p className="muted">
              PURHUS is on display in the {product.location.department.toLowerCase()}, display <b>{product.location.code}</b>. Open store mode to find it and try it.
            </p>
            <button className="btn btn--primary btn--block" onClick={() => go('inStore')}>
              Open in store mode
            </button>
          </div>
        )}

        <div className={s.usps}>
          {(
            [
              ['return', 'Unlimited return', 'No time limitation - return to any JYSK store'],
              ['guarantee', 'Price guarantee', '30 day price guarantee on all items'],
              ['truck', 'Flexible delivery options', 'Fast and easy delivery of your choice'],
            ] as const
          ).map(([icon, t, d]) => (
            <div key={t} className={s.uspRow}>
              <Icon name={icon} size={20} />
              <div>
                <b>{t}</b>
                <p className="muted">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className={`page-pad ${s.desc}`}>
        <p className={s.descText}>{product.description}</p>
        <p className={s.sku}>SKU: {product.sku}</p>
        <p className={s.assembly}>
          <Icon name="info" size={18} /> <span className="link">Assembly instructions</span>
        </p>
        <div className={s.accordions}>
          <Accordion title="Specifications">
            <dl className={s.specs}>
              {product.specs.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Accordion>
          <Accordion
            title={
              <span className={s.reviewHead}>
                Reviews <Stars value={product.rating} size={14} /> ({product.reviews})
              </span>
            }
          >
            <div className={s.reviews}>
              {reviews.map((r) => (
                <div key={r.name}>
                  <Stars value={r.stars} size={14} />
                  <p>{r.text}</p>
                  <p className="muted">
                    {r.name} · {r.date}
                  </p>
                </div>
              ))}
            </div>
          </Accordion>
          <Accordion title="Delivery">
            <p className={s.accText}>Home delivery in 3–5 working days from £4.95. Click &amp; Collect is free and ready in 30 minutes.</p>
          </Accordion>
        </div>
      </section>

      <section className={`page-pad ${s.grid}`}>
        <h3 className="section-title">Customers also viewed</h3>
        <div className={s.gridCards}>
          {alsoViewed.map((p) => (
            <ProductCard key={p.id + p.title} p={p} width="auto" />
          ))}
        </div>
      </section>

      <Carousel title="Articles in same Collection">
        {collection.slice(0, 2).map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </Carousel>

      <section className={s.blog}>
        <h3 className="section-title page-pad">Related guides and blog posts</h3>
        <div className={`scroll-x ${s.blogTrack}`}>
          {blogPosts.map((b) => (
            <a key={b.title} className={s.blogCard} href="#" onClick={(e) => e.preventDefault()}>
              <img src={b.image} alt="" loading="lazy" />
              <h4>{b.title}</h4>
            </a>
          ))}
        </div>
        <button className={`btn btn--secondary ${s.blogAll}`}>See all guides and blog posts</button>
      </section>

      <SiteFooter />
    </div>
  )
}
