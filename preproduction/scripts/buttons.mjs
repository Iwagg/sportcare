import { JSDOM } from "jsdom";
import assert from "node:assert/strict";
import { fixture } from "./mock.mjs";
let f = fixture(),
  html = await (await f.run("/")).text();
const dom = new JSDOM(html, {
  url: "https://example.test",
  runScripts: "outside-only",
  pretendToBeVisual: true,
});
const w = dom.window,
  d = w.document;
global.fetch = f.run;
let clicks = 0,
  files = [],
  prints = 0,
  errors = [],
  forms = 0,
  failNext = false,
  failLoad = true,
  account = "owner";
const delay = (n = 20) => new Promise((resolve) => setTimeout(resolve, n));
w.fetch = async (url, opt = {}) => {
  if (failLoad) {
    failLoad = false;
    return new Response(null, { status: 503 });
  }
  if (failNext && opt.method === "PUT") {
    failNext = false;
    return new Response(null, { status: 400 });
  }
  return f.run(url, opt, account);
};
w.scrollTo = () => {};
w.print = () => prints++;
w.URL.createObjectURL = () => "blob:local";
w.URL.revokeObjectURL = () => {};
w.HTMLAnchorElement.prototype.click = function () {
  files.push(this.download);
};
w.TextEncoder = TextEncoder;
w.TextDecoder = TextDecoder;
w.HTMLCanvasElement.prototype.getContext = () => ({
  createImageData: (x, y) => ({ data: new Uint8Array(x * y * 4) }),
  putImageData() {},
  clearRect() {},
});
w.HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,FAKE";
w.addEventListener("error", (e) => errors.push(e.message));
const Form = w.FormData;
let file;
w.FormData = class extends Form {
  constructor(el) {
    super(el);
    if (file && el.elements.file) {
      this.set("file", file);
      file = null;
    }
  }
};
const app = await (await f.run("/app.js")).text();
const $ = (s) => d.querySelector(s),
  all = (s) => [...d.querySelectorAll(s)];
const text = (b) => b.getAttribute("aria-label") || b.textContent.trim();
const button = (name, root = "") =>
  all(root + " button").find((b) => text(b) === name);
