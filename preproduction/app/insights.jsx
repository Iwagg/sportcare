import { received, remains } from "./operations";
import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
export function weekDays(day, offset) {
  const start = offset * 7 - ((new Date(day() + "T12:00").getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, i) => day(start + i));
}
export function Week({
  t,
  fmt,
  day,
  offset,
  setOffset,
  selected,
  setDate,
  rows,
}) {
  const dates = weekDays(day, offset);
  function move(n) {
    setOffset(n);
    setDate("");
  }
  return (
    <section className="panel planner">
      <div className="between">
        <h2>
          <bdi>
            {fmt(dates[0])} –{" "}
            {fmt(dates[6], { day: "numeric", month: "short", year: "numeric" })}
          </bdi>
        </h2>
        <div className="toolbar">
          <button
            aria-label={t("Semaine précédente")}
            onClick={() => move(offset - 1)}
          >
            <ChevronLeft />
          </button>
          <button onClick={() => move(0)}>{t("Aujourd’hui")}</button>
          <button
            aria-label={t("Semaine suivante")}
            onClick={() => move(offset + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="week">
        {dates.map((d) => {
          const n = rows.filter((r) => r.date === d).length;
          return (
            <button
              key={d}
              aria-label={fmt(d, { dateStyle: "full" }) + " · " + n}
              aria-pressed={selected === d}
              className={d === day() ? "today" : ""}
              onClick={() => setDate(d === selected ? "" : d)}
            >
              <span>{fmt(d, { weekday: "short" })}</span>
              <b>{fmt(d, { day: "numeric" })}</b>
              <em>{n || "·"}</em>
            </button>
          );
        })}
      </div>
      <div className="between">
        <small>
          {selected
            ? fmt(selected, { dateStyle: "long" })
            : t("Toutes les dates")}
        </small>
        {selected && (
          <button className="link" onClick={() => setDate("")}>
            {t("Toutes les dates")}
          </button>
        )}
      </div>
    </section>
  );
}
export const outstanding = (r) =>
  r.kind === "cash" && r.type === "Facture" && !r.paid;
export function due(r, day, soon, role) {
  if (r.archive) return "";
  if (r.kind === "msg") return !r.read && r.title === role ? "Non lus" : "";
  if (r.kind === "event" && !soon(r)) return "";
  if (
    !(["event", "deal", "goal", "offer"].includes(r.kind) || outstanding(r)) ||
    r.archive ||
    r.progress === 100 ||
    ["Terminé", "En pause", "Fermée"].includes(r.status)
  )
    return "";
  if (r.date < day()) return r.kind === "offer" ? "" : "En retard";
  return r.date <= day(7)
    ? "Sous 7 jours"
    : r.date <= day(30)
      ? "De 8 à 30 jours"
      : "";
}
export function stats(rows, key, amount = false) {
  const list = rows.filter(key);
  return amount ? list.reduce((v, r) => v + (r.amount || 0), 0) : list.length;
}
export function csv(rows, t) {
  const quote = (x) => {
    let s = String(x ?? "");
    if (/^\s*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  return (
    "\uFEFF" +
    [
      [
        "Date",
        "Titre",
        "Type",
        "Montant en euros",
        "Reçu",
        "Reste",
        "Statut",
      ].map(t),
      ...rows.map((r) => [
        r.date,
        r.title,
        t(r.type),
        r.amount,
        r.type === "Facture" ? received(r) / 100 : "",
        r.type === "Facture" ? remains(r) / 100 : "",
        r.type === "Facture" ? t(r.paid ? "Encaissée" : "À encaisser") : "",
      ]),
    ]
      .map((line) => line.map(quote).join(";"))
      .join("\r\n")
  );
}
export function Snapshot({
  tab,
  list,
  t,
  alerts,
  matches,
  lang,
  select,
  filter,
  urgency,
}) {
  const rows = tab === "alerts" ? alerts : list(tab);
  const count = (key, val) =>
    rows.filter((r) => (key === "urgency" ? urgency(r) : r[key]) === val)
      .length;
  const buckets = {
    school: ["Présent", "Absent", "À faire", "Terminé"],
    family: ["En attente", "Autorisé", "Refusée"],
    apply: ["En attente", "Acceptée", "Refusée"],
    deal: ["En discussion", "Signé", "Terminé"],
    alerts: ["En retard", "Sous 7 jours", "De 8 à 30 jours", "Non lus"],
  };
  if (tab === "perf" || tab === "report") {
    const minutes = matches.reduce((v, r) => v + (r.minutes || 0), 0),
      last = matches.slice(-5);
    const average = (rs) =>
      rs.reduce((a, r) => a + Number(r.rating), 0) / rs.length;
    const prev = matches.slice(-10, -5);
    const change = prev.length === 5 ? average(last) - average(prev) : null;
    return (
      <section className="panel strip">
        {[
          ["Minutes jouées", minutes],
          [
            "5 derniers matchs",
            last.length
              ? average(last).toLocaleString(lang, {
                  maximumFractionDigits: 1,
                }) + " / 10"
              : "—",
          ],
          [
            "Écart avec les 5 précédents",
            change === null
              ? "—"
              : change.toLocaleString(lang, {
                  signDisplay: "exceptZero",
                  maximumFractionDigits: 1,
                }),
          ],
        ].map(([k, v]) => (
          <div key={k}>
            <small>{t(k)}</small>
            <bdi>{v}</bdi>
          </div>
        ))}
      </section>
    );
  }
  if (!buckets[tab]) return null;
  return (
    <div className="buckets">
      {buckets[tab].map((k) => (
        <button
          key={k}
          aria-pressed={filter === k}
          onClick={() => select(filter === k ? "" : k)}
        >
          <span>{t(k)}</span>
          <b>{count(tab === "alerts" ? "urgency" : "status", k)}</b>
        </button>
      ))}
    </div>
  );
}
