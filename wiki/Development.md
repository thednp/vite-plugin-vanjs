# Development

Guide for contributing to **vite-plugin-vanjs** itself.

> **Requires Vite 8+** (Rolldown-based). The project uses [Vite+](https://viteplus.dev) as its unified toolchain.

## Repository Layout

| Directory      | Package export      | Purpose                                                               |
| -------------- | ------------------- | --------------------------------------------------------------------- |
| `plugin/`      | `vite-plugin-vanjs` | Core Vite plugin — route scanning, virtual modules, build/dev config  |
| `router/`      | `@vanjs/router`     | Router, Route, lazy, A, navigate, routerState, dataCache, matchRoute  |
| `client/`      | `@vanjs/client`     | Hydration — `hydrate()` for SSR-to-client DOM reconciliation          |
| `server/`      | `@vanjs/server`     | `renderToString()`, preload link generation, data cache serialization |
| `meta/`        | `@vanjs/meta`       | Head/Title/Meta/Link — SSR-safe document metadata                     |
| `setup/`       | `@vanjs/setup`      | Isomorphic VanJS setup (van.mjs, van-ssr.mjs, helpers.mjs)            |
| `jsx/`         | `@vanjs/jsx`        | JSX runtime (jsx, jsxs, jsxDev) with automatic namespace resolution   |
| `wiki/`        | —                   | This wiki                                                             |
| `tests/`       | —                   | Vitest test suite (100% coverage)                                     |
| `experiments/` | —                   | Planning notes and backups (not published)                            |

## Toolchain

The project uses **Vite+** (`vp` CLI) — a unified toolchain bundling Vite 8 (Rolldown), Vitest, Oxlint, Oxfmt, and tsdown:

```sh
vp install              # install dependencies
vp check                # format + lint + type check
vp check --fix          # auto-fix formatting/lint
vp test run --coverage  # run tests once with coverage
vp test --coverage      # watch mode
vp dev                  # start dev server (invokes Vite)
vp build                # production build
vpx ./script.ts         # run a TS script directly
vp toolchain            # show tool versions
```

Dependencies are managed via **pnpm workspace** with catalog entries in `pnpm-workspace.yaml`. Each package directory (`router/`, `client/`, etc.) has its own `package.json` with peer dependencies.

## Getting Started

```sh
git clone https://github.com/thednp/vite-plugin-vanjs.git
cd vite-plugin-vanjs
vp install
vp check          # verify everything is clean
vp test run --coverage  # 89 tests, 100% coverage
```

## Code Style

- **ESM only** — all source files are `.mjs`, types are `.d.ts`
- **No semicolons** (oxfmt default)
- **No comments** unless explicitly needed
- **JSDoc** on public APIs only — `@typedef` references `./types.d.ts`
- **Formatting**: `vp check --fix` (oxfmt) — don't fight it
- **Linting**: oxlint via `vp check` — test files (`tests/**`) are ignored; `.d.ts` files have relaxed rules for `no-redundant-type-constituents` / `triple-slash-reference`

## Architecture Notes

- **Isomorphic** — same router code runs on server and client; `isServer` (from `setup/isServer.mjs`) gates SSR vs SPA paths
- **`routerState._oldVal`** — non-reactive reads via `rawVal` to avoid re-triggering derivations; only internal `van.derive()` subscribes to `pathname` + `searchParams`
- **Single Router instance** — `Router()` setup reads via `_oldVal`; passing `App` as a function to `hydrate()` won't re-create the Router
- **Stale navigation guard** — `navToken` counter re-checked after lifecycle before any DOM mutation
- **Structural hydration** — `significantChildren`/`nodesPairable`/`adoptNode`/`stripHydrationKeys` replace the old `data-hk` scanning approach
- **Layout chain diffing** — prefix-diff on layout paths reuses shared layouts across sibling pages; `outlet` swapped on leaf-only changes
- **JSX Fragment flattening** — `.flat()` on layout/leaf results because Fragments return nested arrays

## Type Definitions

- `*/global.d.ts` — module declaration for each `@vanjs/*` package (augments the package name)
- `*/types.d.ts` — standalone type exports, starts with `import "./global.d.ts"`
- **Keep them in sync** — when changing exports, update both files

## Testing

- **Framework**: Vitest 5 via `vite-plus`, with `happy-dom` for client tests and `@vitest-environment node` for server tests
- **Config**: `vite.config.ts` — test routes in `tests/routes/`
- **Coverage**: Istanbul, 100% statements/branches/functions/lines across `plugin/`, `router/`, `setup/`, `client/`, `server/`, `meta/`, `jsx/`
- **Test files**: `tests/client.test.ts(x)`, `tests/server.test.ts(x)`, `tests/dataCache.test.ts`, `tests/state.test.ts`, `tests/router.helpers.test.ts`, `tests/router.hydration.test.ts`, `tests/router.spa.test.ts`, `tests/router.search.test.ts`, `tests/router.template-pattern.test.ts`, `tests/hydration-diff.test.ts`, `tests/setup.test.ts`

## Pull Request Checklist

- [ ] `vp check` passes (0 errors, 0 warnings)
- [ ] `vp test run --coverage` — all tests pass, 100% coverage maintained
- [ ] Update `CHANGELOG.md` under the unreleased version
- [ ] Update `wiki/` docs if the change affects user-facing behavior
- [ ] Update `AGENTS.md` / `llms.txt` if architecture changes
- [ ] Keep `global.d.ts` and `types.d.ts` in sync

## Releasing

1. Bump `version` in `package.json`
2. Add CHANGELOG entry with date
3. `vp check --fix && vp test run --coverage`
4. Commit with version tag (e.g. `0.3.0`)
5. `npm publish`
