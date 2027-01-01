export const zones = [
  "UTC",
  "Europe/Paris",
  "Europe/Lisbon",
  "Europe/London",
  "Africa/Dakar",
  "Africa/Abidjan",
  "Africa/Casablanca",
  "Africa/Algiers",
  "Africa/Tunis",
  "Africa/Cairo",
  "Asia/Riyadh",
  "Asia/Dubai",
  "America/New_York",
  "America/Sao_Paulo",
];
export const localZone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
export const range = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const formatters = new Map();
function clock(ms, z) {
  if (!formatters.has(z))
    formatters.set(
      z,
      new Intl.DateTimeFormat("sv-SE", {
        timeZone: z,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }),
    );
  return formatters.get(z).format(ms).replace(" ", "T");
}
export function instant(r) {
  const local = r.date + "T" + (r.time || "23:59");
  if (!r.zone) return Date.parse(local);
  const wall = Date.parse(local + "Z");
  let x = wall;
  for (let i = 0; i < 4; i++) {
    const seen = clock(x, r.zone);
    if (seen === local) return x;
    x += wall - Date.parse(seen + "Z");
  }
  throw Error("Heure inexistante");
}
export const end = (r) => instant(r) + (r.duration || 60) * 60000;
export const overlap = (a, b) =>
  a.id !== b.id && instant(a) < end(b) && instant(b) < end(a);
export function series(row, n, id) {
  return Array.from({ length: n }, (_, i) => ({
    ...row,
    id: i ? id() : row.id,
    date: new Date(Date.parse(row.date) + 604800000 * i)
      .toISOString()
      .slice(0, 10),
  }));
}
export const cents = (x) => Math.round(x * 100);
export const received = (r) =>
  r.type !== "Facture" || r.paid ? cents(r.amount) : r.partial || 0;
export const remains = (r) => cents(r.amount) - received(r);
export const iso = (ms) =>
  new Date(ms).toISOString().replace(/[-:]|\.\d+/g, "");
export function splitBill(row, n, id) {
  const d = new Date(row.date),
    total = cents(row.amount);
  if (total < n || row.partial || row.paid || row.type !== "Facture")
    throw Error();
  return Array.from({ length: n }, (_, i) => {
    const date = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + i + 1, 0),
    );
    date.setUTCDate(Math.min(date.getUTCDate(), d.getUTCDate()));
    return {
      ...row,
      id: i ? id() : row.id,
      title: row.title.slice(0, 145) + " · " + (i + 1) + "/" + n,
      date: date.toISOString().slice(0, 10),
      amount: (Math.floor(total / n) + (i < total % n ? 1 : 0)) / 100,
    };
  });
}
export function parseCalendar(raw, existing, who, id) {
  if (raw.length > 500000 || !/^BEGIN:VCALENDAR/im.test(raw)) throw Error();
  const blocks = raw
    .replace(/\r?\n[ \t]/g, "")
    .split(/BEGIN:VEVENT\r?\n/i)
    .slice(1);
  if (!blocks.length || blocks.length > 100) throw Error();
  const rows = [],
    seen = new Set();
  let skipped = 0;
  for (const block of blocks) {
    const values = {};
    for (const line of block.split(/END:VEVENT/i)[0].split(/\r?\n/)) {
      const m = line.match(/^([A-Z-]+)(?:;TZID=([^:]+))?:(.*)$/);
      if (m) values[m[1]] = { tz: m[2], v: m[3] };
    }
    function dt(field) {
      const item = values[field],
        m = item?.v.match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(?:\d\d)?(Z?)$/);
      if (!m) throw Error();
      const r = {
        date: m[1] + "-" + m[2] + "-" + m[3],
        time: m[4] + ":" + m[5],
        zone: m[6] ? "UTC" : item.tz || localZone(),
      };
      if (
        !Number.isFinite(instant(r)) ||
        new Date(r.date).toISOString().slice(0, 10) !== r.date
      )
        throw Error();
      return r;
    }
    const uid = values.UID?.v?.replace(/\\([,;\\])/g, "$1");
    if (
      !uid ||
      uid.length > 200 ||
      seen.has(uid) ||
      !block.includes("END:VEVENT") ||
      /^(RRULE|DURATION|RECURRENCE-ID|EXDATE|RDATE)[;:]/m.test(
        block.split("END:VEVENT")[0],
      )
    )
      throw Error();
    seen.add(uid);
    const prev = existing.find(
      (r) => r.external === uid || r.id + "@sportcare" === uid,
    );
    if (prev && (!prev.external || prev.archive)) {
      skipped++;
      continue;
    }
    const start = dt("DTSTART"),
      duration = values.DTEND
        ? (instant(dt("DTEND")) - instant(start)) / 60000
        : 60;
    if (!range(duration, 1, 1440)) throw Error();
    const clean = (k) =>
      (values[k]?.v || "")
        .replace(/\\([,;\\])/g, "$1")
        .trim()
        .slice(0, 160);
    if (!clean("SUMMARY")) throw Error();
    const row = {
      ...prev,
      ...start,
      duration,
      kind: "event",
      id: prev?.id || id(),
      who,
      title: clean("SUMMARY"),
      place: clean("LOCATION"),
      type: prev?.type || "Réunion",
      external: uid,
    };
    if (prev && Object.keys(row).every((k) => prev[k] === row[k])) skipped++;
    else rows.push(row);
  }
  const merged = [
    ...existing.filter((e) => !e.archive && !rows.some((r) => r.id === e.id)),
    ...rows,
  ];
  return {
    rows,
    skipped,
    conflicts: rows.filter((r) => merged.some((e) => overlap(e, r))).length,
  };
}
