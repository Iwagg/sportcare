import { memberFor, project, change } from "./access.js";
async function rpc(env, body = {}) {
  const res = await fetch(env.SPORTCARE_URL + "/rest/v1/rpc/sportcare_sync", {
    method: "POST",
    headers: {
      apikey: env.SPORTCARE_KEY,
      "x-workspace-key": env.SPORTCARE_GATE,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw Error("Storage unavailable " + res.status);
  return res.json();
}
export async function dataRoute(req, env, respond, user, p) {
  const email = (req.headers.get("oai-authenticated-user-email") || "")
    .trim()
    .toLowerCase();
  if (!email || !env.SPORTCARE_OWNER || !env.SPORTCARE_GATE)
    return respond(null, 403);
  const owner = email === env.SPORTCARE_OWNER.toLowerCase();
  const { version, payload } = await rpc(env);
  if (!Number.isSafeInteger(version)) return respond(null, 503);
  const m = memberFor(payload, owner, email);
  const key = encodeURIComponent(user) + p;
  if (p !== "/data") {
    if (
      !/^\/files\/[a-f0-9-]{36}$/.test(p) ||
      (!m.owner && !["Sportif", "Agent"].includes(m.role))
    )
      return respond(null, 403);
    if (req.method === "PUT") {
      const n = Number(req.headers.get("content-length"));
      if (!n || n > 25000000) return respond(null, 413);
      let obj = await env.BUCKET.put(key, req.body, {
        onlyIf: { etagDoesNotMatch: "*" },
      });
      return respond(null, obj ? 201 : 409);
    }
    let f = await env.BUCKET.get(key);
    return f
      ? respond(f.body, 200, "application/octet-stream", {
          "content-disposition": "attachment",
        })
      : respond(null, 404);
  }
  const view = (s, v) =>
    respond(JSON.stringify(project(s, m)), 200, "application/json", {
      etag: '"' + v + '"',
      "x-revision": String(v),
    });
  if (req.method === "GET") {
    if (!payload && owner) {
      const prior = await env.BUCKET.get(key);
      if (prior) {
        const s = await prior.json();
        s.members = [];
        return view(s, version);
      }
    }
    return view(payload, version);
  }
  if (req.headers.get("if-match") !== '"' + version + '"')
    return respond(null, 409);
  let input = await req.text();
  if (input.length > 900000) return respond(null, 413);
  let body;
  try {
    body = JSON.parse(input);
  } catch {
    return respond(null, 400);
  }
  const updated = change(payload, body, m, owner ? "Administrateur" : m.role);
  const res = await rpc(env, {
    expected_version: version,
    replacement: updated,
  });
  if (res.conflict) return respond(null, 409);
  return view(updated, res.version);
}
