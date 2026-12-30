// Videospoti: predvaja se sam (brez zvoka, ker brskalniki drugače ne pustijo),
// ko prideš do sekcije; ko greš mimo, se ustavi. Gumb »Vklopi zvok« vklopi zvok
// in ustavi glasbo v predvajalniku s ploščo.
(() => {
  const okvir = document.querySelector('.video-okvir');
  const tabi = document.querySelectorAll('.video-tab');
  if (!okvir) return;

  let player = null, pripravljen = false, viden = false, zvok = false, kliknjen = false, nalagam = false;
  let trenutni = tabi[0].dataset.id;

  const gumb = document.createElement('button');
  gumb.className = 'video-zvok';
  gumb.type = 'button';
  gumb.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4 9.5v5a1 1 0 0 0 1 1h3l4.4 3.6a.8.8 0 0 0 1.3-.6V5.5a.8.8 0 0 0-1.3-.6L8 8.5H5a1 1 0 0 0-1 1z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg> Vklopi zvok';
  okvir.appendChild(gumb);

  // brez soglasja za piškotke: namesto videa slika + gumb, YouTube se naloži šele na klik
  const slike = {}; tabi.forEach(t => { const i = t.querySelector("img"); if (i) slike[t.dataset.id] = i.getAttribute("src"); });
  const zaklep = document.createElement("button");
  zaklep.type = "button";
  zaklep.className = "vsebina-zaklenjena video-zaklenjen";
  zaklep.innerHTML = "<span class=\"vz-ikona\">▶</span><b>Predvajaj videospot</b><small>Naloži se video z YouTuba, ki nastavi piškotke.</small>";
  const slikaZaklepa = () => { zaklep.style.backgroundImage = "linear-gradient(rgba(10,10,12,.55), rgba(10,10,12,.75)), url(" + (slike[trenutni] || "") + ")"; };
  slikaZaklepa();
  zaklep.onclick = () => { kliknjen = true; zaklep.remove(); naloziApi(); };
  okvir.appendChild(zaklep);
  const sme = () => kliknjen || (window.yvSoglasje && yvSoglasje.dano());

  gumb.onclick = () => {
    if (!player) return;
    zvok = true;
    player.unMute();
    player.setVolume(100);
    player.playVideo();
    okvir.classList.add('z-zvokom');
    document.dispatchEvent(new CustomEvent('yv:video-zvok'));
  };

  tabi.forEach(t => t.onclick = () => {
    tabi.forEach(x => { x.classList.toggle('aktiven', x === t); x.setAttribute('aria-selected', x === t); });
    trenutni = t.dataset.id;
    slikaZaklepa();
    if (player) player.loadVideoById(trenutni);
  });

  // glasba s plošče se je spet začela → video utišaj
  document.addEventListener('yv:glasba-play', () => {
    if (player && zvok) { player.mute(); zvok = false; okvir.classList.remove('z-zvokom'); }
  });

  function ustvari() {
    player = new YT.Player('yt-video', {
      host: "https://www.youtube-nocookie.com", // način z manj piškotki
      videoId: trenutni,
      playerVars: { autoplay: 0, mute: 1, playsinline: 1, rel: 0, modestbranding: 1, loop: 1, playlist: trenutni },
      events: {
        onReady: () => { pripravljen = true; player.mute(); if (kliknjen || viden) player.playVideo(); },
        onStateChange: e => {
          // na koncu preklopi na drugi video
          if (e.data === YT.PlayerState.ENDED) {
            const naslednji = [...tabi].find(t => t.dataset.id !== trenutni);
            naslednji?.click();
          }
        }
      }
    });
  }

  function naloziApi() {
    if (!sme() || nalagam) return;
    nalagam = true;
    zaklep.remove();
    if (window.YT && YT.Player) return ustvari();
    window.onYouTubeIframeAPIReady = ustvari;
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  }

  // API naložimo šele blizu sekcije, predvajamo, ko je video vsaj pol viden
  let blizu = false;
  window.yvSoglasje?.obVklopu(() => { if (blizu && !player) naloziApi(); });
  new IntersectionObserver(([e]) => {
    blizu = e.isIntersecting || blizu;
    if (e.isIntersecting && !player) naloziApi();
  }, { rootMargin: '600px' }).observe(okvir);

  new IntersectionObserver(([e]) => {
    viden = e.isIntersecting;
    if (!pripravljen) return;
    if (viden) player.playVideo();
    else if (!zvok) player.pauseVideo(); // z zvokom naj igra naprej
  }, { threshold: 0.5 }).observe(okvir);
})();
