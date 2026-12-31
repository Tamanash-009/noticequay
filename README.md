# NoticeQuay

**Publish with evidence. A local-first bilingual campus publishing desk.**

NoticeQuay addresses a real operational problem: campus clubs and volunteer organizers have source circulars, evolving notices, and deadlines spread across chats and documents. Students need a concise, usable version of the latest approved facts, not access to drafts or private reviewer notes.

It is a separate, independent product prototype, not an official university service or a re-skin of a notice-diff tool. The included Northfield campus data is entirely fictional.

## Preview

![Actual editor desk with pending venue change](docs/desk.png)

| Student-facing digest | Calendar |
| --- | --- |
| ![Actual student digest](docs/student-digest.png) | ![Actual calendar](docs/calendar.png) |

![Actual mobile digest](docs/mobile-digest.png)
![Onboarding guide](docs/onboarding.png)

**Live demo:** [Open noticequay](https://noticequay.vercel.app/) · Public portfolio demonstration, static PWA with fictional data. The source and local setup are available below.

## What makes it useful

- **Bilingual facts, not automatic translation.** Enter English and Bengali title, summary, venue, paired action steps, date and time, with an exact private source excerpt/reference. Review both manually.
- **Version-bound approvals.** Editing creates a new draft revision without touching the previous approved published snapshot. An attestation and a separate publish action are necessary. View historical snapshots and actual field changes.
- **Public projection, not database sharing.** The student view reads an explicit narrow allowlist of published fields. Export a JSON package for manual distribution; source excerpt, internal note, draft and version history stay out. Import packages into a separate reader view and treat them as unverified.
- **Actionable dates.** Published dates only, India time displayed, calendar export emits correctly converted UTC timestamps, stable IDs and sequence numbers. Personal checklist state is per local digest/revision.
- **Offline operation.** Static shell cached after first successful visit, local workspace version records and separate import/checklist persistence. Reset workspace intentionally or download a private draft before clearing.

## Target audience and pilot

Campus student groups, department coordinators, student event volunteers and nonprofit education collectives reviewing low-risk public notices. Begin with one **fictional** workshop and a small, consented usability test; the pilot is not completed or endorsed. Suggested acceptance criteria: prepare one bilingual notice and source excerpt; a second human checks the source outside the tool; publish a local digest; revise venue; confirm students still see old venue until approval/publish; export public JSON/ICS and import it on a separate device; inspect for no private evidence; compare manual review time and comprehension with the existing process. Only test with approved public information, no student identities or sensitive source excerpts.

## Run it

Requires Node.js 20+ and Python 3 for the local server. There are no runtime npm dependencies or API keys.

```sh
npm test
npm run build
npm start
# http://localhost:8080/
```

For actual Chromium workflow checks install Python Playwright in a development environment, install a supported Chromium binary via normal Playwright installation, and point the test to its executable:

```sh
CHROMIUM_PATH=/path/to/chromium python tests/browser_qa.py
```

The browser script starts its own ephemeral local HTTP server, tests the built files, and writes actual screenshots and a JSON evidence report under docs/. Use npm run build after source changes.

A static Vercel configuration is included for later deployment. HTTPS or localhost is needed for service workers. There is no backend, analytics, auth or external model service.

## Try the workflow

1. Open Publishing desk. The fictional cloud lab notice v2 changes Studio 2 to Studio 4. v1 is the published snapshot.
2. Switch Student view: verify Studio 2 remains displayed. Return to Desk.
3. Confirm the attestation after checking the source excerpt and both languages. Approve v2, then Publish v2 to digest. The updated public snapshot now shows Studio 4.
4. Export public digest and calendar. Open the JSON: no private source excerpt or internal notes. Import it on another local reader and verify it is explicitly labeled unverified.
5. Create/Import another draft. Approval is never imported. Edit, review, publish, withdraw. Test offline after successful initial service-worker installation.

## Architecture

![Local-only architecture and public-field boundary](docs/architecture.svg)

```mermaid
flowchart LR
 A[Validated bilingual draft plus private source] --> B[Revision history]
 B --> C[Human review attestation]
 C --> D[Explicit local publish]
 D --> E[Allowlisted projection]
 E --> F[Student digest]
 E --> G[JSON / ICS file export]
 H[Unverified public JSON import] --> I[Schema validation and field projection]
 I --> F
 B --> J[(Local workspace)]
 I --> K[(Separate local reader)]
 F --> L[(Personal checklist)]
 M[Service worker static cache] --> F
```

- `model.mjs`: pure validation, revision lifecycle, public schema projection, state transitions, IST to UTC calendar and field-level diff.
- `app.mjs`: escaped dynamic output, local storage, explicit draft/publish and student role views, JSON import/download, checklist, keyboard-accessible native editor.
- `sw.js` / `manifest.webmanifest`: installable app shell, same-origin cache only.
- `tests/`: model tests and independent Chromium user-flow tests including real file upload/download, offline re-open and mobile layout.

## Public vs private data

**Public digest**: notice ID, revision, bilingual title/summary/venue/action text, category/date/time and optional deliberately public HTTPS link. The public digest is not cryptographically signed or official; never treat an imported package as institutional proof.

**Private editor data**: source reference/exact excerpt, private notes, original versions and review timestamps. Private draft export intentionally includes this data, labeled private. Avoid confidential data. The reader's view is not an access-control boundary: this app is single-browser local, and device storage is not encrypted, authenticated or tamper-resistant. A public URL may itself contain sensitive data; include only deliberately shareable URLs. No automated sending, scraping, university integration, OCR, translation, account access, actual campus authorization, or real-time multi-user sync. The fictional approval is a workflow demonstration, not third-party validation.

Published snapshot selection stays stable on edit and prior files exported elsewhere cannot be recalled. For a real collaborative pilot, add proper authenticated storage, role authorization, signed audit trail and independent privacy/security review before widening distribution.

## Verification

- 26 deterministic Node unit/model tests.
- See `docs/browser-results.json` for actual Chromium checks run against final static build, with local import/export, malicious text display, approval gate, old snapshot isolation, offline editing, responsive mobile and reset.
- Android/iOS physical installation, cross-browser behavior, screen-reader usability, real deployment, authentic collaboration, real university trial and actual institutional data were **not verified**. No claim of novelty beyond the distinct workflow and original source.

## Related work and naming

A public scan found Relay/campus-relay, [NotifyCircular (CampusRelay)](https://ijarpr.com/uploads/V3ISSUE11/IJARPR3851.pdf), and [existing institutional announcement review/publishing workflows](https://www.uis.edu/resource/managing-campus-announcement-submissions). Thus this product is named NoticeQuay rather than CampusRelay and does **not** claim a first anywhere. Its specific focus is bilingual fact entry + explicit version-bound local approval + export allowlist + offline action digest in one client-side workflow. Name availability search is not trademark clearance.
