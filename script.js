// Ank Mutsen: homepage en ontwerppagina. Kleuren staan in kleuren.js.
const $ = (id) => document.getElementById(id);
const nav = document.querySelector("nav");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const ingesloten = self !== top; // voorbeeldversie in een venster van een andere site

/* Portfolio: naam en geschatte kleuren van basis, ring A, N en K */
const MUTSEN = [
  ["Avondblauw", "113", "68", "101", "68"],
  ["Kersenrood", "108", "4", "21", "4"],
  ["Pastel", "11", "97", "67", "68"],
  ["Karamel", "35", "10", "46", "10"],
  ["Regenboog", "108", "4", "80", "82"],
  ["Olijfgroen", "70", "80", "101", "4"],
  ["Duin", "81", "57", "113", "98"],
  ["Sintels", "108", "101", "113", "101"],
  ["Nazomer", "21", "80", "108", "10"],
  ["Dennengroen", "108", "81", "82", "3"],
  ["Noordzee", "108", "101", "98", "10"],
  ["Heide", "11", "81", "101", "3"],
  ["Herfst", "46", "80", "35", "21"],
  ["IJsblauw", "1", "101", "98", "73"],
  ["Grafiet", "108", "101", "69", "10"],
  ["Lentelucht", "113", "81", "3", "107"],
  ["Bergtop", "69", "21", "3", "101"],
  ["Framboos", "107", "108", "57", "108"],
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

/* ---------- Ontwerppagina ---------- */
const labels = ["Basis", "Ring A", "Ring N", "Ring K"], delen = ["basis", "a", "n", "k"];
const shades = Object.fromEntries(palette), start = ["4", "67", "3", "101"];
const geldig = (c) => Array.isArray(c) && c.length === 4 && c.every((x) => Object.hasOwn(shades, x));
let colors = start.slice(), active = 0, viewer = null, saver = null;
try {
  const stored = JSON.parse(localStorage.ank);
  if (geldig(stored)) colors = stored;
} catch {}
const preset = new URLSearchParams(location.search).get("kleuren")?.split("-");
if (geldig(preset)) colors = preset;

labels.forEach((v, i) => {
  const b = document.createElement("button");
  b.innerHTML = "<i></i>" + v;
  b.onclick = () => { active = i; update(); };
  $("parts").append(b);
});
palette.forEach(([code, c]) => {
  const b = document.createElement("button");
  b.style.setProperty("--c", c);
  b.title = "Katia " + code;
  b.setAttribute("aria-label", b.title);
  b.onclick = () => { colors[active] = code; update(); };
  $("colors").append(b);
});
function choose(cs) { colors = cs.slice(); active = 0; update(); }
function update() {
  [...$("parts").children].forEach((b, i) => {
    b.style.setProperty("--c", shades[colors[i]]);
    b.setAttribute("aria-pressed", active === i);
    b.setAttribute("aria-label", labels[i] + ", kleur " + colors[i]);
  });
  [...$("colors").children].forEach((b, i) => b.setAttribute("aria-pressed", palette[i][0] === colors[active]));
  $("chosen").textContent = labels[active] + " · Katia " + colors[active];
  try { localStorage.ank = JSON.stringify(colors); } catch {}
  delen.forEach((d, i) => viewer?.kleur(d, shades[colors[i]]));
}
$("reset").onclick = () => { choose(start); viewer?.begin(); };
$("order").onclick = () => {
  viewer?.stop();
  $("spec").replaceChildren(...labels.map((n, i) => {
    const li = document.createElement("li"), dot = document.createElement("i"), code = document.createElement("span");
    dot.style.background = shades[colors[i]];
    code.textContent = "Katia " + colors[i];
    li.append(dot, n, code);
    return li;
  }));
  $("voorbeeld").hidden = !viewer;
  if (viewer) $("voorbeeld").src = viewer.foto();
  document.querySelector(".na").hidden = true;
  $("summary").showModal();
};
const bestelling = () =>
  "Hoi Michel,\n\nIk wil graag een Laidback beanie bestellen.\n\n" +
  labels.map((n, i) => n + ": Katia " + colors[i]).join("\n") +
  "\nHoofdomtrek: " + $("omtrek").value + " cm\n\nNaam: " + $("naam").value.trim() +
  "\nE-mailadres: " + $("email").value.trim() + "\nTelefoonnummer: " + $("telefoon").value.trim() +
  "\n\nZijn deze kleuren beschikbaar en wat is de levertijd?\n";
$("request").onsubmit = (e) => {
  e.preventDefault();
  document.querySelector(".na").hidden = false;
  location.href = "mailto:info@ankmutsen.nl?subject=Bestelling%20Ank%20muts&body=" + encodeURIComponent(bestelling());
};
$("copy").onclick = async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(bestelling()); b.textContent = "Gekopieerd"; }
  catch { b.textContent = "Kopiëren lukt niet in deze browser"; }
  setTimeout(() => (b.textContent = "Kopieer je bestelling"), 2500);
};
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
async function init() {
  if (laden) return;
  laden = true;
  try {
    await Promise.all([script("vendor/viewer.js"), script("model/muts.js")]);
    viewer = await AnkViewer.start($("doek"), {
      base64: window.ANK_MODEL,
      kleuren: Object.fromEntries(delen.map((d, i) => [d, shades[colors[i]]])),
      opKies: (d) => { active = delen.indexOf(d); update(); },
      opDraai: (v) => ($("spin").textContent = v ? "Pauzeren" : "360° draaien"),
    });
    delete window.ANK_MODEL;
    $("msg").hidden = true;
    $("spin").hidden = false;
    $("save").hidden = ingesloten && !saver;
    update();
  } catch (e) {
    console.error(e);
    $("msg").textContent = "De 3D-muts kon niet laden. Herlaad de pagina of probeer een andere browser.";
  }
}

