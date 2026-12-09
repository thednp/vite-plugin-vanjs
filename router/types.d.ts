import "./global.d.ts";
import type { Element as VElement, TagFunc as IsoTagFunc } from "mini-van-plate/van-plate";
import type {
  ChildDom,
  Primitive,
  Props,
  PropsWithKnownKeys,
  PropValueOrDerived,
  State,
} from "vanjs-core";
import type { LayoutFile } from "../plugin/types.d.ts";

type PrimitiveChild = Primitive | State<Primitive | undefined | null>;

type DOMElement<T extends keyof HTMLElementTagNameMap = "div"> =
  | SVGElement
  | HTMLElement
  | Node
  | HTMLElementTagNameMap[T];

export type VanElement = DOMElement | VElement | PrimitiveChild;
export type VanNode =
  | VanElement
  | VanElement[]
  | (() => VanElement | VanElement[])
  | null
  | undefined;

type ComponentProps<K extends keyof HTMLElementTagNameMap> = Props &
  PropsWithKnownKeys<HTMLElementTagNameMap[K]>;

export type VanComponent<
  K extends keyof HTMLElementTagNameMap = "div",
  O extends Record<string, PropValueOrDerived> | undefined = undefined,
> = {
  (
    props?: O extends object ? ComponentProps<K> & Partial<O> : ComponentProps<K>,
    ...children: ChildDom[]
  ): HTMLElementTagNameMap[K];
};

// router.mjs
export const Router: VanComponent<"main"> & JSX.Component<"main">;

// a.mjs
export const A: VanComponent<"a"> & JSX.Component<"a">;

// helpers.mjs
export const navigate: (href: string, options?: { replace?: boolean }) => void;

export const getValue: (v: unknown) => string;

/**
 * Build the data cache key for the current route, based on the
 * current route params and the current search params.
 */
export const getCacheKey: () => string;

export const isCurrentPage: (pageName: string) => boolean;

export const isCurrentLocation: (pageName: string) => boolean;

export const isLazyComponent: (component: unknown) => boolean;

export const executeLifecycle: (
  route:
    | RouteEntry
    | {
        preload?: (params?: Record<string, string>) => unknown;
        load?: (params?: Record<string, string>) => Promise<unknown>;
      }
    | null,
) => Promise<boolean>;

/**
 * Resolve a route component, execute its lifecycle methods and render
 * the resulting children into the given wrapper.
 * @param route the matched route
 * @param wrapper the element that hosts the route children
 * @param ssr when true the children are appended instead of replaced
 */
export const executeModule: (
  route: RouteEntry,
  wrapper: HTMLElement,
  ssr?: boolean,
) => Promise<HTMLElement | void>;

/**
 * Resolve the children of a component module, an element or an array of elements.
 */
export const resolveChildren: (
  module: ComponentModule | VanElement | VanElement[] | { component?: ComponentFn | VanElement },
) => VanNode[];

export const useRouteData: <T>() => T | undefined;

export const matchRoute: (path: string) => RouteEntry | null;

// extractParams.mjs
export const extractParams: (pattern: string, path: string) => Record<string, string> | null;

// routes.mjs
export type RouteEntry = {
  path: string;
  component: () => Promise<ComponentModule>;
  params?: Record<string, string>;
  preload?: (params?: Record<string, string>) => unknown;
  load?: (params?: Record<string, string>) => Promise<unknown>;
};

export type ImportFn = () => LazyComponent;

export const lazy: (importFn: ImportFn) => () => Promise<ComponentModule>;

export type RouteProps = {
  path: string;
  params?: Record<string, string>;
  component: (() => DOMElement) | VanComponent | ComponentFn | (() => Promise<ComponentModule>);
  preload?: (params?: Record<string, string>) => unknown;
  load?: (params?: Record<string, string>) => Promise<unknown>;
};

export type RouteConfig = {
  routePath: string;
  path: string;
  layouts?: LayoutFile[];
};

export const routes: RouteEntry[];

export const Route: (route: RouteProps) => void;

// state.mjs
export type RouterState = {
  pathname: string;
  searchParams: string;
  params: Record<string, string>;
  loading: boolean;
};

export const routerState: {
  pathname: RouterState["pathname"];
  searchParams: RouterState["searchParams"];
  params?: RouterState["params"];
  loading: RouterState["loading"];
  /**
   * Non-reactive mirror of the state — reads via `rawVal` never create
   * subscriptions; writes sync the underlying state without triggering derives.
   */
  _oldVal: RouterState;
};

export const setRouterState: (
  href: string,
  search?: string,
  params?: Record<string, string>,
) => void;

export const microStore: <T extends Record<string, unknown>>(init: T) => T & { _oldVal: T };

// routeCache.mjs
export const cacheRoute: (key: ImportFn, value: ComponentModule) => void;

export const getCachedRoute: (key: ImportFn) => ComponentModule | undefined;

export const fixRouteUrl: (url: string) => string;

// unwrap.mjs
export type UnwrapResult = { children: VanNode[] };

export const unwrap: (
  source:
    | VanNode
    | VanNode[]
    | VanComponent
    | { children: VanNode[] }
    | ComponentFn
    | ReturnType<IsoTagFunc>
    | ReturnType<IsoTagFunc>[]
    | (() => ReturnType<IsoTagFunc> | ReturnType<IsoTagFunc>[] | VanNode | VanNode[]),
  ...children: VanNode[]
) => UnwrapResult;

export type JSXComponentFn = () => JSX.Element;
export type FragmentFn = () => ChildDom | ChildDom[];
export type ComponentFn = FragmentFn | VanComponent | JSXComponentFn;

export type ComponentModule = {
  component: ComponentFn;
  route?: Pick<RouteEntry, "load" | "preload">;
  layouts?: RouteLayout[];
  leaf?: ComponentFn;
};

export type LazyComponent = Promise<{
  default?: ComponentFn;
  Page?: ComponentFn;
  component?: ComponentFn;
  route?: Pick<RouteEntry, "load" | "preload">;
  layouts?: RouteLayout[];
  leaf?: ComponentFn;
}>;

export type RouteLayout = {
  path: string;
  component: ComponentFn;
};

// dataCache.mjs
export type CacheEntry<T = unknown> = {
  data: T;
  error: Error | null;
  status: "idle" | "pending" | "success" | "error";
  timestamp: number;
};

/** Serialized cache entry used by toJSON/hydrateFromJSON and window.__DATA_CACHE. */
export type SerializedCacheEntry<T = unknown> = {
  data: T;
  error: { message: string } | null;
  status: CacheEntry["status"];
  timestamp: number;
};

export const dataCache: {
  get<T>(pathname: string, key: string): CacheEntry<T> | undefined;
  set<T>(pathname: string, key: string, entry: Partial<CacheEntry<T>>): void;
  has(pathname: string, key?: string): boolean;
  getRoute(pathname: string): Record<string, CacheEntry> | undefined;
  del(pathname: string, key?: string): boolean;
  clear(): void;
  touch(pathname: string): void;
  toJSON(): Record<string, Record<string, SerializedCacheEntry>>;
  hydrateFromJSON(json: Record<string, Record<string, SerializedCacheEntry>>): void;
  size(): number;
  setMaxRoutes(n: number): void;
};
