# Changelog

## [0.3.0] - 2026-12-09

### Breaking

- **Vite 8+ only** — dropped back-compat for Vite 5–7. `vite` is now a peer dependency (`^8.0.0`) instead of a regular dependency. Removed `VitePluginContext` type (was used for `meta.viteVersion` detection). Removed `@ts-expect-error` on the `oxc` config key — native in Rolldown-Vite 8. Type files use `import "./global.d.ts"` instead of triple-slash references.

### Tooling

- **Migrated to Vite+ unified toolchain** — replaced deno lint/fmt + vitest CLI with `vp check` / `vp test`. Removed standalone `vitest.config.ts` (config moved into `vite.config.ts`). CI now uses `voidzero-dev/setup-vp` with Node 26. Scripts simplified to `vp test run --coverage`, `vp check --fix`, `prepare: vp config`.
- **pnpm workspace + catalog** — added per-package `package.json` files (`router/`, `client/`, `server/`, `meta/`, `setup/`, `jsx/`) with proper peer dependencies. Root `pnpm-workspace.yaml` uses catalog for `vite`, `vitest`, `vite-plus`, `@vitest/*`.

### Performance

- **Router navigation deduplication** — extracted shared `renderRoute()` and `swapLeaf()` from the two `van.derive()` blocks (hydration + SPA). Eliminates ~50 lines of duplicated async navigation logic.
- **`styleToString` kebab-case cache** — camelCase → kebab-case conversion now uses a `Map` cache instead of regex split per key per call.
- **Head hydration O(n) lookup** — `hydrate()` head path builds a `Map<tagKey, element>` once instead of `find()` per new child (was O(n×m)).
- **`setAttributeNS` prefix checks** — replaced `Object.entries(attrNamespaces)` loop with direct `startsWith` checks (3 comparisons max).

### Bug Fixes

- **Head update order in `renderRoute`** — `hydrate(document.head, Head())` was called BEFORE rendering the page component, so `Title()`/`Meta()` calls inside `Page()` never reached `document.head` on the initial SPA render (they only applied on subsequent navigations). Moved head hydration after `navigateToModule`/`resolveChildren` so page metadata is applied on first render. Matches the correct order already used in `executeModule`.
- **First-hydration head sync** — the client `hydrate()` head path skipped tag application on first hydration ("keep current tags"), meant for SSR. On SPA first render this left the `index.html` placeholder `<title>` in place until the first navigation. The head sync now always runs (SSR-seeded tags compare identical and no-op). Also, `data-hk` hydration keys are now stripped after client-side renders (`renderRoute`, `executeModule`, `hydrate()` replace path) instead of lingering in the DOM in dev; `stripHydrationKeys` is exported from `@vanjs/client`. Found by real-browser template testing; the SPA title regression test now simulates a true first load.
- **Stored XSS in SSR data serialization** — `getDataPreload()` interpolated raw JSON into an inline `<script>`; route data containing `</script>` broke out of the tag. The JSON is now escaped (`<`, `>`, `&`, U+2028/U+2029 as `\uXXXX`), which is still valid for `hydrateFromJSON`.
- **SSR head tags leaked across requests** — server-side `getHeadTags` was a module-level singleton, so metadata from one request could appear in later renders. `setRouterState()` now resets head tags on the server (first call of every SSR request), preventing cross-request leakage.
- **Nested catch-all routes** — `/docs/*` now matches `/docs/a/b`, not just one segment. `extractParams` treats a trailing `*` as consuming the remaining path and captures it under the `"*"` param.
- **`Style` meta tag implemented** — `Style()` was documented and type-declared but never exported; it now registers `<style>` tags like `Title()`/`Meta()`/`Link()`/`Script()`.
- **Unhandled promise rejections** — hover preload (`A` onmouseenter) and async `hydrate()` content now catch failures instead of leaking unhandled rejections.
- **Lifecycle errors surfaced** — `executeLifecycle` records load failures in `dataCache` with `status: "error"` instead of only logging; `dataCache` `status` now survives the `toJSON`/`hydrateFromJSON` round-trip.
- **`fileToRoute` index stripping** — only an exact `index` filename is stripped now (`reindex.tsx` no longer becomes `/re`).
- **Type declarations aligned with runtime** — removed phantom exports (`FileSystemRouter`, `reload`, `redirect`, `createHeadTags`, `getHeadTags`, `getTagAttribute`, `extractTags`), fixed invalid ambient syntax (`removeMeta`, `elementsMatch`), added missing `Title`/`Meta`/`Link`/`Style`/`Script` to `meta/types.d.ts`, synced the `server`, `client`, `router`, `jsx`, and `setup` declaration pairs, and corrected the `setup/van-ssr.d.ts` filename (was `van-ssr..d.ts`, breaking the exports types path).

