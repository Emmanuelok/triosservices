# Trios Snow and Mowing Inc.

Property-care and moving platform for St. John’s, Newfoundland and Labrador. Next.js 16 / React 19, PostgreSQL, Supabase verified email sign-in and private storage.

## Features

- Public service catalogue, seasonal plans, service areas, contact and care planner.
- Multi-step quote requests with saved drafts, property details and photos.
- Customer portal for properties, quotes, visits, invoices and messages.
- Separate staff sign-in, administrator operations and crew assignments.
- Scheduling, capacity checks, quotes and approvals, invoices and verified payment records.
- Customer data isolation, server role checks, private downloads, version guards and idempotent operations.
- Mobile navigation with safe-area support, accessible form progression, large touch targets and responsive working screens.
- Searchable service discovery, a multi-service shortlist, seasonal comparison and an editable annual care plan carried into booking.
- Customer visit-change requests with review history, withdrawal, administrator approval and atomic scheduling/cancellation updates.
- Approved access instructions delivered directly to the assigned crew; service concerns remain traceable to the relevant visit.
- Dispatch filters, workload and recurring-visit previews, crew next-visit cards and actionable business priorities.
- Evidence-based intake, dispatch, billing, equipment and customer-preparation assistants. They analyze supplied business records and prepare suggestions; they do not send messages, charge customers or change jobs autonomously.
- Connection-aware booking fallback, owner-only launch checks, private-photo bucket verification, search-engine sitemap and branded social previews.
- Moving service with four assessment-based tiers: Moving Help, Local Essentials, Pack & Move and Complete Transition; public tier finder, comparison, move-type guidance and downloadable preparation checklist.
- Moving quote intake with two locations, building access, preferred date, room inventory, handling flags, estimated boxes, transport request and separately scoped extras. The same brief appears in customer, admin and crew views and printable quotes.
- Private moving workspaces with transport confirmation, sequential move-day stages, inventory accountability, completion gates and shared updates. Version checks and a single PostgreSQL transaction keep the moving record, visit status and customer event consistent.
- Owner moving CSV export and destination-aware private calendar downloads. Public tier selection never confirms a crew, vehicle, date or price.

## Guest enquiries

The public site works with no account connection. Select services on the homepage or in the catalogue, check the winter estimate or use the planner. The service shortlist in a browser tab contains service IDs and a community only. The quote form keeps its own scoped draft and clears the intake query after a successful local save.

A customer reviews the draft and chooses phone or email. A mail link opens the customer’s own email software. It never confirms delivery. Above the 1,800-character encoded link limit, the customer can copy or download the complete request and paste or attach it. The contact page also provides a copy option. No account, database or mail-provider change is required for this flow. The existing authenticated submission path remains gated by the readiness check.

The homepage opens with the original Trios film. [The asset record](docs/coastal-seasons.json) covers the graded 1080p and portrait editions, service images and fonts. The [source film record](docs/cinematic-home-production.json) covers the original six shots. Progress follows the actual playback position. Update the frame numbers in `lib/season-film.ts` if the edit changes. Use new versioned filenames for replacement media because the video directory is cached as immutable.

The poster remains visible if autoplay is blocked. Reduced motion or data saving prevents automatic video requests. Test play and pause, off-screen suspension, jumping between scenes, rotating the device, opening the full-film viewer and returning to the quote builder.

## Local development

Use Node.js 22.13 or newer. Run `npm ci`, copy `.env.example` to `.env.local`, fill the dedicated project's values, then run `npm run dev`.

`npm run build` creates the native Next.js production build for Vercel. `npm run typecheck` and `npm test` validate types, access controls, workflows, session transitions and PostgreSQL constraints.

`npm run verify` runs the complete gate. GitHub Actions repeats it on pushes to main and pull requests. These automated checks are independent of any Vercel Git integration.

The September 2026 upgrade passes `npm audit --omit=dev` with no reported production dependency vulnerabilities. The retained Sites development toolchain still has six reported findings in vinext/image-size and Drizzle's legacy esbuild chain. These tools are not used by the native Vercel production build; review or retire that legacy path before using it again. The release does not force a prerelease framework migration or a Drizzle downgrade.

Service changes are introduced in `migrations/postgres/002_service_changes.sql`. Apply this migration before enabling the upgraded account workspaces. It adds `jobs.access_notes`, private service-change records and a database-enforced upload quota. The existing checked-in PostgreSQL migration runner applies it with the original migration in one transaction; historical applied migration files remain unchanged.

