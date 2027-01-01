import { scoped, org } from "./scope";
import {
  instant,
  end,
  overlap,
  series,
  splitBill,
  received,
  remains,
  cents,
  iso,
} from "./operations";
import {
  Extra,
  Load,
  Compare,
  Bill,
  CalendarInput,
  Receipt,
  Reminders,
  Organizations,
} from "./extensions";
import { Week, Snapshot, csv, due, outstanding } from "./insights";
import { can } from "../worker/access";
import Accounts from "./accounts";
import { Player, extract, detect } from "./media";
import React, { useState as state, useEffect } from "react";

import QR from "qrcode";
import L from "./lang";
import {
  Activity,
  Home,
  CalendarDays,
  Target,
  TrendingUp,
  UserRound,
  Users,
  MessagesSquare,
  Briefcase,
  FileText,
  Folder,
  Settings,
  Shield,
  GraduationCap,
  Heart,
  Wallet,
  Bell,
  Plus,
  Menu,
  X,
  Globe,
  Clock,
  MapPin,
  Trophy,
  Medal,
  Check,
  Archive,
  Download,
  Printer,
  Pencil,
  Star,
  ClipboardList,
  Building2,
  BarChart3,
  Flag,
  CheckCircle2,
  Search,
  Send,
  Lock,
  ChevronDown,
  Repeat,
  Sun,
  Moon,
  Flame,
} from "lucide-react";
function Signature() {
  return (
    <span className="signature" dir="ltr">
      <img src="/thalyos.jpg" alt="THALYOS Sport Management" />
    </span>
  );
}
function Product() {
  return (
    <b className="product" dir="ltr">
      SportCare <span>PRO</span>
    </b>
  );
}
const $ = document.documentElement,
  id = () => crypto.randomUUID(),
  day = (n = 0) => {
    let d = new Date();
    d.setDate(d.getDate() + n);
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  },
  soon = (r) => instant(r) >= Date.now(),
  sort = (a, b) => instant(a) - instant(b),
  avg = (a) =>
    a.length
      ? (a.reduce((s, n) => s + Number(n), 0) / a.length).toFixed(1)
      : "—";
const axes = [
    "Technique",
    "Physique",
    "Tactique",
    "Mental",
    "Régularité",
    "Professionnalisme",
  ],
  tasks = [
    "Précision des passes",
    "Endurance",
    "Lecture du jeu",
    "Concentration",
    "Assiduité",
    "Ponctualité",
  ];
const nav = {
  home: ["Tableau de bord", Home],
  cv: ["Passeport", UserRound],
  perf: ["Performances", BarChart3],
  event: ["Planning", CalendarDays],
  goal: ["Objectifs", Target],
  axis: ["Progression", TrendingUp],
  career: ["Carrière", Medal],
  doc: ["Documents", Folder],
  deal: ["Contrats", FileText],
  cash: ["Finances", Wallet],
  offer: ["Offres", Briefcase],
  apply: ["Candidatures", ClipboardList],
  msg: ["Messages", MessagesSquare],
  team: ["Sportifs", Users],
  club: ["Clubs", Building2],
  school: ["Formation", GraduationCap],
  family: ["Famille", Heart],
  admin: ["Administration", Shield],
  prefs: ["Paramètres", Settings],
  report: ["Bilans", Activity],
  archive: ["Archives", Archive],
  alerts: ["Notifications", Bell],
  scout: ["Scouting", Star],
};
const groups = {
  "Mon espace": "home cv perf event goal axis report",
  Gestion: "career doc deal cash",
  Réseau: "offer apply msg team club scout school family admin",
};
const roles = [
    "Sportif",
    "Agent",
    "Club",
    "Entraîneur",
    "Parent",
    "Administrateur",
  ],
  sports = ["Football", "Basketball"],
  pos = ["Milieu central", "Attaquant", "Gardien", "Défenseur"],
  colors = ["var(--green)", "var(--ocean)", "var(--jade)", "var(--ocean)"];
const sample = () => {
  let people = ["Yanis Diallo", "Lucas Martin", "Ilyas Bennani"].map(
    (name, i) => ({
      name,
      id: id(),
      sport: sports[0],
      position: pos[i],
      club: ["FC Horizon", "AS Atlas", "FC Horizon"][i],
      country: "France",
      status: "Majeur",
      share: i ? "Privé" : "Visible",
    }),
  );
  let rows = [],
    add = (kind, title, v = {}, who = people[0].id) =>
      rows.push({ kind, title, id: id(), who, date: day(), ...v });
  [6.1, 6.8, 6.5, 7.6, 7.1, 8.2, 7.8, 8.6].forEach((rating, i) =>
    add(
      "perf",
      [
        "AS Atlas",
        "FC Union",
        "Racing Sud",
        "Olympique Nord",
        "FC Azur",
        "AS Lyon",
        "AC Paris",
        "FC Riviera",
      ][i],
      {
        rating,
        date: day(-51 + i * 7),
        type: "Match",
        goals: [0, 1, 1, 0, 1, 2, 0, 1][i],
        assists: [1, 0, 2, 1, 0, 1, 2, 1][i],
        minutes: 90,
      },
    ),
  );
  [
    "Entraînement collectif",
    "FC Horizon  –  AS Atlas",
    "Bilan mensuel",
  ].forEach((t, i) =>
    add("event", t, {
      type: ["Entraînement", "Match", "Réunion"][i],
      date: day(1 + i * 2),
      time: ["10:30", "16:00", "09:00"][i],
      place: i === 1 ? "Stade municipal" : "Terrain principal",
    }),
  );
  [82, 76, 84, 78, 89, 92].forEach((level, i) =>
    add("axis", axes[i], { level, target: 95 }),
  );
  ["Précision des passes", "Endurance", "Concentration"].forEach((title, i) =>
    add("goal", title, { progress: [80, 65, 50][i], date: day(12 + i * 7) }),
  );
  add("career", "Coupe régionale", { type: "Palmarès", date: day(-120) });
  add("club", "AS Atlas", { status: "Vérifié", country: "France" });
  add("offer", "AS Atlas", {
    sport: "Football",
    position: "Milieu central",
    type: "Essai",
    status: "Active",
    date: day(30),
    place: "Lyon",
  });
  return { people, rows, log: [] };
};
const common = { title: "Titre", date: "Date", body: "Description" },
  schema = {
    cv: {
      name: "Nom complet",
      sport: sports,
      position: pos,
      club: "Club",
      country: "Nationalité",
      height: "Taille",
      weight: "Poids",
      email: "Adresse e-mail",
      status: ["Majeur", "Mineur"],
      share: ["Privé", "Visible"],
      body: "Parcours",
    },
    perf: {
      title: "Match",
      date: "Date",
      type: ["Match", "Entraînement"],
      rating: "Note",
      minutes: "Minutes jouées",
      goals: "Buts",
      assists: "Passes décisives",
      body: "Observations",
    },
    event: {
      title: "Titre",
      type: [
        "Entraînement",
        "Match",
        "Essai",
        "Réunion",
        "Rendez-vous médical",
        "Évaluation",
      ],
      date: "Date",
      time: "Heure",
      place: "Lieu",
      body: "Détails",
    },
    goal: {
      title: "Objectif",
      date: "Échéance",
      progress: "Progression",
      body: "Points de contrôle",
    },
    axis: {
      title: axes,
      level: "Niveau actuel",
      target: "Cible",
      body: "Observations",
    },
    career: {
      type: [
        "Parcours",
        "Palmarès",
        "Diplôme",
        "Transfert",
        "Blessure",
        "Reprise",
        "Reconversion",
        "Partenaire",
      ],
      ...common,
    },
    doc: {
      type: [
        "Rapport",
        "Vidéos",
        "Diplôme",
        "Mandat",
        "Facture",
        "Contrats",
        "Dossier médical",
        "Autorisation",
      ],
      ...common,
      file: "Fichier",
    },
    deal: {
      title: "Nom",
      type: ["Mandat", "Club", "Sponsor", "Agent", "Transfert"],
      start: "Date de début",
      date: "Date de fin",
      amount: "Montant en euros",
      status: ["En discussion", "Signé", "Terminé"],
      body: "Détails",
    },
    cash: {
      title: "Titre",
      type: [
        "Salaire",
        "Prime",
        "Commission",
        "Facture",
        "Revenus",
        "Dépenses",
      ],
      amount: "Montant en euros",
      date: "Date",
      body: "Description",
    },
    club: {
      title: "Nom du club",
      country: "Pays",
      email: "Adresse e-mail",
      body: "Observations",
    },
    offer: {
      title: "Choisir un club",
      sport: sports,
      position: pos,
      type: ["Essai", "Match", "Formation", "Sponsor", "Transfert"],
      date: "Échéance",
      place: "Lieu",
      status: ["Active", "En pause", "Fermée"],
      body: "Description",
    },
    msg: { title: "Destinataire", body: "Contenu" },
    scout: { ...common, rating: "Note", place: "Club" },
    school: {
      title: "Équipe",
      type: ["Présence", "Scolarité", "Évaluation", "Diplôme", "Formation"],
      date: "Date",
      status: ["Présent", "Absent", "À faire", "Terminé"],
      body: "Résultat",
    },
    family: {
      title: "Responsable légal",
      date: "Date",
      type: ["Autorisation parentale", "Demande de contact", "Dossier"],
      status: ["En attente", "Autorisé", "Refusée"],
      body: "Détails",
    },
  };