### Code Quality

- **Removed dead code** — deleted ~50 lines of commented-out `reload`/`redirect`/`handleServerRedirect` stubs in `router/helpers.mjs`.
- **Simplified `executeLifecycle`** — removed redundant `!data` check (data is always undefined at that point); restructured as `if (load) { if (has) touch else load }`.
- **`matchRoute` exported** — re-exported from `@vanjs/router` index (was only in type declarations).
- **`routerState._oldVal` typed** — added `_oldVal: RouterState` to the `routerState` type in both `global.d.ts` and `types.d.ts`; `microStore<T>` now returns `T & { _oldVal: T }`. Fixes TS errors when reading/writing non-reactive state in tests.

### Dependencies

- Updated `csstype` to `^3.2.4`, `mini-van-plate` to `^0.6.4`, `vanjs-core` to `^1.6.2`, `vanjs-ext` to `^0.6.4`, `happy-dom` to `^21.0.4`, `@types/node` to `^26.6.11`. `vite`/`vitest`/`vite-plus` via pnpm catalog (`vite-plus` 1.9.0, `vitest` 5.1.2).

### Docs

- **Local wiki** — `wiki/` folder mirrors the GitHub wiki (README, Quickstart, Routing, JSX, Metadata, Hydration, Isomorphism, Development, About) with relative links and updated hydration docs.
- **README** — updated install commands (`vp add`), wiki links.

### Testing

- **89 tests, 100% coverage** — 931/931 statements, 567/567 branches, 172/172 functions, 870/870 lines. Added `styleToString` cache-hit test and `xsi:` namespace attribute test. Pre-release audit added regression tests for the SSR data-cache XSS escaping, per-request head reset, nested catch-all matching, lifecycle error recording, `dataCache` status round-trip, hover-preload/async-hydrate rejection handling, and the `Style` tag.

## [0.2.4] - 2026-09-19

### Server

- **Preload asset exclusion** — route/layout assets (both JS and CSS) are now excluded from preload links. CSS is no longer treated as render-blocking for first paint — styles are loaded on demand like JS.

### Router

- **`matchRoute()` exported** — now re-exported from `@vanjs/router` index (was only declared in types). Matches the `global.d.ts` declaration.

### Lint / Tooling

- **`vp check` clean** — fixed all oxlint/tsc warnings: unused destructure params (`[, val]` pattern), unused catch params (`catch {}`), floating promises (`void` operator), triple-slash references removed from `types.d.ts` files (redundant with tsconfig globs), `export = JSX` conflict in `jsx.d.ts` resolved by removing duplicate top-level exports, `no-base-to-string` suppressed with inline disables, `setRouterState` useless default removed. Lint config now ignores `tests/**` and disables `no-redundant-type-constituents` / `triple-slash-reference` for `.d.ts` files.

### Testing

- **78 tests, 100% coverage** — 911/911 statements, 556/556 branches, 171/171 functions, 849/849 lines. Added `matchRoute` exact-match and nested-wildcard param tests.

### Docs

