// Ank Mutsen: een script voor alle pagina's. Kleuren staan in kleuren.js.
const $ = (id) => document.getElementById(id);
const nav = document.querySelector("nav");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const ingesloten = self !== top; // voorbeeldversie in een venster van een andere site

/* Portfolio: naam en geschatte kleuren van basis, ring A, N en K */
const MUTSEN = [
  ["Avondblauw", "113", "68", "101", "68"],
  ["Kersenrood", "108", "4", "21", "4"],
  ["Pastel", "11", "68", "67", "45"],
  ["Karamel", "37", "10", "46", "10"],
  ["Regenboog", "108", "4", "80", "109"],
  ["Olijfgroen", "70", "80", "101", "4"],
  ["Duin", "81", "99", "113", "68"],
  ["Sintels", "108", "101", "113", "101"],
  ["Nazomer", "71", "80", "108", "10"],
  ["Dennengroen", "108", "81", "115", "3"],
  ["Noordzee", "108", "101", "98", "10"],
  ["Heide", "11", "81", "101", "3"],
  ["Herfst", "47", "80", "35", "21"],
  ["IJsblauw", "1", "101", "68", "73"],
  ["Grafiet", "108", "101", "69", "10"],
  ["Lentelucht", "113", "109", "3", "4"],
  ["Bergtop", "69", "51", "3", "101"],
  ["Framboos", "4", "108", "57", "108"],
  ["Koningsblauw", "99", "80", "108", "4"],
  ["Nachtvorst", "108", "1", "3", "10"],
  ["Lavendel", "3", "102", "98", "102"],
];

/* Kleuren van de acht renders in de hero */
const slides = [
  ["4", "67", "3", "101"],
  ["113", "68", "101", "68"],
  ["11", "97", "67", "68"],
  ["82", "115", "3", "80"],
  ["108", "4", "21", "4"],
  ["35", "10", "46", "10"],
  ["102", "112", "98", "67"],
  ["80", "101", "4", "23"],
];

/* ---------- Winkelmand (staat alleen in de browser van de bezoeker) ---------- */
const mand = {
  lees() { let m; try { m = JSON.parse(localStorage.ankMand); } catch { try { m = JSON.parse(name).mand; } catch {} } return Array.isArray(m) ? m : []; },
  zet(m) { try { localStorage.ankMand = JSON.stringify(m); } catch { try { localStorage.ankMand = JSON.stringify(m.map((x) => ({ ...x, foto: "" }))); } catch { let n = {}; try { n = JSON.parse(name); } catch {} name = JSON.stringify({ ...n, mand: m }); } } this.toon(); },
  toon() {
    const n = this.lees().length, a = document.querySelector(".mandje");
    a.hidden = !n; a.lastChild.textContent = n; a.setAttribute("aria-label", "Winkelmand, " + n + (n === 1 ? " muts" : " mutsen"));
  },
};
mand.toon();
addEventListener("pageshow", () => mand.toon());

// oude links naar onderdelen van de homepage
if (location.hash === "#ontwerp" && $("sample")) location.replace("ontwerp.html");

if ($("ontwerp")) ontwerppagina();
if ($("sample")) hero();

/* ---------- Portfolio ---------- */
function tegel(name, codes, src, i) {
  const link = document.createElement("a"), img = new Image(), action = document.createElement("span");
  link.href = codes ? "ontwerp.html#" + codes.join("-") : "ontwerp.html";
  img.alt = "";
  img.width = img.height = 800;
  if (i > 5) img.loading = "lazy";
  img.src = src;
  action.textContent = codes ? "Pas kleuren aan" : "Ontwerp je muts";
  link.append(img, name, action);
  return link;
}
if ($("gallery")) {
  const g = $("gallery"), vast = () => { if (!g.children.length) g.append(...MUTSEN.slice(0, g.dataset.aantal || MUTSEN.length).map(([name, ...codes], i) => tegel(name, codes, "img/site" + (i < 6 ? (i + 1) % 6 : i) + ".jpg", i))); };
  // mutsen die Michel in de app toevoegt staan vooraan; duurt het laden te lang, dan komen de vaste foto's alvast
  if (g.dataset.aantal) vast();
  else {
    setTimeout(vast, 1200);
    fetch("/api/portfolio").then((r) => (r.ok ? r.json() : [])).catch(() => []).then((l) => {
      vast();
      if (Array.isArray(l)) g.prepend(...l.map((p, i) => tegel(p.naam, p.kleuren, "/api/portfolio/" + p.id + ".jpg", i)));
    });
  }
}

