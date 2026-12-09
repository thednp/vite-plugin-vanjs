# AGENTS.md

## Project Overview

**vite-plugin-vanjs** is a mini meta-framework for [VanJS](https://vanjs.org/) powered by Vite. **Requires Vite 8+** (Rolldown-based). It provides file-system routing, SSR/SSG, JSX support, metadata management, and a data caching layer — all as a Vite plugin.

## Architecture

| Directory | Package export      | Purpose                                                                                                                          |
| --------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `plugin/` | `vite-plugin-vanjs` | Core Vite plugin — route scanning, virtual modules, build/dev config                                                             |
| `router/` | `@vanjs/router`     | Router, Route, lazy, A, navigate, routerState, dataCache, matchRoute, extractParams                                              |
| `client/` | `@vanjs/client`     | Hydration — `hydrate()` for SSR-to-client DOM reconciliation                                                                     |
| `server/` | `@vanjs/server`     | `renderToString()`, preload link generation, data cache serialization                                                            |
| `meta/`   | `@vanjs/meta`       | Head/Title/Meta/Link — SSR-safe document metadata                                                                                |
| `setup/`  | `@vanjs/setup`      | Isomorphic runtime setup (`isServer`, van, vanX)                                                                                 |
| `jsx/`    | `@vanjs/jsx`        | JSX runtime (jsx, jsxs, jsxDev)                                                                                                  |
| `wiki/`   | —                   | Project wiki (mirrored from GitHub wiki): README, Quickstart, Routing, JSX, Metadata, Hydration, Isomorphism, Development, About |

## Key Concepts

- **ESM only** — all source files are `.mjs`, types are `.d.ts`
- **Isomorphic** — same router code runs on server and client; `isServer` (from `setup/isServer.mjs`) gates SSR vs SPA paths
- **Reactive state** — `microStore()` (in `router/state.mjs`) creates reactive proxy objects using `van.state()` under the hood
- **Async-first lazy()** — both server and client return `async () => ComponentModule` with `.isLazy = true`
- **Data flow** — `route.load()` returns data → cached by `executeLifecycle()` in `dataCache` → read via `useRouteData()`
- **Cache key** — `getCacheKey()` in `router/helpers.mjs`: `search || ""` when params are empty, `JSON.stringify(params)` plus `&search` otherwise
- **No `DynamicModule`** — replaced by `LazyComponent = Promise<{ default?, Page?, route? }>`
- **`routerState._oldVal`** — non-reactive reads via `rawVal` property (cross-env: writable on client, getter fallback on server). Used to avoid re-triggering derivations
- **Single Router instance** — `Router()` setup reads via `_oldVal`; only internal `van.derive()` subscribes to `pathname` + `searchParams`
- **Stale navigation guard** — `navToken` counter re-checked after `executeLifecycle()` before any DOM mutation
- **Layout chain diffing** — `buildChain()` uses prefix-diff on layout paths to reuse shared layouts across sibling pages; `outlet` swapped on leaf-only changes
- **JSX Fragment flattening** — `buildChain()` and `resolveChildren()` call `.flat()` on results because JSX Fragments return nested arrays
- **Live-target hydration** — real DOM adopted after initial render; navigations mutate the live root, not the detached render wrapper
- **Structural hydration diffing** — `significantChildren` filters empty text nodes, `nodesPairable` compares by type+tag+id+class+text, `adoptNode` walks static subtrees replacing only keyed/text nodes; `stripHydrationKeys` cleans `data-hk` after each pass
- **Hydration lifecycle** — `markHydrationComplete()` after initial render so `needsHydration()` doesn't fire on freshly rendered client nodes

## Commands

```sh
vp test run --coverage # Run tests once with coverage (89 tests, 100%)
vp test --coverage     # Watch mode with coverage
vp check               # Format + lint + type check (oxlint + oxfmt + tsc)
vp check --fix         # Auto-fix formatting/lint issues
```

## Testing

- **Framework**: Vitest 5 via Vite+ (`vite-plus`), with `happy-dom`
- **Environments**: `client.test.ts(x)` use `happy-dom`, `server.test.ts(x)` use `@vitest-environment node`
- **Config**: `vite.config.ts` — routes dir is `tests/routes`
- **Coverage**: Istanbul, enabled by default, covers `plugin/`, `router/`, `setup/`, `client/`, `server/`, `meta/`, `jsx/`
- **Test files**: `tests/client.test.ts`, `tests/client.test.tsx`, `tests/server.test.ts`, `tests/server.test.tsx`, `tests/dataCache.test.ts`, `tests/state.test.ts`, `tests/router.helpers.test.ts`, `tests/router.hydration.test.ts`, `tests/router.spa.test.ts`, `tests/router.search.test.ts`, `tests/router.template-pattern.test.ts`, `tests/hydration-diff.test.ts`, `tests/setup.test.ts`
- **Coverage**: 100% statements / branches / functions / lines for all covered directories (89 tests)
- **Lint config**: `vite.config.ts` → `lint.ignorePatterns: ["tests/**"]`, `.d.ts` overrides for `no-redundant-type-constituents` / `triple-slash-reference`
- **Workspace**: pnpm workspace with per-package `package.json` + catalog deps in `pnpm-workspace.yaml`

## Code Style

- **No comments** unless explicitly requested
- **No semicolons** at line ends (oxfmt default)
- **JSDoc** on public APIs only — `@typedef` references `./types.d.ts`
- **Formatting**: `vp check --fix` (oxfmt) handles all formatting — don't fight it
- **Linting**: `vp check` (oxlint + tsc)

## Type Definitions

- `router/global.d.ts` — module declaration for `@vanjs/router` (augments `"@vanjs/router"`)
- `router/types.d.ts` — standalone type exports (references `global.d.ts`)
- Each package directory has its own `types.d.ts`
- **Keep them in sync** — when changing exports, update both `global.d.ts` and `types.d.ts`

## Common Pitfalls

- `microStore()` skips proxying for empty plain objects (`{}`) — they're assigned directly, so `Object.assign` on `routerState.params` works but changes aren't reactive
- `lazy()` is **not** synchronous on the client anymore — always `await route.component()`

## Harness Information

- use `TMP` folder to create special harness needed for testing.
- never use `/tmp` at root, we might break the operating system functionality.

<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
