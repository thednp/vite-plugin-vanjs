declare module "@vanjs/client" {
  import * as CSS from "csstype";
  import type { Element as VanElement, TagFunc } from "mini-van-plate/van-plate";

  /**
   * Sets the attribute value of the given name to a given target element.
   *
   * @param element the target element
   * @param key the attribute name
   * @param value the attribute value
   */
  export const setAttribute: (
    element: Element,
    name: string,
    value: boolean | string | number | null | undefined,
  ) => void;

  /**
   * Sets the attribute value of the given name and a given namespace
   * to a given target element.
   *
   * @param namespace the attribute/element namespace
   * @param element the target element
   * @param key the attribute name
   * @param value the attribute value
   */
  export const setAttributeNS: (
    namespace: string | null,
    element: Element,
    name: string,
    value: boolean | string | number | null | undefined,
  ) => void;

  /**
   * Normalize the style value and convert it to a string
   *
   * @param source the style value
   * @returns the normalized style string
   */
  export const styleToString: (source: string | CSS.Properties) => string;

  type ChildElement = TagFunc | VanElement | HTMLElement | SVGElement;

  /**
   * Hydrate the target element with the given content(s).
   *
   * @param target the target element
   * @param content the element(s) to hydrate
   */
  export const hydrate: <T = HTMLElement>(
    target: T,
    content:
      | ChildElement
      | ChildElement[]
      | JSX.Element
      | Promise<ChildElement | ChildElement[] | JSX.Element>,
  ) => T;

  /**
   * Shallow compare two elements, optionally recursing into keyed children.
   *
   * @param el1 the server rendered element
   * @param el2 the client rendered element or elements
   * @param deep when true, compares the hydrated children of both elements
   */
  /** Remove hydration keys (`data-hk`) from a root and its subtree. */
  export const stripHydrationKeys: (root: Element) => void;

  export const elementsMatch: (
    el1: HTMLElement,
    el2: HTMLElement | HTMLElement[],
    deep?: boolean,
  ) => boolean;
}
