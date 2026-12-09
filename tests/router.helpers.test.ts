// @vitest-environment happy-dom
import { expect, test, describe, beforeEach } from "vite-plus/test";
import van from "@vanjs/van";
import {
  executeLifecycle,
  executeModule,
  getCacheKey,
  getValue,
  isLazyComponent,
  matchRoute,
  resolveChildren,
  routerState,
  routes,
  setRouterState,
  lazy,
} from "@vanjs/router";

describe(`Test router helpers`, () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    document.head.innerHTML = "";
  });

  test(`Test getValue`, () => {
    expect(getValue("/plain")).to.equal("/plain");
    expect(getValue(() => "/from-function")).to.equal("/from-function");
    expect(getValue(van.state("/from-state"))).to.equal("/from-state");
  });

  test(`Test isLazyComponent`, () => {
    expect(isLazyComponent(null)).to.equal(false);
    expect(isLazyComponent({})).to.equal(false);
    expect(isLazyComponent(() => {})).to.equal(false);
    expect(isLazyComponent(async () => ({}))).to.equal(true);
  });

  test(`Test getCacheKey`, () => {
    // params without a search string
    setRouterState("/cache-key", "", { someParam: "1" });
    expect(getCacheKey()).to.equal(`{"someParam":"1"}`);

    // params together with a search string
    setRouterState("/cache-key?query=1", "", { someParam: "1" });
    expect(getCacheKey()).to.equal(`{"someParam":"1"}&query=1`);

    // search string only
    setRouterState("/cache-key?query=1");
    expect(getCacheKey()).to.equal("query=1");

    // empty state
    setRouterState("/cache-key");
    expect(getCacheKey()).to.equal("");
  });

  test(`Test resolveChildren`, () => {
    const { div, h1, span } = van.tags;

    // an array of nodes
    expect(resolveChildren([div("one"), div("two")])).to.have.length(2);

    // a single element
    const element = div(h1("title"), div("child"));
    expect(resolveChildren(element)).to.have.length(2);

    // a component module
    expect(resolveChildren({ component: () => div(span("module")) })).to.have.length(1);

    // a module with a non function component
    expect(resolveChildren({ component: element })).to.have.length(2);
  });

  test(`Test executeModule loading guard`, async () => {
    const { div, main, span } = van.tags;
    const wrapper = main();
    const route = {
      path: "/loader",
      component: () =>
        Promise.resolve({
          component: () => div(span("loaded")),
        }),
    };

    const pending = executeModule(route, wrapper);
    // the second call is skipped while the first one is in progress
    const skipped = await executeModule(route, wrapper);

    expect(skipped).toBeUndefined();
    await pending;

    expect(routerState.loading).to.equal(false);
    expect(wrapper.innerHTML).to.contain("loaded");
  });

  test(`Test lazy resolves module.component when no default or Page`, async () => {
    const { div, h1 } = van.tags;
    const leafFn = () => div(h1("Leaf"));
    const layoutFn = (props: any) => div(props?.children);

    const importFn = lazy(async () => ({
      component: () => layoutFn({ children: leafFn() }),
      layouts: [{ path: "/layout/test", component: layoutFn }],
      leaf: leafFn,
      route: {},
    }));

    const mod = await importFn();
    expect(mod.component).to.be.a("function");
    expect(mod.layouts).to.have.length(1);
    expect(mod.leaf).to.equal(leafFn);
  });

  test(`Test matchRoute exact match yields empty params`, () => {
    routes.length = 0;
    routes.push({ path: "/exact", component: () => ({}) });
    const match = matchRoute("/exact");
    expect(match).to.not.equal(null);
    expect(match?.params).to.deep.equal({});
    routes.length = 0;
  });

  test(`Test matchRoute nested wildcard captures remaining segments`, () => {
    routes.length = 0;
    routes.push({ path: "/admin/*", component: () => ({}) });
    const match = matchRoute("/admin/articles");
    expect(match).to.not.equal(null);
    expect(match?.params).to.deep.equal({ "*": "articles" });

    const deep = matchRoute("/admin/articles/2026/deep");
    expect(deep).to.not.equal(null);
    expect(deep?.params).to.deep.equal({ "*": "articles/2026/deep" });

    // the base path alone does not match the wildcard
    expect(matchRoute("/admin")?.path).to.not.equal("/admin/*");
    routes.length = 0;
  });

  test(`Test matchRoute root catch-all yields undefined params`, () => {
    routes.length = 0;
    routes.push({ path: "*", component: () => ({}) });
    const match = matchRoute("/nowhere/at/all");
    expect(match).to.not.equal(null);
    expect(match?.path).to.equal("*");
    expect(match?.params).to.equal(undefined);
    routes.length = 0;
  });

  test(`Test executeLifecycle cache hit skips load`, async () => {
    const { dataCache } = await import("@vanjs/router");
    dataCache.clear();
    setRouterState("/cached-page");
    dataCache.set("/cached-page", "", {
      data: "cached",
      status: "success",
      error: null,
      timestamp: Date.now(),
    });

    let loadCalls = 0;
    const ok = await executeLifecycle({
      path: "/cached-page",
      component: async () => ({}),
      load: async () => {
        loadCalls++;
        return "fresh";
      },
    } as any);

    expect(ok).to.equal(true);
    expect(loadCalls).to.equal(0);
    expect(dataCache.get("/cached-page", "")?.data).to.equal("cached");
    dataCache.clear();
  });
});
