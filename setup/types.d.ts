import "./global.d.ts";
import { dummyVanX } from "mini-van-plate/shared";
import vanPlate from "mini-van-plate/van-plate";
import vanCore from "vanjs-core";
import * as vanXExt from "vanjs-ext";

export type VansSetup = {
  isServer: boolean;
  van: typeof vanPlate & typeof vanCore;
  vanX: typeof dummyVanX | typeof vanXExt;
};

export const isServer: boolean;
export const van: typeof vanPlate & typeof vanCore;
export const vanX: typeof dummyVanX | typeof vanXExt;
