# Isomorphism

**vite-plugin-vanjs** provides isomorphic capabilities — your code runs in both server and client environments with the appropriate modules loaded automatically.

## Module Aliases

For convenience, use these special module aliases:

- `@vanjs/van` — replaces `vanjs-core` imports
- `@vanjs/vanX` — replaces `vanjs-ext` imports

## Basic Example

```ts
// my-component.ts
import van from "@vanjs/van";

// use van as usual
const MyComponent = () => {
  return van.tags.div("Hello from VanJS!");
};
```

## Reactive Components

```ts
// my-list.ts
import van from "@vanjs/van";
import vanX from "@vanjs/vanX";

type ListItem = { text: string; done: boolean };

const MyList = () => {
  const items = vanX.reactive<ListItem[]>([]);
  const { div, button, span, a, input, del } = van.tags;
  const inputDom = input({ type: "text", placeholder: "your new item" });
  return div(
    inputDom,
    button({ onclick: () => items.push({ text: inputDom.value, done: false }) }, "Add"),
    vanX.list(div, items, ({ val: v }, deleter) =>
      div(
        input({
          type: "checkbox",
          checked: () => v.done,
          onclick: (e) => (v.done = e.target.checked),
        }),
        () => (v.done ? del : span)(v.text),
        button({ onclick: deleter }, "Remove"),
      ),
    ),
  );
};
```

## Environment Detection

The `@vanjs/setup` module provides an `isServer` property for environment-specific code:

```ts
import { isServer } from "@vanjs/setup";

if (!isServer) {
  // client-only code here
}
```

## Notes

- The plugin automatically replaces `vanjs-core` imports with `@vanjs/van`
- Similarly, `vanjs-ext` imports are replaced with `@vanjs/vanX`
- Use `isServer` from `@vanjs/setup` to conditionally execute code based on environment
- Anywhere you have **vite-plugin-vanjs** enabled, most plugins and components work isomorphically
