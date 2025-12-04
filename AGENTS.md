# Repository Guidelines

## Project Structure & Module Organization
- Vite + React + TypeScript app entry at `src/main.tsx`; main UI scaffold in `src/App.tsx`.
- Reusable UI in `src/components` (`Chart.tsx` for Lightweight Charts render, `Controls.tsx` for symbol/interval/parameter inputs).
- Calculation helpers in `src/utils` (`bybit.ts` data fetch, `sar.ts` SAR math, `adx.ts` trend strength); shared shapes in `src/types.ts`.
- Styling lives in `src/App.css` and `src/index.css`; static assets in `public/`; build outputs to `dist/` (ignored).

## Build, Test, and Development Commands
- `npm install` – install dependencies (locked by `package-lock.json`).
- `npm run dev` – Vite dev server with HMR (default http://localhost:5173).
- `npm run build` – type-check (`tsc -b`) then bundle via Vite into `dist/`.
- `npm run preview` – serve the production bundle locally for smoke-testing.
- `npm run lint` – ESLint with React Hooks/Refresh configs; keep it clean before pushes.

## Coding Style & Naming Conventions
- TypeScript throughout; prefer explicit types for props/returns, avoid `any`.
- Components and files: PascalCase for React components, camelCase for hooks/utilities, SCREAMING_SNAKE_CASE for constants.
- Use single quotes, trailing semicolons, and 2-space indents to match existing files.
- Favor named exports for utilities and types; default exports only for top-level pages like `App`.
- JSX: keep components pure; derive UI from props/state, and follow React Hooks rules enforced by ESLint.

## Testing Guidelines
- No automated tests yet; add Vitest + @testing-library/react when introducing tests.
- Co-locate specs as `*.test.tsx` next to components or under `src/__tests__/`.
- Mock network (`fetch`) calls from `src/utils/bybit.ts`; prefer deterministic fixtures over live API hits.
- Before opening a PR, run `npm run lint` and any added `npm test`/`vitest run` scripts.

## Commit & Pull Request Guidelines
- Repo currently lacks history; adopt Conventional Commits (`feat: add adx overlay`, `fix: handle empty klines`).
- PRs should include: short summary, linked issue/task, screenshots or gifs for UI changes, and manual test notes (steps + expected outcome).
- Keep diffs small and focused; update documentation when behavior or parameters change (e.g., new SAR defaults).

## Security & Configuration Tips
- API calls hit Bybit’s public endpoint; do not commit secrets or keys. If auth is added later, load credentials via env files excluded from VCS.
- Respect rate limits by avoiding tight polling in new features; batch fetches where possible.
- Target Node 18+; after dependency updates, rerun `npm run build` to ensure type compatibility.
