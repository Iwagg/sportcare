import assert from "node:assert/strict";
import {
  instant,
  overlap,
  series,
  parseCalendar,
  splitBill,
  cents,
  received,
  remains,
} from "../app/operations.js";
import { fixture } from "./mock.mjs";
const id = () => crypto.randomUUID();
const session = {
  id: id(),
  date: "2027-03-21",
  time: "10:00",
  duration: 90,
  zone: "Europe/Paris",
};
const days = series(session, 3, id);
assert.equal(instant(days[1]) - instant(days[0]), 167 * 3600000);
assert.throws(() => instant({ ...days[1], time: "02:30" }));
assert.equal(new Set(days.map((r) => r.id)).size, 3);
assert(overlap(session, { ...session, id: id(), time: "11:29" }));
assert(!overlap(session, { ...session, id: id(), time: "11:30" }));
assert(overlap(session, { ...session, id: id(), zone: "UTC", time: "09:00" }));
const who = id();
const raw =
  "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:test-123\r\nDTSTART;TZID=Europe/Paris:20270321T104500\r\nDTEND;TZID=Europe/Paris:20270321T114500\r\nSUMMARY:Essai\r\nEND:VEVENT\r\nEND:VCALENDAR";
const first = parseCalendar(raw, [session], who, id);
assert.equal(first.conflicts, 1);
assert.equal(first.rows[0].duration, 60);
assert.equal(parseCalendar(raw, first.rows, who, id).skipped, 1);
assert.equal(
  parseCalendar(raw.replace("Essai", "Match"), first.rows, who, id).rows[0].id,
  first.rows[0].id,
);
assert.throws(() =>
  parseCalendar(
    raw.replace("SUMMARY", "RRULE:FREQ=DAILY\nSUMMARY"),
    [],
    who,
    id,
  ),
);
const bill = {
  title: "Test",
  type: "Facture",
  amount: 100,
  date: "2027-01-31",
  id: id(),
};
const parts = splitBill(bill, 3, id);
assert.deepEqual(
  parts.map((r) => r.date),
  ["2027-01-31", "2027-02-28", "2027-03-31"],
);
assert.equal(
  parts.reduce((v, r) => v + cents(r.amount), 0),
  10000,
);
assert.equal(received({ ...bill, partial: 500 }), 500);
assert.equal(remains({ ...bill, partial: 500 }), 9500);
assert.equal(remains({ ...bill, partial: 500, paid: true }), 0);
const f = fixture();
global.fetch = f.run;
const put = (path, body, user = "owner", v = 0) =>
  f.run(
    path,
    {
      method: "PUT",
      body,
      headers: { "x-sportcare": "1", "if-match": '"' + v + '"' },
    },
    user,
  );
assert.equal((await f.run("/organizations", {}, "stranger")).status, 403);
assert.equal((await put("/organizations", "Interdit", "stranger")).status, 403);
const a = (await (await put("/organizations", "Espace A")).json()).id,
  b = (await (await put("/organizations", "Espace B")).json()).id;
assert(a && b && a !== b);
assert.equal((await put("/organizations", "Espace A")).status, 409);
assert.equal((await (await f.run("/organizations")).json()).length, 2);
const url = "/data?org=" + a;
const data = {
  people: [
    {
      id: who,
      name: "Fictif",
      sport: "Football",
      position: "Gardien",
      status: "Majeur",
      share: "Privé",
    },
  ],
  rows: [{ ...bill, kind: "cash", who }],
  members: [],
};
const send = (d, v = 0) => put(url, JSON.stringify(d), "owner", v);
assert.equal((await send(data)).status, 200);
assert.equal((await send(data)).status, 409);
assert.equal((await f.run(url, {}, "stranger")).status, 403);
assert.equal(await (await f.run("/data?org=" + b)).json(), null);
assert.equal(await (await f.run("/data")).json(), null);
assert.equal((await f.run("/data?org=invalid")).status, 400);
for (const row of [
  { ...data.rows[0], partial: 10001 },
  { ...data.rows[0], contract: id() },
  { ...session, kind: "event", who, title: "Essai", zone: "x" },
  { ...session, kind: "event", who, title: "Essai", duration: -5 },
]) {
  assert.equal((await send({ ...data, rows: [row] }, 1)).status, 400);
}
const deal = {
  id: id(),
  kind: "deal",
  start: "2027-01-01",
  title: "Test",
  who,
  date: "2027-05-01",
  status: "En discussion",
  amount: 123,
};
data.rows.push(deal);
assert.equal((await send(data, 1)).status, 200);
deal.ackName = "Lecture";
deal.ackAt = "fake";
const ack = (await (await send(data, 2)).json()).rows.find(
  (r) => r.kind === "deal",
);
assert(ack.ackAt && ack.ackAt !== "fake" && ack.ackRole === "Administrateur");
deal.amount = 999;
assert.equal(
  (await (await send(data, 3)).json()).rows.find((r) => r.kind === "deal")
    .ackAt,
  undefined,
);
console.log(
  "PASS V3.2 • calendar, DST, overlap, ICS, payments, access, independent organizations and approval invalidation",
);
