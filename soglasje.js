// Soglasje za piškotke (ZEKom-2 / GDPR).
// Spotify in YouTube ob nalaganju nastavita piškotke, zato se naložita šele,
// ko obiskovalec klikne »Sprejmi« ali sam klikne na posamezno vsebino.
// Izbira se hrani v localStorage pod "yv-soglasje" ("da" / "ne").
(() => {
  const KLJUC = 'yv-soglasje';
  let izbira = null;
  try { izbira = localStorage.getItem(KLJUC); } catch (e) {}

  const poslusalci = [];
  // vsebina se lahko naloži, če je soglasje dano ali je obiskovalec kliknil nanjo
  window.yvSoglasje = {
    dano: () => izbira === 'da',
    obVklopu: fn => { if (izbira === 'da') fn(); else poslusalci.push(fn); }
  };

  function shrani(v) {
    const prej = izbira;
    izbira = v;
    try { localStorage.setItem(KLJUC, v); } catch (e) {}
    pasica.hidden = true;
    if (v === 'da') poslusalci.splice(0).forEach(fn => fn());
    // umik soglasja: že naložene vsebine odstranimo s ponovnim nalaganjem strani
    if (v === 'ne' && prej === 'da') location.reload();
  }

  // --- pasica ---
  const pasica = document.createElement('div');
  pasica.className = 'soglasje';
  pasica.setAttribute('role', 'dialog');
  pasica.setAttribute('aria-label', 'Piškotki');
  pasica.innerHTML = `
    <p><b>Piškotki.</b> Stran prikazuje predvajalnik Spotify in videospote z YouTuba. Ta dva ponudnika ob nalaganju nastavita piškotke in prejmeta tvoj IP naslov. Brez soglasja se naložita šele, ko ju klikneš. <a href="zasebnost.html">Več o zasebnosti</a></p>
    <div class="soglasje-gumbi">
      <button type="button" data-v="ne">Zavrni</button>
      <button type="button" data-v="da">Sprejmi</button>
    </div>`;
  pasica.hidden = izbira === 'da' || izbira === 'ne';
  pasica.querySelectorAll('button').forEach(b => b.onclick = () => shrani(b.dataset.v));
  document.body.appendChild(pasica);

  document.querySelectorAll('[data-piskotki]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    pasica.hidden = false;
  }));

  // --- Spotify vgnezdeni predvajalnik ---
  document.querySelectorAll('iframe[data-src]').forEach(okvir => {
    const nalozi = () => { if (!okvir.src) okvir.src = okvir.dataset.src; nadomestek.remove(); };
    const nadomestek = document.createElement('button');
    nadomestek.type = 'button';
    nadomestek.className = 'vsebina-zaklenjena spotify-zaklenjen';
    nadomestek.innerHTML = `<span class="vz-ikona">▶</span><b>Prikaži Spotify predvajalnik</b><small>Naloži se vsebina s Spotifyja, ki nastavi piškotke.</small>`;
    nadomestek.onclick = nalozi;
    okvir.before(nadomestek);
    window.yvSoglasje.obVklopu(nalozi);
  });
})();
