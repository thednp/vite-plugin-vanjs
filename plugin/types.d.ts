// plugin/types.d.ts
import type { Plugin } from "vite";
export type * from "../jsx/jsx.d.ts";
export type * from "../jsx/types.d.ts";
export type * from "../setup/types.d.ts";
export type * from "../router/types.d.ts";
export type * from "../meta/types.d.ts";
export type * from "../server/types.d.ts";
export type * from "../client/types.d.ts";

export type VanJSPluginOptions = {
  routesDir?: string;
  extensions?: string[];
  excludeRoutes?: string[]; // excluded in all envs
  excludeRoutesProd?: string[]; // excluded in production only
};

export type VitePluginVan = (config?: VanJSPluginOptions) => Plugin;

declare const VitePluginVanJS: VitePluginVan;
export default VitePluginVanJS;
