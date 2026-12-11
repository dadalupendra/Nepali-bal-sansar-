# DECISIONS

## 2026-12-11 — 3D games: Three.js, not Unity
- **Decision:** build 3D games with Three.js (vendored, lazy-loaded), not Unity.
- **Why:**
  - Size: the Letter Tracing game plus Three.js is about 187 KB gzipped. A Unity WebGL build is typically 15 MB or more.
  - Offline-first: vendored files work from the service-worker cache with no build step.
  - Repo fit: the repository is plain HTML/JavaScript with no build step (`AGENTS.md`).
  - No Unity license or CI burden (no editor licence, game-ci secrets, or Library cache).
- **Consequence:** the Unity plan in the original brief is not pursued. Each 3D game falls back to its 2D version when WebGL is unavailable.

## Bonus games stay outside the 10-level chain
- The three Himalaya English games and the 3D Letter Tracing games are standalone stages.
- They are excluded from the subject "x / 10" chain, the unlock order, and the progress totals. They appear as "Bonus: x / n".

## No dark theme for now
- The app has no dark theme. Dark mode is not added until it is requested.
