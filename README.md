# AASHRAYALAYA SEVA FOUNDATION

Local demonstration of the public website, Payload staff workspace, intake queues and domestic test giving. The public site describes the foundation’s purpose and uses labelled concept imagery from the owner-supplied asset pack.

## Run locally

On Linux, the project runner installs the pinned Node runtime locally if needed. It uses your installed npm. The bundled PostgreSQL 18.7 binaries are for this demo. The database and site listen on loopback.

```sh
./scripts/npm ci
./scripts/npm run setup
./scripts/npm run db
```

Keep that terminal open. In a second terminal from this folder:

```sh
./scripts/npm run seed
./scripts/npm run dev
```

- Website at [127.0.0.1:3000](http://127.0.0.1:3000/)
- Staff workspace at [127.0.0.1:3000/admin](http://127.0.0.1:3000/admin)
- Test giving at [127.0.0.1:3000/donate](http://127.0.0.1:3000/donate)

Sign in with `DEV_ADMIN_EMAIL` and the generated `DEV_ADMIN_PASSWORD` from your local `.env`. Open the file in your editor to copy the password. Setup creates it with restricted file permissions. The initial administrator and example staff are seeded from the terminal. Demo accounts for editing, publication, operations, finance and observation use the corresponding role name at `example.test` and the same generated demo password. Preserve your `.env` with its matching local database.

The staff dashboard has links to content, publication, intake availability and finance. Use an operations account for individual cases, assignment and results. An administrator or publisher can release and restore website revisions. The giving policy controls only the local simulator. The donor flow accepts a predefined fictional identity and never prompts for payment credentials.

## Verification and maintenance

```sh
./scripts/npm run typecheck
./scripts/npm run lint
./scripts/npm test
./scripts/npm run build
./scripts/npm run start
```

Stop the dev server before using `start` on the same port. With the site and database running, `./scripts/npm run qa` runs the Chromium checks, using Google Chrome at `/usr/bin/google-chrome`. It writes screenshots under `docs/screenshots/` and logs under `.local/qa/`. Automated tests use synthetic fixture records and isolated databases where needed.

For a fresh external local PostgreSQL database, set the loopback connection in `.env`, run `./scripts/npm run migrate`, then `./scripts/npm run seed`. The default bundled development workflow uses Payload schema push. An initial migration is versioned under `src/migrations/` and verified on an empty database. Seed also initializes the local giving ledger. Do not run a fresh migration against an existing schema-push database. For an earlier local demo seeded before the new imagery, `./scripts/npm run assets:apply` updates the legacy illustration slots while preserving custom media and unpublished content.

For a previous local demo with the original storyboard, run the seed to update the local schema and then `./scripts/npm run design:apply`. The updater checks the original seeded page revisions and preserves existing staff edits. Fresh demos include the updated storyboard when seeded.

The web-ready asset copies and manifest are tracked. The original `aashrayalaya-assets/` source pack stays in your workspace. See [asset manifest](docs/19-ASSET-MANIFEST.md), [status](docs/18-STATUS.md) and [implementation report](docs/20-IMPLEMENTATION-REPORT.md).

### Document index (read on demand)

| File | Purpose / when to read |
|---|---|
| [AGENTS.md](AGENTS.md) | Short always-on working policy and task routing |
| [00-DECISIONS](docs/00-DECISIONS.md) | Confirmed scope, recommendations, unresolved decisions, launch gates |
| [01-PROJECT-BRIEF](docs/01-PROJECT-BRIEF.md) | Product goals, audience, service scope, success criteria |
| [02-RESEARCH](docs/02-RESEARCH.md) | Evidence ledger, skill findings, reference analysis and URLs; read only for design research or unresolved design choices |
| [03-BRAND-DESIGN-SYSTEM](docs/03-BRAND-DESIGN-SYSTEM.md) | Identity, design tokens, public/admin components and responsive rules |
| [04-SITEMAP-UX](docs/04-SITEMAP-UX.md) | Site navigation, routes, journeys, feature gating |
| [05-HOMEPAGE-BLUEPRINT](docs/05-HOMEPAGE-BLUEPRINT.md) | Homepage composition, responsive wireframe, section requirements |
| [06-PAGE-SPECS-CONTENT](docs/06-PAGE-SPECS-CONTENT.md) | Every public page, initial copy, editorial states |
| [07-MOTION-THREEJS](docs/07-MOTION-THREEJS.md) | Animation choreography, 3D brief, performance/fallback rules |
| [08-ASSET-PRODUCTION](docs/08-ASSET-PRODUCTION.md) | Asset inventory, image prompts, metadata, consent and workflow |
| [09-CMS-ADMIN](docs/09-CMS-ADMIN.md) | Admin IA, editor workflows, design configuration, publish and rollback |
| [10-FORMS-DONATIONS](docs/10-FORMS-DONATIONS.md) | Admissions, visits, volunteer, contact and donation workflows |
| [11-ARCHITECTURE](docs/11-ARCHITECTURE.md) | Recommended stack and architecture decisions, deployment options |
| [12-DATA-API](docs/12-DATA-API.md) | Logical entities, validation, permissions boundaries, endpoints |
| [13-SECURITY-COMPLIANCE](docs/13-SECURITY-COMPLIANCE.md) | Privacy, application security, financial/legal gates |
| [14-QUALITY-SEO-PERFORMANCE](docs/14-QUALITY-SEO-PERFORMANCE.md) | Accessibility, budgets, SEO, browser test matrix and release quality |
| [15-IMPLEMENTATION-PLAN](docs/15-IMPLEMENTATION-PLAN.md) | Dependency-ordered tasks, evidence and acceptance criteria |
| [16-CODEX-WORKFLOW](docs/16-CODEX-WORKFLOW.md) | First prompt, scoped handoffs, skill routing, token management |
| [17-LAUNCH-OPERATIONS](docs/17-LAUNCH-OPERATIONS.md) | Content verification, launch checklist, backups, maintenance |
| [18-STATUS](docs/18-STATUS.md) | Small living checkpoint maintained by Codex after each accepted task |

### Design thesis

**A place to belong.** A calm, image-led editorial experience about people, place and dignity, not a luxury property site. A unique contour/threshold motif ties layouts together. One optional interactive 3D scene illustrates the idea of shelter; everything remains usable without it. Admissions and contact remain easy to find. Admin functionality is calm and conventional, not animated for its own sake.

### Working technical recommendation

Next.js App Router + TypeScript + Payload CMS + PostgreSQL, with custom public UI and targeted admin customization, object storage for media, server-rendered content, GSAP for purposeful motion and lazily loaded Three.js. See the alternatives and compatibility gate in [11-ARCHITECTURE](docs/11-ARCHITECTURE.md). No dependency version or hosting vendor has been approved. No production keys, database, legal approvals, or operating facility claims are present in this package.
