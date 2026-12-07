import purhus1 from './assets/img/purhus-1.png'
import purhus2 from './assets/img/purhus-2.png'
import purhus3 from './assets/img/purhus-3.png'
import purhus4 from './assets/img/purhus-4.png'
import purhus5 from './assets/img/purhus-5.png'
import purhus6 from './assets/img/purhus-6.png'
import purhusGrey from './assets/img/purhus-grey.png'
import purhusDesk from './assets/img/purhus-desk.png'
import chairTable from './assets/img/chair-table.png'
import upholstery from './assets/img/upholstery.png'
import instoreChair from './assets/img/instore-chair.png'
import kioskCamera from './assets/img/kiosk-camera-phone-chair.jpg'
import kioskCameraWishlist from './assets/img/kiosk-camera-phone-wishlist.jpg'
import wishlistQrPhone from './assets/img/wishlist-qr-phone.png'
import heroArmchair from './assets/img/hero-armchair.png'
import heroSideTable from './assets/img/hero-side-table.png'
import heroLamp from './assets/img/hero-lamp.png'
import heroVase from './assets/img/hero-vase.png'
import catBedroom from './assets/img/cat-bedroom.png'
import catDining from './assets/img/cat-dining.png'
import catLiving from './assets/img/cat-living.png'
import catStorage from './assets/img/cat-storage.png'
import catDecor from './assets/img/cat-decor.png'
import swatchGrey from './assets/img/swatch-darkgrey.png'
import swatchOffwhite from './assets/img/swatch-offwhite.png'
import blog1 from './assets/img/blog-1.png'
import blog2 from './assets/img/blog-2.png'
import blog3 from './assets/img/blog-3.png'
import blog4 from './assets/img/blog-4.png'
import blog5 from './assets/img/blog-5.png'

export const img = {
  purhus1,
  purhus2,
  purhus3,
  purhus4,
  purhus5,
  purhus6,
  purhusGrey,
  purhusDesk,
  chairTable,
  upholstery,
  instoreChair,
  kioskCamera,
  kioskCameraWishlist,
  wishlistQrPhone,
  heroArmchair,
  heroSideTable,
  heroLamp,
  heroVase,
  catBedroom,
  catDining,
  catLiving,
  catStorage,
  catDecor,
  swatchGrey,
  swatchOffwhite,
}

export const product = {
  id: '3640129',
  name: 'PURHUS',
  title: 'Dining chair PURHUS off-white/black',
  colour: 'Off-white+Black',
  price: 55,
  was: 84.99,
  discount: 35,
  rating: 4.8,
  reviews: 15,
  validUntil: '09/12/2026',
  gallery: [purhus1, purhus2, purhus3, purhus4, purhus5, purhus6],
  description:
    'Dining chair with armrests that provide added support and comfort. The chair has a padded seat and backrest in off-white fabric. Black legs in steel.',
  sku: '3640129',
  location: {
    code: 'D4',
    department: 'Dining department',
    floor: 'Ground floor',
  },
  warehouse: { aisle: 14, place: 6, stock: 12 },
  specs: [
    ['Width', '58 cm'],
    ['Depth', '57 cm'],
    ['Height', '84 cm'],
    ['Seat height', '47 cm'],
    ['Seat material', '100% polyester'],
    ['Leg material', 'Powder-coated steel'],
    ['Max load', '110 kg'],
    ['Assembly', 'Self-assembly, 10 min'],
  ] as [string, string][],
}

export type Store = {
  id: string
  name: string
  short: string
  distance: string
  hasStock: boolean
}

export const stores: Store[] = [
  { id: 'viby', name: 'JYSK Viby, Aarhus', short: 'Viby J', distance: '0.1 km', hasStock: true },
  { id: 'bruun', name: "JYSK Bruun's Gallery, Aarhus", short: "Bruun's Gallery", distance: '4.2 km', hasStock: true },
  { id: 'silkeborgvej', name: 'JYSK Silkeborgvej, Aarhus', short: 'Silkeborgvej', distance: '3.6 km', hasStock: false },
  { id: 'skejby', name: 'JYSK Skejby, Aarhus', short: 'Skejby', distance: '8.9 km', hasStock: true },
]

export type MiniProduct = {
  id: string
  brand: string
  title: string
  image: string
  price: number
  was?: number
  discount?: number
  rating: number
  reviews: number
  delivery: 'green' | 'yellow'
  deliveryText: string
  stockText: string
  location?: string
  imageFit?: 'contain' | 'cover'
}

