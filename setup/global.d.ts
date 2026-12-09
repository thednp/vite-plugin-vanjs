declare module "@vanjs/van" {
  import type { Van } from "vanjs-core";
  const van: Van;
  export default van;
}

declare module "@vanjs/vanX" {
  import type { VanXObj } from "mini-van-plate/shared";

  type CalcFunction = (typeof import("vanjs-ext"))["calc"];
  type CompactFunction = (typeof import("vanjs-ext"))["compact"];
  type ListFunction = (typeof import("vanjs-ext"))["list"];
  type NoreactiveFunction = (typeof import("vanjs-ext"))["noreactive"];
  type RawFunction = (typeof import("vanjs-ext"))["raw"];
  type ReactiveFunction = (typeof import("vanjs-ext"))["reactive"];
  type ReplaceFunction = (typeof import("vanjs-ext"))["replace"];
  type StateFieldsFunction = (typeof import("vanjs-ext"))["stateFields"];

  export const calc: CalcFunction;
  export const compact: CompactFunction;
  export const list: ListFunction;
  export const noreactive: NoreactiveFunction;
  export const raw: RawFunction;
  export const reactive: ReactiveFunction;
  export const replace: ReplaceFunction;
  export const stateFields: StateFieldsFunction;

  // Define the vanX object type
  interface VanXObject {
    calc: CalcFunction;
    reactive: ReactiveFunction;
    noreactive: NoreactiveFunction;
    stateFields: StateFieldsFunction;
    raw: RawFunction;
    list: ListFunction;
    replace: ReplaceFunction;
    compact: CompactFunction;
    readonly default: VanXObject;
  }
  interface VanXPlate extends VanXObj {
    readonly default: VanXObj;
  }

  const vanX: VanXObject | VanXPlate;
  export default vanX;
}

declare module "@vanjs/setup" {
  import van from "@vanjs/van";
  import vanX from "@vanjs/vanX";

  const isServer: boolean;
  export { isServer, van, vanX };
}
