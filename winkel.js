// Winkelmand, afrekenen en de bedankpagina. Prijzen hier zijn alleen om te tonen: de server rekent zelf.
const PRIJS = 5000, VERZENDING = 455, euro = (c) => "€ " + (c / 100).toFixed(2).replace(".", ",").replace(",00", "");
const el = (t, props = {}, ...k) => { const e = Object.assign(document.createElement(t), props); e.append(...k); return e; };
const verfstaal = Object.fromEntries(palette.map(([c, h, n]) => [c, { h, n }]));

if ($("kassa")) {
  const kassa = $("kassa"), fout = (t) => { $("fout").textContent = t; $("fout").hidden = !t; };
  const toon = () => {
    const m = mand.lees().filter((x) => x.kleuren?.every((c) => verfstaal[c]));
    $("leeg").hidden = m.length > 0; $("vol").hidden = !m.length;
    $("nog").hidden = m.length >= 5;
    $("mutsen").replaceChildren(...m.map((x, i) => {
      const weg = el("button", { type: "button", textContent: "Verwijderen" });
      weg.setAttribute("aria-label", "Verwijder muts " + (i + 1));
      weg.onclick = () => { mand.zet(m.filter((_, j) => j !== i)); toon(); };
      const stalen = el("ul", { className: "stalen" }, ...["Basis", "Ring A", "Ring N", "Ring K"].map((d, j) => {
        const s = verfstaal[x.kleuren[j]], punt = el("i"); punt.style.background = s.h;
        return el("li", {}, punt, d + ": " + x.kleuren[j] + " " + s.n);
      }));
      return el("li", {}, el("img", { src: x.foto || "img/icoon-192.png", alt: "" }), el("div", {}, el("b", { textContent: "Laidback beanie" }), el("span", { textContent: "Hoofdomtrek " + String(x.omtrek).replace(".", ",") + " cm" }), stalen, weg), el("strong", { textContent: euro(PRIJS) }));
    }));
    const n = m.length, regel = (a, b, k = "") => el("div", { className: k }, el("dt", { textContent: a }), el("dd", { textContent: b }));
    $("som").replaceChildren(regel(n + (n === 1 ? " muts" : " mutsen"), euro(n * PRIJS)), regel("Verzending", euro(VERZENDING)), regel("Totaal", euro(n * PRIJS + VERZENDING), "totaal"), el("p", { textContent: "Hiervan gaat " + euro(n * 1000) + " naar het Prinses Máxima Centrum." }));
  };
  toon();
  addEventListener("pageshow", () => { toon(); $("betaal").disabled = false; });
  kassa.onsubmit = async (e) => {
    e.preventDefault(); fout(""); $("betaal").disabled = true;
    try {
      const r = await fetch("/api/bestel", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ klant: Object.fromEntries(new FormData(kassa)), mutsen: mand.lees().map(({ kleuren, omtrek, foto }) => ({ kleuren, omtrek, foto })) }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.fout);
      location.href = d.url;
    } catch (x) {
      fout(x instanceof TypeError || x instanceof SyntaxError ? "Geen verbinding met de winkel. Probeer het zo nog eens." : x.message);
      $("betaal").disabled = false;
    }
  };
}

if ($("bedankt")) (async () => {
  const code = location.hash.slice(1), toon = (kop, tekst, url, knop) => $("bedankt").replaceChildren(el("h1", { textContent: kop }), el("p", { textContent: tekst }), el("a", { className: "btn", href: url, textContent: knop }));
  for (let i = 0; i < 15; i++) {
    try {
      const r = await fetch("/api/bestelling?code=" + encodeURIComponent(code)), d = await r.json();
      if (r.status === 404) return toon("Niet gevonden", d.fout, "contact.html", "Stel een vraag");
      if (d.betaling === "betaald") { mand.zet([]); return toon("Bedankt voor je bestelling!", `Je betaling is binnen en ik ga voor je breien. Dat duurt gemiddeld 2 weken. Je bestelnummer is ${d.nummer}. Je krijgt een bevestiging per e-mail.`, "index.html", "Naar home"); }
      if (d.betaling === "terugbetaald") return toon("Je geld is terugbetaald", `Bestelling ${d.nummer} is terugbetaald.`, "index.html", "Naar home");
      if (d.betaling === "mislukt") return toon("De betaling is niet gelukt", "Er is niets afgeschreven. Je mutsen zitten nog in je winkelmand.", "winkelmand.html", "Probeer het opnieuw");
    } catch {}
    await new Promise((r) => setTimeout(r, 2000));
  }
  toon("Je betaling wordt nog verwerkt", "Dat kan soms even duren. Zodra hij binnen is, krijg je een bevestiging per e-mail.", "index.html", "Naar home");
})();
