const page =
  '<!doctype html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SportCare Pro</title><link rel="stylesheet" href="/style.css"><link rel="manifest" href="/manifest.webmanifest"></head><body><div id="root"></div><script src="/app.js" defer></script></body></html>';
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
          ...extra,
        },
      });
    if (!user) return respond(null, 401);
    if (p === "/") return respond(page, 200, "text/html;charset=UTF-8");
    if (p === "/photo")
      return respond(
        Uint8Array.from(atob(assets[p][0]), (x) => x.charCodeAt(0)),
        200,
        "image/jpeg",
      );
    if (Object.hasOwn(assets, p))
      return respond(...[assets[p][0], 200, assets[p][1]]);
    if (!env.BUCKET) return respond(null, 503);
    const key = encodeURIComponent(user) + p;
    if (
      req.method !== "GET" &&
      (req.method !== "PUT" ||
        req.headers.get("x-sportcare") !== "1" ||
        (req.headers.has("origin") && req.headers.get("origin") !== url.origin))
    )
      return respond(null, 403);
    if (p === "/data") {
      if (req.method === "GET") {
        let o = await env.BUCKET.get(key);
        return respond(o ? o.body : "null", 200, "application/json", {
          etag: o?.httpEtag || '"new"',
        });
      }
      const body = await req.text();
      if (body.length > 900000) return respond(null, 413);
      let state;
      try {
        state = JSON.parse(body);
      } catch {
        return respond(null, 400);
      }
      if (
        !Array.isArray(state?.rows) ||
        !Array.isArray(state?.people) ||
        !state.people.length
      )
        return respond(null, 400);
      let rev = req.headers.get("if-match") || '"new"';
      let o = await env.BUCKET.put(key, body, {
        onlyIf: new Headers(
          rev === '"new"' ? { "if-none-match": "*" } : { "if-match": rev },
        ),
      });
      return o
        ? respond("true", 200, "application/json", { etag: o.httpEtag })
        : respond(null, 409);
    }
    if (/^\/files\/[a-f0-9-]{36}$/.test(p)) {
      if (req.method === "PUT") {
        let n = Number(req.headers.get("content-length"));
        if (!n || n > 25000000) return respond(null, 413);
        const obj = await env.BUCKET.put(key, req.body, {
          onlyIf: { etagDoesNotMatch: "*" },
        });
        return respond(null, obj ? 201 : 409);
      }
      let o = await env.BUCKET.get(key);
      return o
        ? respond(o.body, 200, "application/octet-stream", {
            "content-disposition": "attachment",
          })
        : respond(null, 404);
    }
    return respond(null, 404);
  },
};
