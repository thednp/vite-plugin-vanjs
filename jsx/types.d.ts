import "./global.d.ts";
import type JSX from "./jsx.d.ts";
import type { Fragment } from "./fragment.d.ts";

declare function jsx(
  type: unknown,
  props: unknown,
): () =>
  | (Node & {
      [key: string]: unknown;
    })
  | (Node & {
      [key: string]: unknown;
    })[];

export type { JSX };
export { Fragment, jsx, jsx as jsxDEV, jsx as jsxs };