Moving requires `migrations/postgres/003_moving.sql`. It creates private `move_runs` records, revokes browser-role grants and guards move completion at the database boundary. Apply all migrations before deploying with live customer connections; health readiness requires this table. Moving jobs are scheduled individually. A move progresses through planning, ready, loading/handling, delivery/placement, walkthrough and completion. Requested transport must be confirmed by an administrator before readiness; transport arrangements lock when loading starts. Customer concerns and scope changes use the existing messages and service-change review workflows. Inventory check-off means the quantity on that line has been accounted for, including any documented exception; it is not a customer signature or an insurance claim decision.

Moving Help uses customer-arranged transport. Other tiers request reviewed transport arrangements. Do not publish unverified claims about owned vehicles, insurance, licensing exemptions or specialist capability. Before supplying transport, verify the actual operation against Newfoundland and Labrador's [National Safety Code guidance](https://www.gov.nl.ca/motorregistration/commercial-vehicles-and-drivers/national-safety-codes/) and [commercial inspection guidance](https://www.gov.nl.ca/motorregistration/commercial-vehicles-and-drivers/commercial-inspections/). Written quote scope and handling terms should follow the [federal consumer moving advice](https://ised-isde.canada.ca/site/office-consumer-affairs/en/buying-and-leasing-big-ticket-items/moving-advice). These are owner setup decisions; the platform does not certify compliance or supply coverage.

## Vercel activation

The Vercel project serving [triosservices.com](https://triosservices.com) is `triosservices-f1e1`, linked to `Emmanuelok/triosservices`. Verify the branch preview and the GitHub checks before releasing from main. Keep the Next.js framework preset and the repository root. The repository includes `vercel.json`; no Cloudflare build is required.

Before opening online accounts to customers:

1. Create/select a **dedicated Trios Supabase project**. Do not reuse an unrelated application's database or auth tenant without an explicit decision.
2. Add the environment variables in `.env.example` to Vercel. `DATABASE_URL` is the project's pooled PostgreSQL connection; `SUPABASE_SERVICE_ROLE_KEY` must stay server-only. Set `OWNER_EMAILS` to the exact verified administrator email addresses. Set `SITE_ORIGIN` to the production origin.
3. Run `npm run db:migrate` with that database URL. It applies transactional, checksummed PostgreSQL migrations to the private `trios` schema. Never expose this schema through Supabase's Data API.
4. Run `migrations/supabase-storage.sql` in that same project. The photo bucket must remain private; do not add public read policies.
5. Set the Supabase Auth site URL to the production origin and add the exact `/auth/callback` URL to the redirect allowlist. Configure a production email sender. Supabase's default SMTP is limited and is not appropriate for unrestricted customer launch.
6. Redeploy with the environment values, sign in through `/staff/sign-in`, and add crew using their verified sign-in email addresses. Every other verified account receives customer permissions only.

There are no embedded administrator passwords, demo accounts or hardcoded credentials. If auth is unconfigured, account pages show a connection notice; they never treat request headers as a signed-in user.

The public `/api/health` endpoint exposes availability booleans only. It disables online booking until the auth, database schema, owner allowlist and production origin are configured. `/api/launch` is owner-only and distinguishes configuration from tested connections. A ready configuration is not a substitute for testing a real sign-in email, completed booking and private photo upload. The live Vercel frontend can be published while these connections are pending; phone and email contact remain available.

The 2026–27 winter season is November 15, 2026 through April 15, 2027. All suggested scope, date preferences and reference estimates remain subject to the written quote and route capacity.

## Existing Sites records

The historical Cloudflare D1 migrations remain under `drizzle/` for reference. Vercel uses `migrations/postgres/`. The previous Sites publication remains a separate deployment; this repository does not automatically export its database or files.

Migrating existing customer history requires an owner-controlled data export and a verified mapping from the old Sites identity IDs to new Supabase user IDs. Do not assign history by the contact email typed into a quote form. Import files only to the private bucket and preserve upload ownership.

## Payments and notifications

The platform records invoices and manually verified e-transfer/cash payments; it does not charge cards. Customer updates appear in the portal. The optional AI key enables assisted planning; guided recommendations work without it. Adding a provider key does not itself connect card processing, SMS or transactional customer notifications.
