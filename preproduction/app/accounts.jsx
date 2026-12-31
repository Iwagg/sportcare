import React, { useState } from "react";
import { roles } from "../worker/access";
export default function Accounts({ data, save, t, busy }) {
  const [role, setRole] = useState("Sportif"),
    members = data.members || [];
  const update = (members) => save({ ...data, members }, "Comptes");
  async function add(e) {
    e.preventDefault();
    const form = e.currentTarget,
      fields = Object.fromEntries(new FormData(form));
    const record = {
      ...fields,
      id: crypto.randomUUID(),
      enabled: true,
      email: fields.email.trim().toLowerCase(),
    };
    if (await update([...members, record])) {
      form.reset();
      setRole("Sportif");
    }
  }
  return (
    <section className="panel">
      <h2>{t("Comptes")}</h2>
      <p>{t("Accès nominatif")}</p>
      <form onSubmit={add} className="accounts">
        <label>
          {t("Adresse e-mail")}
          <input type="email" name="email" required maxLength={254} />
        </label>
        <label>
          {t("Rôle")}
          <select
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            {roles.slice(0, 5).map((x) => (
              <option value={x} key={x}>
                {t(x)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Lier au sportif")}
          <select name="who" required>
            {data.people.map((p) => (
              <option value={p.id} key={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        {role === "Club" && (
          <label>
            {t("Club")}
            <select name="club" required>
              {data.rows
                .filter((x) => x.kind === "club" && !x.archive)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title}
                  </option>
                ))}
            </select>
          </label>
        )}
        <button className="primary" disabled={busy}>
          {t("Ajouter")}
        </button>
      </form>
      {members.map((a) => (
        <div key={a.id} className="row">
          <div className="grow">
            {a.email}
            <small>
              {t(a.role)} · {data.people.find((p) => p.id === a.who)?.name} ·{" "}
              {t(a.enabled ? "Actif" : "En pause")}
            </small>
          </div>
          <button
            disabled={busy}
            onClick={() =>
              update(
                members.map((x) =>
                  x.id === a.id ? { ...x, enabled: !x.enabled } : x,
                ),
              )
            }
          >
            {t(a.enabled ? "Suspendre" : "Restaurer")}
          </button>
        </div>
      ))}
    </section>
  );
}
