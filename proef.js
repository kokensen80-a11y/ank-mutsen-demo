// Alleen in de testversie: doet alsof de bank antwoord geeft.
const code = location.hash.slice(1);
for (const b of document.querySelectorAll('[data-s]')) b.onclick = async () => {
  const r = await fetch('/api/proef', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, gelukt: b.dataset.s === 'betaald' }) });
  if (r.ok) location.href = 'bedankt.html#' + code; else document.getElementById('fout').textContent = (await r.json()).fout;
};
