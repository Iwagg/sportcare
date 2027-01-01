import React, { useEffect, useState } from "react";
import {
  instant,
  received,
  remains,
  cents,
  parseCalendar,
  localZone,
  zones,
} from "./operations";
const criteria = ["Technique", "Tactique", "Mental"];
export function Extra({ m, t, list }) {
  const field = (k, label, min, max, base) => (
    <label key={k}>
      {t(label)}
      <input
        type="number"
        name={k}
        defaultValue={m[k] ?? base}
        required={base != null}
        min={min}
        max={max}
      />
    </label>
  );
  if (m.kind === "event")
    return (
      <>
        {field("duration", "Durée en minutes", 1, 1440, 60)}
        <label>
          {t("Fuseau horaire")}
          <select name="zone" defaultValue={m.zone || localZone()}>
            {[...new Set([localZone(), ...zones, m.zone].filter(Boolean))].map(
              (z) => (
                <option key={z}>{z}</option>
              ),
            )}
          </select>
        </label>
        {!m.id && field("repeat", "Semaines, première comprise", 1, 26, 1)}
      </>
    );
  if (m.kind === "perf")
    return (
      <>
        {field("effort", "Effort ressenti sur 10", 0, 10)}
        <label>
          {t("Compétition")}
          <input
            name="competition"
            defaultValue={m.competition}
            maxLength="80"
          />
        </label>
      </>
    );
  if (m.kind === "scout")
    return (
      <>
        {criteria.map((x, i) => field("criterion" + i, t(x) + " / 10", 0, 10))}
      </>
    );
  if (m.kind === "cash")
    return (
      <>
        <label>
          {t("Contrat associé")}
          <select name="contract" defaultValue={m.contract || ""}>
            <option value="">—</option>
            {list("deal").map((d) => (
              <option value={d.id} key={d.id}>
                {d.title} · {d.date}
              </option>
            ))}
            {m.contract && !list("deal").some((d) => d.id === m.contract) && (
              <option value={m.contract}>{t("Archives")}</option>
            )}
          </select>
        </label>
        {!m.id && field("parts", "Mensualités pour une facture", 1, 24, 1)}
      </>
    );
  return null;
}
export function Load({ rows, t, day }) {
  const [group, change] = useState("");
  const names = [...new Set(rows.map((r) => r.competition).filter(Boolean))];
  const active = names.includes(group) ? group : "";
  const filtered = rows.filter((r) => !active || r.competition === active);
  const total = (xs) => xs.reduce((a, r) => a + Number(r.minutes || 0), 0);
  const load = (from, to) => {
    const all = filtered.filter(
      (r) => r.date >= day(from) && r.date <= day(to),
    );
    const noted = all.filter(
      (r) => Number.isFinite(r.effort) && Number.isFinite(r.minutes),
    );
    return (
      (noted.length
        ? noted.reduce((n, r) => n + r.effort * r.minutes, 0)
        : "—") +
      " · " +
      noted.length +
      "/" +
      all.length
    );
  };
  return (
    <section className="panel extra">
      <div className="between">
        <h2>{t("Charge déclarée")}</h2>
        <select
          aria-label={t("Compétition")}
          value={active}
          onChange={(e) => change(e.target.value)}
        >
          <option value="">{t("Tous")}</option>
          {names.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </div>
      <div className="strip">
        {[
          ["7 derniers jours", load(-6, 0)],
          ["7 jours précédents", load(-13, -7)],
          ["Minutes jouées", total(filtered.filter((r) => r.type === "Match"))],
        ].map(([k, v]) => (
          <div key={k}>
            <small>{t(k)}</small>
            <bdi>{v}</bdi>
          </div>
        ))}
      </div>
      <small>{t("Minutes × effort · séances renseignées / total")}</small>
    </section>
  );
}
export function Compare({ rows, t }) {
  const [axis, set] = useState("rating");
  const watched = rows.filter((r) => r.watch);
  const order = [...watched].sort((a, b) => (b[axis] ?? -1) - (a[axis] ?? -1));
  return (
    <section className="panel extra">
      <div className="between">
        <h2>
          {t("Liste de suivi")} · {order.length}
        </h2>
        <select
          value={axis}
          aria-label={t("Comparer par")}
          onChange={(e) => set(e.target.value)}
        >
          <option value="rating">{t("Note")}</option>
          {criteria.map((c, i) => (
            <option key={c} value={"criterion" + i}>
              {t(c)}
            </option>
          ))}
        </select>
      </div>
      {!order.length ? (
        <small>{t("Sélectionnez Suivre pour comparer.")}</small>
      ) : (
        order.map((r) => (
          <div key={r.id} className="candidate">
            <strong dir="auto">
              {r.title} · {r.place}
            </strong>
            {["Note", ...criteria].map((c, i) => {
              const k = i ? "criterion" + (i - 1) : "rating";
              return (
                <div key={c}>
                  <small>{t(c)}</small>
                  <b>{r[k] ?? "—"}</b>
                  {r[k] != null && <progress value={r[k]} max={10} />}
                </div>
              );
            })}
          </div>
        ))
      )}
    </section>
  );
}
export function Bill({ r, t, store, lang, canEdit, list }) {
  const [amount, change] = useState("");
  const due = remains(r);
  const format = (v) =>
    (v / 100).toLocaleString(lang, { style: "currency", currency: "EUR" });
  const part = cents(Number(amount));
  const deal = list("deal").find((d) => d.id === r.contract);
  return (
    <div className="extra">
      {deal && (
        <small>
          {t("Contrat associé")} · {deal.title}
        </small>
      )}
      {r.type === "Facture" && (
        <>
          <small>
            {t("Reçu")} {format(received(r))} · {t("Reste")} {format(due)}
          </small>
          {r.receipts?.map((payment, i) => (
            <small key={i}>
              <bdi>{payment.at.slice(0, 10)}</bdi> · {format(payment.cents)}
            </small>
          ))}
          {canEdit && !r.paid && (
            <details>
              <summary>{t("Versement partiel")}</summary>
              <div className="toolbar">
                <input
                  aria-label={t("Montant en euros")}
                  type="number"
                  min=".01"
                  max={due / 100}
                  step=".01"
                  value={amount}
                  onChange={(e) => change(e.target.value)}
                />
                <button
                  disabled={
                    !Number.isSafeInteger(part) ||
                    part <= 0 ||
                    part > due ||
                    Number(amount) !== part / 100
                  }
                  onClick={async () => {
                    if (
                      await store({
                        ...r,
                        partial:
                          part === due ? received(r) : received(r) + part,
                        paid: part === due,
                      })
                    )
                      change("");
                  }}
                >
                  {t("Ajouter le versement")}
                </button>
                {!!r.receipts?.length && (
                  <button
                    onClick={() =>
                      store({
                        ...r,
                        partial: r.partial - r.receipts.at(-1).cents,
                      })
                    }
                  >
                    {t("Annuler le dernier versement")}
                  </button>
                )}
              </div>
            </details>
          )}
        </>
      )}
    </div>
  );
}
export function CalendarInput({ t, rows, who, id, store }) {
  const [plan, set] = useState(null);
  return (
    <details className="panel extra">
      <summary>{t("Importer un calendrier")} · ICS</summary>
      <p>
        {t(
          "Événements horaires simples uniquement. Réimport par identifiant, sans suppression.",
        )}
      </p>
      <input
        aria-label="ICS"
        type="file"
        accept=".ics,text/calendar"
        onChange={async (e) => {
          const f = e.target.files[0];
          e.target.value = "";
          if (!f) return;
          try {
            if (f.size > 500000) throw Error();
            set(parseCalendar(await f.text(), rows, who, id));
          } catch {
            set({ error: true });
          }
        }}
      />
      {plan &&
        (plan.error ? (
          <p role="alert">{t("Format non pris en charge")}</p>
        ) : (
          <>
            <p>
              {t("Changements")} · {plan.rows.length} / {t("Ignorés")} ·{" "}
              {plan.skipped} / {t("Séances simultanées")} · {plan.conflicts}
            </p>
            {plan.rows.map((r) => (
              <small key={r.id}>
                {r.date} · {r.time} {r.zone} · {r.title}
              </small>
            ))}
            <div className="toolbar">
              <button
                disabled={!plan.rows.length}
                className="primary"
                onClick={async () => {
                  if (await store(...plan.rows)) set(null);
                }}
              >
                {t("Confirmer l’import")}
              </button>
              <button onClick={() => set(null)}>{t("Annuler")}</button>
            </div>
          </>
        ))}
    </details>
  );
}
export function Receipt({ r, t, store, canEdit, saveFile }) {
  const [name, set] = useState("");
  if (r.ackAt)
    return (
      <div className="extra">
        <small>
          {t("Lu et approuvé")} · {r.ackName} · {t(r.ackRole)} ·{" "}
          {r.ackAt.slice(0, 10)}
        </small>
        <button
          onClick={() =>
            saveFile(
              JSON.stringify(
                {
                  version: 1,
                  notice: t(
                    "Suivi interne uniquement, sans signature certifiée.",
                  ),
                  contract: r,
                },
                null,
                2,
              ),
              "SportCare-visa.json",
              "application/json",
            )
          }
        >
          {t("Exporter le visa")}
        </button>
      </div>
    );
  if (!canEdit || r.status === "Terminé") return null;
  return (
    <details className="extra">
      <summary>{t("Visa interne")}</summary>
      <small>
        {r.title} · {r.start} — {r.date} · {r.amount} €
      </small>
      <p dir="auto">{r.body}</p>
      <p>{t("Suivi interne uniquement, sans signature certifiée.")}</p>
      <label>
        {t("Nom")}
        <input
          value={name}
          onChange={(e) => set(e.target.value)}
          maxLength="80"
        />
      </label>
      <button
        disabled={name.trim().length < 2}
        onClick={() => store({ ...r, ackName: name.trim() })}
      >
        {t("Lu et approuvé")}
      </button>
    </details>
  );
}
export function Reminders({ t, rows, person, tick, show }) {
  const [lead, set] = useState(() => Number(localStorage.lead || 0));
  const [error, warn] = useState(false);
  useEffect(() => {
    if (!lead || window.Notification?.permission !== "granted") return;
    for (const r of rows) {
      if (r.kind !== "event" || r.archive) continue;
      const ms = instant(r) - Date.now();
      const key = "notice:" + person.id + ":" + r.id;
      if (
        ms > 0 &&
        ms <= lead * 60000 &&
        localStorage[key] !== String(instant(r))
      ) {
        try {
          const n = new window.Notification("SportCare Pro", {
            body:
              t("Événement imminent") + " · " + Math.ceil(ms / 60000) + " min",
            tag: key,
          });
          n.onclick = () => window.focus();
          localStorage[key] = String(instant(r));
        } catch {
          warn(true);
        }
      }
    }
  }, [tick, lead, person.id, rows]);
  if (!show) return null;
  return (
    <section className="panel extra">
      <h2>{t("Rappels du navigateur")}</h2>
      <small>{t("Profil actif, application ouverte uniquement.")}</small>
      <select
        aria-label={t("Rappels du navigateur")}
        value={lead}
        onChange={async (e) => {
          const v = Number(e.target.value);
          try {
            if (
              v &&
              (await window.Notification?.requestPermission()) !== "granted"
            )
              throw Error();
            localStorage.lead = String(v);
            set(v);
            warn(false);
          } catch {
            warn(true);
          }
        }}
      >
        {[0, 5, 15, 30, 60, 1440].map((x) => (
          <option value={x} key={x}>
            {x ? x + " min" : t("Désactivé")}
          </option>
        ))}
      </select>
      {error && <small role="alert">{t("Notifications indisponibles")}</small>}
    </section>
  );
}
import { org } from "./scope";
export function Organizations({ t }) {
  const [spaces, set] = useState([]),
    [name, change] = useState(""),
    [error, fail] = useState(""),
    [loading, wait] = useState(false);
  useEffect(() => {
    fetch("/organizations")
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((items) => {
        if (!Array.isArray(items)) throw Error();
        set(items);
      })
      .catch(() => fail("Connexion indisponible"));
  }, []);
  async function add() {
    wait(true);
    fail("");
    try {
      const r = await fetch("/organizations", {
        method: "PUT",
        headers: { "x-sportcare": "1" },
        body: name.trim(),
      });
      if (!r.ok)
        return fail(
          r.status === 409
            ? "Vérifiez les données et les doublons"
            : "Sauvegarde impossible",
        );
      const o = await r.json();
      set([...spaces, { id: o.id, name: name.trim() }]);
      change("");
    } catch {
      fail("Connexion indisponible");
    } finally {
      wait(false);
    }
  }
  return (
    <section className="panel extra">
      <h2>{t("Organisations")}</h2>
      <small>{t("Espaces séparés, sans invitation automatique.")}</small>
      <div className="toolbar">
        {[{ id: "", name: "THALYOS" }, ...spaces].map((o) => (
          <a
            key={o.id}
            aria-current={org === o.id ? "page" : undefined}
            href={o.id ? "/?org=" + o.id : "/"}
          >
            {o.name}
          </a>
        ))}
      </div>
      <div className="toolbar">
        <input
          maxLength="80"
          placeholder={t("Nouvelle organisation")}
          aria-label={t("Nouvelle organisation")}
          value={name}
          onChange={(e) => change(e.target.value)}
        />
        <button disabled={loading || name.trim().length < 2} onClick={add}>
          {t("Créer un espace")}
        </button>
      </div>
      {error && <small role="alert">{t(error)}</small>}
    </section>
  );
}
