// Film imieninowy z dowolnym imieniem: czyste wideo + napis rysowany na nim (układ i czasy jak w filmach z „Serii imion”).
// Dla 30 imion bierze gotowy film, w którym jeże mówią imię na głos.
function FilmImieninowy(ramka, korzen) {
  const v = document.createElement("video"), n = document.createElement("div"), p = document.createElement("div"), b = document.createElement("button");
  v.playsInline = true; v.preload = "none"; v.setAttribute("aria-label", "Film imieninowy z jeżami");
  n.className = "fi-napis"; p.className = "fi-od"; b.className = "fi-graj"; b.type = "button"; b.setAttribute("aria-label", "Odtwórz film");
  b.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 11v26l21-13z" fill="currentColor"/></svg>';
  ramka.classList.add("fi"); ramka.append(v, n, p, b);
  const SCENY = [[0, 4.068, "", ""], [4.068, 8.136, "Wszystkiego\nnajlepszego\nz okazji imienin!", "fi-zolty"], [8.136, 14.9, "Dużo zdrowia,\nuśmiechu\ni\u00a0spełnienia marzeń!", ""]];
  let glos = "", klatka = 0, zwrot = "", byl = -2;
  // długi zwrot łamie się na dwa wiersze: „Kochana Ciociu / Elżbieto”
  const lam = (s) => { if (s.length < 15 || !s.includes(" ")) return s; const i = [...s.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0]; return s.slice(0, i) + "\n" + s.slice(i + 1); };
  const tekst1 = () => zwrot ? lam(zwrot) + ",\nto dla Ciebie!" : "Mamy coś\ndla Ciebie!";
  function napis(i) {
    if (i === byl) return; byl = i;
    const s = SCENY[i]; if (!s) { n.textContent = ""; return; }
    const t = i === 0 ? tekst1() : s[2], naj = Math.max(...t.split("\n").map((x) => x.length));
    n.textContent = t; n.className = "fi-napis " + s[3];
    n.style.setProperty("--r", Math.min(t.length > 32 ? 9.8 : 12, 158 / naj).toFixed(2) + "cqw");
  }
  function rysuj() {
    const t = v.currentTime, i = SCENY.findIndex((s) => t >= s[0] && t < s[1]), zero = v.paused && t === 0;
    if (glos && !zero) n.style.opacity = 0;
    else { napis(i < 0 ? 2 : i); const s = SCENY[i < 0 ? 2 : i], a = t - s[0] - 0.12; n.style.opacity = zero || v.ended ? 1 : Math.max(0, Math.min(1, a / 0.3, (s[1] - t) / 0.25)); n.style.transform = zero ? "" : `scale(${Math.min(1, 0.8 + Math.max(0, a) / 0.45 * 0.2)})`; }
    p.style.opacity = p.textContent && t > 9.6 ? Math.min(1, (t - 9.6) / 0.4) : 0;
    if (!v.paused && !v.ended) klatka = requestAnimationFrame(rysuj);
  }
  const start = () => { cancelAnimationFrame(klatka); rysuj(); };
  v.addEventListener("play", () => { ramka.classList.add("fi-gra"); start(); });
  for (const z of ["pause", "ended", "seeked", "loadeddata"]) v.addEventListener(z, start);
  v.addEventListener("pause", () => ramka.classList.remove("fi-gra"));
  const graj = () => v.play().catch(() => {});
  const klik = () => v.paused ? graj() : v.pause();
  b.onclick = klik; v.onclick = klik;
  function ustaw(z, od) {
    zwrot = (z || "").trim(); p.textContent = od ? "od: " + od : ""; byl = -2;
    const id = Imiona.Z_GLOSEM[zwrot] || "", src = `${korzen}film/imieniny/${id || "dowolne"}.mp4`;
    if (v.dataset.src !== src) { v.pause(); v.dataset.src = src; v.src = src; v.poster = `${korzen}film/imieniny/dowolne.jpg`; glos = id; } else if (v.currentTime) { v.pause(); v.currentTime = 0; v.load(); }
    start();
  }
  return { ustaw, graj, video: v, zGlosem: () => !!glos };
}
