// Alleen in de openbare demo: speelt de webshopserver na in de browser.
// Er wordt niets verstuurd. Alleen het bestelnummer en de stand blijven even bewaard, geen naam of adres.
(() => {
  const echt = window.fetch.bind(window), antwoord = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { "content-type": "application/json" } });
  // het tabblad onthoudt de proefbestelling, ook als de browser opslag blokkeert
  const lees = () => { try { return JSON.parse(sessionStorage.ankProef); } catch { try { return JSON.parse(name).proef; } catch { return null; } } };
  const zet = (b) => { try { sessionStorage.ankProef = JSON.stringify(b); } catch { let n = {}; try { n = JSON.parse(name); } catch {} name = JSON.stringify({ ...n, proef: b }); } };
  window.fetch = async (url, opties = {}) => {
    const pad = String(url), d = opties.body ? JSON.parse(opties.body) : {};
    if (!pad.startsWith("/api/")) return echt(url, opties);
    if (pad === "/api/bestel") {
      const n = d.mutsen?.length || 0;
      if (!n) return antwoord({ fout: "Je winkelmand is leeg." }, 400);
      const code = Math.random().toString(36).slice(2, 12);
      zet({ code, nummer: 1001, betaling: "open", aantal: n, totaal: n * 5000 + 455 });
      return antwoord({ url: "proef-betaling.html#" + code });
    }
    const b = lees(), code = pad === "/api/proef" ? d.code : new URLSearchParams(pad.split("?")[1]).get("code");
    if (!b || b.code !== code) return antwoord({ fout: "Deze proefbestelling is niet gevonden." }, 404);
    if (pad === "/api/proef") { b.betaling = d.gelukt ? "betaald" : "mislukt"; zet(b); return antwoord({}); }
    return antwoord(b);
  };
  addEventListener("DOMContentLoaded", () => {
    const melding = document.createElement("p"), kassa = document.getElementById("kassa"), bedankt = document.getElementById("bedankt");
    melding.className = "demomelding";
    if (kassa) {
      melding.innerHTML = "<b>Dit is een proefwinkel.</b> Je betaalt niets en er wordt niets verstuurd. Verzonnen gegevens zijn genoeg. ";
      const knop = Object.assign(document.createElement("button"), { type: "button", textContent: "Vul voorbeeldgegevens in" });
      knop.onclick = () => { for (const [k, v] of Object.entries({ naam: "Voorbeeld Klant", email: "klant@example.com", telefoon: "0600000000", postcode: "1234 AB", huisnummer: "1", straat: "Voorbeeldstraat", plaats: "Voorbeeldstad" })) kassa.elements[k].value = v; };
      melding.append(knop); kassa.querySelector("h2").after(melding);
    } else if (bedankt) {
      melding.innerHTML = "<b>Dit was een proefbestelling.</b> Er is niets betaald, er komt geen e-mail en er wordt geen muts gebreid.";
      bedankt.after(melding);
    }
  });
})();
