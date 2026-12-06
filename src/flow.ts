export type ScreenId =
  | 'product'
  | 'imageSearch'
  | 'chooseStore'
  | 'storeMode'
  | 'inStore'
  | 'storeMap'
  | 'directions'
  | 'hotCold'
  | 'found'
  | 'scan'
  | 'details'
  | 'buyInStore'
  | 'browse'
  | 'saved'
  | 'buyOnline'
  | 'matching'
  | 'kioskHome'
  | 'kioskSearch'
  | 'kioskScan'
  | 'kioskRoute'
  | 'kioskWalk'

export const isKiosk = (id: ScreenId) => id.startsWith('kiosk')

export type FlowStep = {
  screen: ScreenId
  label: string
  note: string
  /** Research focus from the "How it connects to your research" table */
  research?: string
  alt?: boolean
}

export type FlowGroup = {
  title: string
  tag: string
  steps: FlowStep[]
  disabled?: string
}

export const flow: FlowGroup[] = [
  {
    title: 'At home · JYSK.dk',
    tag: 'Home',
    steps: [
      { screen: 'product', label: 'Select a product', note: 'PURHUS product page on jysk.co.uk. "Try it in store" asks which store you are at.', research: 'Connecting online and physical shopping' },
      { screen: 'imageSearch', label: 'Search by image as well', note: 'Tap the camera in the search field and pick a photo to find PURHUS.', research: 'Helping customers find products', alt: true },
      { screen: 'chooseStore', label: 'Select the store you are at', note: 'Pick a store or use your location.', research: 'Creating continuity between devices' },
      { screen: 'storeMode', label: 'Open in store mode', note: 'The product page now knows your store. Tap "In store experience".', research: 'Connecting online and physical shopping' },
    ],
  },
  {
    title: 'In store · JYSK kiosk',
    tag: 'Kiosk',
    steps: [
      { screen: 'kioskHome', label: 'Start at the JYSK kiosk', note: 'Store guide totem by the entrance. Search, browse a department, or scan a wishlist or photo.', research: 'Helping customers find products' },
      { screen: 'kioskSearch', label: 'Search product or department', note: 'Search “dining chair” and see what is on display in Viby J, with display codes.', research: 'Self-service navigation and product information' },
      { screen: 'kioskScan', label: 'Search by image / wishlist QR', note: 'Show the QR from your JYSK wishlist, or hold up a photo of the product. No account needed for photos.', research: 'Creating continuity between devices', alt: true },
      { screen: 'kioskRoute', label: 'See the route from the kiosk', note: 'PURHUS on the store map with the route from the kiosk. Take the map along? Scan the QR to continue on your phone.', research: 'QR transfer from kiosk to phone' },
      { screen: 'kioskWalk', label: 'Follow the kiosk map', note: 'No phone: remember the route or print it, then follow the signs to D4.', research: 'Navigation with or without a phone', alt: true },
    ],
  },
  {
    title: 'In store · on the phone',
    tag: 'Store',
    steps: [
      { screen: 'inStore', label: 'In store experience', note: 'Where PURHUS is on display (D4), plus what is in the same collection at this store.', research: 'Reducing dependence on employees' },
      { screen: 'storeMap', label: 'Map, suggestions & missions', note: 'Store map, nearby suggestions and a discovery mission. Choose how to navigate.', research: 'Helping customers find products' },
      { screen: 'directions', label: 'Phone navigation', note: 'Walking directions to display D4. Switch between a live walk with products pointed out on the way, and step by step.', research: 'Interactive kiosk map and phone navigation' },
      { screen: 'hotCold', label: 'Hot & cold game', note: 'No map: the phone gets warmer the closer you are to D4. Turn, walk, ask for a hint.', research: 'Supporting different customer preferences', alt: true },
      { screen: 'found', label: 'Find and try the chair', note: 'You found PURHUS. Try it, then scan the tag or continue without the phone.', research: 'Reducing uncertainty before purchasing' },
      { screen: 'scan', label: 'Tap or scan tag', note: 'Simulated camera over the shelf tag. Tap to scan.', research: 'Self-service product information' },
      { screen: 'details', label: 'Open product details', note: 'Stock in this store, warehouse location and next steps.', research: 'Helping customers make informed decisions' },
    ],
  },
  {
    title: 'Outcomes',
    tag: 'End',
    steps: [
      { screen: 'buyInStore', label: 'Buy in store', note: 'Where to pick it up and a code for checkout.' },
      { screen: 'browse', label: 'Browse colours, sizes & online exclusives', note: 'Colours in store and online-only colours.', research: 'Accessing products unavailable in store' },
      { screen: 'saved', label: 'Save product and resume later', note: 'Saved to favourites, continue at home.', research: 'Creating continuity between devices' },
      { screen: 'buyOnline', label: 'Buy online', note: 'Home delivery checkout from inside the store.' },
      { screen: 'matching', label: 'Find matching products in store', note: 'Items that go with PURHUS, with their display location.' },
    ],
  },
]

export const allSteps = flow.flatMap((g) => g.steps)

export const screenTitle = (id: ScreenId) => allSteps.find((s) => s.screen === id)?.label ?? id
