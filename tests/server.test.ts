// @vitest-environment node
import process from "node:process";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const toAbsolute = (p: string) => resolve(__dirname, p);

import { expect, test, describe, vi, afterEach } from "vite-plus/test";
import { Head, Title, Meta, Link, resetHeadTags } from "@vanjs/meta";
import van from "@vanjs/van";
import vanX from "@vanjs/vanX";
import { type Element as VanElement } from "mini-van-plate/van-plate";
import vanjs from "../plugin/index.mjs";
import { renderToString, renderPreloadLinks, getDataPreload } from "@vanjs/server";
import {
  Router,
  Route,
  lazy,
  setRouterState,
  routerState,
  fixRouteUrl,
  routes,
  dataCache,
  executeModule,
} from "@vanjs/router";
import type { UserConfig } from "vite";
import { mockPluginContext } from "./fixtures/mock.ts";

// Mock Vite's internals
vi.mock("vite", () => ({
  transformWithOxc: vi.fn().mockImplementation((code) =>
    Promise.resolve({
      code, // return the same code that was passed
      map: `[{"file": "./file.ts"}]`,
    }),
  ),
  transformWithEsbuild: vi.fn().mockImplementation(async (code) => {
    return Promise.resolve({
      code, // return the same code that was passed
      map: [{ file: "./file.ts" }],
    });
  }),
}));

