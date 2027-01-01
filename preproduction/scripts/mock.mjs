import worker from "../dist/server/index.js";
export function fixture() {
  let state = null,
    version = 0,
    files = new Map(),
    history = [];
  const env = {
    SPORTCARE_OWNER: "owner@example.test",
    SPORTCARE_KEY: "test",
    SPORTCARE_GATE: "test",
    SPORTCARE_URL: "https://mock.invalid",
    BUCKET: {
      get: (k) => files.get(k),
      put: async (k, b) => {
        if (files.has(k)) return null;
        files.set(k, { body: await new Response(b).arrayBuffer() });
        return true;
      },
    },
  };
  const orgs = new Map();
  const rpc = async (url, options) => {
    if (!url.startsWith(env.SPORTCARE_URL)) throw Error("Unexpected request");
    const { replacement, expected_version, org, action, label_in } = JSON.parse(
      options.body,
    );
    if (action === "list")
      return Response.json([...orgs].map(([id, x]) => ({ id, name: x.name })));
    if (action === "create") {
      if ([...orgs.values()].some((x) => x.name === label_in))
        return Response.json({ conflict: true });
      orgs.set(org, { version: 0, payload: null, name: label_in });
      return Response.json({ id: org });
    }
    if (org) {
      const o = orgs.get(org);
      if (!o) return Response.json({ missing: true });
      if (action === "save") {
        if (expected_version !== o.version)
          return Response.json({ conflict: true });
        o.version++;
        o.payload = structuredClone(replacement);
      }
      return Response.json(o);
    }
    if (replacement) {
      if (version !== expected_version)
        return Response.json({ conflict: true });
      state = structuredClone(replacement);
      version++;
    }
    return Response.json({ payload: state, version });
  };
  const run = async (url, opt = {}, user = "owner") => {
    if (url.startsWith(env.SPORTCARE_URL)) return rpc(url, opt);
    const headers = new Headers(opt.headers);
    if (user) {
      headers.set("oai-authenticated-user-id", user);
      headers.set("oai-authenticated-user-email", user + "@example.test");
    }
    if (opt.body?.size) headers.set("content-length", String(opt.body.size));
    let r = await worker.fetch(
      new Request("https://example.test" + url, { ...opt, headers }),
      env,
    );
    history.push([url, opt.method || "GET", r.status]);
    return r;
  };
  return {
    run,
    env,
    history,
    get data() {
      return structuredClone(state);
    },
    get rev() {
      return version;
    },
  };
}
