/**
 * Extract route params
 * @param {string} pattern
 * @param {string} path
 * @returns {Record<string, string> | null}
 */
export const extractParams = (pattern, path) => {
  /** @type {Record<string, string>} */
  const params = {};
  const patternParts = pattern.split("/");
  const pathParts = path.split("/");
  const isCatchAll = patternParts[patternParts.length - 1] === "*";

  // A trailing "*" consumes one or more remaining segments, so
  // "/docs/*" matches "/docs/a" and "/docs/a/b" but not "/docs".
  if (isCatchAll) {
    if (pathParts.length < patternParts.length) return null;
  } else if (patternParts.length !== pathParts.length) return null;

  for (let i = 0; i < patternParts.length; i++) {
    const patternPart = patternParts[i];

    if (patternPart === "*") {
      params["*"] = pathParts.slice(i).join("/");
      return params;
    }

    const pathPart = pathParts[i];

    if (patternPart.startsWith(":")) {
      params[patternPart.slice(1)] = pathPart;
    } else if (patternPart !== pathPart) {
      return null;
    }
  }

  return params;
};
