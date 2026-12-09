# Routing

> **Requires Vite 8+** (Rolldown-based).

The **vite-plugin-vanjs** plugin provides file system routing, configurable route `load` and/or `preload`, code splitting and lazy loading — all via the exported `@vanjs/router` module. It works with both Server Side Rendering (SSR — when using an appropriate starter template) and Client Side Rendering (CSR/SPA — your classic VanJS app).

## Router

The `Router()` is an outlet that returns a `<main data-root>` element which renders page contents and acts as a Suspense/ErrorBoundary for your application. It works with props like any other `van.tags` instance, handles file system routing, and works with JSX as well.

Assuming the basic setup from the [Quick Start](./Quickstart.md), here's a basic example:

```ts
// src/app.ts
import van from "vanjs-core";
import { Router } from "@vanjs/router";

function App() {
  // the Router is the main application outlet
  return Router();
}

// render the app
van.add(document.getElementById("app"), App());
```

This won't do anything yet — your app will show "No Route Found". We need to create a file structure and define routes.

Notes:

- `data-h` and `data-root` are reserved attributes for `Router`, internally used for hydration and other functionality
- You don't need a separate outlet component for [file system routing](#filesystem-routing)
- The Router initializes head metadata before matching routes or executing lifecycle methods

## Route

The `Route()` allows you to register new routes, checks for duplicates, and is also used internally by the file system routing functionality.

```ts
// src/app.ts
import van from "vanjs-core";
import { Router, Route } from "@vanjs/router";

// define routes
Route({ path: "/", component: () => van.tags.div("Hello VanJS") });
Route({ path: "*", component: () => van.tags.div("404 - Page Not Found") });

function App() {
  return Router();
}

// render the app
van.add(document.getElementById("app"), App());
```

Notes:

- For complex structures, define routes in a `src/routes.ts` file and `import "./routes"` in your `src/app.ts`
- Page components can also be registered via the file system — see [File System Routing](#filesystem-routing)

## Page Component

Just like any VanJS component, page components live in `src/routes` (or `src/pages`). Here's a typical page component:

```ts
// src/routes/home.ts
import van from "vanjs-core";

export const route = {
  preload: async (params: Record<string, string>) => {
    // enforce user access control
    console.log("Home preload triggered", params);
  },
  load: async (params: Record<string, string>) => {
    // load data if needed — you might want to cache this
    console.log("Home load triggered", params);
  },
};

export const Page = () => {
  const { div, h1, p } = van.tags;

  return [
    div(
      { class: "flex h-screen" },
      div(
        { class: "p-4 m-auto text-center" },
        h1({ class: "text-5xl font-bold my-8" }, "Hello World!"),
        p({ class: "my-8" }, "This is a simple VanJS component page."),
      ),
    ),
  ];
};
```

**route**

The exported `route` object registers two lifecycle hooks: `preload` and `load`. Both run before rendering `Page()` on server and client.

- `preload` — for authentication, access controls
- `load` — for loading data for `Page()` to consume (see [Data](#data))

Notes:

- The router [unwraps](#unwrap) page content to simplify the document structure — wrapping elements in an array (`[]`) prevents the outer element from being unwrapped
- Export both `route` and `Page` when you need lifecycle hooks; otherwise export the component as `default`

## Layout Component

Each layout file exports a `Layout` component:

```ts
// src/routes/admin.ts
// applies to all routes in src/routes/admin/
import van from "vanjs-core";

export const Layout = ({ children }) => {
  const { div, header, footer, nav } = van.tags;
  return div(
    header(
      nav(
        // navigation items
      ),
    ),
    div({ class: "content" }, children),
    footer("Copyright © YourBrand"),
  );
};
```

With [file system routing](#filesystem-routing), layouts are applied automatically. You can also use them manually:

```ts
import { Route } from "@vanjs/router";
import { Layout } from "./components/layout";
import { Page } from "./pages/home";

Route({
  path: "/",
  component: () => Layout({ children: Page() }),
});
```

## Lazy Loading

The `lazy()` registers lazy components and enables code splitting for better load performance.

```ts
// src/routes/about.ts
import van from "vanjs-core";

export const route = {
  preload: async (params: Record<string, string>) => {
    console.log("About preload triggered", params);
  },
  load: async (params: Record<string, string>) => {
    console.log("About load triggered", params);
  },
};

export function Page() {
  const { div, h1, p } = van.tags;
  return div(h1("About page"), p("This is the about page"));
}
```

Register it in your app:

```ts
// src/app.ts
import van from "vanjs-core";
import { Router, Route, lazy } from "@vanjs/router";

// lazy route for the / (index) page
Route({ path: "/", component: lazy(() => import("./routes/index")) });

// lazy route for the /about page
Route({ path: "/about", component: lazy(() => import("./routes/about")) });

// catch-all
Route({ path: "*", component: lazy(() => import("./routes/not-found")) });

function App() {
  return Router();
}

van.add(document.getElementById("app"), App());
```

## routerState

The `routerState` object has reactive `van.state` properties:

- **pathname** — current path
- **searchParams** — current query string (string)
- **params** — route parameters of the current page
- **loading** — boolean, `true` during navigation lifecycle

Access params in page components and lifecycle hooks:

```ts
// src/routes/blog/[id].ts
import van from "vanjs-core";
import { routerState } from "@vanjs/router";

export const route = {
  preload: async (params: Record<string, string>) => {
    console.log("Preload params:", params.id);
  },
  load: async (params: Record<string, string>) => {
    console.log("Load params:", params.id);
  },
};

export const Page = () => {
  const { div } = van.tags;
  const params = routerState.params;
  return div(`Blog post ${params.id}`);
};
```

## Anchor

The `A()` component extends `van.tags.a` and enables client-side routing:

- On click, modifies `routerState` to trigger rendering another page
- On hover, preloads lazy components (caches them for instant navigation)
- Uses `aria-current="page"` for active link styling
- Calls `preventDefault()` by default

```ts
// src/routes/about.ts
import van from "vanjs-core";
import { A } from "@vanjs/router";

export function Page() {
  const { div, h1, p } = van.tags;
  return div(h1("About page"), p("This is the about page"), A({ href: "/" }, "Home"));
}
```

## navigate

The `navigate()` changes the router state programmatically. It only works client-side and has no effect during SSR.

```ts
// src/routes/about.ts
import van from "vanjs-core";
import { navigate } from "@vanjs/router";

export function Page() {
  const { div, h1, p, button } = van.tags;
  return div(
    h1("About page"),
    p("This is the about page"),
    button({ onclick: () => navigate("/", { replace: true }) }, "Home"),
  );
}
```

When `replace: true`, the current history entry is replaced instead of adding a new one (default is `false`).

## Data

The `@vanjs/router` provides a thin data layer via the [Page Component](#page-component) `route.load` hook. Layout components can also have `route.preload`/`route.load`, but the router expects no data from them.

```ts
// src/routes/blog/[id].ts
import van from "vanjs-core";
import { useRouteData, routerState, dataCache } from "@vanjs/router";

export const route = {
  preload: async (params: Record<string, string>) => {
    // usually checks authentication
    console.log("Preload params:", params.id);
  },
  load: async (params: Record<string, string>) => {
    // optionally clear the cache and load fresh data
    // dataCache.del(routerState.pathname)
    return await fetch(`/api/posts/${params.id}`).then((res) => res.json());
  },
};

type Post = {
  title: string;
  content: string;
};

export const Page = () => {
  const { div, h1, p } = van.tags;
  const data = useRouteData<Post>()!;
  return div(h1(data.title), p(data.content));
};
```

The `load` **must** return a value for the router to cache it and provide it to `useRouteData()`.

In SSR mode, this value is cached on the server and provided to the client during hydration to eliminate the "double-data problem". See [create-vanjs](https://github.com/thednp/create-vanjs/) SSR examples.

## unwrap

The `unwrap()` utility is used internally to:

1. Match the hydration root for `root.replaceChildren(...newChildren)` (root is the `<main>` returned by `Router()`)
2. Match the arguments expected by `van.add` or `van.hydrate`

Page components may return an `Array` or a single `HTMLElement`. `unwrap()` normalizes both to `{ children: [...] }`.

**Component returning `HTMLElement`:**

```ts
import van from "vanjs-core";

// returns a HTMLDivElement
const Component1 = () => {
  const { div, p } = van.tags;
  return div(p("Hello"), p("World"));
};

// removes the parent div from the markup
const result = unwrap(Component1());
// => { children: [p, p] }

van.add(document.getElementById("main"), ...result.children);
```

**Component returning `Array<HTMLElement>`:**

```ts
import van from "vanjs-core";

// returns an Array<HTMLDivElement>
const Component2 = () => {
  const { div, p } = van.tags;
  return [div(p("Hello"), p("World"))];
};

// keeps the parent div in the markup
const result = unwrap(Component2());
// => { children: [div] }

van.add(document.getElementById("main"), ...result.children);
```

## Helper Functions

### isCurrentPage

Checks if the current route exactly matches the given path, including search params:

```ts
import { isCurrentPage } from "@vanjs/router";

// true only if pathname AND search params match exactly
const isActive = isCurrentPage("/blog/post-1?page=2");
```

### isCurrentLocation

Checks if the current route is related to the given path. Returns `true` if the current pathname includes the given path or if the given path includes the current search params:

```ts
import { isCurrentLocation } from "@vanjs/router";

// matches /blog, /blog/post-1, etc.
const isRelated = isCurrentLocation("/blog");
```

## FileSystem Routing

File-system routing scans a designated folder for page components and layouts and registers routes automatically at dev server start. On any change to the folder structure, routes are re-scanned and updated via HMR.

### Directory Structure

By default, the plugin looks for routes in `src/routes`. Configure in `vite.config.ts`:

```ts
// vite.config.ts
import { defineConfig } from "vite";
import vanjs from "vite-plugin-vanjs";

export default defineConfig({
  plugins: [
    vanjs({
      routesDir: "src/routes", // (default)
      extensions: [".tsx", ".jsx", ".ts", ".js"], // (default)
      excludeRoutes: [], // (default)
      excludeRoutesProd: [], // (default)
    }),
  ],
});
```

- **routesDir** — `src/pages` and `src/routes` are preferred (most starter templates use them)
- **extensions** — limit scanned file extensions for large apps
- **excludeRoutes** — routes excluded in all environments
- **excludeRoutesProd** — routes excluded in production only

### Route Patterns

**1. Basic Routes**

```
src/routes/
├── index.ts         # / (home page)
├── about.ts         # /about
└── contact.ts       # /contact
```

**2. Nested Routes**

```
src/routes/
├── blog/
│   ├── index.ts     # /blog
│   ├── [id].ts      # /blog/:id (dynamic route)
│   └── draft.ts     # /blog/draft
└── index.ts         # /
```

**3. Layout Routes**

```
src/routes/
├── admin/
│   ├── index.ts     # /admin
│   ├── users.ts     # /admin/users
│   └── [...all].ts  # /admin/* (catch-all in /admin)
├── admin.ts         # layout for /admin/*
└── index.ts         # /
```

**4. Grouped Routes**

```
src/routes/
│── (root)/          # grouped routes with shared layout
│   ├── index.ts     # /
│   ├── about.ts     # /about
│   └── [...all].ts  # /* (catch-all)
└── (root).ts        # layout for grouped routes
```

**5. Dynamic Routes**

```
src/routes/
├── blog/
│   ├── [id].ts           # /blog/:id
│   └── [...all].ts       # /blog/* (catch-all)
└── users/
    └── [userId]/
        └── [postId].ts   # /users/:userId/:postId
```