const click = async (b, name = "") => {
  if (typeof b === "string") {
    name = b;
    b = button(b);
  }
  assert(
    b,
    "missing " +
      name +
      " " +
      $("main h1")?.textContent +
      " " +
      all("button").map(text).join("/"),
  );
  assert(!b.disabled, "disabled " + name);
  clicks++;
  b.click();
  await delay();
  for (let n = 0; n < 40 && $("header button[disabled]"); n++) await delay();
};
const nav = async (k) => click(button(k, "aside"), k);
const choose = async (el, value) => {
  el.value = value;
  el.dispatchEvent(new w.Event("change", { bubbles: true }));
  await delay();
};
const role = async (name) => choose($("aside select"), name);
const cancel = () => click(button("Annuler", "[role=dialog]"));
const form = async (values = {}, failure = false) => {
  const form = $("form[role=dialog]");
  assert(form);
  for (let element of form.elements) {
    if (!element.name) continue;
    if (values[element.name] !== undefined)
      element.value = values[element.name];
    if (element.required && !element.value && element.tagName !== "SELECT")
      element.value = element.type === "time" ? "15:30" : "Test " + forms;
  }
  assert(
    form.checkValidity(),
    [...form.elements]
      .filter((e) => !e.validity.valid)
      .map((x) => [x.name, x.validationMessage])
      .join(),
  );
  let old = f.rev;
  await click(button("Enregistrer", "[role=dialog]"));
  for (let n = 0; n < 40 && $("form[role=dialog]") && !$("[role=alert]"); n++)
    await delay();
  if (failure) {
    assert($("[role=alert]"));
    assert($("form[role=dialog]"));
    assert.equal(f.rev, old);
    return;
  }
  assert(
    !$("form[role=dialog]"),
    "submit failed " +
      JSON.stringify(values) +
      " " +
      $("[role=alert]")?.textContent +
      " " +
      JSON.stringify(f.history.slice(-3)),
  );
  assert.equal(f.rev, old + 1);
  forms++;
};
const toolbar = () => click($(".title .primary"));
try {
  w.eval(app);
  await delay(150);
  assert(button("Réessayer"));
  await click("Réessayer");
  await delay(100);
  if (!$("main")) {
    console.log("retry control needs fix");
    process.exitCode = 1;
    throw Error("initial retry");
  }
  await click("Menu");
  await click($(".shade"));
  await click("Menu");
  await click(button("Fermer", "aside"));
  await click("Actualiser");
  await click("Notifications");
  assert(all(".row").length > 0);
  assert.equal(
    all(".buckets b").reduce((n, b) => n + Number(b.textContent), 0),
    all(".row").length,
  );
  for (const bucket of all(".buckets button")) {
    await click(bucket);
    assert.equal(
      all(".row").length,
      Number(bucket.querySelector("b").textContent),
    );
    await click(bucket);
  }
  await nav("Tableau de bord");
  await click($(".agenda"));
  await cancel();
  await click($(".task"));
  await click(button("Fermer", "[role=dialog]"));
  await click($(".link"));
  await nav("Tableau de bord");
  await click("Voir le profil");
  assert.equal($(".reportBrand img").getAttribute("src"), "/thalyos.jpg");
  assert.equal($(".reportBrand .product").textContent, "SportCare PRO");
  await click("Exporter en PDF");
  await click("Modifier le profil");
  await form({ name: "Yanis Pilote" });
  await nav("Tableau de bord");
  await toolbar();
  failNext = true;
  await form({ title: "Dernier match", rating: 8 }, true);
  await form();
  await nav("Performances");
  await click("Modifier");
  await form({ minutes: 77, effort: 8, competition: "National" });
  assert($(".extra").textContent.includes("616"));
  await click("Archiver");
  await nav("Paramètres");
  await click("Archives");
  await click("Restaurer");
  await nav("Planning");
  await toolbar();
  await form({ title: "Séance de test", repeat: 2 }, true);
  assert($("[role=alert]").textContent.includes("Horaire déjà pris"));
  await click($(".consent input"));
  await form();
  assert.equal(
    f.data.rows.filter((r) => r.title === "Séance de test").length,
    2,
  );
  await click("Exporter le calendrier");
  const cal = $('input[accept^=".ics"]');
  const eventText =
    "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:import-test\r\nDTSTART:20281209T110000Z\r\nSUMMARY:Tournoi\r\nEND:VEVENT\r\nEND:VCALENDAR";
  Object.defineProperty(cal, "files", {
    value: [{ size: eventText.length, text: async () => eventText }],
  });
  cal.dispatchEvent(new w.Event("change", { bubbles: true }));
  await delay();
  await click("Confirmer l’import");
  assert(f.data.rows.some((x) => x.external === "import-test"));
  await click("Semaine suivante");
  await click("Semaine précédente");
  await click("Aujourd’hui");
  await click($(".week button"));
  await click("Toutes les dates");
  await nav("Objectifs");
  await toolbar();
  await form({ title: "Objectif test", body: "Étape 1\nÉtape 2" });
  await click("Planifier une séance");
  await cancel();
  await click("Étape 1");
  await click("Terminé");
  await nav("Progression");
  await toolbar();
  await form({ level: 20, target: 90 });
  await click("Générer le plan");
  assert($(".checks button"));
  await click($(".checks button"));
  await nav("Bilans");
  assert.equal($(".reportBrand img").getAttribute("src"), "/thalyos.jpg");
  assert.equal($(".reportBrand .product").textContent, "SportCare PRO");
  await click("Exporter en PDF");
  await nav("Carrière");
  await click("Suivant");
  for (let k of ["Carrière", "Documents", "Contrats", "Finances"]) {
    await nav(k);
    await toolbar();
    await form(
      k === "Documents" ? { body: "Technique 90/100" } : { amount: 50 },
    );
    if (k === "Documents") {
      await click($(".checks button"));
      await form();
    }
  }
  await nav("Finances");
  await toolbar();
  await form({ type: "Facture", title: "Test facture", amount: 123 });
  const input = $(".row details input");
  const fill = (input, value) => {
    Object.getOwnPropertyDescriptor(
      w.HTMLInputElement.prototype,
      "value",
    ).set.call(input, value);
    input.dispatchEvent(new w.Event("input", { bubbles: true }));
  };
  await click($(".row details summary"));
  fill(input, "23.50");
  await delay();
  await click("Ajouter le versement");
  assert.equal(
    f.data.rows.find((x) => x.title === "Test facture").partial,
    2350,
  );
  fill($(".row details input"), "10");
  await delay();
  await click("Ajouter le versement");
  assert.equal(
    f.data.rows.find((x) => x.title === "Test facture").receipts.length,
    2,
  );
  await click("Annuler le dernier versement");
  assert.equal(
    f.data.rows.find((x) => x.title === "Test facture").partial,
    2350,
  );
  await click("Marquer encaissée");
  await click("Annuler l’encaissement");
  assert($(".row .extra").textContent.includes("99,50"));
  await toolbar();
  await form({
    type: "Facture",
    title: "Saison",
    amount: 100,
    parts: 3,
    date: "2027-01-31",
  });
  assert.equal(
    f.data.rows.filter((r) => r.title.startsWith("Saison ·")).length,
    3,
  );
  await click("Exporter en CSV");
  assert(files.includes("SportCare.csv"));
  await nav("Contrats");
  await click($(".row details summary"));
  fill($(".row details input"), "Test interne");
  await delay();
  await click("Lu et approuvé");
  assert(f.data.rows.some((r) => r.ackAt && r.ackName === "Test interne"));
  await click("Exporter le visa");
  assert(files.includes("SportCare-visa.json"));
  await nav("Documents");
  await toolbar();
  file = new w.File(["video"], "test.mp4", { type: "video/mp4" });
  await form({ type: "Vidéos" });
  await delay(80);
  const note = $('.row input[placeholder="Observations"]');
  assert(note);
  Object.getOwnPropertyDescriptor(
    w.HTMLInputElement.prototype,
    "value",
  ).set.call(note, "Test vidéo");
  note.dispatchEvent(new w.Event("input", { bubbles: true }));
  await delay();
  await click("Ajouter une note");
  await delay(60);
  await click("0:00 · Test vidéo");
  await nav("Messages");
  await toolbar();
  await form({ title: "Agent", body: "Essai interne" });
  await nav("Offres");
  await click("Postuler");
  assert(f.data.rows.some((x) => x.kind === "apply"));
  await role("Club");
  await nav("Candidatures");
  await click("Acceptée");
  assert(
    f.data.rows.some(
      (r) => r.kind === "apply" && r.decisions?.at(-1)?.status === "Acceptée",
    ),
  );
  await click("Proposer un essai");
  await form({ time: "17:37" });
  await click("Nouveau message");
  await form({ title: "Sportif", body: "Bienvenue" });
  await role("Sportif");
  await nav("Messages");
  await click("Marquer comme lu");
  await click("Réponse");
  await form({ title: "Club", body: "Merci" });
  await role("Administrateur");
  await nav("Clubs");
  await toolbar();
  await form({ title: "Club Pilote" });
  await click("Vérifier");
  await nav("Offres");
  await toolbar();
  await form({ title: "Club Pilote" });
  await click("En pause");
  await click("Active");
  await click("Postuler");
  await nav("Candidatures");
  await click("Refusée");
  for (let k of ["Scouting", "Formation", "Famille"]) {
    await nav(k);
    await toolbar();
    await form();
  }
  await nav("Scouting");
  await click("Suivre");
  assert($(".candidate"));
  await choose($(".extra select"), "criterion1");
  await click("Retirer du suivi");
  assert(!$(".candidate"));
  await nav("Famille");
  await click(button("Autorisé", ".row"));
  await nav("Sportifs");
  await toolbar();
  await form({ name: "Nouveau sportif" });
  await click("Voir le profil");
  await nav("Clubs");
  for (let i = 0; i < 2; i++) {
    await click("Archiver");
    await delay(60);
  }
  await nav("Offres");
  await click(button("Clubs", "main"));
  assert.equal($("main h1").textContent, "Clubs");
  await nav("Paramètres");
  await click("Archives");
  await click("Restaurer");
  await nav("Administration");
  $(".accounts input").value = "test@example.test";
  await click(button("Ajouter", ".accounts"));
  await click("Suspendre");
  await click("Restaurer");
  await click("Exporter les données");
  await click("Mode sombre");
  assert(d.documentElement.classList.contains("dark"));
  await click("Mode sombre");
  for (let r of [
    "Sportif",
    "Agent",
    "Club",
    "Entraîneur",
    "Parent",
    "Administrateur",
  ]) {
    await role(r);
    for (let b of all(".side button")) {
      let k = text(b);
      await nav(k);
      assert.equal($("main h1").textContent, k);
    }
    if (r !== "Sportif") {
      await nav("Tableau de bord");
      for (let i = 0; i < 4; i++) {
        await click(all(".summary-card")[i]);
        await nav("Tableau de bord");
      }
    }
  }
  await nav("Administration");
  fill($('input[placeholder="Nouvelle organisation"]'), "Pilote B");
  await delay();
  await click("Créer un espace");
  assert($('a[href^="/?org="]'));
  await nav("Paramètres");
  w.Notification = class {
    static permission = "granted";
    static requestPermission() {
      return Promise.resolve("granted");
    }
  };
  await choose($(".extra select"), "15");
  assert.equal(w.localStorage.lead, "15");
  await choose($(".extra select"), "0");
  await choose($("header select"), "ar");
  assert.equal(d.documentElement.dir, "rtl");
  await click(all(".side button")[3]);
  await toolbar();
  assert($("[name=duration]") && $("[name=zone]") && $("[name=repeat]"));
  await click($("[role=dialog] button"));
  assert.equal(prints, 2);
  assert(files.includes("SportCare.ics") && files.includes("SportCare.json"));
  assert.deepEqual(errors, []);
  console.log(
    JSON.stringify({ clicks, forms, versions: f.rev, prints, files, errors }),
  );
} finally {
  w.close();
}
