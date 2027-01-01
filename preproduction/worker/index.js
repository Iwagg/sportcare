import { dataRoute } from "./db.js";
const page =
  '<!doctype html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SportCare Pro · THALYOS Sport Management</title><link rel="icon" type="image/svg+xml" href="/thalyos.svg"><meta name="theme-color" content="#01152D"><link rel="stylesheet" href="/style.css"><link rel="manifest" href="/manifest.webmanifest"></head><body><div id="root"></div><script src="/app.js" defer></script></body></html>';
export default {
  async fetch(req, env) {
    const url = new URL(req.url),
      p = url.pathname,
      user = req.headers.get("oai-authenticated-user-id");
    const respond = (
      body,
      status = 200,
      type = "application/json",
      extra = {},
    ) =>
      new Response(body, {
        status,
        headers: {
          "content-type": type,
          "cache-control": "private, no-store",
          "x-content-type-options": "nosniff",
          "referrer-policy": "no-referrer",
          "content-security-policy":
            "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'",
          ...extra,
        },
      });
    if (!user) return respond(null, 401);
    if (p === "/") return respond(page, 200, "text/html;charset=UTF-8");
    if (
      Object.hasOwn(assets, p) &&
      ["font/woff2", "image/jpeg"].includes(assets[p][1])
    )
      return respond(
        Uint8Array.from(atob(assets[p][0]), (x) => x.charCodeAt(0)),
        200,
        assets[p][1],
      );
    if (Object.hasOwn(assets, p))
      return respond(...[assets[p][0], 200, assets[p][1]]);
    if (!env.BUCKET) return respond(null, 503);

    if (
      req.method !== "GET" &&
      (req.method !== "PUT" ||
        req.headers.get("x-sportcare") !== "1" ||
        (req.headers.has("origin") && req.headers.get("origin") !== url.origin))
    )
      return respond(null, 403);
    try {
      return await dataRoute(req, env, respond, user, p);
    } catch (e) {
      if (!e.status) console.warn("SportCare storage unavailable");
      return respond(null, e.status || 503);
    }
  },
};
