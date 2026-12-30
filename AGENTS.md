# Honest Space — Agent Guidelines (`AGENTS.md`)

Honest Space is a calm, vanilla HTML/CSS/JavaScript study productivity platform deployed on Vercel with Supabase backend integration, PWA offline support, Study Café gamification, Arcade (`arcade.js`), and Daily Trivia (`trivia.js`).

## 1. Architecture & Key Files
- `index.html`: Main single-page application (~24.8k lines: CSS theme tokens, HTML views, core app/café/calendar/auth/Supabase JS).
- `arcade.js`: 11-game Arcade engine, input handling (touch/keyboard/controller), and PeerJS online multiplayer.
- `trivia.js`: Daily Trivia engine and speed-based scoring.
- `sw.js` & `manifest.json`: PWA service worker (`honest-space-cache-v4`) and web app manifest.
- `supabase/*.sql`: Database schema, RLS policies (`security.sql`), Arcade rankings (`rankings.sql`), and Trivia rankings (`trivia.sql`).
- `tests/`: Node.js test runner (`node --test`), Playwright E2E (`site.test.mjs`), and PGlite DB security tests (`database.test.mjs`).

## 2. Core Preservation Rules
1. **Surgical Edits Only:** Never rewrite large sections of `index.html` blindly. Use `rg` to locate exact line ranges, read the surrounding context first, and make minimal, targeted changes. Preserve existing comments and unrelated features.
2. **Design System:** Follow the `honest-space-design-system` skill. Always use existing CSS custom properties (`:root` dark mode and `[data-theme="light"]`), `--accent-on-bg` for small text contrast, and never hardcode clashing colors.
3. **PWA & Service Worker:** Follow the `honest-space-pwa-sw` skill. Never cache Supabase, Spotify, PeerJS signaling, or `/_vercel/` in `sw.js`. Bump `CACHE_NAME` when `CORE_ASSETS` or caching behavior changes.
4. **Supabase & Security:** Never commit or expose `service_role` keys or secrets. Preserve RLS policies, `revoke all ... from anon`, and `security definer set search_path = ''` on `hs_*` RPC functions.
5. **Keep Marketing Separate:** Never store marketing briefs, ad scripts, or creative assets inside this repository unless explicitly updating site copy.

## 3. Testing & Code Review Workflow
- Before committing code changes, run the test suite from `tests/`:
  - `npm test` (or run `node --test database.test.mjs` for DB/RLS checks and `site.test.mjs` when Playwright Chromium is installed).
- Review `git diff` carefully for unintended regressions in dark/light themes, mobile/tablet responsiveness, and offline caching.

## 4. Safe GitHub Workflow
- **Never commit or push directly to `main`.**
- Always create a descriptive branch (`feat/...`, `fix/...`, `chore/...`), commit clean logical changes, and open a Pull Request for review before merging to `main` (so `.github/workflows/tests.yml` runs on every push).