const num = {
  amount: 1e9,
  progress: 100,
  rating: 10,
  goals: 200,
  assists: 200,
  minutes: 300,
  height: 260,
  weight: 300,
  level: 100,
  target: 100,
};
const saveFile = (body, name, type) => {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
const escapeIcs = (x) =>
  x
    .replace(/\\/g, "\\\\")
    .replace(/[\r\n]+/g, "\\n")
    .replace(/[,;]/g, "\\$&");
const ics = (rows, t) =>
  saveFile(
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//THALYOS Sport Management//SportCare Pro//FR",
      ...rows.flatMap((r) => [
        "BEGIN:VEVENT",
        "UID:" + escapeIcs(r.external || r.id + "@sportcare"),
        "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""),
        "DTSTART:" + iso(instant(r)),
        "DTEND:" + iso(end(r)),
        "SUMMARY:" + escapeIcs(t(r.title)),
        "LOCATION:" + escapeIcs(t(r.place || "")),
        ...([5, 15, 30, 60, 1440].includes(Number(localStorage.lead))
          ? [
              "BEGIN:VALARM",
              "TRIGGER:-PT" + Number(localStorage.lead) + "M",
              "ACTION:DISPLAY",
              "DESCRIPTION:SportCare Pro",
              "END:VALARM",
            ]
          : []),
        "END:VEVENT",
      ]),
      "END:VCALENDAR",
    ].join("\r\n") + "\r\n",
    "SportCare.ics",
    "text/calendar",
  );
