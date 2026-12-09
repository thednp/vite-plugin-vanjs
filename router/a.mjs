// router/a.mjs
import van from "vanjs-core";
import { matchRoute } from "./matchRoute.mjs";
import { getValue, isCurrentLocation, isCurrentPage, navigate } from "./helpers.mjs";

/** @typedef {typeof import("./types").A} A */

/**
 * @type {A}
 */
export const A = (
  /* istanbul ignore next */
  { href, children, ...rest } = {},
  ...otherChildren
) => {
  /* istanbul ignore next - try again later */
  const props = Object.fromEntries(
    Object.entries(rest || {}).filter(([, val]) => val !== undefined),
  );

  const preloaded = van.state(false);

  const newProps = {
    href,
    ...props,
    onclick: async (e) => {
      e.preventDefault();
      const HREF = getValue(href);
      /* istanbul ignore next */
      if (isCurrentPage(HREF)) return;

      // istanbul ignore else
      if (typeof props.onclick === "function") {
        await props.onclick(e);
      }

      navigate(HREF);
    },
    onmouseenter: async (e) => {
      const HREF = getValue(href);
      const route = matchRoute(HREF);

      // istanbul ignore else
      if (typeof props.onmouseenter === "function") {
        await props.onmouseenter(e);
      }
      /* istanbul ignore else */
      if (route?.component && !preloaded.val) {
        // Hover preload is best-effort: ignore failed chunk imports.
        void Promise.resolve(route.component()).catch(() => {});
        preloaded.val = true;
      }
    },
  };

  newProps["aria-current"] = van.derive(() => {
    const isPage = isCurrentPage(href);
    const isLocation = isCurrentLocation(href);
    return isPage ? "page" : isLocation ? "location" : "";
  });

  return van.tags.a(newProps, children || otherChildren);
};
