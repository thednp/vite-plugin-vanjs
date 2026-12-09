declare module "@vanjs/meta" {
  import { type PropsWithKnownKeys } from "vanjs-core";
  import type { Element as VanElement, TagFunc } from "mini-van-plate/van-plate";

  export const resetHeadTags: () => void;
  export const initializeHeadTags: () => void;

  export type SupportedTags =
    | HTMLTitleElement
    | HTMLMetaElement
    | HTMLScriptElement
    | HTMLLinkElement
    | HTMLStyleElement;

  export type TagProps = SupportedTags | PropsWithKnownKeys<SupportedTags>;

  export type HeadTags = SupportedTags[] | TagFunc[];

  export const addMeta: (tag?: SupportedTags | TagFunc) => void;
  export const removeMeta: (tag?: string | SupportedTags | TagFunc) => void;

  export const Head: () => () => HeadTags;

  export const Title: (props: PropsWithKnownKeys<HTMLTitleElement>, content?: string) => null;

  export const Meta: (
    props: PropsWithKnownKeys<HTMLMetaElement> & {
      charset?: string & "utf-8";
      property?: string;
    },
  ) => null;

  export const Style: (props: PropsWithKnownKeys<HTMLStyleElement>, content?: string) => null;

  export const Link: (props: PropsWithKnownKeys<HTMLLinkElement>) => null;

  export const Script: (props: PropsWithKnownKeys<HTMLScriptElement>, content?: string) => null;

  export const parseAttributes: (attributeString: string) => Record<string, string>;

  export const getTagKey: (tag: TagProps) => string;
}
