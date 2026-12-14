# Self Diagnostics Tool

A mobile-first React app that guides customers through simple checks for
**GSM** calls and messages, **Fiber** home internet and **5G / 4G** mobile
internet, then reviews the service and suggests the next step (pay an
invoice, request a site visit, or contact support). English and Arabic (RTL)
are supported.

The UI follows the Figma file (English, Arabic and Design System pages) and the
Self Diagnostics design-system tokens (`design-tokens.json`, Zain font).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173  (add ?lang=ar for Arabic)
npm test           # unit + component tests
npm run build      # type-check and production build into dist/
```

By default every service uses **mock adapters**, so the app runs with no
backend and keeps its "sample / demo" labels.

## Light and dark mode

The header has a theme button next to the language switch. The first visit follows the device setting, the choice is then remembered, and `?theme=dark` or `?theme=light` forces one. Dark colors live in `src/styles/tokens.css` under `[data-theme='dark']`.

Every screen passes WCAG AA contrast in both themes and both languages. To re-check after a color change, build, run `npx vite preview`, and run `node scripts/contrast-audit.cjs` (needs Playwright).

## Motion

Page changes are instant: content starts moving the moment you tap, and every animation is short (180 ms for page and step transitions). Animations are calm, and each one confirms something the person did: screens slide in from the side they come from (mirrored in Arabic), buttons and cards press and lift, the newest progress segment fills, lists and check cards arrive one card at a time, loading shows placeholder cards, the scan bar carries a soft sheen, speed figures count up, the result mark draws its tick, and dialogs rise in and fade out. Theme and language switches cross-fade where the browser supports it.

Timing and easing tokens are `--motion-*` and `--ease-*` in `src/styles/tokens.css`; the JS helpers are in `src/ui/motion.ts`. With **reduce motion** turned on in the device settings, every animation jumps to its end state. Motion lives only in the UI layer, so the service ports and adapters are untouched.

## Built to connect to other systems

The UI never calls an API directly. It talks to typed **service ports**, and
each port has swappable adapters:

| Port | What it covers | Systems it can front |
| --- | --- | --- |
| `CatalogService` | services, issue categories, issues, check steps | CMS, product catalog |
| `DiagnosticsService` | runs the service-side review, streams progress, returns a result | OSS / fault management, outage map, network APIs |
| `DeviceService` | router / ONT status, speed tests | router management (TR-069 / USP ACS), router vendor apps |
| `BillingService` | open invoices, payments | BSS / billing, payment gateway |
| `SupportService` | chat, call, branch, site-visit requests | CRM / ticketing, field service |
| `EvidenceService` | optional photo / video uploads | object storage |

Switch adapters with environment variables (see `.env.example`):

```bash
VITE_API_MODE=http
VITE_API_BASE_URL=https://api.example.com/self-diagnostics/v1
VITE_API_MODE_DEVICE=mock     # connect systems one at a time
```

Or build the services yourself in a host app, for example to pass the
customer's token or a vendor SDK:

```ts
const services = createServices({
  mode: 'http',
  http: { baseUrl, getAccessToken: () => session.token },
  overrides: { device: myRouterVendorAdapter },
});
```

The HTTP contract is in [`docs/openapi.yaml`](docs/openapi.yaml) and the
integration guide is in [`docs/integration.md`](docs/integration.md).

## Project layout

```
src/
  domain/types.ts          domain model shared by UI and adapters
  services/ports.ts        service interfaces (the integration seam)
  services/mock/           sample data + scenarios from the Figma result screens
  services/http/           typed HttpClient and HTTP adapters
  services/registry.ts     picks adapters from config / env
  features/diagnostics/    flow reducer (journey logic) and hooks
  content/catalog.ts       EN/AR seed catalog from Figma
  i18n/                    UI copy (EN/AR), locale + RTL handling
  ui/components.tsx        shared components (header, choice card, dialog…)
  screens/                 one component per screen family
  styles/                  tokens.css (design tokens) + app.css
```

## Checks page

All checks for an issue sit on one page. Each check is a compact card with
its title, a one-line `summary`, and four icon buttons: How-to video, Details,
Add photo, and Mark done (tap again to undo). Start scan unlocks once every
check is done. Photos never appear on the list: Details opens a screen with
the fuller `detail` text and the guided `guide` steps, where each guide step
can carry its own photo. Both fields come from the catalog, so a CMS or API
can supply them (see `CheckStep` and `GuideStep` in `docs/openapi.yaml`).

## Step photos

`public/media/` holds one photo per check step. The two fiber cable and
router/modem photos come from the design-system package. The other six
(`guide-airplane-mode.jpg`, `guide-selected-sim.jpg`, `guide-usual-call.jpg`,
`guide-router-lights.jpg`, `guide-mobile-data.jpg`, `guide-another-place.jpg`)
are AI-generated to match them. Swap in real photos by replacing the files
with the same names. They appear in each check's Details screen and the how-to
video preview. If an image fails to load, an icon illustration shows instead.
