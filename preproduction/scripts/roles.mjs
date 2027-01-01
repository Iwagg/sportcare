import { fixture } from "./mock.mjs";
import { roles } from "../worker/access.js";
import assert from "node:assert/strict";
import { randomUUID as uid } from "node:crypto";
let f = fixture(),
  run = f.run;
global.fetch = run;
let tests = 0;
async function get(u, status = 200) {
  const r = await run("/data", {}, u);
  assert.equal(r.status, status, "read " + u);
  tests++;
  if (status === 200) return r.json();
}
async function put(u, body, status = 200, rev = f.rev) {
  const r = await run(
    "/data",
    {
      method: "PUT",
      body: JSON.stringify(body),
      headers: { "if-match": '"' + rev + '"', "x-sportcare": "1" },
    },
    u,
  );
  assert.equal(
    r.status,
    status,
    u + " " + body.rows[0]?.kind + " " + body.rows[0]?.title,
  );
  tests++;
  if (status === 200) return r.json();
}
const who = uid(),
  second = uid(),
  club = uid(),
  date = "2030-07-12";
const row = (kind, values = {}) => ({
  kind,
  id: uid(),
  title: "Pilote",
  date,
  who,
  ...values,
});
const person = {
  id: who,
  name: "Pilote",
  status: "Majeur",
  share: "Visible",
  position: "Attaquant",
  sport: "Football",
  weight: 77,
};
const members = roles.slice(0, 5).map((role, i) => ({
  role,
  id: uid(),
  who,
  email: "role" + i + "@example.test",
  enabled: true,
  club,
}));
const [sport, agent, team, coach, parent] = members.map(
  (x) => x.email.split("@")[0],
);
await put("owner", {
  people: [person, { ...person, id: second, name: "Deuxième" }],
  rows: [
    row("club", { id: club, status: "Vérifié" }),
    row("cash", { amount: 60 }),
    row("event", { type: "Rendez-vous médical", time: "10:00" }),
    row("perf", { who: second, rating: 7, type: "Match" }),
  ],
  members,
});
await get("stranger", 403);
for (const [i, user] of [sport, agent, team, coach, parent].entries()) {
  let state = await get(user);
  assert.equal(state.access.role, roles[i]);
  assert(!state.members);
  assert.equal(state.people.length, 1);
  assert(!state.rows.some((r) => r.who === second));
  if (user !== sport) {
    assert(!state.people[0].weight);
    assert(!state.rows.some((r) => r.type === "Rendez-vous médical"));
  }
  if (![sport, agent].includes(user))
    assert(!state.rows.some((r) => r.kind === "cash"));
}
async function add(u, r, code) {
  let state = await get(u);
  state.rows.unshift(r);
  return put(u, state, code);
}
await add(coach, row("school", { status: "Présent" }));
assert((await get(parent)).rows.some((x) => x.kind === "school"));
await add(parent, row("family", { status: "Autorisé" }));
assert((await get(sport)).rows.some((x) => x.kind === "family"));
await add(agent, row("deal", { start: "2026-01-01", amount: 20 }));
assert((await get(sport)).rows.some((x) => x.kind === "deal"));
await add(parent, row("cash", { amount: 10 }), 403);
await add(coach, row("goal", { who: second }), 403);
let offer = row("offer", {
  clubId: club,
  sport: "Football",
  position: "Attaquant",
  status: "Active",
});
await add(team, offer);
let application = row("apply", { status: "En attente", offer: offer.id });
await add(sport, application);
await add(sport, { ...application, id: uid() }, 400);
let c = await get(team);
c.rows.find((x) => x.id === application.id).status = "Acceptée";
await put(team, c);
assert.equal(
  (await get(sport)).rows.find((x) => x.id === application.id).status,
  "Acceptée",
);
await add(
  team,
  row("msg", { sender: "Club", title: "Sportif", body: "Essai", read: false }),
);
let a = await get(sport);
a.rows.find((x) => x.kind === "msg").read = true;
await put(sport, a);
assert((await get(team)).rows.find((x) => x.kind === "msg").read);
assert(!(await get(parent)).rows.find((x) => x.kind === "msg"));
await add(sport, row("doc", { title: "Pièce privée", body: "Texte réservé" }));
assert(!(await get("owner")).rows.some((x) => x.kind === "doc"));
await add(
  coach,
  row("perf", { type: "Match", rating: 6, date: "2027-02-29" }),
  400,
);
let old = await get(agent);
await put(agent, old, 409, f.rev - 1);
let admin = await get("owner");
admin.members[1].enabled = false;
await put("owner", admin);
await get(agent, 403);
assert((await get(sport)).rows.some((x) => x.body === "Texte réservé"));
const file = "/files/" + uid();
let response = await run(
  file,
  {
    method: "PUT",
    headers: { "x-sportcare": "1", "content-length": "5" },
    body: "hello",
  },
  sport,
);
assert.equal(response.status, 201);
assert.equal(await (await run(file, {}, sport)).text(), "hello");
assert.equal((await run(file, {}, parent)).status, 403);
console.log(
  "PASS",
  tests,
  "identity and workflow requests, file write, read and access controls",
);