/* ---------- Wisselen tussen homepage en ontwerppagina ---------- */
let editing = false, clicked = false, homeScroll = 0;
document.addEventListener("click", (e) => { if (e.target.closest('a[href^="#"]')) clicked = true; }, true);
addEventListener("scroll", () => { if (!editing) homeScroll = scrollY; }, { passive: true });
function route() {
  const id = location.hash.slice(1), was = editing, link = clicked;
  clicked = false;
  editing = id === "ontwerp";
  if (was !== editing) {
    const y = homeScroll;
    document.body.classList.toggle("design-page", editing);
    $("home").hidden = editing;
    $("studio").hidden = !editing;
    if (editing) scrollTo({ top: 0, behavior: "instant" });
    else {
      viewer?.stop();
      if (link) $(id)?.scrollIntoView({ behavior: "instant" });
      else scrollTo({ top: y, behavior: "instant" });
    }
  }
  if (editing) init();
  highlight();
}

/* ---------- Homepage ---------- */
const gallery = $("gallery");
MUTSEN.forEach(([name, ...codes], i) => {
  const button = document.createElement("button"), img = new Image(), action = document.createElement("span");
  img.alt = name;
  img.loading = "lazy";
  img.width = img.height = 600;
  img.src = "img/site" + (i < 6 ? (i + 1) % 6 : i) + ".jpg";
  action.textContent = "Pas kleuren aan";
  button.append(img, name, action);
  button.onclick = () => { choose(codes); location.hash = "ontwerp"; };
  gallery.append(button);
});
const stepWidth = () => gallery.children[1].offsetLeft - gallery.children[0].offsetLeft;
function progress() {
  if (!gallery.clientWidth) return;
  const x = gallery.scrollLeft, step = stepWidth(), n = gallery.children.length;
  const from = 1 + Math.round(x / step), to = Math.min(n, from + Math.max(1, Math.round(gallery.clientWidth / step)) - 1);
  const label = (from === to ? from : from + "–" + to) + " / " + n;
  if ($("position").textContent !== label) $("position").textContent = label;
  $("prevHat").disabled = x < 2;
  $("nextHat").disabled = x >= gallery.scrollWidth - gallery.clientWidth - 2;
}
const browse = (dir) => gallery.scrollBy({ left: dir * stepWidth(), behavior: reduced.matches ? "instant" : "smooth" });
$("prevHat").onclick = () => browse(-1);
$("nextHat").onclick = () => browse(1);
gallery.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  const dir = e.key === "ArrowRight" ? 1 : -1;
  if (e.target === gallery) browse(dir);
  else (dir > 0 ? e.target.nextElementSibling : e.target.previousElementSibling)?.focus();
});
gallery.addEventListener("scroll", progress, { passive: true });
new ResizeObserver(progress).observe(gallery);

function highlight() {
  const sections = ["home", "inspiratie", "materialen", "verhaal", "steun", "vragen", "contact"];
  const id = editing ? "ontwerp"
    : innerHeight + scrollY >= document.documentElement.scrollHeight - 4 ? "contact"
    : sections.filter((key) => $(key).getBoundingClientRect().top <= innerHeight * 0.32).pop() || "home";
  document.querySelectorAll("nav a,.dock a").forEach((a) => a.classList.toggle("active", a.hash === "#" + id));
}
addEventListener("scroll", highlight, { passive: true });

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
$("example").onclick = () => choose(slides[slide]);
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

const dialog = $("summary");
{
  function dismiss() {
    if (reduced.matches) return dialog.close();
    dialog.classList.add("leaving");
    setTimeout(() => {
      dialog.close();
      dialog.classList.remove("leaving");
    }, 185);
  }
  $("closeDialog").onclick = $("wijzig").onclick = dismiss;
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
if (!reduced.matches) {
  const show = (el, delay) =>
    el.animate(
      [
        { opacity: 0, translate: "0 16px" },
        { opacity: 1, translate: "0 0" },
      ],
      {
        duration: 560,
        delay,
        easing: "cubic-bezier(.2,.7,.25,1)",
        fill: "backwards",
      },
    );
  document
    .querySelectorAll(".copy h1,.copy p,.actions,.product")
    .forEach((el, i) => show(el, i * 90));
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          const node = entry.target;
          observer.unobserve(node);
          show(node, Number(node.dataset.delay || 0));
        }
    },
    { threshold: 0.04 },
  );
  for (const selector of [
    "#gallery button",
    "#parts button",
    "#vragen details",
    ".socials a",
    ".story>div",
    ".block h2",
    ".ribbon>span",
    ".ribbon>a",
  ]) {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.dataset.delay = (i % 6) * 60;
      observer.observe(el);
    });
  }
  document
    .querySelectorAll(".dock a,nav a,.actions a,#gallery button")
    .forEach((el) =>
      el.addEventListener("click", () =>
        el.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 350 }),
      ),
    );
}

update();
addEventListener("hashchange", route);
route();
if ("serviceWorker" in navigator && !ingesloten && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