export const collection: MiniProduct[] = [
  {
    id: '3640127',
    brand: 'PURHUS',
    title: 'Dining chair PURHUS grey/black',
    image: purhusGrey,
    price: 55,
    was: 84.99,
    discount: 35,
    rating: 4.9,
    reviews: 22,
    delivery: 'green',
    deliveryText: 'Delivery',
    stockText: 'In stock in 20 stores',
    location: 'D4',
  },
  {
    id: '3640444',
    brand: 'PURHUS',
    title: 'Desk chair PURHUS off-white fabric/chrome',
    image: purhusDesk,
    price: 60,
    was: 79.99,
    discount: 25,
    rating: 0,
    reviews: 0,
    delivery: 'yellow',
    deliveryText: 'Delivery',
    stockText: 'In stock in 9 stores',
    location: 'B2',
  },
  {
    id: '3640129',
    brand: 'PURHUS',
    title: 'Dining chair PURHUS off-white/black',
    image: purhus1,
    price: 55,
    was: 84.99,
    discount: 35,
    rating: 4.8,
    reviews: 15,
    delivery: 'green',
    deliveryText: 'Delivery',
    stockText: 'In stock in 17 stores',
    location: 'D4',
  },
]

export const alsoViewed: MiniProduct[] = [
  {
    id: 'tbl-1',
    brand: 'Dining table',
    title: 'Dining table oak look/black 90x160',
    image: chairTable,
    imageFit: 'cover',
    price: 249,
    was: 329,
    discount: 25,
    rating: 4.6,
    reviews: 41,
    delivery: 'green',
    deliveryText: 'Delivery',
    stockText: 'In stock in 12 stores',
    location: 'D5',
  },
  collection[0],
  collection[1],
  {
    id: 'cushion-1',
    brand: 'Seat cushion',
    title: 'Seat cushion boucle off-white 40x40',
    image: upholstery,
    imageFit: 'cover',
    price: 9,
    rating: 4.4,
    reviews: 63,
    delivery: 'green',
    deliveryText: 'Delivery',
    stockText: 'In stock in 26 stores',
    location: 'D6',
  },
]

export const blogPosts = [
  { title: 'How to wash and care for your mattress protector', image: blog1 },
  { title: 'Mattress protectors: Benefits, features and how to choose the right one', image: blog2 },
  { title: 'Foam mattresses: Benefits, foam types and how to choose', image: blog3 },
  { title: 'How to sleep cooler at night: Mattress toppers and protectors with cooling features', image: blog4 },
  { title: 'How often should you replace your mattress topper?', image: blog5 },
]

export const reviews = [
  { name: 'Hannah', stars: 5, date: '12/10/2026', text: 'Really comfortable, the armrests make long dinners easy. Fabric feels sturdy.' },
  { name: 'Mads', stars: 5, date: '02/09/2026', text: 'Tried it in the Viby store first. Looks even better at home.' },
  { name: 'Priya', stars: 4, date: '18/08/2026', text: 'Good value. Assembly took about 10 minutes per chair.' },
]

/** Colours / variants, including online-only colours shown after scanning the tag.
 *  Online-only colours are previews: the dark grey photo recoloured with an SVG duotone filter (see TintFilters). */
export const variants = [
  { id: 'offwhite', label: 'Off-white / black', image: purhus1, filter: 'none', online: false, stock: 'In store now · D4' },
  { id: 'grey', label: 'Dark grey / black', image: purhusGrey, filter: 'none', online: false, stock: 'In store now · D4' },
  { id: 'sage', label: 'Sage green', image: purhusGrey, filter: 'url(#tint-sage)', online: true, stock: 'Online exclusive · 3–5 days' },
  { id: 'rust', label: 'Rust', image: purhusGrey, filter: 'url(#tint-rust)', online: true, stock: 'Online exclusive · 3–5 days' },
]

export const matching = [
  { id: 'tbl-1', title: 'Dining table oak look 90x160', sub: 'Matches PURHUS legs', price: 249, location: 'D5', image: chairTable, fit: 'cover' as const },
  { id: 'grey', title: 'PURHUS dining chair, dark grey', sub: 'Mix two colours around the table', price: 55, location: 'D4', image: purhusGrey, fit: 'contain' as const },
  { id: 'cushion-1', title: 'Seat cushion boucle off-white', sub: 'Same off-white tone', price: 9, location: 'D6', image: upholstery, fit: 'cover' as const },
  { id: 'desk', title: 'PURHUS desk chair', sub: 'Same collection, for the home office', price: 60, location: 'B2', image: purhusDesk, fit: 'contain' as const },
]

export const fmt = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`
