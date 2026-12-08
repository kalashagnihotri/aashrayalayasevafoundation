# Implementation checkpoint

4 December 2026. The owner authorized M1–M9 for local development and synthetic testing. The original planning package, selected logo and installed skills remain in Git. See the dated decision register for the authorization and open launch gates.

The public demo and role-scoped staff workspace are integrated with a loopback PostgreSQL database. Release 2 uses the supplied asset pack in the homepage and other editorial imagery. The CMS, five intake queues, audit history, Shelter scene and domestic giving simulator are implemented. Owner visual review and approval of actual facility details, real intake and payments remain pending.

## Delegation

- Antigravity 1.5.23 authenticated Gemini 4 Hydrogen and passed a noninteractive check. QA-01 reviewed the intake, payments and accessibility acceptance criteria in an isolated worktree. The test matrix informed the final verification.
- CMS-03, OPS-05 and CONTENT-04 delivered independent changes in isolated Git worktrees. QA-08 supplied browser checks and financial tests. Integrated changes were reviewed and exercised on the local stack.

## Verified local demonstration

The optimized build serves the website on http://127.0.0.1:3000 and staff workspace on http://127.0.0.1:3000/admin. Type checks, lint, 18 automated tests and 98 Chromium checks passed. Screenshots, lab timings and remaining release work are recorded in [the implementation report](20-IMPLEMENTATION-REPORT.md).

## Editorial design and motion pass

Read the complete planning set and implemented the remaining homepage storyboard and design-system controls. Local release 4 includes the offset life gallery, admissions guide, participation, transparency and closing chapters. The Shelter follows the three scroll beats. The persistent motion option and missing-WebGL fallback were verified. The optimized build, 18 automated tests and 100 browser checks passed. See [the storyboard report and evidence](20-IMPLEMENTATION-REPORT.md#storyboard-implementation--4-december-2026).

## Homepage visual review

- Captured the current homepage directly from revision 4 at desktop and mobile widths. Threshold and Courtyard are separate, local-demo-only previews. The existing public pages, CMS and intake systems remain in service.
- DR-A1 and DR-A2 used the Antigravity CLI with Gemini 4 Hydrogen for independent critiques of the baseline and both concepts. Findings informed the mobile chapter menu, caption placement and link hierarchy. DR-B1 reviewed accessibility and fallback behaviour from the isolated preview source and browser evidence.
- Browser captures, responsive and motion checks, artwork briefs and preview links are in [the homepage visual review](design-review/README.md). Awaiting owner selection before extending a design.

## Photographic motion study

Through the Door at `/design/journey` uses native-scroll chapters, a moving portrait aperture, unfolding petals, an image-only Shelter chapter and a touch/keyboard collage. Removed the exterior rendering implementations from the public site and preview routes. The active CMS release still provides the current homepage content and approved image.

MOTION-02 used Antigravity for the bounded progress component. MOTION-03 reviewed rendered desktop and mobile chapter frames. [The photographic motion review](motion-review/README.md) contains the preview, captures and verification.

### Through the Door motion refinement

VARIETY-01 used Antigravity to review the original rendered frames and timeline. The preview now uses a pinned opening, a one-time bloom, layered landscape parallax, a gallery driven by direct selection and a contour line drawing. The updated browser checks, frames and screen recording are linked in [the motion review](motion-review/README.md).

### Advanced motion atlas

Copied the supplied atlas and installed the official `gsap-plugins` skill locally. The local lab and integrated Journey preview now exercise a botanical rift, a symbolic Three.js threshold crossing, selectable care illustrations and an evolving photo collage with reversible detail expansion. ATLAS-01 contributed ridge geometry through Antigravity. ATLAS-02 reviewed rendered intermediate states. See [the atlas review](atlas-review/README.md) for the demo references, before and after captures, verification and remaining image needs.

### Cinematic homepage CMS preview

8 December 2026. Added `/design/cinematic` in the `cinematic-cms-preview` worktree for local review. It serves the existing eight-chapter native-scroll sequence using responsive bundled illustrations. Existing fields supply the opening copy, selected editorial chapter copy, portrait and care illustration, logo, footer and motion preference. Prototype defaults cover slots that still need dedicated editor controls and text that exceeds the stage’s copy limits.

The published document is rendered on the server and cached from the active release. The staff dashboard links to the role-checked draft preview. Publish and rollback expire the public cache. Verified with synthetic PostgreSQL records, Chrome at desktop and mobile widths, keyboard skip focus, reduced motion and JavaScript disabled. A 390 × 844 Chrome run measured about 174 KB of image transfers by chapter two. The primary website route remains the existing CMS homepage.

### Cinematic chapter and photo controls

8 December 2026. In Payload, open **Pages**, edit the page with path `/`, and scroll to **Cinematic homepage**. Each of the eight chapters has separate navigation text, eyebrow, heading, body and scroll distance. **Our promise** has three editable animated lines. The five photo slots each support a bundled illustration or Media Library image, image description, frame caption and focal point. Blank fields inherit the previous preview content. Scroll distances are measured in viewport heights. The closing chapter has a 1.25-screen minimum so it stays visible before the footer.

Save changes and use **Preview cinematic homepage** from the staff dashboard. The control values publish and roll back with the existing site release, and media follows the existing approval rules. An additive PostgreSQL migration adds the fields to working pages and their saved versions. The main homepage still uses its existing renderer.

Verified in the local Payload editor and preview. Saved a chapter heading and timing from the admin form, edited all chapters and slots on synthetic records, checked approval and visitor access for a Media Library upload, then published and rolled back. Chrome passed forward and reverse navigation at 1440 × 900, 390 × 844 and 320 × 568 with the edited timings. Keyboard focus, reduced motion and the JavaScript-disabled layout also passed. The 21 automated tests include the additive migration and existing release compatibility.