- **Wiki transferred** — all pages from the [GitHub wiki](https://github.com/thednp/vite-plugin-vanjs/wiki) mirrored to `wiki/`: Home, Quick-Start, Routing, JSX, Metadata, Hydration, Isomorphism, About. Internal links converted to relative `./Page.md` format. Hydration docs updated for structural diffing (`significantChildren`/`nodesPairable`/`adoptNode`/`stripHydrationKeys`).

## [0.2.3] - 2026-09-18

### Client

- **Hydration rewrite** — `createHydrationContext()` replaced with structural diffing: `significantChildren` filters empty text nodes (SSR omits them, client creates `Text("")`), `nodesPairable` compares by node type + tag + id + className + text, `adoptNode` walks static subtrees recursively replacing only text and keyed nodes. Replaces the old `parentCache`/`getParent` + `querySelectorAll("[data-hk]")` approach.
- **`stripHydrationKeys()`** — new function strips `data-hk` from root and all descendants after each hydration pass. Server bundles keep their own module instance so this stays a no-op.
- **`elementsMatch()` exported** — new public export for shallow (or `deep`) comparison of two elements, used by hydration diffing and available to user code.

### Router

- **Data cache hydration scoped for dev** — in dev mode, only `/admin` pages skip SSR data cache hydration (public pages reuse SSR data like prod). Reads `routerState._oldVal.pathname` to avoid creating a reactive subscription.
- **`markHydrationComplete()`** — called after initial hydration render. Prevents `needsHydration()` from firing on freshly rendered client nodes that are born into live DOM.
- **`extractParams()` exported** — added to `router/global.d.ts` and `router/types.d.ts`.
- **`component` on `LazyComponent`** — added `component?: ComponentFn` to the `LazyComponent` type (layout-chain modules).

### Plugin

- **Type import paths** — all `@typedef` imports now point to `.d.ts` files (previously `.ts`).
- **`VitePluginVan` type** — renamed from `VitePluginVanJS`, decoupled from `Plugin<VanJSPluginOptions>` generic.
- **`VitePluginContext` type** — new exported type for `this` context members (`meta.viteVersion`).

### Server

- **Preload CSS stays render-blocking** — route/layout JS is skipped for preloading, but their `.css` files are now kept for first-paint. Prevents FOUC on SSR pages with layout styles.

### Setup

- **`needsHydration()`** — now checks nested reactive state objects (`style: { color: state }`) via `Object.values(v)`. Also returns `false` once `hydrationComplete` is set.
- **`markHydrationComplete()` / `resetHydrationState()`** — new exported lifecycle functions for the hydration flag.

### Meta

- **JSDoc `@template` syntax fix** — corrected `@typedef` for `PropsWithKnownKeys` in `tags.mjs`.

### Types

- **`server/types.d.ts`** — fixed `processLayoutRoutes` return type from `PRouteFile` to `RouteFile`.

### Testing

- **76 tests, 100% coverage** — 910/910 statements, 556/556 branches, 171/171 functions, 857/857 lines. New suites: hydration diffing edge cases (SSR divergence, keyed adoption, comment pairing, stripHydrationKeys, elementsMatch deep recursion, empty text node filtering), setup helpers (needsHydration, markHydrationComplete, resetHydrationState), template pattern regression, search race conditions.

## [0.2.2] - 2026-09-16

### Router

- **JSX Fragment layout fix** — `buildChain()`, `navigateToModule()` leaf swap, and `resolveChildren()` now flatten nested arrays. JSX Fragments (`<>...</>`) return their children array directly, so a layout returning `[<>...</>]` produced `[[div1, div2]]` (nested). `replaceChildren` stringified this to `[object HTMLDivElement],[object HTMLDivElement]` on client-side navigation. Non-JSX templates returned flat arrays and were unaffected.

## [0.2.0] - 2026-09-15

### Plugin

- **Windows path fix** — `fileToRoute()` now normalizes backslashes to forward slashes, preventing `PARSE_ERROR` from OXC parser when route paths contain Windows separators.
- **Layout resolution fix** — `findLayouts()` now normalizes all `path.join()` output with `normalizePath()`, fixing layout detection and import paths on Windows.

### Router

- **Layout chain rendering** — plugin now generates `{ route, component, layouts, leaf }` for routes with layouts. Client router builds layout chains inside-out (leaf → innermost layout → outermost layout) with prefix-diff detection to reuse shared layouts across sibling pages.
- **`RouteLayout` type** — new type for `{ path, component }` layout entries in the generated route modules.
- **`routerState._oldVal` non-reactive reads** — `microStore()` now exposes `_oldVal` getters backed by `rawVal`, which never create reactive subscriptions (`van.state().rawVal` stays in sync with `.val` on `vanjs-core`, with a `.val` fallback on `mini-van-plate`). Everything except navigation signals is read through it.
- **Single Router instance with `hydrate(main, App)`** — `Router()` setup reads (`pathname`, `searchParams`) are non-reactive, so the template pattern of passing `App` as a function no longer re-creates the whole Router (and its derive, layout state and outlet) on every navigation. Fixes layout DOM being rebuilt and lifecycle executions accumulating by one per navigation.
- **Search-aware routing** — client derives (hydration and SPA) now subscribe to both `pathname` and `searchParams`, so same-path query changes (search input, pagination) trigger navigation. VanJS batches the synchronous writes from `setRouterState()` into a single run and ignores same-value writes, so each navigation still executes its lifecycle exactly once.
- **Stale navigation guard** — the `navToken` is re-checked after `executeLifecycle()`, before any DOM mutation, on both client paths. A slow load from a superseded navigation (e.g. rapid search typing) resolves but never renders over fresh results.
- **Live-target hydration** — after the initial render, client navigations mutate the adopted SSR root instead of the detached render wrapper. Shared layouts swap only the outlet's children, preserving layout DOM and component state; `outlet` is cleared when leaving layout routes.
- **Server one-shot render** — the server branch inlines resolve → lifecycle → render with no shared `loading` flag. Overlapping SSR requests share the `routerState` singleton, so the client-side loading guard could wrongly bail out with `undefined` ("Render error! Source not recognized").
- **`lazy()` component resolution** — also resolves `module.component` (layout-chain modules), not just `default`/`Page`.

### Testing

- **100% coverage** — 880/880 statements, 500/500 branches, 162/162 functions, 829/829 lines. New suites: template-pattern hydration (single Router instance, layout DOM preservation, array leaves), search-only navigations with overlapping slow/fast loads on hydration and SPA paths, concurrent SSR renders. Hydration tests now assert on the live DOM like real templates do.

### Dependencies

- Updated `vanjs-core` to `^1.6.1`, `@types/node` to `^26.5.1`, `@vitest/browser` to `^5.0.1`, `@vitest/coverage-istanbul` to `^5.0.1`, `@vitest/ui` to `^5.0.1`, `happy-dom` to `^20.14.5`, `typescript` to `7.0.2`, `vite` to `^8.3.0`, `vitest` to `^5.0.1`.

## [0.1.25] - 2026-06-13

### Meta

- **`removeMeta()`** — new function to remove meta tags by id or `TAGNAME.id` selector.
- **`Meta` type** — now includes `property` attribute.
- **`id` attribute priority** — moved to front of attribute list for `getTagAttribute()`.

### Router

- **`routerState.status` → `routerState.loading`** — simplified to a boolean (`true` during navigation, `false` otherwise). Removed `"idle" | "pending" | "success" | "error"` enum.
- **`preload(params)` / `load(params)`** — lifecycle hooks now receive route params as argument.
- **`aria-current`** — returns `""` instead of `null` for non-matching links.
- **`isCurrentLocation()`** — now accounts for searchParams when checking partial path matches.

### Plugin

- **`generateRouteProloaders()`** — passes `params` to `preload`/`load` lifecycle hooks in generated route proloaders.
- **Plugin return type** — simplified from `Plugin` to `Plugin<VanJSPluginOptions>`.

### Client

- **`elementsMatch()` text node filtering** — filters out empty text nodes before comparing child node lists, fixing SSR/client mismatch where SSR omits empty text nodes.
- **`hydrate()`** — now always returns `target` element.
- **100% branch coverage** — client/index.mjs now has 100% statement, branch, function, and line coverage.

### Server

- **`helpers.mjs` refactor** — `updateHead()` and `executeModule()` moved from `router.mjs` to `helpers.mjs`. `executeModule` now wraps work in `try/finally` to guarantee `loading = false` is always reset.

### Testing

- **Coverage improvements** — added tests for `removeMeta`, empty text node handling in hydration, and `elementsMatch` with text node children.

### Dependencies

- Updated `@types/node` to `^25.9.3`, `vite` to `^8.0.16`, `vitest` to `^4.1.8`, `happy-dom` to `^20.10.3`.

## [0.1.17] - 2026-04-27

### Router

#### Breaking

- **`lazy()` is now async-first on both server and client.** Previously, the client returned a synchronous function with `van.state` for component/route, showing a "Loading.." placeholder. Now both server and client return the same `async () => ComponentModule` pattern with `.isLazy = true`. This unifies the API and eliminates the client-only "Loading.." state.
- **`executeLifecycle()` signature changed.** Now takes `(route, params)` directly instead of `({ route }, params)`. The `route` argument accepts a `RouteEntry`, a `{ preload, load }` object, or `null`.
- **`miniStore()` renamed to `microStore()`.** Same behavior, new name. Empty plain objects (like `params: {}`) are now assigned directly instead of being skipped.
- **`getHref()` renamed to `getValue()`.** Returns the string value of a `State` or primitive. Works with reactive `href` values passed to `A()`.
- **`cache.mjs` replaced by `routeCache.mjs`.** Exports renamed from `cache`/`getCached` to `cacheRoute`/`getCachedRoute`.
- **Removed `DynamicModule` type.** Replaced by `LazyComponent` which uses `Promise<{ default?, Page?, route? }>`.

#### Added

- **`routerState.status`** — reactive status field: `"idle" | "pending" | "success" | "error"`. Set automatically during lifecycle execution. Initialized to `"success"` on server and during SSR hydration, `"idle"` for pure SPA.
- **`dataCache` module** — path-keyed data cache with LRU eviction. Exported as `* as dataCache` from `@vanjs/router`. Supports `get`, `set`, `has`, `del`, `clear`, `touch`, `toJSON`, `hydrateFromJSON`, `size`, `setMaxRoutes`. Data from `route.load()` return values is automatically cached.
- **`useRouteData()`** — convenience hook that returns the current route's cached data from `dataCache`.
- **`isCurrentLocation()`** — checks if the current pathname includes the given path segment (for nav highlighting of parent sections).
- **`isLazyComponent()`** — now checks both `.isLazy === true` and `AsyncFunction` constructor name, regardless of server/client context.
- **`extractParams()`** — now exported from `@vanjs/router` for extracting route params from a pattern and path.
- **`getValue()`** — replacement for `getHref()`. Extracts the raw string value from a `State` or primitive.
- **`DataStatus` and `CacheEntry` types** added to type definitions.

#### Changed

- **`A()` component** — now uses `getValue(href)` to support reactive href values. Added `isCurrentLocation` check for `aria-current` (returns `"page"` for exact match, `"location"` for partial match, `null` otherwise). Prefetching via `onmouseenter` now guards against duplicate preloads with a `preloaded` state.
- **`Router()`** — hydration path now returns `async () => {}` so `hydrate()` can properly await the resolved content. SPA path uses `van.derive` with async module resolution. SSR path passes `module.route` to `executeLifecycle()` instead of the entire module.
- **`Route()`** — now preserves `preload`/`load` on the `RouteEntry` even for lazy components (previously only attached them for non-lazy wrappers).
- **`hydrate()`** — now handles `Promise` content recursively (re-calls `hydrate` when resolved). Added support for function content via `van.derive()`. Skips DOM replacement when `outerHTML` matches. Always returns `target`.

#### Fixed

- **`isCurrentPage()` / `isCurrentLocation()`** — were referencing removed `getHref` function, causing `ReferenceError` at runtime. Now use `getValue()`.
- **`pluginDefaults` mutation** — `Object.assign(pluginDefaults, options)` was mutating the shared defaults object across test runs. Now uses spread: `{ ...pluginDefaults, ...options }`.
- **`routerState.params` not updating** — `microStore` now handles empty plain objects by assigning them directly, so `Object.assign(routerState.params, params)` works correctly.

### Plugin

- **`generateRouteProloaders()`** — `load` lifecycle now returns the data value (`return _data`) so it can be captured by `executeLifecycle` and stored in `dataCache`.
- **`VitePluginVanJS` return type** — simplified from `Plugin<VanJSPluginOptions>` to `Plugin`.
- **SSR config** — added `noExternal` comment for `virtual:@vanjs/routes`.

### Server

- **`renderToString()`** — now properly handles async function sources and Promise values through recursive resolution.

### Types

- **`router/global.d.ts`** — fully rewritten to match implementation. Added `status` to `RouterState`, added `getValue`, `isCurrentPage`, `isCurrentLocation`, `isLazyComponent`, `useRouteData`, `microStore`, `dataCache`, `CacheEntry`, `DataStatus`, `RouteConfig`, `extractParams` exports. Removed `DynamicModule`.
- **`router/types.d.ts`** — synced with `global.d.ts`. Added all new exports and types. Removed stale `resolveRouteLifecycle` (never implemented).
- **`server/global.d.ts`** — updated `renderToString` to accept wider input types.
