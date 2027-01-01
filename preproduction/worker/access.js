import { instant, range, cents } from "../app/operations.js";
export const roles = [
  "Sportif",
  "Agent",
  "Club",
  "Entraîneur",
  "Parent",
  "Administrateur",
];
export const writes = {
  Sportif: "perf event goal axis doc career deal cash apply msg cv",
  Agent: "deal cash career doc msg event",
  Club: "club offer apply msg scout event",
  Entraîneur: "perf event goal axis school scout msg",
  Parent: "family msg",
};
export const can = (role, k) =>
  role === "Administrateur" || writes[role]?.split(" ").includes(k);
const readable = {
  Sportif:
    "perf event goal axis doc career deal cash apply msg school family offer club",
  Agent: "perf event goal axis career deal cash apply msg offer club doc",
  Club: "offer club apply scout event msg",
  Entraîneur: "perf event goal axis school scout msg",
  Parent: "event goal school family msg",
};
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const check = (ok, status = 403) => {
  if (!ok) throw Object.assign(Error("Invalid change"), { status });
};
const isId = (x) => typeof x === "string" && /^[a-f0-9-]{36}$/.test(x);
const text = (x, max = 160) =>
  typeof x === "string" && !!x.trim() && x.length <= max;
const unique = (xs) => new Set(xs).size === xs.length;
const clean = (x) => JSON.parse(JSON.stringify(x));
export function memberFor(state, owner, email) {
  if (owner) return { role: "Administrateur", owner: true };
  const m = state?.members?.find((x) => x.email === email && x.enabled);
  if (m?.role === "Club")
    check(
      state.people.some(
        (p) => p.id === m.who && p.status === "Majeur" && p.share === "Visible",
      ) &&
        state.rows.some(
          (x) => x.kind === "club" && x.id === m.club && !x.archive,
        ),
    );
  check(m && roles.slice(0, 5).includes(m.role));
  return m;
}
function belongs(s, r, m) {
  if (m.owner) return true;
  if (!readable[m.role].split(" ").includes(r.kind)) return false;
  if (r.kind === "club")
    return m.role === "Club"
      ? r.id === m.club
      : r.status === "Vérifié" && !r.archive;
  if (r.kind === "offer")
    return m.role === "Club"
      ? r.clubId === m.club
      : r.status === "Active" &&
          !r.archive &&
          r.date >= new Date().toISOString().slice(0, 10) &&
          s.rows.some(
            (c) =>
              !c.archive &&
              c.kind === "club" &&
              c.id === r.clubId &&
              c.status === "Vérifié",
          );
  if (r.who !== m.who) return false;
  if (
    r.kind === "msg" &&
    [r.sender, r.title].includes("Club") &&
    !s.people.some(
      (p) => p.id === r.who && p.status === "Majeur" && p.share === "Visible",
    )
  )
    return false;
  if (r.kind === "msg")
    return (
      [r.sender, r.title].includes(m.role) &&
      !(
        m.role === "Club" &&
        !s.rows.some(
          (x) =>
            x.kind === "club" &&
            x.id === m.club &&
            x.status === "Vérifié" &&
            !x.archive,
        )
      )
    );
  if (r.kind === "doc") return r.author === m.id;
  if (r.kind === "scout") return r.author === m.id;
  if (r.kind === "event" && r.type === "Rendez-vous médical")
    return m.role === "Sportif";
  if (m.role === "Club") {
    const club = s.rows.find(
      (x) =>
        x.kind === "club" &&
        x.id === m.club &&
        !x.archive &&
        x.status === "Vérifié",
    );
    if (!club) return false;
    if (r.kind === "apply")
      return s.rows.some((x) => x.id === r.offer && x.clubId === m.club);
    if (r.kind === "event") return r.author === m.id;
  }
  return !(
    m.role === "Agent" &&
    r.kind === "career" &&
    ["Blessure", "Reprise"].includes(r.type)
  );
}
export function project(s, m) {
  if (!s) return null;
  if (m.owner)
    return {
      ...s,
      rows: s.rows.filter((x) => x.kind !== "doc" || !x.author),
      access: { owner: true, role: m.role },
    };
  const p = s.people.find((p) => p.id === m.who);
  check(p);
  const { id, name, club, sport, position, share, status } = p;
  const rows = s.rows
    .filter((x) => belongs(s, x, m))
    .map((x) =>
      x.kind === "club" && m.role !== "Club"
        ? {
            id: x.id,
            kind: x.kind,
            title: x.title,
            status: x.status,
            who: m.who,
            date: x.date,
          }
        : x,
    );
  return {
    access: { role: m.role },
    people: [
      m.role === "Sportif"
        ? p
        : { id, name, club, sport, position, share, status },
    ],
    rows,
    log: [],
    selected: p.id,
  };
}
const values = {
  rating: 10,
  amount: 1e9,
  progress: 100,
  minutes: 300,
  goals: 200,
  assists: 200,
  level: 100,
  target: 100,
};
function validate(r) {
  check(
    isId(r.id) &&
      isId(r.who) &&
      text(r.title) &&
      typeof r.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
      Number.isFinite(Date.parse(r.date)) &&
      new Date(r.date).toISOString().slice(0, 10) === r.date,
    400,
  );
  check(
    [
      "perf",
      "event",
      "goal",
      "axis",
      "career",
      "doc",
      "deal",
      "cash",
      "club",
      "offer",
      "msg",
      "scout",
      "school",
      "family",
      "apply",
    ].includes(r.kind),
    400,
  );
  for (const [k, v] of Object.entries(r)) {
    if (["clips", "checked", "receipts", "decisions"].includes(k)) {
      check(Array.isArray(v) && v.length < 1000, 400);
      continue;
    }
    check(["string", "number", "boolean"].includes(typeof v), 400);
    if (Object.hasOwn(values, k))
      check(Number.isFinite(v) && v >= 0 && v <= values[k], 400);
  }
  for (const key of ["watch", "paid", "read", "archive"])
    if (Object.hasOwn(r, key)) check(typeof r[key] === "boolean", 400);
  if (r.kind === "cash")
    check(
      typeof r.amount === "number" && (!r.paid || r.type === "Facture"),
      400,
    );
  if (r.kind === "perf")
    check(
      Number.isFinite(r.rating) && ["Match", "Entraînement"].includes(r.type),
      400,
    );
  if (r.body != null)
    check(typeof r.body === "string" && r.body.length <= 16000, 400);
  if (r.file)
    check(r.kind === "doc" && /^\/files\/[a-f0-9-]{36}$/.test(r.file), 400);
  if (r.kind === "deal") check(r.start <= r.date, 400);
  if (r.kind === "event") check(/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time), 400);
  for (const key of ["criterion0", "criterion1", "criterion2", "effort"])
    if (key in r) check(range(r[key], 0, 10), 400);
  if (r.kind === "event") {
    if ("duration" in r) check(range(r.duration, 1, 1440), 400);
    if ("zone" in r) {
      check(text(r.zone, 80), 400);
      try {
        check(Number.isFinite(instant(r)), 400);
      } catch {
        check(false, 400);
      }
    }
    if ("external" in r)
      check(text(r.external, 200) && !/[\r\n]/.test(r.external), 400);
  }
  if (r.kind === "cash") {
    check(Math.abs(r.amount * 100 - cents(r.amount)) < 0.0001, 400);
    if ("partial" in r)
      check(
        r.type === "Facture" && range(r.partial, 0, cents(r.amount) - 1),
        400,
      );
  }
  if (r.clips)
    check(
      r.clips.every((c) => Number.isFinite(c.at) && text(c.text, 2000)),
      400,
    );
  if (r.checked) check(r.checked.every(Number.isInteger), 400);
}
export function change(state, body, m, actor) {
  const old = state || { people: [], rows: [], members: [], log: [] },
    s = clean(old);
  check(
    Array.isArray(body.people) &&
      body.people.length > 0 &&
      Array.isArray(body.rows),
    400,
  );
  const shown = project(old, m);
  const log = [];
  if (m.owner) {
    check(old.people.every((p) => body.people.some((x) => x.id === p.id)));
    s.people = body.people;
    s.selected = body.selected;
    s.members = body.members || [];
    check(
      Array.isArray(s.members) &&
        s.members.every(
          (a) =>
            isId(a.id) &&
            roles.slice(0, 5).includes(a.role) &&
            text(a.email, 254) &&
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email) &&
            a.email === a.email.toLowerCase() &&
            s.people.some((p) => p.id === a.who) &&
            (a.role !== "Club" ||
              body.rows.some(
                (c) =>
                  c.id === a.club &&
                  c.kind === "club" &&
                  (!a.enabled || !c.archive),
              )),
        ),
      400,
    );
    check(
      unique(s.members.map((a) => a.email)) &&
        unique(s.members.map((a) => a.id)) &&
        unique(s.members.filter((a) => a.enabled).map((a) => a.who + a.role)),
      400,
    );
    if (!eq(s.members, old.members || [])) log.push("Comptes");
  } else if (!eq(body.people, shown.people)) {
    check(
      m.role === "Sportif" &&
        body.people.length === 1 &&
        body.people[0].id === m.who,
    );
    const p = s.people.find((p) => p.id === m.who);
    check(
      p.status === body.people[0].status &&
        (!body.people[0].kind || body.people[0].kind === "cv"),
    );
    Object.assign(p, body.people[0]);
  }
  check(
    unique(s.people.map((p) => p.id)) &&
      s.people.every(
        (p) =>
          isId(p.id) &&
          text(p.name) &&
          ["Majeur", "Mineur"].includes(p.status) &&
          ["Privé", "Visible"].includes(p.share) &&
          (p.status !== "Mineur" || p.share === "Privé") &&
          Object.values(p).every((v) =>
            ["string", "number", "boolean"].includes(typeof v),
          ),
      ),
    400,
  );
  if (!eq(s.people, old.people)) log.push("Profil");
  check(unique(body.rows.map((r) => r.id)), 400);
  const known = new Map(shown.rows.map((x) => [x.id, x])),
    all = new Map(s.rows.map((x) => [x.id, x]));
  const changed = [];
  for (let r of body.rows) {
    const before = known.get(r.id);
    if (eq(before, r)) continue;
    check(!all.has(r.id) || before);
    validate(r);
    check(s.people.some((x) => x.id === r.who));
    check(!before || (before.kind === r.kind && before.who === r.who));
    if (!m.owner) {
      check(
        can(m.role, r.kind) &&
          (r.who === m.who || ["club", "offer"].includes(r.kind)),
      );
      check(!before || belongs(old, before, m));
      if (m.role === "Club" && r.kind !== "club")
        check(
          old.rows.some(
            (x) =>
              x.kind === "club" &&
              x.id === m.club &&
              x.status === "Vérifié" &&
              !x.archive,
          ),
        );
      if (!before) r.author = m.id;
      else check(r.author === before.author);
      if (r.kind === "club") {
        check(
          before &&
            r.id === m.club &&
            r.title === before.title &&
            before.archive === r.archive,
        );
        if (!eq({ ...before, archive: r.archive }, r)) r.status = "Non vérifié";
        else r.status = before.status;
      }
      if (r.kind === "offer") check(r.clubId === m.club);
      if (r.kind === "event" && m.role !== "Sportif")
        check(r.type !== "Rendez-vous médical");
      if (r.kind === "apply" && before) {
        if (m.role === "Club")
          check(
            before.status === "En attente" &&
              ["Acceptée", "Refusée"].includes(r.status) &&
              eq({ ...before, status: r.status }, r),
          );
        else check(eq({ ...before, archive: r.archive }, r));
      }
      if (r.kind === "msg")
        check(
          before
            ? before.title === m.role && eq({ ...before, read: true }, r)
            : r.sender === m.role,
        );
    }
    if (r.kind === "msg" && !before && [r.title, r.sender].includes("Club"))
      check(
        s.people.some(
          (p) =>
            p.id === r.who && p.status === "Majeur" && p.share === "Visible",
        ),
      );
    if (r.kind === "msg" && !before)
      check(
        roles.includes(r.sender) &&
          roles.includes(r.title) &&
          text(r.body, 8000),
        400,
      );
    if (r.kind === "offer") {
      const c = body.rows.find(
        (c) =>
          c.kind === "club" &&
          c.title === r.title &&
          !c.archive &&
          c.status === "Vérifié",
      );
      check((c && (!r.clubId || r.clubId === c.id)) || r.archive);
      if (c) r.clubId = c.id;
    }
    if (r.kind === "apply" && !before) {
      const offer = (state ? old.rows : body.rows).find(
        (x) =>
          x.id === r.offer &&
          x.kind === "offer" &&
          !x.archive &&
          x.status === "Active",
      );
      const p = s.people.find((p) => p.id === r.who);
      check(
        (m.owner || m.role === "Sportif") &&
          offer &&
          offer.date >= new Date().toISOString().slice(0, 10) &&
          offer.sport === p.sport &&
          offer.position === p.position &&
          p.share === "Visible" &&
          p.status === "Majeur" &&
          offer.title === r.title &&
          r.status === "En attente" &&
          (state ? old.rows : body.rows).some(
            (c) =>
              c.kind === "club" &&
              (!offer.clubId
                ? c.title === offer.title
                : c.id === offer.clubId) &&
              c.status === "Vérifié" &&
              !c.archive,
          ),
      );
    }
    if (r.kind === "cash" && r.type === "Facture") {
      const oldPart = before?.partial || 0,
        nextPart = r.partial || 0;
      const receipts = [...(before?.receipts || [])];
      if (nextPart !== oldPart) {
        check(!before?.paid && !r.paid, 400);
        if (nextPart < oldPart) {
          check(
            receipts.length > 0 && nextPart === oldPart - receipts.at(-1).cents,
            400,
          );
          receipts.pop();
        } else {
          check(receipts.length < 500, 400);
          receipts.push({
            cents: nextPart - oldPart,
            at: new Date().toISOString(),
          });
        }
        log.push("Versement partiel");
      }
      if (receipts.length) r.receipts = receipts;
      else delete r.receipts;
    } else {
      check(!before?.partial, 400);
      delete r.receipts;
    }
    if (r.kind === "cash" && r.contract && r.contract !== before?.contract)
      check(
        body.rows.some(
          (x) =>
            x.kind === "deal" &&
            x.who === r.who &&
            x.id === r.contract &&
            !x.archive,
        ),
        400,
      );
    if (r.kind === "deal") {
      const fields = [
        "title",
        "type",
        "date",
        "start",
        "amount",
        "body",
        "status",
      ];
      if (before?.ackAt) {
        if (fields.some((k) => r[k] !== before[k])) {
          delete r.ackAt;
          delete r.ackName;
          delete r.ackRole;
          delete r.ackActor;
        } else
          for (const k of ["ackAt", "ackName", "ackRole", "ackActor"])
            r[k] = before[k];
      } else if (r.ackName) {
        check(
          before &&
            !before.archive &&
            before.status !== "Terminé" &&
            text(r.ackName, 80) &&
            r.ackName.trim().length >= 2 &&
            fields.every((k) => r[k] === before[k]),
          400,
        );
        r.ackAt = new Date().toISOString();
        r.ackRole = m.role;
        r.ackActor = m.id || "owner";
        log.push("Visa interne");
      } else check(!r.ackAt && !r.ackRole && !r.ackActor, 400);
    }
    if (r.kind === "apply") {
      const decisions = [...(before?.decisions || [])];
      if (before && before.status !== r.status) {
        check(["Acceptée", "Refusée", "En attente"].includes(r.status), 400);
        decisions.push({
          date: new Date().toISOString(),
          role: m.role,
          status: r.status,
        });
      }
      if (decisions.length) r.decisions = decisions.slice(-100);
      else delete r.decisions;
    } else delete r.decisions;
    changed.push(r);
    all.set(r.id, r);
    log.push(r.kind);
  }
  s.rows = [...changed, ...s.rows.filter((x) => all.get(x.id) === x)];
  check(
    unique(
      s.rows
        .filter((r) => r.kind === "event" && r.external && !r.archive)
        .map((r) => r.who + "|" + r.external),
    ),
    400,
  );
  for (const r of s.rows)
    if (r.kind === "offer" && !r.clubId) {
      const c = s.rows.find(
        (x) => x.kind === "club" && x.title === r.title && !x.archive,
      );
      if (c) r.clubId = c.id;
    }
  for (const c of s.rows.filter(
    (x) => x.kind === "club" && (x.archive || x.status !== "Vérifié"),
  )) {
    for (const off of s.rows)
      if (
        off.kind === "offer" &&
        off.clubId === c.id &&
        off.status === "Active"
      )
        off.status = "En pause";
  }
  check(
    unique(
      s.rows
        .filter((x) => x.kind === "apply" && !x.archive)
        .map((r) => r.who + r.offer),
    ) &&
      unique(
        s.rows
          .filter((x) => x.kind === "club" && !x.archive)
          .map((r) => r.title.trim().toLowerCase()),
      ),
    400,
  );
  if (log.length)
    s.log = [
      {
        date: new Date().toISOString(),
        label: [...new Set(log)].join(", "),
        actor: m.id || "owner",
        role: actor,
      },
      ...old.log,
    ].slice(0, 500);
  return s;
}
