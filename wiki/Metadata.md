# Metadata

The **vite-plugin-vanjs** plugin provides metadata management via the exported `@vanjs/meta` module. It works with both SSR and CSR.

Setup order matters:

1. Define a set of default tags for pages without their own metadata
2. On individual pages, define tags that override both existing and default tags

## App Global Tags

```ts
import van from "vanjs-core";
import { Title, Link, Meta, Style, Script } from "@vanjs/meta";

function App() {
  const { div, h1, p } = van.tags;

  // default tags — used on pages where no tags are set
  Title("VanJS + Vite App");
  Meta({ name: "description", content: "Sample app description" });
  Meta({ property: "og:description", content: "Some open graph description for your app" });
  Link({ href: "path-to/your-font.woff", rel: "preload", as: "font", type: "font/woff" });

  return div(h1("Hello VanJS!"), p("Sample paragraph."));
}

// render or hydrate the app
van.add(document.body, App());
```

> **Important**
>
> - Don't use `Link()` for stylesheets — import `.css` files in your pages/components directly and let Vite handle them. `Link()` is for preloading assets (`.css`, `.js`, `.woff`, images)
> - Don't use `Script()` for `.js` files. `Script()` is meant for `<script type="application/ld+json">` tags for SEO

## Page Tags

When using the [router](./Routing.md), page tags look like this:

```ts
// src/routes/about.ts
import van from "vanjs-core";
import { Title, Meta } from "@vanjs/meta";

export function Page() {
  const { div, h1, p } = van.tags;
  // override default metadata for this page
  Title("About Us | VanJS + Vite App");
  Meta({ name: "description", content: "Learn more about VanJS" });
  Meta({
    id: "og-description",
    property: "og:description",
    content: "About VanJS and its contributors",
  });

  return div(h1("About Us"), p("The story started..."));
}
```

## Remove Tags

To remove a tag for consistency (e.g., a page that doesn't need `<meta id="og-description">`):

```ts
// src/routes/not-found.ts
import van from "vanjs-core";
import { Title, Meta, removeMeta } from "@vanjs/meta";

export function Page() {
  const { div, h1, p } = van.tags;
  Title("Page not found | VanJS + Vite App");
  Meta({ name: "description", content: "Learn more about VanJS" });
  // remove by passing the exact same tag object that was added
  removeMeta(van.tags.meta({ id: "og-description" }));
  // or removeMeta("META.og-description");

  return div(h1("Not Found"), p("This page does not exist..."));
}
```

> `removeMeta()` is **client only** and expects either:
>
> - A tag object previously added via `addMeta()` (must match exactly)
> - A string key in the format `TAG_NAME.ATTRIBUTE_VALUE` (e.g., `META.og-description`)
>
> For server-side removal, conditionally avoid adding the tag in the first place.

## Notes

- `Style` and `Script` are intended for static assets (fonts, analytics, etc.)
- When JSX is enabled, the same workflow applies — no need to include meta tags in JSX markup
- When a user lands on a page without meta tags, the app global tags are used
- All metadata components don't return markup — they register or update tags