function ontwerppagina() {
/* ---------- Ontwerppagina ---------- */
const labels = ["Basis", "Ring A", "Ring N", "Ring K"], delen = ["basis", "a", "n", "k"];
const shades = Object.fromEntries(palette), namen = Object.fromEntries(palette.map(([c, , n]) => [c, n])), kleurnaam = (c) => c + " " + namen[c], start = ["4", "67", "3", "101"];
const geldig = (c) => Array.isArray(c) && c.length === 4 && c.every((x) => Object.hasOwn(shades, x));
let colors = start.slice(), active = 0, viewer = null, saver = null;
try {
  const stored = JSON.parse(localStorage.ank);
  if (geldig(stored)) colors = stored;
} catch {}
// gekozen in het portfolio of de hero: ontwerp.html#4-67-3-101
const preset = location.hash.slice(1).split("-");
if (geldig(preset)) {
  colors = preset;
  try { history.replaceState(null, "", location.pathname + location.search); } catch {}
}

labels.forEach((v, i) => {
  const b = document.createElement("button");
  b.innerHTML = "<i></i>" + v;
  b.onclick = () => { active = i; update(); };
  $("parts").append(b);
});
palette.forEach(([code, c, n]) => {
  const b = document.createElement("button");
  b.style.setProperty("--c", c);
  b.title = "Katia " + code + " " + n;
  b.setAttribute("aria-label", b.title);
  b.onclick = () => { colors[active] = code; update(); };
  $("colors").append(b);
});
function choose(cs) { colors = cs.slice(); active = 0; update(); }
function update() {
  [...$("parts").children].forEach((b, i) => {
    b.style.setProperty("--c", shades[colors[i]]);
    b.setAttribute("aria-pressed", active === i);
    b.setAttribute("aria-label", labels[i] + ", kleur " + kleurnaam(colors[i]));
  });
  [...$("colors").children].forEach((b, i) => b.setAttribute("aria-pressed", palette[i][0] === colors[active]));
  $("chosen").textContent = labels[active] + " · " + kleurnaam(colors[active]);
  try { localStorage.ank = JSON.stringify(colors); } catch {}
  delen.forEach((d, i) => viewer?.kleur(d, shades[colors[i]]));
}
$("reset").onclick = () => { choose(start); viewer?.begin(); };
// de hoofdomtrek staat onder de kleuren en gaat mee met de bestelling
try { $("omtrek").value = localStorage.ankMaat || ""; } catch {}
function maatFout(t) { $("maatfout").textContent = t; $("omtrek").setAttribute("aria-invalid", !!t); }
$("omtrek").oninput = () => { maatFout(""); try { localStorage.ankMaat = $("omtrek").value; } catch {} };
$("hoemeet").onclick = () => { viewer?.stop(); $("meetuitleg").showModal(); };
$("maat").onsubmit = async (e) => {
  e.preventDefault();
  const o = $("omtrek");
  if (!o.checkValidity()) {
    const v = o.validity;
    maatFout(v.rangeUnderflow || v.rangeOverflow ? "Klopt dit? Vul een maat in tussen 30 en 75 cm." : v.stepMismatch ? "Gebruik hooguit één cijfer achter de komma." : "Vul eerst je hoofdomtrek in.");
    o.focus();
    return;
  }
  maatFout("");
  viewer?.stop();
  const m = mand.lees();
  if (m.length >= 5) return maatFout("Je winkelmand is vol: er passen 5 mutsen in een bestelling.");
  $("order").disabled = true; // tegen dubbel klikken
  mand.zet([...m, { kleuren: colors.slice(), omtrek: Number(o.value), foto: await plaatje().catch(() => "") }]);
  location.href = "winkelmand.html";
};
addEventListener("pageshow", () => ($("order").disabled = false));
// een foto van de muts, voor de winkelmand en voor de app van Michel: strak uitgesneden, altijd vanuit dezelfde hoek
async function plaatje() {
  if (!viewer) return "";
  const im = new Image(), c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
  im.src = viewer.foto(true);
  await im.decode();
  const w = (c.width = 400), h = (c.height = Math.round((400 * im.height) / im.width));
  g.drawImage(im, 0, 0, w, h);
  const p = g.getImageData(0, 0, w, h).data;
  let l = w, r = 0, t = h, o = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3] > 40) { l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); o = Math.max(o, y + 1); }
  if (r <= l) return "";
  const s = im.width / w, bw = (r - l) * s, bh = (o - t) * s, k = Math.min(610 / bw, 450 / bh);
  c.width = 640; c.height = 480;
  g.imageSmoothingQuality = "high";
  g.drawImage(im, l * s, t * s, bw, bh, (640 - bw * k) / 2, (480 - bh * k) / 2, bw * k, bh * k);
  const url = c.toDataURL("image/webp", 0.82);
  if (url.startsWith("data:image/webp")) return url;
  // Safari kent geen webp: dan jpeg, op het blauw van de site
  g.globalCompositeOperation = "destination-over"; g.fillStyle = "#c7e6fb"; g.fillRect(0, 0, 640, 480);
  return c.toDataURL("image/jpeg", 0.85);
}
$("save").onclick = () => {
  const url = viewer.foto(), name = "Ank-" + colors.join("-") + ".png";
  if (saver) {
    const data = new Blob([Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0))], { type: "image/png" });
    saver.save({ filename: name, data }).catch(() => {});
    return;
  }
  Object.assign(document.createElement("a"), { download: name, href: url }).click();
};
$("spin").onclick = () => viewer?.auto();
$("spin").hidden = $("save").hidden = true;
if (ingesloten) window.claude?.use?.("downloads").then((d) => { saver = d; $("save").hidden = !viewer || !d; }).catch(() => {});

