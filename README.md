# Riverwalk Coffee Roasters

A full-stack implementation of the Riverwalk Coffee Roasters website. The static
design prototype has been converted into a dynamic application: every piece of
content — roasts, menu items, gallery frames, team, hours, and site copy — is
stored in SQLite, served by a NestJS API, and rendered by a Next.js frontend.

```
riverwalk-coffee-roasters/
├── backend/          # NestJS API (better-sqlite3)
│   └── src/
│       ├── coffees/     roast list, filtering, detail
│       ├── menu/        categories + items
│       ├── gallery/     tagged photography slots
│       ├── content/     generic ordered collections
│       ├── site/        settings, navigation, page payloads
│       ├── messages/    contact form submissions
│       └── database/    schema, seed, connection
├── frontend/         # Next.js App Router
│   ├── app/             one route per screen
│   ├── components/      shell, drawer, shared UI
│   └── lib/             API client, hooks, design tokens
├── database/
│   └── app.sqlite       created and seeded on first boot
└── package.json
```

## Getting started

Requires Node.js 18+.

```bash
npm run install:all     # install root + backend + frontend dependencies
npm run build           # compile both
npm start               # API on :4000, site on :3000
```

For development with hot reload:

```bash
npm run dev
```

The database file is created and seeded automatically the first time the API
boots. Seeding only fills empty tables, so it never overwrites edited content.
To seed manually: `npm run seed`.

### Environment

Copy the examples and adjust if your ports differ.

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `DATABASE_PATH` | `../database/app.sqlite` | SQLite file, relative to `backend/` |
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed frontend origin |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | API base used by the browser |

## Screens

| Route | What it does |
| --- | --- |
| `/` | Hero carousel, featured roast, menu preview tabs, retail, atmosphere, review, location |
| `/coffee` | Roast grid with roast-level, brew-method and search filters; opens the detail drawer |
| `/menu` | Sticky category nav on desktop, accordion on mobile, with search and seasonal badges |
| `/about` | Story, roasting philosophy, team |
| `/gallery` | Tag-filtered photography grid with wide-span frames |
| `/visit` | Address with copy-to-clipboard, hours, directions, contact |
| `/contact` | Validated message form with inline errors and success state |

## API

All routes are prefixed with `/api`.

### Coffees

| Method | Route | Notes |
| --- | --- | --- |
| `GET` | `/coffees` | Query: `roast`, `brew`, `search`. Returns items, counts and filter options |
| `GET` | `/coffees/featured` | Featured roast plus home-page highlights |
| `GET` | `/coffees/:idOrSlug` | Single roast with its spec table |
| `POST` | `/coffees` | Create; validates roast level and brew methods |
| `PATCH` | `/coffees/:id` | Partial update |
| `DELETE` | `/coffees/:id` | Soft delete |

### Menu

| Method | Route | Notes |
| --- | --- | --- |
| `GET` | `/menu` | Query: `category`, `search`, `seasonal`. Empty categories are dropped when filtering |
| `GET` | `/menu/categories/:idOrSlug` | Single category with items |
| `POST` `PATCH` `DELETE` | `/menu/categories[/:id]` | Category CRUD |
| `POST` `PATCH` `DELETE` | `/menu/items[/:id]` | Item CRUD |

### Gallery, content and site

| Method | Route | Notes |
| --- | --- | --- |
| `GET` | `/gallery` | Query: `tag`, `search`. Tag list derives from stored rows |
| `POST` `PATCH` `DELETE` | `/gallery[/:id]` | Gallery CRUD |
| `GET` … `DELETE` | `/content/:collection[/:id]` | `products`, `team`, `philosophy`, `brew-guides`, `atmosphere`, `hero-slides`, `hours` |
| `GET` `PATCH` | `/site/settings` | Free-form key/value site copy and configuration |
| `GET` | `/site/navigation` | Nav structure and ordering |
| `GET` | `/site/layout` | Settings, nav and year for the shell |
| `GET` | `/site/pages/:page` | Aggregated payload per screen |

### Messages

| Method | Route | Notes |
| --- | --- | --- |
| `POST` | `/messages` | Contact form. Returns `422` with a per-field `errors` map on invalid input |
| `GET` | `/messages` | Query: `status`, `search`. Includes status counts |
| `PATCH` | `/messages/:id/status` | `new`, `read`, `replied`, `archived` |
| `DELETE` | `/messages/:id` | Hard delete |

## Notes on the implementation

**Content lives in the database.** The prototype's placeholder copy
(`[ street address ]`, "Item name", `—` prices) is seeded as data, not written
into components. Replacing it with real content is a data edit, so no code
changes are needed at launch.

**Business logic sits in the backend.** Filtering, price formatting, validation
rules, spec-table assembly and navigation ordering are all server-side. The
frontend passes filter values up and renders what comes back.

**Prices** are stored as nullable numbers and formatted by the API. A missing
price renders as `—`, matching the design.

**Deletes are soft** for catalogue records — rows are flagged inactive rather
than removed, so nothing referencing them breaks.

**Validation runs in both places.** The contact form checks input client-side
for immediate feedback, and the server re-validates with identical rules and
error wording; server errors overwrite client ones on response.

**Every list handles four states** — loading, error with retry, empty, and
populated. Filtered lists that return nothing offer a clear-filters action.

**Responsive behaviour** follows the prototype's 900px split: the primary nav
collapses to a full-screen drawer, the menu switches from sticky category nav to
an accordion, gallery frames stop spanning two columns, and a sticky action bar
appears on mobile (hidden on the contact screen).

**Accessibility** is carried over from the design: 44px minimum touch targets,
visible focus rings, `aria-pressed` on filter chips, `aria-current` on the
active nav item, `aria-invalid` and `aria-describedby` linking inputs to their
errors, Escape closing the drawer and menu, body-scroll locking behind overlays,
and full `prefers-reduced-motion` support that disables the hero rotation and
scroll reveals.

## Adding real photography

Image slots are referenced by id (`rw-hero-1`, `rw-coffee-3`, and so on) stored
alongside each record. The `ImageSlot` component renders a labelled placeholder
when no image is present and a cropped photo when one is supplied — the ratio,
crop and caption stay exactly as composed.
