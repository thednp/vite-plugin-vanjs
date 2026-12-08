# Hydration

The **vite-plugin-vanjs** plugin enhances VanJS's hydration capabilities. As explained in [this discussion](https://github.com/vanjs-org/van/discussions/435), we needed to identify ways to improve the basic hydration in VanJS so the first page load is not affected by major layout shifts.

Hydration applies to SSR-enabled apps and attaches event listeners, state bindings, and context to server-rendered pages. It has no effect on SPA apps since there's no HTML markup to work with.

## How Hydration Works

VanJS doesn't re-render components on reactive changes, but the built-in [hydrate](https://vanjs.org/ssr#hydration) targets a single server-rendered HTMLElement and replaces it with a client-rendered one — effectively a re-render. You'd need to know in advance which elements have events or state, then create a special function to run on load. For complex apps this isn't practical.

To solve this, the plugin breaks hydration into two distinct processes:

### Initial Hydration

Consider this server-rendered HTML:

```html
<!-- Hydration Target -->
<div id="app">
  <!-- DOM Tree 1: Static Content -->
  <div class="content">
    <h1>Welcome</h1>
    <p>This is static content</p>
  </div>
  <!-- DOM Tree 2: Interactive Application -->
  <div class="interactive">
    <div class="counter">
      <button data-hk>Count: 0</button>
    </div>
  </div>
</div>
```

After hydration:

```html
<!-- Hydration Target is now ready for subsequent updates -->
<div id="app" data-h>
  <!-- data-h attribute added -->
  <!-- DOM Tree 1: Static Content - remains unchanged -->
  <div class="content">
    <h1>Welcome</h1>
    <p>This is static content</p>
  </div>

  <!-- DOM Tree 2: Interactive Application - replaced with client render -->
  <div class="interactive">
    <div class="counter">
      <button>Count: 0</button>
    </div>
  </div>
</div>
```

Notes:

- During first page load, the server-rendered target is hydrated with event listeners and reactive bindings
- The hydration target is a root element like `<div id="app" />`, not a particular button or form
- Interactive elements get a `data-hk` attribute to signal they need state, context, or events
- The `data-h` attribute tracks hydrated targets — after initial hydration, all targets have it
- A structural diffing algorithm matches client-rendered DOM against server-rendered DOM:
  - `significantChildren` filters empty text nodes (SSR omits them, client creates `Text("")`)
  - `nodesPairable` compares nodes by type + tag + id + className + text content
  - `adoptNode` walks static subtrees recursively, replacing only keyed (`data-hk`) and text nodes
  - Structural divergence replaces the whole subtree with the fresh client render
- `stripHydrationKeys` removes `data-hk` attributes after each hydration pass so subsequent renders are born keyless
- The state of metadata tags is also initialized in this phase

### Subsequent Updates

After navigating to `/about`, the HTML becomes:

```html
<!-- Hydration Target is fully refreshed -->
<div id="app" data-h>
  <!-- DOM Tree 1: Updated Content -->
  <div class="content">
    <h1>About</h1>
    <p>Our story..</p>
  </div>

  <!-- DOM Tree 2: New Content -->
  <div class="related">
    <h2>More sources</h2>
    <p>Source 1</p>
    <p>Source 2</p>
  </div>
</div>
```

Notes:

- After initial hydration, updates replace children directly with no diffing — VanJS's own way
- The `data-h` attribute distinguishes initial vs subsequent hydrations
- New meta tags from new pages override existing ones

### Special Head Handling

1. **First Hydration**
   - Preserves existing head content to prevent FOUC
   - Marks the head as hydrated with `data-h`
   - Subsequent hydrations update tags based on key matching

2. **Subsequent Hydrations**
   - All tags processed uniformly using key-based matching
   - Matching tags replaced, new tags appended
   - Styles and scripts should be imported via page/component imports (e.g., `import "./path-to.css"`) rather than head tags

### Async Content

The plugin is **async-first** — the hydration system supports loading route data, then hydrating the page with the provided data.

## Technical Details

### Proxy Handlers

The plugin creates proxies for both server and client environments:

```ts
// server-side component with event
import van from "@vanjs/van";

function Button() {
  const { button } = van.tags;
  // the proxy automatically adds data-hk
  return button({ onclick: () => console.log("click") }, "Click me");
}
```

The `<button />` is eligible for hydration and covered by the proxy to receive the `data-hk` attribute.

### Manual data-hk

In some cases you add the `data-hk` attribute yourself:

```ts
function PureButton() {
  const button = van.tags.button(
    {
      "data-hk": "", // manual attribute for DOM events
    },
    "Click me",
  );

  // first hydration only — prevents duplicate event listeners
  if (typeof window !== "undefined") {
    button.addEventListener("click", () => console.log("click"));
  }

  return button;
}
```

In [other cases](https://github.com/thednp/vite-plugin-vanjs/issues/2) where `van.derive` effects apply but no element is eligible for `data-hk`, you must add it manually — there's no other way to know what a DOM tree contains and how it behaves.

### Key Implementation Details

- Proxies wrap both `mini-van-plate` (server) and `vanjs-core` (client)
- `data-hk` is automatically added to elements with event handlers, state bindings, or context dependencies
- `needsHydration()` checks props for `on*` events and `State` objects (including nested `style` state)
- After initial hydration completes, `markHydrationComplete()` prevents `needsHydration()` from firing on freshly rendered client nodes
- Hydration can be enforced by adding `data-hk` where needed
- Generally not a good idea to attach events or state to hydration targets directly
