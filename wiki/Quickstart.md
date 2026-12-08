# Quick Start

> **Requires Vite 8+** (Rolldown-based). Install Vite 8 or use [Vite+](https://viteplus.dev) which bundles it.

## Installation

1. Install the plugin:

```bash
npm install vite-plugin-vanjs@latest
```

```bash
pnpm add vite-plugin-vanjs@latest
```

```bash
bun add vite-plugin-vanjs@latest
```

```bash
vp add vite-plugin-vanjs@latest
```

2. To add TypeScript support, edit your `src/vite-env.d.ts` (or any global types you have set in your app):

```ts
/// <reference types="vite/client" />
/// <reference types="vite-plugin-vanjs" />
```

## Configuration

Update your `vite.config.ts` file:

```ts
// vite.config.ts
import { defineConfig } from "vite";
import vanjs from "vite-plugin-vanjs";

export default defineConfig({
  plugins: [
    vanjs(),
    // ..other plugins
  ],
});
```

> With [Vite+](https://viteplus.dev), use `import { defineConfig } from "vite-plus"` instead.

Additional parameters can be used to configure the [file system routing](./Routing.md#filesystem-routing).

## Usage

Let's create a basic SPA (Single Page Application):

1. Start from a starter HTML template in your project root `/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>VanJS App</title>
  </head>
  <body>
    <main id="app"></main>
    <script type="module" src="/src/app.ts"></script>
  </body>
</html>
```

> Tip: modify the markup to your needs, you might want to set metatags and other static assets.

2. Create a basic app:

```ts
// src/app.ts
import van from "vanjs-core";

export const App = () => {
  const { div, h1, p } = van.tags;
  return div(
    h1("Hello VanJS!"),
    p({ class: "read-the-docs" }, "Click on the VanJS logo to learn more"),
  );
};

const root = document.getElementById("app") as HTMLElement;
van.add(root, App());
```

## Other Resources

- [Tutorial](https://vanjs.org/tutorial) — the official VanJS tutorial
- [create-vanjs](https://www.npmjs.com/package/create-vanjs) — a tool to kickstart your VanJS projects from various Vite starter templates
- [Vite+](https://viteplus.dev) — the unified toolchain (Vite 8 + Rolldown + Vitest + Oxlint + Oxfmt)
- [Routing](./Routing.md) — to help you get started with routing
- [Metadata](./Metadata.md) — to help you manage your app meta tags
- [JSX](./JSX.md) — to guide you on how to enable JSX transformation
