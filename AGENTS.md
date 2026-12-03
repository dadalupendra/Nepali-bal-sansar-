# AGENTS.md — Nepali Bal Sansar

## Goal and audience
- A free, Nepali/English educational web app for young children and their parents.
- Keep the 5 core MVP areas usable: letters/words/numbers, writing practice, games, stories, and progress/rewards.
- Keep the app usable on small phones, keyboards and slow networks.
- The live app is hosted from this repository via GitHub Pages.

## Architecture
- Current production stack: plain HTML/CSS/JavaScript, Three.js loaded on demand, localStorage, PWA service worker.
- Keep it static and dependency-light. Do not silently migrate to React/Next.js or add a backend.
- Main UI: index.html; practice/3D: experience.js; bilingual UI: i18n.js; parent/local operations: app-ops.js; styles: experience.css; offline cache: sw.js.
- Progress keys: bal-sansar-progress, nepali-bal-unlocked, nepali-bal-mission-wins; language key: bal-sansar-language.
- Never break existing local progress, public URLs, or the Nepali/English selector.

## Privacy and security
- This is a children's app. Do not collect names, birth dates, email, location, photos, microphone audio or behavioral analytics by default.
- Do not add child accounts, advertisements, social messaging, tracking scripts or third-party error reporting without explicit approval and privacy review.
- Parent math gate is NOT authentication. Never describe it as a secure login.
- Never put passwords, API secrets, private keys or service-role keys in GitHub or frontend JavaScript.
- Keep data local unless parent-authorized cloud sync is intentionally implemented with authentication and row-level access controls.
- Validate all imported JSON; never use eval() or inject untrusted text as HTML.
- External CDN access for Three.js is optional; preserve fallback behavior.

## Quality gates
- Before changing app behavior, read the actual affected files.
- Keep HTML semantic, text contrast readable, tap targets >=44px, and visible keyboard focus.
- Support Nepali and English in new visible UI. Keep Nepali letters and pronunciations in Nepali for learning.
- Run node --check for all JS and node tests/smoke.cjs and node tests/quality.cjs.
- Deploy only after GitHub Actions validation; verify the Pages workflow conclusion.
- Do not claim real-device testing, cloud authentication, database integration, backups or analytics are live unless verified.

## Development workflow
1. Identify one user-facing issue and its expected behavior.
2. Make the smallest complete change and update tests/docs.
3. Validate syntax, navigation, PWA resources and accessibility basics.
4. Review child privacy and security implications.
5. Commit to main and verify GitHub Actions deploy.
6. Keep optional future backend work separate from the current offline-first MVP.
