declare module "@vanjs/server" {
  import type { PropsWithKnownKeys } from "vanjs-core";
  import type { SupportedTags } from "@vanjs/meta";
  import type { Element as VanElement, TagFunc } from "mini-van-plate/van-plate";
  import type { ResolvedConfig } from "vite";

  /**
   * A function that takes a list of files and a manifest and returns a string
   * representing the HTML markup for preload links.
   * @param files the list of files
   * @param manifest the vite manifest
   * @returns HTML string
   */
  export const renderPreloadLinks: (files: string[], manifest: Record<string, string[]>) => string;

  type ValidVanNode = boolean | number | string | VanElement | TagFunc;

  type VanComponent = () =>
    | HTMLElement
    | ValidVanNode
    | ValidVanNode[]
    | SupportedTags
    | SupportedTags[];
  export type Source =
    | JSX.Element
    | VanComponent
    | (() => VanComponent)
    | Promise<ValidVanNode>
    | ValidVanNode
    | undefined;

  /**
   * A function that takes a multitude of source types and returns a string
   * representing the HTML output.
   * @param source the source
   * @returns HTML string
   */
  export const renderToString: (source: Source) => Promise<string>;

  /**
   * A function that generates a <script> for initial hydration data.
   * Serializes the full path-keyed data cache into window.__DATA_CACHE
   * @returns HTML string
   */
  export const getDataPreload: () => string;

  // FILE SYSTEM ROUTER (re-exported from plugin/helpers.mjs)
  export type PageFile = { path: string; routePath: string };
  export type LayoutFile = { id: string; path: string };
  export type RouteFile = PageFile & { layouts: Array<LayoutFile> };
  export type PluginConfig = {
    routesDir: string;
    extensions: string[];
    excludeRoutes?: string[];
    excludeRoutesProd?: string[];
  };

  export const fileToRoute: (file: string, routesDir: string) => string;
  export const findLayouts: (
    routePath: string,
    config: ResolvedConfig,
    pluginConfig: PluginConfig,
  ) => Array<LayoutFile>;
  export const globFiles: (dir: string, extensions: string[]) => Promise<Array<string>>;
  export const scanRoutes: (
    config: ResolvedConfig,
    pluginConfig: PluginConfig,
  ) => Promise<Array<{ path: string; routePath: string }>>;
  export const processLayoutRoutes: (
    routes: Array<PageFile>,
    config: ResolvedConfig,
    pluginConfig: PluginConfig,
  ) => Array<RouteFile>;
  export const getRoutes: (
    config: ResolvedConfig,
    pluginConfig: PluginConfig,
  ) => Promise<Array<RouteFile>>;
  export const generateRoute: (route: RouteFile) => string;
  export const generateRouteProloaders: (route: RouteFile) => string;
  export const generateComponentRoute: (route: RouteFile) => string;
}

interface Window {
  __DATA_CACHE?: Record<
    string,
    Record<
      string,
      {
        data: unknown;
        status: string;
        timestamp: number;
        error: { message: string } | null;
      }
    >
  >;
}