describe(`Test SSR`, () => {
  afterEach(async () => {
    process.env.NODE_ENV = "test";
  });

  test(`Test meta tags`, async () => {
    resetHeadTags();
    const defaultHead = () => [
      Title("Sample title"),
      Meta({ name: "description", content: "Sample description" }),
      Link({ href: "/some-url.css" }),
    ];
    // const App = () => initHead();
    defaultHead();
    // const headTags = Head();
    const allTags = await renderToString(Head());

    expect(allTags).to.contain("<title>Sample title</title>");
    expect(allTags).to.contain('<meta name="description" content="Sample description">');
    expect(allTags).to.contain('<link href="/some-url.css">');
    expect(await renderToString(true)).to.equal("true");
    expect(await renderToString(1)).to.equal("1");
    expect(await renderToString({ van: "" })).to.equal("");
    expect(await renderToString(new Promise<string>((res) => res("hi")))).to.equal("hi");
  });

  test("Test prerendering assets", async () => {
    const manifest = {
      "src/van.js": ["/src/van.js"],
      "src/pages/layout.js": [],
      "src/pages/home.js": ["src/pages/layout.js"],
      "setup/van.mjs": ["/src/setup/van.js"],
      "src/app.css": ["/assets/app.css"],
      "src/app.ts": ["/src/app.js"],
      "assets/img.gif": ["/assets/img.gif"],
      "assets/img.png": ["/assets/img.png"],
      "assets/img.jpg": ["/assets/img.jpg"],
      "assets/img.jpeg": ["/assets/img.jpeg"],
      "assets/webp.webp": ["/assets/webp.webp"],
      "fancy/src/app.ts": ["src/app.js"],
      "src/assets/Mona-sans.woff": ["/assets/mona-sans.woff"],
      "src/assets/Mona-sans-2.woff2": ["/assets/mona-sans-2.woff2"],
    };
    const markup = renderPreloadLinks(Object.keys(manifest), manifest);
    // console.log({markup})

    expect(markup).to.contain('<link rel="stylesheet" href="/assets/app.css" crossorigin>');
    expect(markup).to.contain('<link rel="modulepreload" href="/src/van.js" crossorigin>');
    expect(markup).to.contain('<link rel="modulepreload" href="/src/setup/van.js" crossorigin>');
    expect(markup).to.contain('<link rel="modulepreload" href="/src/app.js" crossorigin>');
    expect(markup).to.contain(
      '<link rel="preload" href="/assets/img.gif" as="image" type="image/gif" crossorigin>',
    );
    expect(markup).to.contain(
      '<link rel="preload" href="/assets/img.png" as="image" type="image/png" crossorigin>',
    );
    expect(markup).to.contain(
      '<link rel="preload" href="/assets/img.jpg" as="image" type="image/jpeg" crossorigin>',
    );
    expect(markup).to.contain(
      '<link rel="preload" href="/assets/img.jpeg" as="image" type="image/jpeg" crossorigin>',
    );
    expect(markup).to.contain(
      '<link rel="preload" href="/assets/webp.webp" as="image" type="image/webp" crossorigin>',
    );
    expect(markup).to.contain(
      '<link rel="preload" href="/assets/mona-sans.woff" as="font" type="font/woff" crossorigin>',
    );
    expect(markup).to.contain(
      '<link rel="preload" href="/assets/mona-sans-2.woff2" as="font" type="font/woff2" crossorigin>',
    );

    const mini = {
      "src/van.txt": ["/src/van.txt"],
    };
    const mk = renderPreloadLinks(Object.keys(mini), mini);
    expect(mk).to.equal("");
  });

  test("Test setup", async () => {
    const { reactive } = vanX;
    const { div, a } = van.tags;
    const classString = van.state("sample-class");
    const { svg, path } = van.tags("http://www.w3.org/2000/svg");
    const obj = { a: 1, b: 2 };
    const Div = div("Sample div") as unknown as VanElement;
    const Anchor = a(
      { href: "/contact", onclick: () => console.log("clicked") },
      "Click me",
    ) as unknown as VanElement;
    const Anchor1 = a(
      { href: "/contact", class: classString },
      "Click me",
    ) as unknown as VanElement;
    const Icon = svg(
      {
        xmlns: "http://www.w3.org/2000/svg",
        viewBox: "0 0 24 24",
        fill: "none",
        width: "32",
        height: "32",
        stroke: "currentColor",
        "stroke-width": "1",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        class: "text-stone-500 mb-4",
      },
      path({ d: "M5 12h14" }),
      path({ d: "m12 5 7 7-7 7" }),
    ) as unknown as VanElement;

    expect(reactive(obj).a).to.equal(1);
    expect(reactive(obj).b).to.equal(2);
    // expect((vanX as typeof vanX & { default: typeof vanX}).default).toBeDefined();
    expect(vanX).toBeDefined();

    expect(Div.render()).toContain("Sample div");
    expect(Anchor.render()).not.toContain("onclick");
    expect(Anchor.render()).toContain("data-hk");
    expect(Anchor1.render()).toContain("class");
    expect(Anchor1.render()).toContain("data-hk");
    expect(Icon.render()).toContain("http://www.w3.org/2000/svg");
  });

  test("Test plugin", async () => {
    const plugin = vanjs({
      routesDir: "tests/routes",
    });
    const config = (await (plugin?.config as any)()) as UserConfig;

    // expect(typeof plugin.config()?.resolve?.alias["@vanjs/setup"]).to.not.equal('undefined');
    expect(plugin).toEqual(
      expect.objectContaining({
        name: "vanjs",
        enforce: "pre",
        config: expect.any(Function),
        configResolved: expect.any(Function),
        configureServer: expect.any(Function),
        resolveId: expect.any(Function),
        load: expect.any(Function),
      }),
    );

    // coverage
    await (plugin.configResolved as any)({ mode: "test", root: toAbsolute("..") });
    // virtual:module
    expect(
      await (plugin.resolveId as any)("virtual:@vanjs/routes", undefined, { ssr: false }),
    ).toEqual("\0virtual:@vanjs/routes");
    // resolve modules development
    process.env.NODE_ENV = "development";
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/setup"], undefined, {
        ssr: true,
      }),
    ).toEqual(toAbsolute("../setup/index-ssr.mjs"));
    // expect((plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/setup"], undefined, { ssr: false })).toEqual(toAbsolute('../setup/index-debug.mjs'));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/van"], undefined, {
        ssr: true,
      }),
    ).toEqual(toAbsolute("../setup/van-ssr.mjs"));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/van"], undefined, {
        ssr: false,
      }),
    ).toEqual(toAbsolute("../setup/van-debug.mjs"));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/vanX"], undefined, {
        ssr: true,
      }),
    ).toEqual(toAbsolute("../setup/vanX-ssr.mjs"));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/vanX"], undefined, {
        ssr: false,
      }),
    ).toEqual(toAbsolute("../setup/vanX.mjs"));

    // resolve modules production
    process.env.NODE_ENV = "production";
    // plugin.configResolved({ mode: "production", root: toAbsolute("..") } as any);
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/setup"], undefined, {
        ssr: true,
      }),
    ).toEqual(toAbsolute("../setup/index-ssr.mjs"));
    // expect((plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/setup"], undefined, { ssr: false })).toEqual(toAbsolute('../setup/index.mjs'));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/van"], undefined, {
        ssr: true,
      }),
    ).toEqual(toAbsolute("../setup/van-ssr.mjs"));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/van"], undefined, {
        ssr: false,
      }),
    ).toEqual(toAbsolute("../setup/van.mjs"));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/vanX"], undefined, {
        ssr: true,
      }),
    ).toEqual(toAbsolute("../setup/vanX-ssr.mjs"));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/vanX"], undefined, {
        ssr: false,
      }),
    ).toEqual(toAbsolute("../setup/vanX.mjs"));

    // resolve modules test
    process.env.NODE_ENV = "test";
    // plugin.configResolved({ mode: "test", root: toAbsolute("..") } as any);
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/setup"], undefined, {
        ssr: true,
      }),
    ).toEqual(toAbsolute("../setup/index-ssr.mjs"));
    // expect((plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/setup"], undefined, { ssr: false })).toEqual(toAbsolute('../setup/index.mjs'));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/van"], undefined, {
        ssr: true,
      }),
    ).toEqual(toAbsolute("../setup/van-ssr.mjs"));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/van"], undefined, {
        ssr: false,
      }),
    ).toEqual(toAbsolute("../setup/van.mjs"));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/vanX"], undefined, {
        ssr: true,
      }),
    ).toEqual(toAbsolute("../setup/vanX-ssr.mjs"));
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/vanX"], undefined, {
        ssr: false,
      }),
    ).toEqual(toAbsolute("../setup/vanX.mjs"));

    // edge cases
    expect(
      (plugin.resolveId as any)("vanjs-core", "/vite-plugin-vanjs/jsx/jsx.mjs", { ssr: false }),
    ).toEqual(toAbsolute("../setup/van.mjs"));
    expect((plugin.resolveId as any)("src/van.js", "/src/van.debug.js", { ssr: false })).toEqual(
      toAbsolute("../setup/van.mjs"),
    );
    expect(
      (plugin.resolveId as any)("src/some-plugin-dont-exist", "another-importer", { ssr: true }),
    ).toEqual(null);

    // test aliases
    expect(
      (plugin.resolveId as any)((config.resolve?.alias as any)["@vanjs/setup"], "/setup/index", {
        ssr: true,
      }),
    ).toEqual(toAbsolute("../setup/index-ssr.mjs"));
    expect(
      (plugin.resolveId as any)(
        (config.resolve?.alias as any)["@vanjs/setup"],
        toAbsolute("../setup/index"),
        { ssr: false },
      ),
    ).toEqual(toAbsolute("../setup/index.mjs"));
    expect(
      (plugin.resolveId as any)(
        (config.resolve?.alias as any)["@vanjs/van"],
        toAbsolute("../setup/van-ssr.mjs"),
        { ssr: true },
      ),
    ).toEqual(toAbsolute("../setup/van-ssr.mjs"));
    expect(
      (plugin.resolveId as any)(
        (config.resolve?.alias as any)["@vanjs/van"],
        toAbsolute("../setup/van.mjs"),
        { ssr: false },
      ),
    ).toEqual(toAbsolute("../setup/van.mjs"));
    expect(
      (plugin.resolveId as any)(
        (config.resolve?.alias as any)["@vanjs/vanX"],
        toAbsolute("../setup/vanX-ssr.mjs"),
        { ssr: true },
      ),
    ).toEqual(toAbsolute("../setup/vanX-ssr.mjs"));
    expect(
      (plugin.resolveId as any)(
        (config.resolve?.alias as any)["@vanjs/vanX"],
        toAbsolute("../setup/vanX.mjs"),
        { ssr: false },
      ),
    ).toEqual(toAbsolute("../setup/vanX.mjs"));
    expect(
      (plugin.resolveId as any)(
        (config.resolve?.alias as any)["@vanjs/vanX"],
        "/some-coverage-case",
        { ssr: false },
      ),
    ).toEqual(toAbsolute("../setup/vanX.mjs"));
    expect(
      (plugin.resolveId as any)(
        (config.resolve?.alias as any)["@vanjs/vanX"],
        "/some-coverage-case",
        { ssr: true },
      ),
    ).toEqual(toAbsolute("../setup/vanX-ssr.mjs"));
    expect(
      (plugin.resolveId as any)(
        (config.resolve?.alias as any)["@vanjs/vanX"],
        toAbsolute("../setup/vanX"),
        { ssr: true },
      ),
    ).toEqual(toAbsolute("../setup/vanX-ssr.mjs"));
    expect(
      (plugin.resolveId as any)(
        (config.resolve?.alias as any)["@vanjs/vanX"],
        toAbsolute("../setup/vanX"),
        { ssr: false },
      ),
    ).toEqual(toAbsolute("../setup/vanX.mjs"));

    expect(config).toEqual({
      optimizeDeps: {
        noDiscovery: true,
        include: ["vanjs-core", "vanjs-ext", "mini-van-plate"],
      },
      ssr: {
        noExternal: ["vanjs-*", "*-vanjs", "@vanjs/*"],
      },
      resolve: {
        alias: {
          "@vanjs/setup": expect.any(String),
          "@vanjs/van": expect.any(String),
          "@vanjs/vanX": expect.any(String),
          "@vanjs/client": expect.any(String),
          "@vanjs/server": expect.any(String),
          "@vanjs/meta": expect.any(String),
          "@vanjs/router": expect.any(String),
          "@vanjs/jsx": expect.any(String),
        },
      },
      oxc: {
        include: /\.(jsx?|tsx?)$/,
        jsx: {
          runtime: "preserve", // Options: 'automatic', 'classic', 'preserve'
          importSource: "@vanjs/jsx", // Default import source
        },
      },
    });
  });

  test("Test filesystem router vite 8", async () => {
    const plugin1 = vanjs({ routesDir: "tests/routes" });
    (plugin1.configResolved as any)({ mode: "development", root: toAbsolute("..") } as any);
    expect(
      (await (plugin1.load as any)("\0virtual:@vanjs/routes", { ssr: true }))?.code.length,
    ).toBeGreaterThan(0);
    expect(routes.length).toEqual(7);
    routes.length = 0;
    const plugin2 = vanjs({ routesDir: "tests/not-exist" });
    (plugin2.configResolved as any)({ mode: "development", root: toAbsolute("..") } as any);
    expect(await (plugin2.load as any)("\0virtual:@vanjs/routes", { ssr: false })).toEqual({
      code: "",
      map: null,
    });
    expect(routes.length).toEqual(0);
    const plugin3 = vanjs({ routesDir: "tests/routes/empty" });
    (plugin3.configResolved as any)({ mode: "development", root: toAbsolute("..") } as any);
    expect(await (plugin2.load as any)("\0virtual:@vanjs/routes", { ssr: false })).toEqual({
      code: "",
      map: null,
    });
    const plugin4 = vanjs();
    expect(await (plugin4.load as any)("not-exist", { ssr: false })).toBeNull();
  });

  test("Test filesystem router exclude routes", async () => {
    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    const plugin1 = vanjs({ routesDir: "tests/routes", excludeRoutes: ["/admin"] });
    (plugin1.configResolved as any)({ mode: "production", root: toAbsolute("..") } as any);

    const result1 = await (plugin1.load as any)("\0virtual:@vanjs/routes", { ssr: true });
    // console.log({ result })

    expect(result1?.code.length).toBeGreaterThan(0);
    expect(result1?.code).to.not.contain("/admin");

    const plugin2 = vanjs({ routesDir: "tests/routes", excludeRoutesProd: ["/admin"] });
    (plugin2.configResolved as any)({ mode: "production", root: toAbsolute("..") } as any);

    const result2 = await (plugin2.load as any)("\0virtual:@vanjs/routes", { ssr: true });
    // console.log({ result })

    expect(result2?.code.length).toBeGreaterThan(0);
    expect(result2?.code).to.not.contain("/admin");
    process.env.NODE_ENV = originalNodeEnv;
  });

  test("Should set up file watchers correctly", () => {
    const plugin = vanjs();

    // Store handlers in an object
    const handlers: Record<string, (file: string) => void> = {};

    const mockServer = {
      watcher: {
        add: vi.fn(),
        on: vi.fn().mockImplementation((event: string, handler: (file: string) => void) => {
          // Store the handler when it's registered
          handlers[event] = handler;
        }),
      },
      moduleGraph: {
        getModuleById: vi.fn(() => ({
          // mock module if needed
        })),
        invalidateModule: vi.fn(),
      },
      ws: {
        send: vi.fn(),
      },
    };

    // Initialize plugin with config
    (plugin.configResolved as any)({
      root: "/mock/root",
      mode: "development",
    } as any);

    // Set up server
    (plugin.configureServer as any)(mockServer as any);

    // Verify watcher was set up
    expect(mockServer.watcher.add).toHaveBeenCalledWith(join("/mock/root", "src/routes"));
    expect(mockServer.watcher.on).toHaveBeenCalledWith("add", expect.any(Function));
    expect(mockServer.watcher.on).toHaveBeenCalledWith("change", expect.any(Function));
    expect(mockServer.watcher.on).toHaveBeenCalledWith("unlink", expect.any(Function));

    // Now we can trigger events using the stored handlers
    handlers.add("/mock/root/src/routes/new-page.tsx");

    // Verify the handler triggered appropriate actions
    expect(mockServer.moduleGraph.getModuleById).toHaveBeenCalled();
    expect(mockServer.ws.send).toHaveBeenCalledWith({ type: "full-reload" });

    // Test other events
    handlers.change("/mock/root/src/routes/existing-page.tsx");
    handlers.unlink("/mock/root/src/routes/deleted-page.tsx");
  });

  test("Test router", async () => {
    // reset routes from file-system router
    routes.length = 0;
    Route({
      path: "/",
      component: () => {
        const { div, h1 } = van.tags;
        return div(h1("Hello VanJS!"));
      },
    });
    Route({
      path: "*",
      component: () => {
        const { div, h1 } = van.tags;
        return div(h1("Not found!"));
      },
    });
    Route({
      path: "/test",
      component: lazy(() => import("./routes/(root)/index.ts")),
    });

    Route({
      path: "/test/:someParam",
      component: lazy(() => import("./routes/(root)/index.ts")),
    });

    // set router state
    setRouterState("/test");

    await new Promise((res) => setTimeout(res, 17));
    expect(routerState.pathname).to.equal("/test");
    expect(routerState.searchParams.toString()).to.equal("");
    expect(routerState.params).to.deep.equal({});

    await new Promise((res) => setTimeout(res, 17));
    let html = await renderToString(Router());
    expect(html).to.contain("Hello VanJS!");

    // set router state
    setRouterState("/not-there");

    await new Promise((res) => setTimeout(res, 17));
    expect(routerState.pathname).to.equal("/not-there");
    expect(routerState.searchParams.toString()).to.equal("");
    expect(routerState.params).to.deep.equal({});

    await new Promise((res) => setTimeout(res, 17));
    html = await renderToString(Router());
    expect(html).to.contain("Not found");

    // set router state
    setRouterState("/test/1?query=1", undefined, { someParam: "1" });

    await new Promise((res) => setTimeout(res, 17));
    expect(routerState.pathname).to.equal("/test/1");
    expect(routerState.searchParams.toString()).to.equal("query=1");
    expect(routerState.params).to.deep.equal({ someParam: "1" });

    await new Promise((res) => setTimeout(res, 17));
    html = await renderToString(Router());
    expect(html).to.contain("Hello VanJS!");

    expect(fixRouteUrl("")).toEqual("/");
    expect(fixRouteUrl("test")).toEqual("/test");
  });

  test("Test concurrent server renders", async () => {
    routes.length = 0;
    Route({
      path: "/slow",
      component: lazy(async () => {
        await new Promise((res) => setTimeout(res, 20));
        return {
          Page: () => {
            const { div } = van.tags;
            return div("Slow page");
          },
        };
      }),
    });

    setRouterState("/slow");
    await new Promise((res) => setTimeout(res, 17));

    // Overlapping renders share the routerState singleton; the second
    // one must still render instead of bailing out with `undefined`.
    const [html1, html2] = await Promise.all([renderToString(Router()), renderToString(Router())]);
    expect(html1).to.contain("Slow page");
    expect(html2).to.contain("Slow page");
  });

  test("Test routerState _oldVal read and write on server", async () => {
    routerState._oldVal.loading = true;
    expect(routerState._oldVal.loading).to.equal(true);
    routerState._oldVal.loading = false;
    expect(routerState._oldVal.loading).to.equal(false);
    expect(routerState._oldVal.pathname).to.equal(routerState.pathname);
  });

  test("Test executeModule directly on server", async () => {
    routes.length = 0;
    Route({
      path: "/srv-mod",
      component: lazy(() => import("./routes/(root)/index.ts")),
    });

    setRouterState("/srv-mod");
    await new Promise((res) => setTimeout(res, 17));

    const route = routes.find((r) => r.path === "/srv-mod");
    const wrapper = van.tags.main({});
    const result = await executeModule(route!, wrapper, true);
    const html = await renderToString(result);
    expect(html).to.contain("Hello VanJS!");
  });

  test("testing dataCache and getDataPreload", async () => {
    dataCache.clear();

    expect(getDataPreload()).to.equal("");
    dataCache.set("/", "", {
      data: "This is data",
      error: null,
      timestamp: Date.now(),
    });

    expect(getDataPreload()).to.contain(`<script id="data-cache">`);
    expect(getDataPreload()).to.contain(`window.__DATA_CACHE={"/":{"":{"data":"This is data"`);
  });

  test("getDataPreload escapes script-breaking characters (XSS)", async () => {
    dataCache.clear();
    dataCache.set("/", "", {
      data: { bio: "</script><script>alert(1)</script>", amp: "a&b", sep: "  " },
      status: "success",
      error: null,
      timestamp: Date.now(),
    });

    const html = getDataPreload();
    expect(html).to.not.include("</script><script>alert(1)");
    expect(html).to.include("\\u003c/script\\u003e");
    expect(html).to.include("\\u0026");
    expect(html).to.include("\\u2028\\u2029");

    const prefix = "window.__DATA_CACHE=";
    const json = html.slice(html.indexOf(prefix) + prefix.length, html.lastIndexOf(";</script>"));
    const parsed = JSON.parse(json);
    expect(parsed["/"][""].data.bio).to.equal("</script><script>alert(1)</script>");
    expect(parsed["/"][""].data.amp).to.equal("a&b");
    expect(parsed["/"][""].status).to.equal("success");
  });

  test("setRouterState resets head tags per SSR request", async () => {
    resetHeadTags();
    Title("Page A Title");
    Meta({ name: "description", content: "Page A description" });
    const headA = await renderToString(Head());
    expect(headA).to.contain("Page A Title");

    setRouterState("/page-b");
    Title("Page B Title");
    const headB = await renderToString(Head());
    expect(headB).to.contain("Page B Title");
    expect(headB).to.not.contain("Page A Title");
    expect(headB).to.not.contain("Page A description");
  });

  test("Style adds a style tag to the head", async () => {
    const { Style } = await import("@vanjs/meta");
    resetHeadTags();
    Style({ id: "theme" }, "body{color:red}");
    const head = await renderToString(Head());
    expect(head).to.contain("<style");
    expect(head).to.contain("body{color:red}");
  });

  test("executeLifecycle records load errors in dataCache", async () => {
    const { executeLifecycle } = await import("@vanjs/router");
    dataCache.clear();
    setRouterState("/broken");
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const ok = await executeLifecycle({
      path: "/broken",
      component: async () => ({}),
      load: async () => {
        throw new Error("boom");
      },
    } as any);
    expect(ok).to.equal(false);
    expect(dataCache.get("/broken", "")?.status).to.equal("error");
    expect(dataCache.get("/broken", "")?.error?.message).to.equal("boom");

    setRouterState("/broken-string");
    await executeLifecycle({
      path: "/broken-string",
      component: async () => ({}),
      load: async () => {
        throw "string failure";
      },
    } as any);
    expect(dataCache.get("/broken-string", "")?.error?.message).to.equal("string failure");
    consoleSpy.mockRestore();
  });

  test("executeLifecycle caches successful load on server", async () => {
    const { executeLifecycle } = await import("@vanjs/router");
    dataCache.clear();
    setRouterState("/ok-page");

    const ok = await executeLifecycle({
      path: "/ok-page",
      component: async () => ({}),
      preload: async () => {},
      load: async () => ({ hello: "world" }),
    } as any);
    expect(ok).to.equal(true);

    const entry = dataCache.get("/ok-page", "");
    expect(entry?.status).to.equal("success");
    expect(entry?.data).to.deep.equal({ hello: "world" });
    expect(entry?.error).to.equal(null);
  });

  test("fileToRoute only strips the exact index filename", async () => {
    const { fileToRoute } = await import("@vanjs/server");
    expect(fileToRoute("/app/src/routes/reindex.tsx", "/app/src/routes")).to.equal("/reindex");
    expect(fileToRoute("/app/src/routes/index.tsx", "/app/src/routes")).to.equal("/");
    expect(fileToRoute("/app/src/routes/blog/index.ts", "/app/src/routes")).to.equal("/blog");
  });
});
