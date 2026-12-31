import { build } from "esbuild";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import React from "react";
import { create, act } from "react-test-renderer";
import worker from "../dist/server/index.js";
import LANG from "../app/lang.js";
const require = createRequire(import.meta.url);
const result = await build({
  entryPoints: ["app/main.jsx"],
  write: false,
  bundle: true,
  platform: "node",
  format: "cjs",
  packages: "external",
  external: ["/pdf.mjs"],
});
global.document = { documentElement: {} };
global.window = { scrollTo() {} };
global.localStorage = {};
let m = { exports: {} };
new Function("module", "exports", "require", result.outputFiles[0].text)(
  m,
  m.exports,
  require,
);
let { App, sample, axes, soon } = m.exports;
assert(!soon({ date: "2020-01-01", time: "23:59" }));
assert(soon({ date: "2099-01-01", time: "23:59" }));
assert(axes.length === 6);
let files = new Map();
let BUCKET = {
  get: (k) => files.get(k),
  put: async (k, body, opt) => {
    let existing = files.get(k);
    if (existing && opt.onlyIf.get("if-match") !== existing.httpEtag)
      return null;
    let obj = { body, httpEtag: '"test"' };
    files.set(k, obj);
    return obj;
  },
};
const run = (url, opt = {}, user = "pilot") =>
  worker.fetch(
    new Request("https://example.test" + url, {
      ...opt,
      headers: {
        ...opt.headers,
        ...(user ? { "oai-authenticated-user-id": user } : {}),
      },
    }),
    { BUCKET },
  );
assert.equal((await run("/data", {}, null)).status, 401);
assert.equal((await run("/data", { method: "PUT" })).status, 403);
let data = sample(),
  put = {
    method: "PUT",
    body: JSON.stringify(data),
    headers: { "x-sportcare": "1" },
  };
assert.equal((await run("/data", put)).status, 200);
assert.equal((await run("/data", put)).status, 409);
assert.equal((await run("/data", {}, "second")).status, 200);
assert.equal(await (await run("/data", {}, "second")).json(), null);
assert.deepEqual(await (await run("/data")).json(), data);
global.fetch = run;
let tree;
await act(async () => {
  tree = create(React.createElement(App));
  await new Promise((r) => setTimeout(r, 70));
});
const find = (name) =>
  tree.root.findAllByType("select").find((s) => s.props["aria-label"] === name);
const change = (s, v) => act(() => s.props.onChange({ target: { value: v } }));
change(find("Rôle"), "Administrateur");
let n = 0;
for (let lang of ["fr", "ar", "en", "es", "pt"]) {
  let selector = tree.root
    .findAllByType("select")
    .find((s) => s.props.value === document.documentElement.lang);
  change(selector, lang);
  assert.equal(document.documentElement.dir, lang === "ar" ? "rtl" : "ltr");
  let link = () =>
    tree.root
      .findByType("aside")
      .findAllByType("button")
      .filter((x) => x.props.className !== "mobile");
  for (let i = 0; i < link().length; i++) {
    act(() => link()[i].props.onClick());
    n++;
    let add = tree.root
      .findByType("main")
      .findAllByType("button")
      .find((x) => x.props.className === "primary");
    if (
      add &&
      !["Exporter les données", ...LANG["Exporter les données"]].includes(
        add.props.children[1],
      )
    ) {
      act(() => add.props.onClick());
      let form = tree.root.findAllByType("form")[0];
      if (form) act(() => form.findAllByType("button")[0].props.onClick());
    }
  }
}
act(() => tree.unmount());
console.log(
  "PASS",
  n,
  "menu actions. Private reads, conflicts, persistence and RTL verified.",
  Object.keys(LANG).length,
  "labels",
);
