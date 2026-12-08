# JYSK Omnichannel — clickable prototype

React + Vite + TypeScript prototype of the JYSK omnichannel user flow (phone only), built from the Figma file
"Prototype" (frame *Frame 2*, node 61:12874) and the FigJam user flow.

```bash
npm install
npm run dev        # http://localhost:5173
```

On a laptop the app shows an iPhone 17 frame with the **user-flow panel** on the left: click any step to jump there,
"Restart prototype" resets everything. On a phone-sized screen (< 760 px wide) the frame and panel disappear and it runs
as a mobile web page. Tapping a dead area briefly highlights what is tappable, like a Figma prototype.

## Flow

| Group | Screens |
| --- | --- |
| At home · JYSK.dk | Product page → (Search by image) → Choose store → Product page in store mode |
| In store · JYSK kiosk | Kiosk home → Search (or scan wishlist QR / photo) → Route on the store map → scan QR to continue on the phone, or follow the printed / on-screen D4 steps |
| In store · phone | In store experience → Store map, suggestions & mission → Directions (live walk or step by step) / Hot & cold game → Find and try → Tap or scan tag → Product details |
| Outcomes | Buy in store · Browse colours & online exclusives · Save & resume later · Buy online · Find matching products |

Kiosk steps show a store-guide totem instead of the phone (with scanner and receipt printer); scanning its QR hands the
route over to the phone. The kiosk returns to its home screen after 60 s on the last step.

## Where things are

- `src/flow.ts` – the flow steps shown in the side panel (labels, notes, research focus)
- `src/state.tsx` – navigation (history, URL hash `#/screen`), selected store, favourites, basket
- `src/data.ts` – product, stores, related products, copy
- `src/screens/*` – one file per screen group (`Kiosk.tsx` for the totem); `src/storeRoute.ts` – the shared route to D4 and the picks on it; `src/components/Site.tsx` – jysk.co.uk header, cards, footer
- `src/assets` – icons and images exported from Figma

Screens 1–7 follow the Figma designs; the hot & cold game, scan, product details and outcome screens are
lighter-fidelity additions in the same style. Scanning and walking are simulated (tap to scan; the live walk plays by itself; hot & cold uses Turn / Walk buttons).

## Credits

- Device frame: openbezels (MIT), © Aryan Patil
