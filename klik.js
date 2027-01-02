/* Ob kliku z miško iz mikrofona (kurzorja) prileti beseda – ime nove izdaje. Brez zvoka, izgine po 2 s. */
(function () {
  const beseda = (window.KLIK_BESEDA || "").trim();
  if (!beseda) return;
  document.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    if (e.target.closest("input, textarea, select")) return;
    const s = document.createElement("span");
    s.className = "klik-beseda";
    s.textContent = beseda;
    s.setAttribute("aria-hidden", "true");
    s.style.left = e.clientX + 14 + "px";
    s.style.top = e.clientY + 2 + "px";
    s.style.setProperty("--r", (Math.random() * 16 - 8).toFixed(1) + "deg");
    s.style.setProperty("--x", (Math.random() * 50 + 20).toFixed(0) + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 2000);
  });
})();