let rev = '"new"';
export function App() {
  const [data, set] = state(null),
    [orgName, setOrgName] = state(""),
    [lang, language] = state(localStorage.lang || "fr"),
    [tab, page] = state("home"),
    [who, pick] = state(""),
    [role, as] = state("Sportif"),
    [modal, edit] = state(null),
    [busy, wait] = state(false),
    [error, fail] = state(""),
    [menu, toggle] = state(false),
    [query, search] = state(""),
    [filter, select] = state(""),
    [qr, code] = state(""),
    [dark, mode] = state(localStorage.dark === "true"),
    [period, season] = state(""),
    [question, ask] = state(0),
    [tick, refresh] = state(0),
    [attempt, retry] = state(0),
    [selected, setDate] = state(""),
    [offset, setOffset] = state(0),
    [journal, findLog] = state(""),
    [conflict, setConflict] = state(""),
    [confirmed, confirmSlot] = state("");
  const t = (k) =>
      L[k]?.[["en", "es", "pt", "ar"].indexOf(lang)] ||
      (k === "Accès nominatif"
        ? "Un rôle par sportif et par adresse e-mail. L’accès au site reste séparé. Aucune invitation ne sera envoyée."
        : k),
    fmt = (d, opt = { day: "numeric", month: "short" }) =>
      new Date(d + "T12:00").toLocaleDateString(lang, opt);
  $.dir = lang === "ar" ? "rtl" : "ltr";
  $.lang = lang;
  $.className = dark ? "dark" : "";
  useEffect(() => {
    fetch(scoped("/data"))
      .then(async (r) => {
        if (!r.ok) {
          fail(
            r.status === 403 ? "Accès non autorisé" : "Connexion indisponible",
          );
          return;
        }
        rev = '"' + r.headers.get("x-revision") + '"';
        const value = await r.json();
        if (value?.access && !value.access.owner) as(value.access.role);
        if (org && (!value || value.access?.owner))
          fetch("/organizations")
            .then((r) => r.json())
            .then((items) =>
              setOrgName(items.find((o) => o.id === org)?.name || ""),
            )
            .catch(() => {});
        const next = value || {
          ...(org
            ? {
                people: [
                  {
                    id: id(),
                    name: t("Nouveau sportif"),
                    sport: sports[0],
                    position: pos[0],
                    club: "",
                    country: "",
                    status: "Majeur",
                    share: "Privé",
                  },
                ],
                rows: [],
                log: [],
              }
            : sample()),
          access: { owner: true },
          members: [],
        };
        set(next);
      })
      .catch(() => fail("Connexion indisponible"));
    let timer = setInterval(() => refresh((x) => x + 1), 30000);
    return () => clearInterval(timer);
  }, [attempt]);
  const person =
    data?.people.find((x) => x.id === (who || data.selected)) ||
    data?.people[0];
  useEffect(() => {
    if (person)
      QR.toDataURL(
        [person.name, t(person.sport), t(person.position), person.club].join(
          " • ",
        ),
        { margin: 1 },
      ).then(code);
  }, [person, lang]);
  useEffect(() => {
    if (!modal || typeof document.querySelector !== "function") return;
    const before = document.activeElement,
      form = document.querySelector("form[role=dialog]");
    form?.querySelector("input,select,textarea")?.focus();
    return () => before?.focus?.();
  }, [modal]);
  if (!data)
    return (
      <section className="welcome">
        <Signature />
        <Product />
        <div role="status">
          {error ? t(error) : "…"}
          {error ? (
            <button
              onClick={() => {
                fail("");
                retry((n) => n + 1);
              }}
            >
              {t("Réessayer")}
            </button>
          ) : (
            "…"
          )}
        </div>
      </section>
    );
  const owner = data.access?.owner === true;
  const writable = (k) => can(role, k);
  async function reload() {
    wait(true);
    try {
      const res = await fetch(scoped("/data"));
      if (res.status === 401 || res.status === 403) {
        set(null);
        edit(null);
        fail("Accès non autorisé");
        return;
      }
      if (!res.ok) throw Error();
      const v = await res.json();
      if (v) {
        set(v);
        rev = '"' + res.headers.get("x-revision") + '"';
        if (!v.access.owner) {
          as(v.access.role);
          go("home");
        }
      }
      fail("");
    } catch {
      fail("Connexion indisponible");
    } finally {
      wait(false);
    }
  }
  const go = (k) => {
    page(k);
    toggle(false);
    search("");
    setDate("");
    setOffset(0);
    findLog("");
    select("");
    season("");
    fail("");
    window.scrollTo(0, 0);
  };
  const choose = (x) => {
    pick(x);
    go("home");
  };
  const rows = data.rows.filter(
      (r) =>
        !r.archive &&
        (r.who === person.id || ["club", "offer"].includes(r.kind)),
    ),
    list = (k) =>
      rows.filter(
        (r) =>
          r.kind === k &&
          (!period ||
            r.date?.startsWith(period) ||
            !["perf", "axis", "career", "goal", "cash"].includes(k)),
      ),
    clubs = list("club"),
    verified = (x) =>
      clubs.some((c) => c.title === x && c.status === "Vérifié"),
    matches = list("perf")
      .filter(
        (r) => r.type === "Match" && (!period || r.date.startsWith(period)),
      )
      .sort(sort),
    sum = (k) => matches.reduce((s, r) => s + Number(r[k] || 0), 0),
    events = list("event").filter(soon).sort(sort),
    goals = list("goal").filter((r) => r.progress < 100),
    levels = axes.map(
      (a) =>
        list("axis")
          .filter((x) => x.title === a)
          .sort((a, b) => sort(b, a))[0],
    ),
    score = avg(levels.filter(Boolean).map((r) => r.level)),
    alerts = rows.filter((r) => due(r, day, soon, role)).sort(sort),
    urgency = (r) => due(r, day, soon, role),
    basket = person.sport === "Basketball";
  async function save(next, label) {
    if (busy) return;
    wait(true);
    fail("");
    next.selected =
      next.people.find((x) => x.id === person.id)?.id || next.people[0].id;
    next.log = [{ date: new Date().toISOString(), label }, ...data.log].slice(
      0,
      250,
    );
    try {
      let r = await fetch(scoped("/data"), {
        method: "PUT",
        body: JSON.stringify(next),
        headers: {
          "x-sportcare": "1",
          "if-match": rev,
          "content-type": "application/json",
        },
      });
      if (r.status === 401 || r.status === 403) {
        set(null);
        edit(null);
        return fail("Accès non autorisé");
      }
      if (!r.ok)
        throw Error(
          r.status === 409
            ? "Conflit de version. Rechargez la page."
            : r.status === 400
              ? "Vérifiez les données et les doublons"
              : r.status === 403
                ? "Accès non autorisé"
                : "Sauvegarde impossible",
        );
      rev = '"' + r.headers.get("x-revision") + '"';
      set(await r.json());
      edit(null);
      return true;
    } catch (e) {
      fail(e.message || "Sauvegarde impossible");
    } finally {
      wait(false);
    }
  }
  const store = (...items) =>
    save(
      {
        ...data,
        rows: [
          ...items,
          ...data.rows.filter((x) => !items.some((y) => x.id === y.id)),
        ],
      },
      nav[items[0].kind][0],
    );
  function open(kind = tab, r = {}) {
    fail("");
    setConflict("");
    confirmSlot("");
    edit({ kind, date: day(), who: person.id, ...r });
  }
  async function submit(e) {
    e.preventDefault();
    let f = new FormData(e.currentTarget),
      v = { ...modal, id: modal.id || id() };
    for (let [k, x] of f) {
      if (k === "file") {
        if (!x.size) continue;
        if (x.size > 25000000)
          return fail("Le fichier doit faire moins de 25 Mo.");
        let path = "/files/" + id();
        wait(true);
        try {
          let r = await fetch(scoped(path), {
            method: "PUT",
            headers: { "x-sportcare": "1" },
            body: x,
          });
          if (!r.ok) throw Error();
          v.file = path;
          v.filename = x.name;
          v.clips = [];
          if (x.name.toLowerCase().endsWith(".pdf") && v.type === "Rapport") {
            try {
              let contents = await extract(x);
              v.body =
                (v.body || "") + "\n" + (contents || t("Aucun résultat"));
            } catch {
              v.body = (v.body || "") + "\n" + t("Indisponible");
            }
          }
          if (x.name.toLowerCase().endsWith(".txt"))
            v.body = (v.body || "") + "\n" + (await x.text()).slice(0, 6000);
        } catch {
          return fail("Sauvegarde impossible");
        } finally {
          wait(false);
        }
      } else if (
        [
          "effort",
          "criterion0",
          "criterion1",
          "criterion2",
          "duration",
          "repeat",
          "parts",
        ].includes(k)
      ) {
        if (x === "") delete v[k];
        else v[k] = Number(x);
      } else v[k] = k in num ? Number(x) : x.trim();
    }
    if (v.kind === "event") {
      const n = v.repeat || 1;
      delete v.repeat;
      const group = series(v, n, id);
      try {
        const key = JSON.stringify([v.date, v.time, v.zone, v.duration, n]);
        for (const row of group) instant(row);
        if (
          group.some((row) => list("event").some((old) => overlap(old, row))) &&
          confirmed !== key
        ) {
          setConflict(key);
          return fail("Horaire déjà pris");
        }
      } catch {
        return fail("Heure inexistante");
      }
      return store(...group);
    }
    if (v.kind === "cash") {
      const n = v.parts || 1;
      delete v.parts;
      if (v.type !== "Facture") {
        if (n > 1 || v.partial || v.paid)
          return fail("Vérifiez les données et les doublons");
        delete v.partial;
      } else if (v.amount <= 0 || (v.partial || 0) >= cents(v.amount))
        return fail("Vérifiez les données et les doublons");
      if (n > 1) {
        let bills;
        try {
          bills = splitBill(v, n, id);
        } catch {
          return fail("Vérifiez les données et les doublons");
        }
        return store(...bills);
      }
    }
    if (v.kind === "goal" && v.body?.trim()) {
      const parts = v.body.split("\n").filter((x) => x.trim());
      const done =
        modal.progress === 100 ? parts.map((_, i) => i) : modal.checked || [];
      v.checked = modal.body === v.body ? done : [];
      v.progress = Math.round((v.checked.length * 100) / parts.length);
    }
    if (v.kind === "cash" && v.type !== "Facture") delete v.paid;
    if (v.kind === "msg") {
      v.sender = role;
      v.read = false;
      if (!v.body.trim()) return fail("Contenu");
    }
    if (v.kind === "offer")
      v.clubId = clubs.find((c) => c.title === v.title)?.id;

    if (
      v.kind === "club" &&
      v.title !== modal.title &&
      modal.id &&
      list("offer").some((x) => x.clubId === v.id)
    )
      return fail("Vérifiez les données et les doublons");
    if (v.start && v.start > v.date) return fail("Date de fin");
    if (v.kind === "cv") {
      if (!owner) v.status = person.status;
      if (v.status === "Mineur") v.share = "Privé";
      let ok = await save(
        {
          ...data,
          people: modal.id
            ? data.people.map((p) => (p.id === v.id ? v : p))
            : [...data.people, v],
        },
        "Profil",
      );
      if (ok) pick(v.id);
      return;
    }
    if (
      v.kind === "club" &&
      v.title !== modal.title &&
      modal.id &&
      list("offer").some((x) => x.clubId === v.id)
    )
      return fail("Vérifiez les données et les doublons");
    if (v.start && v.start > v.date) return fail("Date de fin");
    if (v.kind === "cv") {
      if (!owner) v.status = person.status;
      if (v.status === "Mineur") v.share = "Privé";
      let ok = await save(
        {
          ...data,
          people: modal.id
            ? data.people.map((p) => (p.id === v.id ? v : p))
            : [...data.people, v],
        },
        "Profil",
      );
      if (ok) pick(v.id);
      return;
    }
    if (v.kind === "goal" && !v.body?.trim()) v.checked = [];
    if (
      v.kind === "club" &&
      (!modal.id || v.title !== modal.title || v.email !== modal.email)
    )
      v.status = "Non vérifié";
    if (v.kind === "offer" && !verified(v.title))
      return fail("Vérification en attente");
    await store(v);
  }
  function plan() {
    let todo = levels
      .map((a, i) =>
        a && a.level < a.target && !goals.some((g) => g.title === tasks[i])
          ? {
              kind: "goal",
              title: tasks[i],
              who: person.id,
              id: id(),
              progress: 0,
              date: day(14 + i * 2),
              body: [
                t("Séance de travail") + " · " + t(tasks[i]),
                t("Évaluation") + " · " + a.level + " / " + a.target,
                t("Bilan"),
              ].join("\n"),
            }
          : null,
      )
      .filter(Boolean);
    if (todo.length) store(...todo).then((ok) => ok && go("goal"));
    else go("goal");
  }
  const btn = (label, action, I = Plus, cls = "primary") => (
    <button className={cls} disabled={busy} onClick={action}>
      <I size={17} />
      {t(label)}
    </button>
  );
  const empty = <p className="empty">{t("Aucun élément")}</p>;
  const row = (r, i) => {
    const [key, I] = nav[r.kind],
      done = r.progress === 100;
    const checks =
      r.kind === "goal" && r.body
        ? r.body.split("\n").filter((x) => x.trim())
        : [];
    const suggested =
      r.kind === "doc" && r.type === "Rapport"
        ? detect(r.body || "", axes, L)
        : [];
    return (
      <article key={r.id} className="row">
        <i style={{ color: colors[i % 4] }}>
          <I />
        </i>
        <div className="grow">
          <strong dir="auto">{t(r.title)}</strong>
          {r.kind === "cash" && (
            <Bill
              {...{ r, t, store, lang, list }}
              canEdit={!r.archive && writable("cash")}
            />
          )}
          {r.kind === "deal" && (
            <Receipt
              {...{ r, t, store, saveFile }}
              canEdit={!r.archive && writable("deal")}
            />
          )}
          {r.kind === "apply" && r.decisions && (
            <details className="extra">
              <summary>{t("Historique des décisions")}</summary>
              {r.decisions.map((x, i) => (
                <small key={i}>
                  {x.date.slice(0, 10)} · {t(x.status)} · {t(x.role)}
                </small>
              ))}
            </details>
          )}
          {urgency(r) && (
            <span
              className={"flag " + (urgency(r) === "En retard" ? "late" : "")}
            >
              {t(urgency(r))}
            </span>
          )}
          {r.kind === "event" && list("event").some((x) => overlap(x, r)) && (
            <span className="flag late">{t("Séances simultanées")}</span>
          )}
          <small>
            {[
              r.kind === "msg" && t(r.sender || "Administrateur"),
              r.kind === "apply" &&
                data.people.find((x) => x.id === r.who)?.name,
              r.type && t(r.type),
              r.date && fmt(r.date),
              r.time,
              r.zone,
              r.duration && r.duration + " min",
              r.competition,
              r.effort != null &&
                t("Effort ressenti sur 10") + " · " + r.effort,
              r.place && t(r.place),
              r.status && t(r.status),
              r.position && t(r.position),
              r.sport && t(r.sport),
              r.amount != null &&
                r.amount.toLocaleString(lang, {
                  style: "currency",
                  currency: "EUR",
                }),
              r.type === "Facture" && t(r.paid ? "Encaissée" : "À encaisser"),
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
          {checks.length > 0 && (
            <div className="checks">
              {checks.map((x, j) => {
                let checked = r.checked || [],
                  on = done || checked.includes(j);
                return (
                  <button
                    key={j}
                    disabled={!writable("goal") || busy}
                    className={on ? "done" : ""}
                    aria-pressed={on}
                    onClick={() => {
                      let current = done ? checks.map((_, k) => k) : checked;
                      let values = on
                        ? current.filter((k) => j !== k)
                        : [...current, j];
                      store({
                        ...r,
                        checked: values,
                        progress: Math.round(
                          (100 * values.length) / checks.length,
                        ),
                      });
                    }}
                  >
                    {on ? <Check /> : <Target />}
                    {x}
                  </button>
                );
              })}
            </div>
          )}
          {writable("axis") && suggested.length > 0 && (
            <div className="checks">
              <small>{t("Repères détectés")}</small>
              {suggested.map((x) => (
                <button
                  key={x.title}
                  onClick={() =>
                    open("axis", {
                      ...x,
                      target: 100,
                      body: t("Source") + " · " + r.title,
                    })
                  }
                >
                  {t(x.title)} · {x.level}/100 · {t("Évaluer")}
                </button>
              ))}
            </div>
          )}
          {r.filename && /\.(mp4|webm)$/i.test(r.filename) && (
            <Player r={r} t={t} store={store} />
          )}
          {!checks.length && r.body && <p className="wrap">{r.body}</p>}
          {r.progress != null && <progress value={r.progress} max="100" />}
          {r.file && (
            <a href={scoped(r.file)} download={r.filename}>
              {r.filename}
            </a>
          )}
        </div>
        {!r.archive &&
          r.kind === "cash" &&
          r.type === "Facture" &&
          writable("cash") &&
          btn(
            r.paid ? "Annuler l’encaissement" : "Marquer encaissée",
            () => store({ ...r, paid: !r.paid }),
            Check,
            "soft",
          )}
        {!r.archive &&
          r.kind === "scout" &&
          writable("scout") &&
          btn(
            r.watch ? "Retirer du suivi" : "Suivre",
            () => store({ ...r, watch: !r.watch }),
            Star,
            "soft",
          )}
        {!r.archive &&
          r.kind === "family" &&
          writable("family") &&
          r.status === "En attente" &&
          ["Autorisé", "Refusée"].map((x) => (
            <button key={x} onClick={() => store({ ...r, status: x })}>
              {t(x)}
            </button>
          ))}
        {!r.archive &&
          r.kind === "goal" &&
          !done &&
          writable("event") &&
          btn(
            "Planifier une séance",
            () =>
              open("event", {
                date: day(1),
                time: "10:00",
                title: t(r.title),
                type: "Entraînement",
                goalId: r.id,
              }),
            CalendarDays,
            "soft",
          )}
        {r.rating != null && <b className="badge">{r.rating}/10</b>}
        {r.level != null && (
          <b>
            {r.level} / {r.target}
          </b>
        )}
        {r.kind === "goal" && (
          <>
            <b>{r.progress}%</b>
            {!done &&
              writable("goal") &&
              btn(
                "Terminé",
                () => store({ ...r, progress: 100 }),
                Check,
                "soft",
              )}
          </>
        )}
        {r.kind === "club" &&
          role === "Administrateur" &&
          !r.archive &&
          r.status !== "Vérifié" &&
          btn("Vérifier", () => store({ ...r, status: "Vérifié" }), Check)}
        {r.kind === "offer" && r.status === "Active" && !soon(r) && (
          <b>{t("Échéance dépassée")}</b>
        )}
        {!r.archive &&
          r.kind === "offer" &&
          ["Club", "Administrateur"].includes(role) &&
          verified(r.title) &&
          soon(r) &&
          ["Active", "En pause"].includes(r.status) &&
          btn(
            r.status === "Active" ? "En pause" : "Active",
            () =>
              store({
                ...r,
                status: r.status === "Active" ? "En pause" : "Active",
              }),
            Repeat,
            "soft",
          )}
        {!r.archive &&
          r.kind === "offer" &&
          ["Sportif", "Administrateur"].includes(role) &&
          r.status === "Active" &&
          soon(r) &&
          verified(r.title) &&
          r.sport === person.sport &&
          r.position === person.position &&
          person.status === "Majeur" &&
          person.share === "Visible" &&
          !list("apply").some((a) => a.offer === r.id) &&
          btn(
            "Postuler",
            () =>
              store({
                kind: "apply",
                id: id(),
                date: day(),
                who: person.id,
                title: r.title,
                status: "En attente",
                offer: r.id,
              }),
            Send,
          )}
        {r.kind === "apply" &&
          r.status === "En attente" &&
          ["Club", "Administrateur"].includes(role) &&
          ["Acceptée", "Refusée"].map((x) => (
            <button key={x} onClick={() => store({ ...r, status: x })}>
              {t(x)}
            </button>
          ))}
        {r.kind === "apply" &&
          ["Club", "Administrateur"].includes(role) &&
          r.status === "Acceptée" &&
          btn(
            "Proposer un essai",
            () =>
              open("event", {
                title: r.title,
                type: "Essai",
                date: day(1),
                time: "10:00",
              }),
            CalendarDays,
            "soft",
          )}
        {r.kind === "msg" &&
          !r.read &&
          role === r.title &&
          btn(
            "Marquer comme lu",
            () => store({ ...r, read: true }),
            Check,
            "soft",
          )}
        {r.kind === "msg" &&
          btn(
            "Réponse",
            () =>
              open("msg", {
                title:
                  r.sender === role ? r.title : r.sender || "Administrateur",
                body: "↪ " + r.body.slice(0, 75) + "\n",
              }),
            MessagesSquare,
            "soft",
          )}
        {r.kind === "apply" &&
          person.status === "Majeur" &&
          person.share === "Visible" &&
          btn(
            "Nouveau message",
            () =>
              open("msg", {
                title: role === "Club" ? "Sportif" : "Club",
                who: r.who,
                body: r.title + " · ",
              }),
            MessagesSquare,
            "soft",
          )}
        {writable(r.kind) &&
          (r.kind !== "msg" || role === "Administrateur") &&
          !(r.kind === "apply" && role === "Club") &&
          (r.archive ? (
            btn("Restaurer", () => store({ ...r, archive: false }), Repeat)
          ) : (
            <>
              {!["apply", "msg"].includes(r.kind) && (
                <button
                  aria-label={t("Modifier")}
                  onClick={() => open(r.kind, r)}
                  className="icon"
                >
                  <Pencil />
                </button>
              )}
              {(r.kind !== "club" || role === "Administrateur") && (
                <button
                  className="icon"
                  aria-label={t("Archiver")}
                  disabled={busy}
                  onClick={() => store({ ...r, archive: true })}
                >
                  <Archive />
                </button>
              )}
            </>
          ))}
      </article>
    );
  };
  const stats = [
    [Trophy, "Matchs joués", matches.length],
    [Target, basket ? "Points" : "Buts", sum("goals")],
    [Flag, "Passes décisives", sum("assists")],
    [Star, "Note moyenne", avg(matches.map((x) => x.rating))],
  ];
  const cards = (
    <div className="stats">
      {stats.map(([I, k, v], i) => (
        <div className="panel metric" key={k}>
          <i style={{ color: colors[i] }}>
            <I />
          </i>
          <div>
            <small>{t(k)}</small>
            <b>
              {v}
              {i === 3 && <em>/10</em>}
            </b>
          </div>
        </div>
      ))}
    </div>
  );
  const heading = (label, k) => (
    <div className="between">
      <h2>{t(label)}</h2>
      {k && (
        <button className="link" onClick={() => go(k)}>
          {t("Tout voir")}
        </button>
      )}
    </div>
  );
  const curve = matches.slice(-8),
    pts = curve.map((r, i) => [
      28 + (i * 510) / Math.max(1, curve.length - 1),
      169 - r.rating * 15,
    ]);
  const chart = (
    <section className="panel">
      {heading("Évolution des notes", "perf")}
      <small>
        {t("Derniers matchs")} · {t("Sur 10")}
      </small>
      {curve.length ? (
        <svg viewBox="0 0 565 202" className="chart" direction="ltr">
          <defs>
            <linearGradient id="fade" x2="0" y2="1">
              <stop stopColor="#00C17B" stopOpacity=".29" />
              <stop offset="1" stopColor="#00C17B" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {[0, 2, 4, 6, 8, 10].map((n) => (
            <g key={n}>
              <text x="0" y={174 - n * 15}>
                {n}
              </text>
              <path
                d={"M28 " + (169 - n * 15) + "h510"}
                stroke="currentColor"
                opacity=".14"
                strokeDasharray="4 4"
              />
            </g>
          ))}
          <path fill="url(#fade)" d={"M" + pts.join(" L") + " V169 H28 Z"} />
          <polyline
            fill="none"
            stroke="var(--jade)"
            strokeWidth="3"
            points={pts.join(" ")}
          />
          {pts.map(([x, y], i) => (
            <g key={i}>
              <circle
                cx={x}
                cy={y}
                r="5"
                stroke="var(--jade)"
                fill="var(--paper)"
                strokeWidth="3"
              >
                <title>{curve[i].title + " · " + curve[i].rating}</title>
              </circle>
              <text x={x} y="194" textAnchor="middle">
                {fmt(curve[i].date, { day: "2-digit", month: "2-digit" })}
              </text>
            </g>
          ))}
        </svg>
      ) : (
        empty
      )}
    </section>
  );
  const agenda = (
    <section className="panel">
      {heading("Prochains événements", "event")}
      {events.length
        ? events.slice(0, 3).map((r) => (
            <button
              className="agenda"
              key={r.id}
              onClick={() =>
                writable("event") ? open("event", r) : go("event")
              }
            >
              <div className="date">
                {fmt(r.date, { month: "short" })}
                <b>{fmt(r.date, { day: "numeric" })}</b>
              </div>
              <div>
                <strong dir="auto">{t(r.title)}</strong>
                {r.kind === "event" &&
                  list("event").some((x) => overlap(x, r)) && (
                    <span className="flag late">
                      {t("Séances simultanées")}
                    </span>
                  )}
                <small>
                  <Clock />
                  {r.time}{" "}
                  {r.place && (
                    <>
                      <MapPin />
                      {t(r.place)}
                    </>
                  )}
                </small>
              </div>
            </button>
          ))
        : empty}
    </section>
  );
  const summary = (
    <section className="panel">
      {heading("Objectifs actifs", "goal")}
      {goals.length
        ? goals.slice(0, 3).map((r) => (
            <button
              key={r.id}
              className="task"
              onClick={() => (writable("goal") ? open("goal", r) : go("goal"))}
            >
              <span className="between">
                {t(r.title)}
                <b>{r.progress}%</b>
              </span>
              <progress max="100" value={r.progress} />
            </button>
          ))
        : empty}
    </section>
  );
  const overview = (
    <>
      <div className="hero">
        <div>
          <small>
            {t("Saison")} {new Date().getFullYear()} /{" "}
            {new Date().getFullYear() + 1}
          </small>
          <h1>
            {t("Bonjour")}, {person.name.split(" ")[0]} !
          </h1>
          <p>
            {t(person.position)} · {person.club} · {t(person.sport)}
          </p>
          {btn("Voir le profil", () => go("cv"), UserRound, "white")}
        </div>
      </div>
      {cards}
      <div className="double">
        {chart}
        {agenda}
      </div>
      <div className="double">
        <section className="panel">
          {heading("Dernières performances", "perf")}
          {matches.length ? matches.slice(-3).reverse().map(row) : empty}
        </section>
        {summary}
      </div>
    </>
  );

  const missing = levels
    .filter((a) => a && a.level < a.target)
    .sort((a, b) => b.target - b.level - (a.target - a.level));
  const report = (
    <>
      <section className="panel passport">
        <div className="reportBrand">
          <Signature />
          <div>
            <Product />
            <strong>{t(tab === "cv" ? "Passeport" : "Bilan sportif")}</strong>
          </div>
        </div>
        <div>
          <small>
            {t("Profil sportif")} · {period || t("Toutes les saisons")}
          </small>
          <h1>{person.name}</h1>
          <p>
            {[
              t(person.sport),
              t(person.position),
              person.club,
              t(person.country),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p>{person.body}</p>
        </div>
        <img className="profileQR" width="112" src={qr} alt="QR" />
      </section>
      {cards}
      {tab === "report" && (
        <Snapshot
          {...{ tab, list, t, alerts, matches, lang, select, filter, urgency }}
        />
      )}
      {tab === "cv" ? (
        <section className="panel">
          {heading("Parcours")}
          {list("career")
            .filter((x) =>
              ["Palmarès", "Parcours", "Diplôme", "Transfert"].includes(x.type),
            )
            .map(row)}
        </section>
      ) : (
        chart
      )}
      <section className="panel">
        {heading("Évaluations")}
        <div className="levels">
          {axes.map((a, i) => (
            <div key={a}>
              <span className="between">
                {t(a)}
                <b>{levels[i]?.level ?? t("Non évalué")}</b>
              </span>
              <progress max="100" value={levels[i]?.level || 0} />
            </div>
          ))}
        </div>
      </section>
      {tab === "report" && (
        <>
          <section className="panel">
            {heading("Recommandations")}{" "}
            {missing.length
              ? missing.map((a) => (
                  <p key={a.title}>
                    {t(a.title)} · {t(tasks[axes.indexOf(a.title)])} · {a.level}{" "}
                    / {a.target}
                  </p>
                ))
              : t(levels.every(Boolean) ? "Objectif atteint" : "Non évalué")}
          </section>
          {summary}
        </>
      )}
    </>
  );
  const money = (kind) =>
    list("cash")
      .filter((x) => (x.type === "Dépenses") === kind)
      .reduce((a, r) => a + received(r), 0) / 100;
  const allowed = person.status === "Majeur" && person.share === "Visible";
  const compatible = list("offer").filter(
    (x) =>
      x.sport === person.sport &&
      x.position === person.position &&
      x.status === "Active" &&
      soon(x) &&
      verified(x.title),
  );
  const filtered = (
    tab === "archive"
      ? data.rows.filter(
          (x) =>
            x.archive &&
            (x.who === person.id || ["club", "offer"].includes(x.kind)),
        )
      : tab === "alerts"
        ? alerts
        : tab === "msg" && role !== "Administrateur"
          ? list(tab).filter((x) => x.sender === role || x.title === role)
          : list(tab)
  )
    .filter(
      (r) =>
        (!selected || tab !== "event" || r.date === selected) &&
        (!query ||
          Object.values(r).some((x) =>
            String(t(x)).toLowerCase().includes(query.toLowerCase()),
          )) &&
        (!filter ||
          (tab === "event"
            ? (filter === "À venir") === soon(r)
            : tab === "offer"
              ? filter === "Compatibilité"
                ? compatible.includes(r)
                : r.status === filter
              : tab === "msg"
                ? filter === "Non lus"
                  ? r.title === role && !r.read
                  : filter === "Envoyés"
                    ? r.sender === role
                    : r.title === role
                : tab === "alerts"
                  ? urgency(r) === filter
                  : filter === "Liste de suivi"
                    ? r.watch
                    : filter === "À encaisser"
                      ? outstanding(r)
                      : r.type === filter || r.status === filter)) &&
        (!period || r.date.startsWith(period)),
    )
    .sort((a, b) =>
      ["event", "alerts", "deal", "goal"].includes(tab)
        ? sort(a, b)
        : sort(b, a),
    );
  const opts =
    tab === "event"
      ? ["À venir", "Passés"]
      : tab === "offer"
        ? ["Compatibilité", "Active", "En pause", "Fermée"]
        : tab === "msg"
          ? ["Boîte de réception", "Envoyés", "Non lus"]
          : tab === "scout"
            ? ["Liste de suivi"]
            : tab === "alerts"
              ? ["En retard", "Sous 7 jours", "De 8 à 30 jours", "Non lus"]
              : tab === "apply"
                ? ["En attente", "Acceptée", "Refusée"]
                : [
                    ...(schema[tab]?.type || []),
                    ...(schema[tab]?.status || []),
                    ...(tab === "cash" ? ["À encaisser"] : []),
                  ];
  const selectBox = (value, change, values, label) => (
    <select
      aria-label={t(label)}
      value={value}
      onChange={(e) => change(e.target.value)}
    >
      {values.map((v) => (
        <option key={v} value={v}>
          {t(v || label)}
        </option>
      ))}
    </select>
  );
  const years = selectBox(
    period,
    season,
    [
      "",
      ...new Set(
        rows
          .filter((r) =>
            ["axis", "goal", "perf", "career", "cash"].includes(r.kind),
          )
          .map((r) => r.date.slice(0, 4))
          .sort()
          .reverse(),
      ),
    ],
    "Toutes les saisons",
  );
  const create = () =>
    open(
      tab === "team" ? "cv" : tab,
      tab === "event"
        ? { date: selected || day(1), time: "10:00" }
        : tab === "offer"
          ? { date: day(30) }
          : {},
    );
  const toolbar = (
    <div className="toolbar">
      {["perf", "cv", "report", "cash"].includes(tab) && years}
      {tab === "cash" &&
        btn(
          "Exporter en CSV",
          () =>
            saveFile(
              csv(filtered, t),
              "SportCare.csv",
              "text/csv;charset=utf-8",
            ),
          Download,
          "soft",
        )}
      {["cv", "report"].includes(tab) &&
        btn("Exporter en PDF", () => window.print(), Printer, "soft")}
      {tab === "cv" &&
        writable("cv") &&
        btn("Modifier le profil", () => open("cv", person), Pencil)}
      {tab === "event" &&
        btn("Exporter le calendrier", () => ics(filtered, t), Download, "soft")}
      {tab === "axis" &&
        writable("goal") &&
        levels.some(Boolean) &&
        btn("Générer le plan", plan, Target, "soft")}
      {((schema[tab] &&
        tab !== "cv" &&
        writable(tab) &&
        (tab !== "club" || role === "Administrateur") &&
        (tab !== "offer" || clubs.some((c) => verified(c.title)))) ||
        (tab === "team" && role === "Administrateur")) &&
        btn(
          {
            team: "Ajouter un sportif",
            event: "Ajouter un événement",
            goal: "Ajouter un objectif",
            axis: "Nouvelle évaluation",
            offer: "Créer une offre",
            msg: "Nouveau message",
          }[tab] || "Ajouter",
          create,
        )}
    </div>
  );
  const records = (
    <>
      {tab === "event" && writable("event") && (
        <CalendarInput
          key={person.id + rev}
          t={t}
          rows={data.rows.filter(
            (x) => x.kind === "event" && x.who === person.id,
          )}
          who={person.id}
          id={id}
          store={store}
        />
      )}
      {tab === "scout" && <Compare rows={list("scout")} t={t} />}
      {tab === "perf" && (
        <Load key={person.id} rows={list("perf")} t={t} day={day} />
      )}
      {tab === "event" && (
        <Week
          {...{ day, fmt, t, selected, setDate, offset, setOffset }}
          rows={list("event")}
        />
      )}
      <Snapshot
        {...{ tab, list, t, alerts, matches, lang, select, filter, urgency }}
      />
      {tab === "cash" && (
        <small>{t("Seuls les versements reçus sont comptabilisés.")}</small>
      )}
      {tab === "perf" && (
        <>
          {cards}
          {chart}
        </>
      )}
      {tab === "cash" && (
        <div className="stats">
          {["Revenus", "Dépenses", "Solde", "À encaisser"].map((x, i) => (
            <section className="panel" key={x}>
              <small>{t(x)}</small>
              <h2>
                {[
                  money(false),
                  money(true),
                  money(false) - money(true),
                  list("cash")
                    .filter(outstanding)
                    .reduce((a, r) => a + remains(r), 0) / 100,
                ][i].toLocaleString(lang, {
                  style: "currency",
                  currency: "EUR",
                })}
              </h2>
            </section>
          ))}
        </div>
      )}
      {tab === "axis" && (
        <section className="panel">
          {heading("SportCare Score")}
          <h1>{score} / 100</h1>
          <small>
            {t("Évaluation manuelle")} · {levels.filter(Boolean).length}/6
          </small>
        </section>
      )}
      {tab === "offer" && (
        <section className="panel">
          {heading("Compatibilité")}
          <p>
            {allowed
              ? compatible.length +
                " · " +
                t(person.sport) +
                " · " +
                t(person.position)
              : t("Ce profil est privé.")}
          </p>
          {!verified(clubs[0]?.title) &&
            !clubs.some((c) => verified(c.title)) &&
            btn("Clubs", () => go("club"), Building2)}
        </section>
      )}
      {tab === "msg" && (
        <small>
          {t("Envoi interne")} · {person.name} · {t(role)} ·{" "}
          {t("Boîte de réception")} (
          {list("msg").filter((r) => r.title === role && !r.read).length})
        </small>
      )}
      {tab === "apply" && (
        <small>
          {t("Club")} / {t("Administrateur")} · {t("Accepter")} / {t("Refuser")}
        </small>
      )}
      {tab === "career" && (
        <section className="panel">
          {heading("Préparer un entretien")}
          <p>
            {t(
              [
                "Quelle est votre priorité cette saison ?",
                "Quel est votre principal point fort ?",
                "Quelle compétence souhaitez-vous développer ?",
              ][question],
            )}
          </p>
          {btn("Suivant", () => ask((question + 1) % 3), Repeat, "soft")}
        </section>
      )}
      <section className="panel">
        <div className="toolbar">
          <input
            placeholder={t("Rechercher")}
            aria-label={t("Rechercher")}
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {opts.length > 0 && selectBox(filter, select, ["", ...opts], "Tous")}
        </div>
        {(query || filter || selected) && (
          <div className="between results">
            <small>
              {filtered.length} · {t("Résultats filtrés")}
            </small>
            {btn(
              "Réinitialiser les filtres",
              () => {
                search("");
                select("");
                setDate("");
                season("");
              },
              Repeat,
              "link",
            )}
          </div>
        )}
        {filtered.length ? filtered.map(row) : empty}
      </section>
    </>
  );
  const roster = (
    <section className="panel">
      {heading("Comparateur")}
      {data.people.map((p) => {
        let m = data.rows.filter(
          (r) =>
            !r.archive &&
            r.who === p.id &&
            r.kind === "perf" &&
            r.type === "Match",
        );
        return (
          <article key={p.id} className="row">
            <i>
              <UserRound />
            </i>
            <div className="grow">
              <strong>{p.name}</strong>
              <small>
                {p.club} · {t(p.position)} · {t(p.share)}
              </small>
            </div>
            <div>
              {role === "Club" ? (
                t("Données indisponibles")
              ) : (
                <>
                  {m.length} {t("Matchs joués")} · {avg(m.map((r) => r.rating))}
                  /10
                </>
              )}
            </div>
            {btn(
              "Voir le profil",
              () => {
                pick(p.id);
                go("cv");
              },
              UserRound,
              "soft",
            )}
          </article>
        );
      })}
    </section>
  );
  const pref = (
    <section className="panel">
      {heading("Préproduction privée")}
      <p>
        {t("Données fictives uniquement")} ·{" "}
        {t("Seul le propriétaire peut tester les différents rôles.")}
      </p>
      <p>
        Supabase · {t("Accès privé")} · {t(role)}
      </p>
      <p>{t("Services externes non connectés")} · Stripe, IA, e-mail</p>
      <div className="toolbar">
        {btn(
          "Exporter les données",
          () =>
            saveFile(
              JSON.stringify(data, null, 2),
              "SportCare.json",
              "application/json",
            ),
          Download,
        )}
        {btn(
          "Mode sombre",
          () => {
            localStorage.dark = !dark;
            mode(!dark);
          },
          dark ? Sun : Moon,
          "soft",
        )}
        {btn("Archives", () => go("archive"), Archive, "soft")}
      </div>
      <p>
        <a href="https://unsplash.com/photos/d-f7hjdjNjw">
          Skiking Photos / Unsplash
        </a>
      </p>
    </section>
  );
  const admin = (
    <>
      {owner && <Accounts data={data} busy={busy} save={save} t={t} />}
      {owner && <Organizations t={t} />}
      {pref}
      <section className="panel">
        {heading("Journal des activités")}
        <input
          className="logquery"
          placeholder={t("Recherche dans le journal")}
          aria-label={t("Recherche dans le journal")}
          value={journal}
          onChange={(e) => findLog(e.target.value)}
        />
        {data.log.length
          ? data.log
              .filter((a) =>
                [
                  t(a.role),
                  a.date,
                  ...a.label.split(", ").map((x) => t(nav[x]?.[0] || x)),
                ]
                  .join(" ")
                  .toLowerCase()
                  .includes(journal.toLowerCase()),
              )
              .map((a, i) => (
                <p key={i}>
                  {new Date(a.date).toLocaleString(lang)} ·{" "}
                  {a.role && t(a.role)} ·{" "}
                  {a.label
                    .split(", ")
                    .map((x) => t(nav[x]?.[0] || x))
                    .join(", ")}
                </p>
              ))
          : empty}
      </section>
    </>
  );
  const shortcuts = {
    Club: ["club", "offer", "apply", "scout"],
    Agent: ["deal", "cash", "career", "doc"],
    Entraîneur: ["school", "perf", "axis", "scout"],
    Parent: ["family", "school", "event", "goal"],
    Administrateur: ["team", "club", "offer", "apply"],
  };
  const dashboard =
    role === "Sportif" ? (
      overview
    ) : (
      <>
        <div className="stats">
          {shortcuts[role].map((k) => {
            const [key, I] = nav[k];
            return (
              <button
                key={k}
                className="panel summary-card"
                onClick={() => go(k)}
              >
                <I />
                {t(key)}
                <b>{k === "team" ? data.people.length : list(k).length}</b>
              </button>
            );
          })}
        </div>
        <div className="double">
          {agenda}
          <section className="panel">
            {heading("Échéances", "alerts")}
            {alerts.length ? alerts.slice(0, 5).map(row) : empty}
          </section>
        </div>
      </>
    );
  const content =
    { home: dashboard, team: roster, cv: report, report, admin, prefs: pref }[
      tab
    ] || records;
  const roleTabs = {
    Sportif:
      "home cv perf event goal axis report career doc deal cash offer apply msg school family",
    Club: "home team club offer apply msg scout event",
    Agent: "home team deal cash career doc club offer apply msg event report",
    Parent: "home family school event msg goal",
    Entraîneur: "home team event perf goal axis school scout msg report",
  };
  const link = (k) => {
    let [a, I] = nav[k];
    return (
      <button
        aria-current={tab === k ? "page" : undefined}
        key={k}
        className={tab === k ? "active" : ""}
        onClick={() => go(k)}
      >
        <I />
        {t(a)}
      </button>
    );
  };
  return (
    <>
      <aside className={menu ? "open" : ""}>
        <div className="brand">
          <Signature />
          <button
            className="mobile"
            onClick={() => toggle(false)}
            aria-label={t("Fermer")}
          >
            <X />
          </button>
        </div>
        <div className="side">
          <small>{t("Rôle")}</small>
          {owner ? (
            selectBox(
              role,
              (v) => {
                as(v);
                go(
                  {
                    Club: "club",
                    Agent: "team",
                    Administrateur: "admin",
                    Parent: "family",
                    Entraîneur: "school",
                  }[v] || "home",
                );
              },
              roles,
              "Rôle",
            )
          ) : (
            <b>{t(role)}</b>
          )}
          {Object.entries(groups).map(([g, keys]) => {
            let arr = keys
              .split(" ")
              .filter(
                (k) => !roleTabs[role] || roleTabs[role].split(" ").includes(k),
              );
            return arr.length ? (
              <div key={g}>
                <label>{t(g)}</label>
                {arr.map(link)}
              </div>
            ) : null;
          })}
        </div>
        <div className="bottom">{link("prefs")}</div>
      </aside>
      {menu && <div className="shade" onClick={() => toggle(false)} />}
      <main>
        <header>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <Product />
          <div className="identity">
            <Lock size={15} />
            {t("Préproduction privée")}
          </div>
          <span className="grow" />
          <button
            type="button"
            disabled={busy}
            className="icon"
            title={t("Actualiser")}
            aria-label={t("Actualiser")}
            onClick={reload}
          >
            <Repeat />
          </button>
          <Globe size={17} />
          <select
            aria-label={t("Langue")}
            value={lang}
            onChange={(e) => {
              language(e.target.value);
              localStorage.lang = e.target.value;
            }}
          >
            {Object.entries({
              fr: "Français",
              en: "English",
              es: "Español",
              pt: "Português",
              ar: "العربية",
            }).map(([v, n]) => (
              <option key={v} value={v}>
                {n}
              </option>
            ))}
          </select>
          <button
            className="icon notif"
            aria-label={t("Notifications")}
            onClick={() => go("alerts")}
          >
            <Bell />
            {!!alerts.length && <u>{alerts.length}</u>}
          </button>
          <div className="avatar">
            {person.name
              .split(" ")
              .map((x) => x[0])
              .join("")
              .slice(0, 2)}
          </div>
          <select
            className="names"
            aria-label={t("Choisir un profil")}
            value={person.id}
            onChange={(e) => choose(e.target.value)}
          >
            {data.people.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </header>
        <div className="compactBrand">
          <Signature />
          <Product />
        </div>
        <div className="body">
          <div className="between title">
            <div>
              <h1>{t(nav[tab][0])}</h1>
              <small>
                {org && (
                  <bdi>
                    {t("Organisations")} · {orgName || org.slice(0, 8)} ·{" "}
                  </bdi>
                )}
                {t("Données fictives")} · {person.name} ·{" "}
                <span className="sync">
                  {" "}
                  Supabase ·{" "}
                  {busy
                    ? t("Enregistrement…")
                    : rev === '"0"'
                      ? t("Brouillon")
                      : t("Enregistré")}
                </span>
              </small>
            </div>
            {tab === "home"
              ? writable("perf")
                ? btn("Enregistrer une performance", () => open("perf"))
                : btn("Planning", () => go("event"), CalendarDays)
              : toolbar}
          </div>
          {error && !modal && <p role="alert">{t(error)}</p>}
          <Reminders
            t={t}
            rows={rows}
            person={person}
            tick={tick}
            show={tab === "prefs"}
          />
          {content}
        </div>
      </main>
      {modal && (
        <div
          className="overlay"
          onKeyDown={(e) => {
            if (e.key === "Escape" && !busy) {
              edit(null);
              fail("");
            }
            if (e.key === "Tab") {
              const fields = [
                ...e.currentTarget.querySelectorAll(
                  "input:not(:disabled),button:not(:disabled),textarea,select:not(:disabled)",
                ),
              ];
              const first = fields[0],
                last = fields.at(-1);
              if (e.shiftKey && e.target === first) {
                e.preventDefault();
                last.focus();
              } else if (!e.shiftKey && e.target === last) {
                e.preventDefault();
                first.focus();
              }
            }
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-label={t(nav[modal.kind][0])}
            onSubmit={submit}
          >
            <div className="between">
              <h2>{t(nav[modal.kind][0])}</h2>
              <button
                className="icon"
                disabled={busy}
                type="button"
                onClick={() => {
                  edit(null);
                  fail("");
                }}
                aria-label={t("Fermer")}
              >
                <X />
              </button>
            </div>
            {Object.entries(schema[modal.kind]).map(([k, label], i) => {
              let options =
                modal.kind === "msg" && k === "title"
                  ? roles.filter((x) => x !== role && (allowed || x !== "Club"))
                  : modal.kind === "offer" && k === "title"
                    ? clubs.filter((x) => verified(x.title)).map((x) => x.title)
                    : Array.isArray(label)
                      ? label
                      : null;
              let caption = Array.isArray(label)
                ? {
                    title: "Évaluation",
                    status: "Statut",
                    share: "Être visible pour le recrutement",
                    position: "Poste",
                    sport: "Sport",
                  }[k] || "Type"
                : basket && k === "goals"
                  ? "Points"
                  : label;
              let props = {
                name: k,
                readOnly:
                  modal.kind === "club" && role === "Club" && k === "title",
                autoFocus: i === 0,
                defaultValue:
                  modal[k] ??
                  (k === "start"
                    ? day()
                    : k === "target"
                      ? 100
                      : k in num
                        ? 0
                        : ""),
                required:
                  (modal.kind === "msg" && k === "body") ||
                  ![
                    "body",
                    "file",
                    "email",
                    "country",
                    "height",
                    "weight",
                    "place",
                    "club",
                  ].includes(k),
              };
              return (
                <label key={k}>
                  {t(caption)}
                  {options ? (
                    <select
                      {...props}
                      disabled={!owner && modal.kind === "cv" && k === "status"}
                    >
                      {!options.length && (
                        <option value="">{t("Vérification en attente")}</option>
                      )}
                      {options.map((v) => (
                        <option key={v} value={v}>
                          {t(v)}
                        </option>
                      ))}
                    </select>
                  ) : k === "file" ? (
                    <input
                      type="file"
                      name={k}
                      accept=".pdf,.txt,.jpg,.png,.mp4,.webm,.docx"
                    />
                  ) : k === "body" ? (
                    <>
                      <textarea {...props} maxLength="8000" />
                      {modal.kind === "goal" && (
                        <small>
                          {t(
                            "Une étape par ligne. Les cases cochées déterminent le pourcentage.",
                          )}
                        </small>
                      )}
                    </>
                  ) : (
                    <input
                      {...props}
                      pattern={
                        ["name", "title"].includes(k) ? ".*\\S.*" : undefined
                      }
                      maxLength="160"
                      type={
                        k in num
                          ? "number"
                          : k === "date" || k === "start"
                            ? "date"
                            : k === "time" || k === "email"
                              ? k
                              : "text"
                      }
                      min={
                        k in num
                          ? 0
                          : k === "date" && modal.kind === "deal"
                            ? undefined
                            : undefined
                      }
                      max={num[k]}
                      step={k === "rating" ? 0.1 : k === "amount" ? 0.01 : 1}
                    />
                  )}
                </label>
              );
            })}
            <Extra m={modal} list={list} t={t} />
            {error && <p role="alert">{t(error)}</p>}
            {conflict && (
              <label className="consent">
                <input
                  type="checkbox"
                  checked={confirmed === conflict}
                  onChange={(e) =>
                    confirmSlot(e.target.checked ? conflict : "")
                  }
                />
                {t("Confirmer ce créneau")}
              </label>
            )}
            <div className="toolbar">
              <button className="primary" disabled={busy}>
                {t(busy ? "Enregistrement…" : "Enregistrer")}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  edit(null);
                  fail("");
                }}
              >
                {t("Annuler")}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
export { sample, soon, axes, nav };