let laden = false;
const script = (src) => new Promise((ja, nee) => {
  const s = document.createElement("script");
  s.src = src; s.onload = ja; s.onerror = nee;
  document.head.append(s);
});
// Het model als ingepakt bestand; uitpakken gebeurt buiten de pagina om. Lukt dat niet (oude browser), dan de versie als script.
async function model() {
  try {
    const r = await fetch("model/muts.bin?v=bf46f0e2");
    if (!r.ok) throw 0;
    return { model: await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() };
  } catch { await script("model/muts.js"); const base64 = window.ANK_MODEL; delete window.ANK_MODEL; return { base64 }; }
}
async function init() {
  if (laden) return;
  laden = true;
  try {
    // laden begint meteen, het zware werk pas als de pagina rustig in beeld staat
    const [bron] = await Promise.all([model(), script("vendor/viewer.js?v=db24c637"), new Promise((r) => setTimeout(r, 650))]);
    viewer = await AnkViewer.start($("doek"), {
      ...bron,
      kleuren: Object.fromEntries(delen.map((d, i) => [d, shades[colors[i]]])),
      opKies: (d) => { active = delen.indexOf(d); update(); },
      opDraai: (v) => ($("spin").textContent = v ? "Pauzeren" : "360° draaien"),
    });
    update();
    $("doek").classList.add("klaar");
    $("msg").hidden = true;
    $("spin").hidden = false;
    $("save").hidden = ingesloten && !saver;
  } catch (e) {
    console.error(e);
    $("msg").classList.add("mis");
    $("msg").textContent = "De 3D-muts kon niet laden. Herlaad de pagina of probeer een andere browser.";
  }
}
update();
init();
}

function hero() {
/* Hero: elke seconde een andere kleur */
const frames = slides.map((_, i) => {
  if (!i) return $("sample");
  const photo = new Image();
  photo.src = "img/muts-" + i + ".webp";
  return photo;
}), eerste = $("sample").getAttribute("src");
let slide = 0, running = !reduced.matches, onscreen = true, timer;
function advance() {
  let i = slide;
  do {
    i = (i + 1) % frames.length;
    if (i === slide) return;
  } while (i && (!frames[i].complete || !frames[i].naturalWidth));
  slide = i;
  $("sample").src = i ? frames[i].src : eerste;
}
$("example").onclick = (e) => { e.currentTarget.href = "ontwerp.html#" + slides[slide].join("-"); };
function playColors() {
  clearInterval(timer);
  if (running && onscreen && !document.hidden) timer = setInterval(advance, 1000);
  const b = $("play");
  b.title = running ? "Kleurwissel pauzeren" : "Kleurwissel starten";
  b.setAttribute("aria-label", b.title);
  b.querySelector("path").setAttribute("d", running ? "M8 5V19M16 5V19" : "M7 4L19 12 7 20Z");
}
$("play").onclick = () => { running = !running; playColors(); };
reduced.onchange = () => { running = !reduced.matches; playColors(); };
document.addEventListener("visibilitychange", playColors);
new IntersectionObserver(([e]) => { onscreen = e.isIntersecting; playColors(); }).observe($("example"));
playColors();
}

