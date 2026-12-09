import "./global.d.ts";
import type { Element as VanElement, TagFunc } from "mini-van-plate/van-plate";
import type { SupportedTags } from "../meta/types.d.ts";
import type { JSX } from "../jsx/types.d.ts";
import { ResolvedConfig } from "vite";

/**
 * A function that takes a list of files and a manifest and returns a string
 * representing the HTML markup for preload links.
 * @param files the list of files
 * @param manifest the vite manifest
 * @returns HTML string
 */
export const renderPreloadLinks: (files: string[], manifest: Record<string, string[]>) => string;

type ValidVanNode = boolean | number | string | VanElement | TagFunc;

type VComponent = () =>
  | HTMLElement
  | ValidVanNode
  | ValidVanNode[]
  | SupportedTags
  | SupportedTags[];
export type Source =
  | JSX.Element
  | VComponent
  | (() => VComponent)
  | Promise<ValidVanNode>
  | ValidVanNode
  | ValidVanNode[]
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
 * Serializes the full path-keyed data cache into window.__DATA_CACHE.
 * @returns HTML string
 */
export const getDataPreload: () => string;

// FILE SYSTEM ROUTER
/**
 * Get the file most probable route path for a given potential route.
 */
export const fileToRoute: (file: string, routesDir: string) => string;

export type PageFile = { path: string; routePath: string };
export type LayoutFile = { id: string; path: string };
export type RouteFile = PageFile & { layouts: Array<LayoutFile> };
export type PluginConfig = {
  routesDir: string;
  extensions: string[];
  /** route paths excluded in all environments */
  excludeRoutes?: string[];
  /** route paths excluded in production only */
  excludeRoutesProd?: string[];
};
/**
 * Find all layout files for a given route.
 */

export const findLayouts: (
  routePath: string,
  config: ResolvedConfig,
  pluginConfig: PluginConfig,
) => Array<LayoutFile>;

/**
 * Identify all files in a folder.
 */
export const globFiles: (dir: string, extensions: string[]) => Promise<Array<string>>;

/**
 * Scan routes directory and generate routes.
 */
export const scanRoutes: (
  config: ResolvedConfig,
  pluginConfig: PluginConfig,
) => Promise<Array<{ path: string; routePath: string }>>;

/**
 * Process routes and identify their layouts
 */
export const processLayoutRoutes: (
  routes: Array<PageFile>,
  config: ResolvedConfig,
  pluginConfig: PluginConfig,
) => Array<RouteFile>;

/**
 * Scan and process layouts and return them.
 */
export const getRoutes: (
  config: ResolvedConfig,
  pluginConfig: PluginConfig,
) => Promise<Array<RouteFile>>;

/** Generate the code for a route registration. */
export const generateRoute: (route: RouteFile) => string;
/** Generate the preload/load lifecycle code for a route. */
export const generateRouteProloaders: (route: RouteFile) => string;
/** Generate the component code for a route. */
export const generateComponentRoute: (route: RouteFile) => string;
