# Project notes

freecode reads this file before every change. Add anything it should always remember about this project.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Linkhub project notes

- Stack: Next.js 16.5.2 App Router + React 19 + TypeScript, plain CSS (`src/app/globals.css`, `dashboard.css`, `profile.css`). Clean, spacious black-and-white monochrome theme (greys only); keep it that way. Animations are CSS-only keyframes on transform/opacity with `prefers-reduced-motion` respected; no blur/backdrop-filter or gradient orbs. Buttons and button labels must stay single-line (`.nowrap`, `white-space: nowrap`).
- Run `npm run dev` (uses `--webpack` and `next.config.ts` `allowedDevOrigins` for the preview hostname; without that, Next blocks dev chunks/HMR and pages never hydrate behind the preview proxy). Production build: `npm run build` / `npm start`.
- CSRF/origin check (`requireSameOrigin` in `src/lib/http.ts`): the workspace preview proxy rewrites `Host` to `localhost:3000` and does not forward `X-Forwarded-Host`, while the browser sends `Origin: https://<FREECODE_PREVIEW_HOST>`. The check therefore trusts the configured base URL, request Host/X-Forwarded-Host, `FREECODE_PREVIEW_HOST`, `VERCEL_*` deployment hostnames, and (development only) `*.freecode.build` over https. Keep this list strict; never disable the origin check. Without it all sign-up/login POSTs return 403 through the preview tunnel.
- Public profile styles: `data-theme` IDs `cobalt`=Mono (free), `paper`=Paper, `frost`=Ink (dark), `midnight`=Noir; also `data-layout` and `data-button-style` on `.profile-shell`.
- DB: local `./local.db` via `@libsql/client`; production on Vercel needs Turso (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`). Data helpers in `src/lib/db.ts`.
- `npm run seed` creates demo accounts `maya@example.com` (Free), `lebo@example.com`, `arjun@example.com` (Premium), `naledi@example.com` (Naledi's Bakery, Free); password for all is `LinkhubDemo1`. Seed is idempotent.
- Plans: Free is free forever and includes all analytics ranges (7/30/90 days), traffic sources and CSV export. Premium is a $4.99 USD once-off lifetime unlock (no renewal, no expiry; `users.plan === 'premium'` is the source of truth, `premium_until` stays NULL). Payfast settles ZAR (`PAYFAST_AMOUNT_ZAR`). Live checkout needs `PAYFAST_MERCHANT_ID`, `PAYFAST_MERCHANT_KEY`, `PAYFAST_PASSPHRASE`, `PAYFAST_SANDBOX=false` in host env settings (never in chat or committed files). `.env.local` enables `PAYFAST_MOCK_ITNS=true` for a clearly labelled local simulator only (disabled in production builds).
- There is no Explore page (removed; `/explore` returns 404) and it must not be linked again.
- `npm run check:browser` runs the Playwright end-to-end flow (expects a running dev server; override `CHECK_BASE_URL`; needs Chromium at `/usr/lib/chromium/chromium-headless-shell`). It creates and deletes a throwaway test account and writes screenshots to `artifacts/`. The `/api/account/page` PATCH requires the complete settings object.
- Free plan locks premium theme/button/layout/hide-branding server-side in `/api/account/page` (402).
- Payfast checkout contract: `POST /api/payfast/checkout` returns `fields` as ordered `[name, value]` pairs (`Object.entries` of the signed fields); `billing-panel.tsx` (`toFieldPairs`) also accepts a plain object, then posts a hidden HTML form to `config.processUrl`. A shape mismatch here makes the Pay button show "Could not start checkout" even though a pending payment row was created — keep route and panel in sync. `/api/payfast/itn` treats the sender-IP check as advisory (logs only) because the mandatory Payfast server-to-server validation (`/eng/query/validate`) is authoritative and DNS results can differ on Vercel.
- Premium hook — email signups ("Audience"): Premium pages can show a signup box under the links (`users.collect_emails`, `users.email_headline` max 70 chars; both premium-gated in `mapUser`). Signups live in the `leads` table (unique per user + lowercased email, cap 5000 per page, honeypot field `company`, IP limit 20/10 min, per-user limit 300/hr). Routes: public `POST /api/leads` (404 unless the owner is Premium with the box on), `PATCH /api/leads/settings`, `GET /api/leads/export` (CSV), `DELETE /api/leads/[id]` — all 402 for free accounts. Dashboard `/dashboard/audience` (`audience-panel.tsx`): free users see a locked black upsell + example list + preview; Premium users get stat cards, signup-box settings, live theme preview, leads table with delete and CSV export. Helpers in `src/lib/leads.ts`. Schema auto-migrates via `ensureColumn` in `src/lib/db.ts`; account deletion removes leads. Copy for the hook lives on `/`, `/pricing`, `/dashboard`, `/dashboard/billing`, auth screen, FAQ in `src/lib/options.ts`, `/privacy` and `/terms`.
