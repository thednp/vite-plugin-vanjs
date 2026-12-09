declare module "@vanjs/jsx" {
  import type { Properties as CSSProperties } from "csstype";
  import type { ChildDom, Primitive, State } from "vanjs-core";
  import type { Element as VElement } from "mini-van-plate/van-plate";
  export const Fragment: (props: { children?: JSX.Element }) => JSX.Element;
  // export type VanElement = Element;
  export type VanNode =
    | Primitive
    | ChildDom
    | VElement
    | VanNode[]
    | (() => VanNode)
    | undefined
    | null;

  export function jsx(
    tag: string | ((props: unknown) => VanNode),
    props: {
      children?: VanNode;
      style?: string | CSSProperties | (() => CSSProperties);
      ref?: State<Element>;
      [key: string]: unknown;
    },
  ): VanNode;

  export { jsx as createElement, jsx as jsxDEV, jsx as jsxs };
}

declare module "@vanjs/jsx/jsx-runtime" {}
declare module "@vanjs/jsx/jsx-dev-runtime" {}
