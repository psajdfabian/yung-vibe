// Predvajalnik desno spodaj: ovitek + plošča, ki se vrti, ročica, seznam pesmi.
// Pesmi so v pesmi.js, po vrsti od najbolj do najmanj poslušane.
(() => {
  const pesmi = window.PESMI || [];
  if (!pesmi.length) return;

  const ikone = {
    play: '<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/>',
    pavza: '<rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/>',
    naprej: '<path d="M5 6.3v11.4a.8.8 0 0 0 1.2.7l8.3-5.7a.8.8 0 0 0 0-1.4L6.2 5.6a.8.8 0 0 0-1.2.7z"/><rect x="16.5" y="5.5" width="2.5" height="13" rx="1"/>',
    nazaj: '<path d="M19 6.3v11.4a.8.8 0 0 1-1.2.7l-8.3-5.7a.8.8 0 0 1 0-1.4l8.3-5.7a.8.8 0 0 1 1.2.7z"/><rect x="5" y="5.5" width="2.5" height="13" rx="1"/>',
    zvok: '<path d="M4 9.5v5a1 1 0 0 0 1 1h3l4.4 3.6a.8.8 0 0 0 1.3-.6V5.5a.8.8 0 0 0-1.3-.6L8 8.5H5a1 1 0 0 0-1 1z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    tiho: '<path d="M4 9.5v5a1 1 0 0 0 1 1h3l4.4 3.6a.8.8 0 0 0 1.3-.6V5.5a.8.8 0 0 0-1.3-.6L8 8.5H5a1 1 0 0 0-1 1z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    seznam: '<path d="M4 6h11M4 11h11M4 16h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M17 13v6.2a2 2 0 1 1-1.5-1.9V11l4.5-1v2z"/>',
    pomanjsaj: '<path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    spotify: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.6 14.4a.6.6 0 0 1-.9.2c-2.4-1.5-5.4-1.8-9-1a.6.6 0 1 1-.3-1.2c3.9-.9 7.2-.5 9.9 1.1.3.2.4.6.3.9zm1.2-2.7a.8.8 0 0 1-1.1.3c-2.7-1.7-6.9-2.2-10.2-1.2a.8.8 0 1 1-.4-1.5c3.7-1.1 8.4-.6 11.5 1.3.4.2.5.7.2 1.1zm.1-2.8C14.7 9 9.4 8.8 6.3 9.7a.9.9 0 1 1-.5-1.8c3.5-1.1 9.4-.9 13.1 1.3a.9.9 0 0 1-1 1.7z"/>'
  };
  const ikona = (ime, v = 20) => `<svg viewBox="0 0 24 24" width="${v}" height="${v}" fill="currentColor" aria-hidden="true">${ikone[ime]}</svg>`;
  const cas = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';

  const el = document.createElement('aside');
  el.className = 'pp';
  el.setAttribute('aria-label', 'Predvajalnik glasbe');
  el.innerHTML = `
    <div class="pp-kartica">
      <div class="pp-ozadje"></div>
      <div class="pp-seznam" role="list"></div>
      <div class="pp-glavno">
        <div class="pp-disk" aria-hidden="true">
          <div class="pp-vinil"><div class="pp-nalepka"><img alt=""></div></div>
          <div class="pp-ovitek"><img alt=""></div>
          <svg class="pp-rocica" viewBox="0 0 44 90">
            <circle cx="32" cy="10" r="8" class="r-baza"/>
            <circle cx="32" cy="10" r="3.5" class="r-os"/>
            <path d="M32 10 L30 40 L16 70" class="r-roka"/>
            <rect x="9" y="66" width="12" height="16" rx="2" transform="rotate(25 15 74)" class="r-glava"/>
          </svg>
        </div>
        <div class="pp-info">
          <div class="pp-vrh">
            <span class="pp-st"></span>
            <span class="pp-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <span class="pp-vrh-gumbi">
              <button class="pp-seznam-gumb" aria-label="Seznam pesmi" aria-expanded="false">${ikona('seznam', 18)}</button>
              <button class="pp-mini-gumb" aria-label="Pomanjšaj predvajalnik">${ikona('pomanjsaj', 18)}</button>
            </span>
          </div>
          <strong class="pp-naslov"></strong>
          <span class="pp-izv"></span>
          <div class="pp-cas">
            <span class="pp-cas-zdaj">0:00</span>
            <div class="pp-trak"><div class="pp-trak-polno"></div></div>
            <span class="pp-cas-skupaj">0:30</span>
          </div>
          <div class="pp-gumbi">
            <button class="pp-nazaj" aria-label="Prejšnja pesem">${ikona('nazaj')}</button>
            <button class="pp-play" aria-label="Predvajaj">${ikona('play', 22)}</button>
            <button class="pp-naprej" aria-label="Naslednja pesem">${ikona('naprej')}</button>
            <span class="pp-glas">
              <button class="pp-tiho" aria-label="Utišaj">${ikona('zvok')}</button>
              <input class="pp-glasnost" type="range" min="0" max="1" step="0.01" value="0.1" aria-label="Glasnost">
            </span>
            <a class="pp-spotify" target="_blank" rel="noopener" aria-label="Celotna pesem na Spotifyju" title="Celotna pesem na Spotifyju">${ikona('spotify', 20)}</a>
          </div>
        </div>
      </div>
    </div>
    <button class="pp-mini" aria-label="Odpri predvajalnik">
      <span class="pp-vinil"><span class="pp-nalepka"><img alt=""></span></span>
    </button>`;
  document.body.appendChild(el);

  const $ = s => el.querySelector(s);
  const $$ = s => el.querySelectorAll(s);
  const audio = new Audio();
  audio.preload = 'auto';
  audio.volume = 0.1; // začetna glasnost 10 %
  let i = 0;

  // seznam pesmi
  $('.pp-seznam').innerHTML = pesmi.map((p, n) => `
    <button class="pp-vrsta" role="listitem" data-n="${n}">
      <span class="pp-vrsta-st">${n + 1}</span>
      <img src="${p.cover}" alt="" loading="lazy">
      <span class="pp-vrsta-tekst"><b>${p.naslov}</b><small>${p.izvajalci}</small></span>
      <span class="pp-vrsta-eq" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>`).join('');

  function nalozi(n, predvajaj) {
    i = (n + pesmi.length) % pesmi.length;
    const p = pesmi[i];
    el.classList.add('menjava');
    setTimeout(() => el.classList.remove('menjava'), 450);
    audio.src = p.predogled;
    $$('.pp-nalepka img, .pp-ovitek img').forEach(img => { img.src = p.cover; });
    $('.pp-ozadje').style.backgroundImage = `url("${p.cover}")`;
    $('.pp-naslov').textContent = p.naslov;
    $('.pp-naslov').title = p.naslov;
    $('.pp-izv').textContent = p.izvajalci;
    $('.pp-st').textContent = `#${i + 1} / ${pesmi.length}`;
    $('.pp-spotify').href = `https://open.spotify.com/track/${p.id}`;
    $('.pp-trak-polno').style.width = '0%';
    $('.pp-cas-zdaj').textContent = '0:00';
    $$('.pp-vrsta').forEach(v => v.classList.toggle('zdaj', +v.dataset.n === i));
    if (predvajaj) audio.play().catch(() => {});
  }

  const stanje = () => {
    const igra = !audio.paused;
    el.classList.toggle('igra', igra);
    el.classList.toggle('slisno', igra && !audio.muted && audio.volume > 0);
    document.body.classList.toggle('glasba-igra', igra && !audio.muted && audio.volume > 0);
    $('.pp-play').innerHTML = ikona(igra ? 'pavza' : 'play', 22);
    $('.pp-play').setAttribute('aria-label', igra ? 'Pavza' : 'Predvajaj');
    const tiho = audio.muted || audio.volume === 0;
    $('.pp-tiho').innerHTML = ikona(tiho ? 'tiho' : 'zvok');
    $('.pp-glasnost').style.setProperty('--v', (audio.muted ? 0 : audio.volume) * 100 + '%');
  };
  ['play', 'pause', 'volumechange'].forEach(t => audio.addEventListener(t, stanje));
  // video z zvokom ustavi glasbo; ko glasba spet igra, se video utiša
  document.addEventListener('yv:video-zvok', () => audio.pause());
  audio.addEventListener('play', () => { if (!audio.muted) document.dispatchEvent(new CustomEvent('yv:glasba-play')); });
  audio.addEventListener('ended', () => nalozi(i + 1, true)); // v krogu, ves čas
  audio.addEventListener('loadedmetadata', () => { $('.pp-cas-skupaj').textContent = cas(audio.duration); });
  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    $('.pp-trak-polno').style.width = (audio.currentTime / audio.duration * 100) + '%';
    $('.pp-cas-zdaj').textContent = cas(audio.currentTime);
  });
  audio.addEventListener('error', () => setTimeout(() => nalozi(i + 1, true), 400));

  // gumbi
  let prviKlik = false; // prvi klik na strani samo vklopi zvok, ne pritisne še gumba
  const preskoci = () => { if (prviKlik) { prviKlik = false; return true; } return false; };
  $('.pp-play').onclick = () => { if (preskoci()) return; audio.paused ? audio.play().catch(() => {}) : audio.pause(); };
  $('.pp-naprej').onclick = () => { preskoci(); nalozi(i + 1, true); };
  $('.pp-nazaj').onclick = () => {
    preskoci();
    if (audio.currentTime > 3) { audio.currentTime = 0; audio.play().catch(() => {}); }
    else nalozi(i - 1, true);
  };
  $('.pp-trak').onclick = e => {
    const r = e.currentTarget.getBoundingClientRect();
    if (audio.duration) audio.currentTime = (e.clientX - r.left) / r.width * audio.duration;
  };
  $('.pp-glasnost').oninput = e => { audio.volume = +e.target.value; audio.muted = false; };
  $('.pp-tiho').onclick = () => { if (preskoci()) return; audio.muted = !audio.muted; };
  $('.pp-seznam').onclick = e => {
    const v = e.target.closest('.pp-vrsta');
    if (v) { preskoci(); nalozi(+v.dataset.n, true); }
  };
  $('.pp-seznam-gumb').onclick = () => {
    const odprt = el.classList.toggle('seznam-odprt');
    $('.pp-seznam-gumb').setAttribute('aria-expanded', odprt);
    if (odprt) $('.pp-vrsta.zdaj')?.scrollIntoView({ block: 'nearest' });
  };
  $('.pp-mini-gumb').onclick = () => el.classList.add('mini');
  $('.pp-mini').onclick = () => el.classList.remove('mini');

  // ---------- predvajanje takoj ob prihodu ----------
  // Brskalniki zvoka ne pustijo, dokler obiskovalec ne klikne / tapne / pritisne tipke.
  // Zato: najprej poskusimo z zvokom; če ne gre, plošča se vseeno vrti (tiho),
  // ob prvem dotiku strani pa se vklopi zvok in pesem začne od začetka.
  nalozi(0, false);
  const DOGODKI = ['pointerdown', 'keydown', 'touchstart'];
  const vklopiZvok = () => {
    DOGODKI.forEach(t => removeEventListener(t, vklopiZvok, true));
    el.classList.remove('caka-zvok');
    if (audio.muted) {
      prviKlik = true;
      // počisti po klik dogodku (ki pride za pointerdown), sicer po 1 s
      addEventListener('click', () => setTimeout(() => { prviKlik = false; }), { once: true });
      setTimeout(() => { prviKlik = false; }, 1000);
      audio.muted = false;
      audio.currentTime = 0;
    }
    if (audio.paused) audio.play().catch(() => {});
  };
  audio.play().catch(() => {
    audio.muted = true;
    el.classList.add('caka-zvok');
    audio.play().catch(() => {});
    DOGODKI.forEach(t => addEventListener(t, vklopiZvok, true));
  });
  stanje();
})();
