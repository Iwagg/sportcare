export const org =
  new URLSearchParams(globalThis.location?.search || "").get("org") || "";
export const scoped = (path) =>
  org ? path + "?org=" + encodeURIComponent(org) : path;
