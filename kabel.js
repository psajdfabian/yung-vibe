// Kabel mikrofona: začne se na dnu fotke (kjer kabel zapusti sliko),
// se vije med bloki in se na koncu priklopi v vtičnico pri Bookingu.
// Med scrollanjem se riše sproti.
(() => {
  const svg = document.getElementById('kabel');
  const poti = ['kabel-senca', 'kabel-telo', 'kabel-sij', 'kabel-maska-pot'].map(id => document.getElementById(id));
  const signal = document.getElementById('kabel-signal');
  const vtic = document.getElementById('vtic');
  const vticnica = document.getElementById('vticnica');
  const slika = document.getElementById('slika');
  const brezGibanja = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VTIC_DOLZINA = 44; // od vrha vtiča do konca konice
  let dolzina = 0;
  let tabela = []; // [y, dolžina] za iskanje, do kje narisati

  const abs = el => {
    const r = el.getBoundingClientRect();
    return { l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY, b: r.bottom + scrollY, w: r.width, h: r.height };
  };

  function zgradi() {
    svg.style.height = '0px'; // da stari kabel ne podaljša strani
    const sirina = document.documentElement.clientWidth;
    const visina = document.documentElement.scrollHeight;
    svg.setAttribute('width', sirina);
    svg.setAttribute('height', visina);
    svg.style.height = visina + 'px';
    const telefon = sirina <= 760;

    // začetek: vtič mikrofona na fotki; kabel gre čez sliko po pravem kablu do dna
    // (koordinate izmerjene na img/yung-vibe-oder.jpg, 1179 × 1060)
    const f = abs(slika);
    const F = (x, y) => [f.l + x / 1179 * f.w, f.t + y / 1060 * f.h];
    const pt = a => a.join(",");
    const dno = F(178, 1060);
    // konektor (XLR) na repu mikrofona, poravnan z osjo mikrofona
    const rep = F(221, 529.5), glava = F(345, 532.5);
    const m = f.w / 560; // konektor se veča/manjša s fotko
    const kot = Math.atan2(glava[1] - rep[1], glava[0] - rep[0]);
    const ux = Math.cos(kot), uy = Math.sin(kot);
    const BOOT = 16 * m; // dolžina gumijaste zaščite
    const S = [rep[0] - ux * BOOT, rep[1] - uy * BOOT];
    const dFoto = `M${pt(S)} C${pt([S[0] - ux * 14, S[1] - uy * 14 + 4])} ${pt(F(146, 600))} ${pt(F(142, 700))}` +
      ` C${pt(F(138, 770))} ${pt(F(136, 820))} ${pt(F(140, 870))}` +
      ` C${pt(F(146, 960))} ${pt(F(164, 1015))} ${pt(dno)}`;
    const tocke = [dno];
    if (telefon) tocke.push([16, f.b + 70]); // na telefonu takoj na levi rob, mimo teksta
    document.getElementById('konektor').setAttribute('transform',
      `translate(${rep[0]},${rep[1]}) rotate(${kot * 180 / Math.PI}) scale(${m})`);

    // vmesne točke: na prosti strani vsakega bloka
    document.querySelectorAll('.blok:not(.booking)').forEach((blok, i) => {
      const b = abs(blok);
      let x;
      if (telefon) x = i % 2 ? 34 : 18;
      else if (blok.classList.contains('desno')) x = b.l / 2;
      else x = b.r + (sirina - b.r) / 2;
      tocke.push([x, b.t + b.h / 2]);
    });

    // konec: nad vtičnico
    const v = abs(vticnica);
    const konec = [v.l + v.w / 2, v.t - VTIC_DOLZINA];
    if (telefon) tocke.push([18, konec[1] - 150]); // ob robu mimo kartic, šele nato k vtičnici
    tocke.push(konec);

    // gladke S-krivulje z navpičnimi tangentami
    let d = dFoto;
    for (let i = 1; i < tocke.length; i++) {
      const [x0, y0] = tocke[i - 1], [x1, y1] = tocke[i];
      const k = (y1 - y0) * 0.55;
      const c1 = i === 1 ? [x0 + (y1 - y0) * 0.08, y0 + k] : [x0, y0 + k]; // nadaljuje smer kabla s fotke
      if (i === 1) { d += ` C${c1[0]},${c1[1]} ${x1},${y1 - k} ${x1},${y1}`; continue; }
      d += ` C${x0},${y0 + k} ${x1},${y1 - k} ${x1},${y1}`;
    }
    poti.forEach(p => p.setAttribute('d', d));
    vtic.setAttribute('transform', `translate(${konec[0]},${konec[1] + 6})`);

    dolzina = poti[1].getTotalLength();
    tabela = [];
    let maxY = -Infinity;
    for (let i = 0; i <= 600; i++) {
      const L = dolzina * i / 600;
      maxY = Math.max(maxY, poti[1].getPointAtLength(L).y);
      tabela.push([maxY, L]);
    }
    poti.forEach(p => { p.style.strokeDasharray = dolzina; });
    // del čez fotko je vedno narisan
    dolzinaFoto = 0;
    for (const [y, l] of tabela) { if (y <= dno[1]) dolzinaFoto = l; else break; }

    // poškodba: ob bloku z najmanj teksta
    const bloki = [...document.querySelectorAll('.blok:not(.booking)')];
    let najkrajsi = 0;
    bloki.forEach((b, n) => { if (b.textContent.trim().length < bloki[najkrajsi].textContent.trim().length) najkrajsi = n; });
    const cilj = tocke[najkrajsi + 1][1];
    poskodbaL = dolzina;
    for (const [y, l] of tabela) { if (y >= cilj) { poskodbaL = l; break; } }
    const P = poti[1].getPointAtLength(poskodbaL);
    baker.setAttribute('d', d);
    signal.setAttribute('d', d);
    baker.style.strokeDasharray = `0 ${poskodbaL - 11} 22 ${dolzina}`;
    // razcefrane žičke
    zice.innerHTML = '';
    [[-35, 12], [-150, 10], [20, 9], [160, 13], [-80, 8], [110, 7]].forEach(([kot, dl]) => {
      const r = kot * Math.PI / 180;
      const x2 = P.x + Math.cos(r) * dl, y2 = P.y + Math.sin(r) * dl;
      zice.insertAdjacentHTML('beforeend', `<line x1="${P.x}" y1="${P.y}" x2="${x2}" y2="${y2}"/>`);
    });
    iskrice.postavi(P.x, P.y);
    narisi();
  }

  let poskodbaL = Infinity;
  let bilPriklopljen = false;

  // trenutek priklopa: vtičnica utripne, iz nje prasknejo vijolične iskrice
  function priklop() {
    if (brezGibanja) return;
    vticnica.classList.remove('blisk');
    void vticnica.offsetWidth; // ponovni zagon animacije
    vticnica.classList.add('blisk');
    setTimeout(() => vticnica.classList.remove('blisk'), 1400);
    for (let n = 0; n < 30; n++) {
      const s = document.createElement('i');
      s.className = 'iskrica';
      const kot = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
      const r = 70 + Math.random() * 110;
      s.style.setProperty('--dx', Math.cos(kot) * r + 'px');
      s.style.setProperty('--dy', Math.sin(kot) * r + 60 + 'px');
      s.style.setProperty('--rot', (kot * 180 / Math.PI + 90) + 'deg');
      s.style.animationDuration = (900 + Math.random() * 800) + 'ms';
      s.style.animationDelay = (Math.random() < 0.3 ? 120 + Math.random() * 250 : 0) + 'ms'; // nekaj iskric prasne malo kasneje
      vticnica.appendChild(s);
      setTimeout(() => s.remove(), 2100);
    }
  }
  let dolzinaFoto = 0;
  const baker = document.getElementById('kabel-baker');
  const zice = document.getElementById('zice');

  // ---------- iskrice ----------
  const iskrice = (() => {
    const c = document.createElement('canvas');
    c.id = 'iskrice';
    document.body.appendChild(c);
    const g = c.getContext('2d');
    const V = 320, dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = c.height = V * dpr;
    g.scale(dpr, dpr);
    let delcev = [], blisk = 0, naslednji = 0, tece = false, viden = false, vZaslonu = false, zadnji = 0;

    const iskra = (moc = 1) => {
      const kot = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.7;
      const hitrost = (60 + Math.random() * 240) * moc;
      delcev.push({ x: V / 2 + (Math.random() - 0.5) * 6, y: V / 2 + (Math.random() - 0.5) * 6,
        vx: Math.cos(kot) * hitrost, vy: Math.sin(kot) * hitrost,
        zivi: 0, zivljenje: 0.2 + Math.random() * 0.55 });
    };
    function izbruh() {
      const n = 14 + Math.random() * 22 | 0;
      for (let k = 0; k < n; k++) iskra(1.15);
      blisk = 1;
    }
    let tok = 0; // stalno prskanje med izbruhi

    function korak(t) {
      const dt = Math.min((t - zadnji) / 1000, 0.05); zadnji = t;
      g.clearRect(0, 0, V, V);
      // ves čas prska (~35 iskric na sekundo, nemirno), vmes močni poki
      const glasba = document.body.classList.contains('glasba-igra') ? 2.2 : 1; // ob glasbi močneje
      tok += dt * (20 + Math.random() * 60) * glasba;
      while (tok >= 1) { iskra(0.7); tok--; }
      if (t > naslednji) {
        izbruh();
        naslednji = t + (Math.random() < 0.35 ? 70 : (250 + Math.random() * 650) / glasba);
      }
      g.globalCompositeOperation = 'lighter';
      // stalen utripajoč sij na poškodbi
      const sij = 0.25 + Math.random() * 0.35;
      const s = g.createRadialGradient(V / 2, V / 2, 0, V / 2, V / 2, 22);
      s.addColorStop(0, `rgba(225,200,255,${sij})`);
      s.addColorStop(1, 'rgba(140,60,255,0)');
      g.fillStyle = s; g.fillRect(V / 2 - 22, V / 2 - 22, 44, 44);
      if (blisk > 0) {
        const r = g.createRadialGradient(V / 2, V / 2, 0, V / 2, V / 2, 46);
        r.addColorStop(0, `rgba(240,225,255,${0.9 * blisk})`);
        r.addColorStop(0.3, `rgba(170,90,255,${0.45 * blisk})`);
        r.addColorStop(1, 'rgba(120,40,255,0)');
        g.fillStyle = r; g.fillRect(0, 0, V, V);
        blisk -= dt * 7;
      }
      delcev = delcev.filter(p => (p.zivi += dt) < p.zivljenje);
      for (const p of delcev) {
        p.vy += 520 * dt; p.vx *= 0.985;
        const x0 = p.x, y0 = p.y;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const a = 1 - p.zivi / p.zivljenje;
        // vroče jedro belo-vijolično, nato vijolična, na koncu temno magenta
        g.strokeStyle = a > 0.65 ? `rgba(245,230,255,${a})` : `rgba(${150 + a * 80 | 0},${70 + a * 90 | 0},255,${a})`;
        g.lineWidth = 1.2 + a * 1.3;
        g.beginPath(); g.moveTo(x0 - p.vx * dt * 1.5, y0 - p.vy * dt * 1.5); g.lineTo(p.x, p.y); g.stroke();
      }
      g.globalCompositeOperation = 'source-over';
      if (tece) requestAnimationFrame(korak);
    }

    function preveri() {
      const naj = viden && vZaslonu && !brezGibanja;
      if (naj && !tece) { tece = true; zadnji = performance.now(); requestAnimationFrame(korak); }
      if (!naj) { tece = false; g.clearRect(0, 0, V, V); }
    }
    new IntersectionObserver(e => { vZaslonu = e[0].isIntersecting; preveri(); }).observe(c);

    return {
      postavi(x, y) { c.style.left = (x - V / 2) + 'px'; c.style.top = (y - V / 2) + 'px'; },
      vidno(v) { if (v !== viden) { viden = v; preveri(); } }
    };
  })();

  function narisi() {
    let L = dolzina;
    if (!brezGibanja) {
      const konica = scrollY + innerHeight * 0.8; // kako nizko na zaslonu je konec kabla (0 = vrh, 1 = dno)
      L = 0;
      for (const [y, l] of tabela) { if (y <= konica) L = l; else break; }
      L = Math.max(L, dolzinaFoto);
    }
    poti.forEach(p => { p.style.strokeDashoffset = dolzina - L; });
    const doPoskodbe = L >= poskodbaL;
    svg.classList.toggle('poskodba-vidna', doPoskodbe);
    iskrice.vidno(doPoskodbe);
    const priklopljen = L >= dolzina - 1;
    vtic.classList.toggle('vidno', priklopljen);
    if (priklopljen && !bilPriklopljen) priklop();
    bilPriklopljen = priklopljen;
    vticnica.classList.toggle('prizgano', priklopljen);
  }

  let cakam = false;
  addEventListener('scroll', () => {
    if (cakam) return;
    cakam = true;
    requestAnimationFrame(() => { narisi(); cakam = false; });
  }, { passive: true });

  new ResizeObserver(() => requestAnimationFrame(zgradi)).observe(document.body);
  document.fonts?.ready.then(zgradi);
  addEventListener('load', zgradi);
  zgradi();
})();
