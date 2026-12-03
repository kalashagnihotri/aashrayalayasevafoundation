# AASHRAYALAYA SEVA FOUNDATION
## Website and management platform — implementation planning package

**Version:** 1.0 • 3 December 2026  
**Status:** Proposed implementation baseline; planning only. Nothing has been scaffolded or deployed.

A complete, modular specification for a distinctive, accessible public website and a configuration-driven admin CMS. The foundation is newly registered in Mehre, Barsar, Hamirpur, Himachal Pradesh, India; its mission is free elder care through charity. The working logo was selected by the owner. Operational facilities, eligibility and fundraising permissions are not assumed.

### Start here

1. Copy this package into a temporary directory and review `docs/00-DECISIONS.md` and `docs/01-PROJECT-BRIEF.md`.
2. Merge the supplied `AGENTS.md` with the existing project instructions. Do **not** overwrite locally edited instructions blindly. Keep the existing `.agents/skills/`, skill lockfiles and source files intact.
3. Copy the `docs/` directory and `assets/brand/approved-logo-reference.webp` into the project (merge deliberately if those paths already exist). The logo is a reference board, not a production-ready transparent or vector asset.
4. Approve the proposed design/architecture and the first implementation milestone. See `docs/15-IMPLEMENTATION-PLAN.md` and `docs/16-CODEX-WORKFLOW.md` for the exact handoff.
5. Open Codex in the project root and use the short first-task prompt. Do not ask it to ingest every Markdown file at once.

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

### Authority and evidence

Owner-approved requirements outrank design skill preferences. `00-DECISIONS` defines confirmed versus proposed items; individual domain specs contain the implementation details. `13-SECURITY-COMPLIANCE` owns security and activation controls. `14-QUALITY-SEO-PERFORMANCE` owns testable quality thresholds. Research is in `02-RESEARCH`. Do not confuse a concept with a verified operational fact.

Public upstream skill instructions and documentation were inspected where accessible; the exact installed local skill versions and every linked reference were not accessible from this chat. At the first relevant coding task, Codex must confirm the installed names/versions and consult only the relevant entrypoints. Web references were reviewed as text/documentation, not as an instrumented interactive visual audit. No website, code or runtime testing has been performed yet.
