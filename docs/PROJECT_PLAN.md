# Nepali Bal Sansar — Project plan (December 2026)

## 1. Problem, users and MVP
**Problem:** Nepali-speaking children need an approachable, free, mobile-friendly place to learn Nepali letters, simple words, numbers and stories through play.

**Users:** Children learning Nepali (with parent/teacher supervision), parents and teachers. English UI helps families who prefer English instructions; the learning material itself stays Nepali.

**Current MVP (five connected areas):**
1. **Learn:** vowels, consonants, everyday words, numbers; tap to hear Nepali speech where supported.
2. **Write:** dotted tracing, freehand practice, estimated shape feedback (NOT handwriting recognition).
3. **Play:** six learning/arcade games and letter missions.
4. **Read:** four Nepali stories, word-by-word speaking and optional English story explanations.
5. **Progress:** stars/rewards and parent-accessible local progress with export/import backup.

## 2. Page flow
Home → Learn → Letter/Word/Number → Trace → Write → 3D Reward → Mission → Learn.
Home → Games → Game → Result → Games.
Home → Stories → Story → Story completion.
Home → Rewards; Home → Parents (simple arithmetic gate) → Local progress / Backup / Feedback / Diagnostics.
The language selector is in the header; Nepali and English instructions share the same pages.

**Login and dashboard:** Not required for children. Rewards is the child-facing dashboard. A real parent login is a *future optional feature*, not a live feature.

## 3. Frontend / backend / database
| Part | Production now | Optional future |
| --- | --- | --- |
| Frontend | HTML, CSS, JavaScript, responsive PWA | React/Next.js only if complexity warrants migration |
| Backend | None; GitHub Pages is static hosting | Parent-only API, email verification, rate limits, secure session |
| Database | Browser localStorage (per browser/device) | Supabase/PostgreSQL with per-parent RLS and backups |

A GitHub Pages site cannot run a Next.js server, Supabase database, server-side login or email verification. Never pretend these are active. No database schema is included in this repository.

## 4. UI/UX and accessibility
- Mobile-first, responsive phone/tablet/desktop, minimum 44px touch targets.
- Visible keyboard focus; skip-to-content; labeled language selector; accessible headings.
- High contrast, clear fonts for Devanagari, text not conveyed by color alone.
- Real-device verification is still needed for Safari, Chrome, Firefox, screen readers and low-end devices.

## 5. Development tools
VS Code; Node.js 22+ for syntax/tests; Git/GitHub for versioning; Chrome/Firefox/Safari DevTools. No package manager required for the current static app. Use GitHub Actions for automated checks and Pages deployment.

## 6. Backend and cloud (future only)
If multi-device sync is explicitly requested:
1. Add a *parent-only* sign-in; do not create child profiles with PII.
2. Use a trusted auth provider (e.g. Supabase Auth), verify email and enforce server-side access control.
3. Store minimal progress with PostgreSQL RLS so each parent can read/write only their own record.
4. Use migrations, server-side validation, rate limits, audit/recovery, and a privacy notice.
5. Never expose a Supabase service-role key in browser code. Public anon/publishable keys still require proper RLS.
6. Do not enable file uploads or email collection without a documented need and consent.

## 7. Testing
**Automated:** `node --check experience.js`, `node --check i18n.js`, `node --check app-ops.js`, `node --check sw.js`, `node tests/smoke.cjs`, `node tests/quality.cjs`. GitHub Actions runs on pushes and pull requests.

**Manual acceptance:** Test each page and both languages; verify writing on touch and mouse; test games, stars, backup export/restore, offline mode after first visit, browser back/forward behavior, and 3D fallback. Check narrow phones and keyboard-only use. Future: add Playwright browser tests with screenshots.

## 8. Security and child privacy
- HTTPS provided by GitHub Pages.
- No password collection or child account by default.
- No analytics, advertisements, public chat or external error reporting by default.
- No secrets in code; `.gitignore` blocks `.env` files.
- Backup import validates JSON shape and size; feedback is downloaded locally, not sent.
- Parent arithmetic challenge is a convenience gate, **not secure authentication**.
- Static hosting does not allow custom server-side security headers. For strict CSP/headers, use a host with header configuration and refactor existing inline JS/CSS first.

## 9. Deployment
- GitHub Actions `validate.yml` checks code.
- `deploy.yml` publishes the repository to GitHub Pages.
- Public URL: https://dadalupendra.github.io/Nepali-bal-sansar-/
- The app has a manifest and service worker. Offline availability requires a successful initial load; Three.js CDN needs connectivity on first use.
- Optional custom domain is not required. Never estimate a fixed domain price as guaranteed.

## 10. After launch
- Use local error counters (no child telemetry) in the parent panel.
- Collect parent/teacher feedback by exporting a text file for manual sharing; **not automatically submitted**.
- Keep repository history as source backup; progress backup is exported by a parent.
- Review dependencies and accessibility, fix bugs, and add original lessons gradually.
- SEO basics: canonical URL, description, social preview metadata and sitemap/robots.

## 11. Costs
- Current static GitHub Pages hosting and local data storage: no paid backend required.
- Future custom domain, third-party speech, cloud auth/database or server hosting may cost money. Check providers' current official prices before purchasing.

## 12. AI-assisted development rules
- Read, understand and test generated code. Keep AGENTS.md up to date.
- Never paste secrets into prompts, commits or issues.
- Require explicit review before adding cloud collection, child accounts, payments, public sharing or destructive migrations.
- Keep changes scoped and verify CI/deployment after each update.

## 13. Learning roadmap
HTML/CSS/JavaScript → responsive UI → Git/GitHub → JavaScript tests → PWA/service workers → basic security/accessibility → React/Next.js (optional) → parent-only cloud auth + database (only if needed) → Playwright and monitoring → user feedback iterations.

## Status / what remains
- [x] Core educational pages, games, stories and local rewards
- [x] Nepali/English interface selector
- [x] PWA and GitHub Pages automated deployment
- [x] Local backup/restore, feedback export and local error summary
- [x] Repository rules, security baseline, CI checks and SEO basics
- [ ] Browser E2E test on actual Chrome/Firefox/Safari and real phones
- [ ] Parent-only real authentication and database (intentionally not activated)
- [ ] External analytics and error tracking (intentionally not activated for child privacy)
- [ ] More learning content, independent educational review and child usability testing