/* De ontwerppagina vast ophalen zodra iemand naar de knop gaat */
if (!$("doek") && !ingesloten && !navigator.connection?.saveData) {
  const vast = (e) => {
    if (!e.target.closest?.('a[href*="ontwerp"]')) return;
    for (const t of ["pointerover", "touchstart", "focusin"]) removeEventListener(t, vast);
    for (const href of ["vendor/viewer.js?v=db24c637", "model/muts.bin?v=bf46f0e2"]) document.head.append(Object.assign(document.createElement("link"), { rel: "prefetch", as: href.includes(".js") ? "script" : "fetch", href }));
  };
  for (const t of ["pointerover", "touchstart", "focusin"]) addEventListener(t, vast, { passive: true });
}

/* ---------- Menu, venster, vragen en animaties ---------- */
function menuState(open) {
  nav.classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", open);
  $("menu").textContent = open ? "×" : "☰";
}
$("menu").onclick = () => menuState(!nav.classList.contains("open"));
document.addEventListener("click", (ev) => {
  if (!ev.target.closest("#menu") && nav.classList.contains("open"))
    menuState(false);
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") menuState(false);
});

for (const dialog of document.querySelectorAll("dialog")) {
  const dismiss = () => {
    if (reduced.matches) return dialog.close();
    dialog.classList.add("leaving");
    setTimeout(() => {
      dialog.close();
      dialog.classList.remove("leaving");
    }, 185);
  };
  dialog.querySelectorAll(".sluit,#wijzig").forEach((b) => (b.onclick = dismiss));
  dialog.oncancel = (e) => {
    e.preventDefault();
    dismiss();
  };
  dialog.onclick = (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dismiss();
    }
  };
}
for (const item of document.querySelectorAll("details")) {
  const summary = item.querySelector("summary"),
    answer = item.querySelector(".answer");
  let running;
  summary.onclick = (e) => {
    if (reduced.matches) return;
    e.preventDefault();
    if (running) {
      running.reverse();
      return;
    }
    const closing = item.open;
    item.open = true;
    running = answer.animate(
      [
        { height: "0px", opacity: 0, overflow: "hidden", paddingTop: "0px" },
        {
          height: answer.scrollHeight + "px",
          opacity: 1,
          overflow: "hidden",
          paddingTop: "14px",
        },
      ],
      {
        duration: 270,
        easing: "ease-in-out",
        direction: closing ? "reverse" : "normal",
      },
    );
    running.onfinish = () => {
      item.open = running.playbackRate > 0 ? !closing : closing;
      running = null;
    };
  };
}
// Infaden. De css verbergt deze onderdelen al voordat de pagina getekend wordt (html.js), zodat je ze nooit
// even ziet en ze daarna pas binnenkomen. Dezelfde lijst staat in styles.css.
if (document.documentElement.classList.contains("js")) {
  window.binnen = true;
  const toon = (el, nr) => {
    kijker.unobserve(el);
    el.style.setProperty("--wacht", Math.min(nr, 6) * 80 + "ms");
    el.classList.add("in");
  };
  const kijker = new IntersectionObserver((entries) => {
    let nr = 0;
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting || target.classList.contains("in")) continue;
      // foto's die naast elkaar staan komen samen, ook als je er nog opzij heen moet vegen
      const rij = target.closest("#gallery") ? [...target.parentElement.children].filter((x) => Math.abs(x.offsetTop - target.offsetTop) < 5) : [target];
      for (const el of rij) if (!el.classList.contains("in")) toon(el, nr++);
    }
  });
  document.querySelectorAll(".copy h1, .copy p, .actions, .product, .ribbon > span, .ribbon > a, .story > *, .kolommen > *, .citaat figure, .block:not(.winkel) > h1, .block:not(.winkel) > h2, .block:not(.winkel) > p, .tekst, #gallery a, #vragen > details, footer .slot > *, footer .socials a").forEach((el) => kijker.observe(el));
  // het portfolio komt iets later binnen
  if ($("gallery")) new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((el) => kijker.observe(el)))).observe($("gallery"), { childList: true });
}
if ("serviceWorker" in navigator && !ingesloten && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
/* Meetvideo: speelt zodra je de uitleg opent */
for (const v of document.querySelectorAll(".meetvideo")) {
  const d = v.closest("details,dialog"), speel = () => { if (!d.open) v.pause(); else if (!reduced.matches) v.play().catch(() => {}); };
  new MutationObserver(speel).observe(d, { attributeFilter: ["open"] });
}
