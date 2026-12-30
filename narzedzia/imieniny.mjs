// Buduje /imieniny/ i podstronę dla każdego imienia. Uruchom: node narzedzia/imieniny.mjs
// Filmik pojawia się na stronie sam, gdy jest plik film/imieniny/<id>.mp4 i okładka <id>.jpg (z „Serii imion” w Teledyskach).
import fs from "node:fs";
import dane from "./imieniny-dane.mjs";
const W = "https://www.zyczeniazimieniem.pl", MIES = ["stycznia","lutego","marca","kwietnia","maja","czerwca","lipca","sierpnia","września","października","listopada","grudnia"], MN = ["Styczeń","Luty","Marzec","Kwiecień","Maj","Czerwiec","Lipiec","Sierpień","Wrzesień","Październik","Listopad","Grudzień"];
const dz = (d) => { const [m, x] = d.split("-").map(Number); return `${x} ${MIES[m - 1]}`; };
const lista = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " i " + a[a.length - 1];
const e = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// krótkie słowa nie zostają na końcu wiersza
const nb = (s) => e(s).replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2&nbsp;");
const poDacie = [...dane].sort((a, b) => a.d.localeCompare(b.d) || a.n.localeCompare(b.n, "pl"));
const maFilm = (x) => fs.existsSync(`film/imieniny/${x.id}.mp4`);
const LOGO = `<svg viewBox="-100 -100 200 200" aria-hidden="true"><g transform="scale(6) translate(0,.6)"><path d="M0 -13 L3.7 -4.4 L13 -3.5 L6 2.6 L8 11.8 L0 7 L-8 11.8 L-6 2.6 L-13 -3.5 L-3.7 -4.4Z" fill="#f3b33d" stroke="#f3b33d" stroke-width="3" stroke-linejoin="round"/></g><g transform="translate(-2,4)"><path d="M-13 -19 Q-13 -26 -7 -22.5 L20 -5 Q26 0 20 5 L-7 22.5 Q-13 26 -13 19Z" fill="#a3172f" stroke="#a3172f" stroke-width="4" stroke-linejoin="round"/></g></svg>`;
const CSS = `:root{color-scheme:light dark;--bg:light-dark(#fffaf6,#1b1013);--ink:light-dark(#2b171c,#f7ece9);--soft:light-dark(#6d5257,#cdb3b8);--red:#a3172f;--red2:light-dark(#7d0f22,#5e0b19);--gold:#f3b33d;--card:light-dark(#fff,#2a191d);--line:light-dark(#ecdcd8,#45292f)}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.6 Nunito,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:"Baloo 2",Nunito,sans-serif;line-height:1.08;text-wrap:balance;margin:0 0 .45em}h1{font-size:clamp(34px,5.4vw,56px)}h2{font-size:clamp(27px,3.6vw,38px)}h3{font-size:22px}p{margin:0 0 14px}a{color:inherit}
.w{max-width:1040px;margin:0 auto;padding:0 16px}section{padding:clamp(30px,5vw,56px) 0}
.top{background:var(--red2);color:#fff;padding:10px 0}.top .w{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.logo{font:800 22px "Baloo 2",sans-serif;text-decoration:none;margin-right:auto;display:flex;align-items:center;gap:8px}.logo svg{width:28px;height:28px}.top a:not(.logo){font-weight:800;text-decoration:none;padding:8px 0}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;border-radius:999px;border:0;cursor:pointer;font:800 17px Nunito,sans-serif;text-decoration:none;text-align:center}.gold{background:var(--gold);color:#2b171c}.red{background:var(--red);color:#fff}.line{background:transparent;color:inherit;box-shadow:inset 0 0 0 2px currentColor}
a:focus-visible,button:focus-visible,video:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.hero{background:var(--red);color:#fff}.hero .w{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(24px,5vw,60px);align-items:center}.hero .w.jeden{grid-template-columns:1fr}
.data{display:inline-block;background:var(--gold);color:#2b171c;font-weight:800;padding:6px 14px;border-radius:12px;margin:0 0 14px}.hero p{font-size:19px;max-width:32em}.rz{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px}
.tel{justify-self:center;width:min(100%,290px);border:9px solid #1f1215;border-radius:30px;overflow:hidden;background:#1f1215;box-shadow:0 24px 50px rgba(0,0,0,.4)}.tel video{display:block;width:100%;aspect-ratio:9/16;object-fit:cover}
.zy{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));list-style:none;padding:0;margin:20px 0 0}.zy li{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 20px;display:flex;flex-direction:column}.zy small{font-weight:800;color:var(--soft)}.zy p{flex:1;font-size:19px;margin:6px 0 14px}.zy .rz{margin:0;gap:8px}.zy .btn{min-height:44px;padding:0 16px;font-size:16px}
.pas{background:light-dark(#fff7e6,#231d12)}.dwa{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:24px 48px}.zw{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0}.zw li{font:800 21px "Baloo 2",sans-serif;padding:4px 14px;border-radius:999px;background:var(--card);border:1px solid var(--line)}
.lk{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:10px;list-style:none;padding:0;margin:14px 0 0}.lk a{display:flex;justify-content:space-between;gap:10px;align-items:baseline;min-height:48px;padding:10px 16px;border-radius:12px;background:var(--card);border:1px solid var(--line);text-decoration:none;font-weight:800}.lk a:hover{border-color:var(--red)}.lk span{font-weight:400;color:var(--soft);font-size:16px;white-space:nowrap}
footer{padding:26px 0 44px;color:var(--soft);font-size:16px}[hidden]{display:none!important}@media(max-width:760px){.hero .w{grid-template-columns:1fr}.top a+a+a{display:none}}`;
const glowa = (tytul, opis, sciezka, obraz, w) => `<!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(tytul)}</title><meta name="description" content="${e(opis)}">
<link rel="canonical" href="${W}${sciezka}"><link rel="icon" href="${w}favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${e(tytul)}"><meta property="og:description" content="${e(opis)}"><meta property="og:url" content="${W}${sciezka}">${obraz ? `<meta property="og:image" content="${W}${obraz}">` : ""}<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Nunito:wght@400;800&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>
<header class="top"><div class="w"><a class="logo" href="${w}">${LOGO}Życzenia z imieniem</a><a href="${w}imieniny/">Imieniny</a><a href="${w}#cennik">Cennik</a></div></header>`;
const STOPKA = (w) => `<footer><div class="w">Teksty możesz wysyłać dalej za darmo. Filmy powstają z pomocą sztucznej inteligencji, a każdy sprawdzam sam. <a href="${w}">zyczeniazimieniem.pl</a></div></footer>`;
// ile dni do imienin, liczone w przeglądarce (strona nie starzeje się)
const JSDNI = `const zaIle=(d)=>{const[m,x]=d.split('-').map(Number),t=new Date(),o=new Date(t.getFullYear(),t.getMonth(),t.getDate());let k=new Date(o.getFullYear(),m-1,x);if(k<o)k=new Date(o.getFullYear()+1,m-1,x);return Math.round((k-o)/864e5)},opis=(n)=>n===0?'dzisiaj!':n===1?'jutro':'za '+n+' dni';`;

for (const [i, x] of poDacie.entries()) {
  const film = maFilm(x), dalej = [1, 2, 3, 4, 5, 6].map((k) => poDacie[(i + k) % poDacie.length]);
  const daty = `${x.n} ma imieniny ${dz(x.d)}${x.inne.length ? `, a w kalendarzu także ${lista(x.inne.map(dz))}` : ""}.`;
  const tytul = `Życzenia imieninowe dla ${x.g} (${dz(x.d)})`, opis = `${daty} Cztery gotowe teksty: krótki, z uśmiechem, od serca i oficjalny.${film ? " Do tego darmowy filmik z imieniem." : ""}`;
  const RODZ = ["Krótko", "Z uśmiechem", "Od serca", "Oficjalnie"];
  const html = glowa(tytul, opis, `/imieniny/${x.id}/`, film ? `/film/imieniny/${x.id}.jpg` : "/img/podglad-linku.jpg", "../../") + `
<main><section class="hero"><div class="w${film ? "" : " jeden"}"><div><p class="data">${dz(x.d)}<span id="ile"></span></p><h1>Życzenia imieninowe dla&nbsp;${e(x.g)}</h1>
<p>${film ? "Wyślij krótki film z imieniem albo skopiuj gotowy tekst. Jedno i drugie za darmo." : "Skopiuj gotowy tekst i wyślij. Za darmo, bez logowania."}</p>
<div class="rz">${film ? `<button class="btn gold" id="wyslij">Wyślij film</button>` : ""}<a class="btn ${film ? "line" : "gold"}" href="#teksty">Zobacz teksty</a></div></div>
${film ? `<div class="tel"><video id="film" src="../../film/imieniny/${x.id}.mp4" poster="../../film/imieniny/${x.id}.jpg" controls playsinline preload="none" aria-label="Filmik imieninowy: ${e(x.film)}, wszystkiego najlepszego"></video></div>` : ""}</div></section>
<section id="teksty"><div class="w"><h2>Gotowe życzenia</h2><ul class="zy">${x.t.map((t, k) => `<li><small>${RODZ[k]}</small><p>${nb(t)}</p><div class="rz"><button class="btn red" data-kopiuj>Kopiuj</button><a class="btn line" href="https://wa.me/?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">WhatsApp</a></div></li>`).join("")}</ul></div></section>
<section class="pas"><div class="w dwa"><div><h2>Kiedy są imieniny ${e(x.g)}?</h2><p>${nb(daty)}</p><p>${nb(x.o)}</p></div><div><h2>Jak się zwrócić</h2><ul class="zw">${x.zwroty.map((z) => `<li>${e(z)}!</li>`).join("")}</ul></div></div></section>
<section><div class="w"><h2>Film tylko od Ciebie</h2><p style="max-width:40em">${film ? "Darmowy filmik jest dla każdej osoby o tym imieniu. " : ""}Mogę zrobić osobny film: z Twoim tekstem, Twoim podpisem i&nbsp;głosem, który czyta życzenia. Nie muszą to być jeże. Postacie wybierasz Ty, na przykład pieska, babcię z&nbsp;kotem albo traktor. Najpierw przysyłam Ci tekst do akceptacji. Animowany film kosztuje 49&nbsp;zł.</p><div class="rz"><a class="btn red" href="../../?co=imieniny#zamow">Zamów film imieninowy</a><a class="btn line" href="../../#przyklady">Zobacz przykłady</a></div></div></section>
<section style="padding-top:0"><div class="w"><h2>Następne imieniny</h2><ul class="lk">${dalej.map((y) => `<li><a href="../${y.id}/">${e(y.n)}<span>${dz(y.d)}</span></a></li>`).join("")}</ul><p style="margin-top:16px"><a href="../">Wszystkie imiona</a></p></div></section></main>${STOPKA("../../")}
<script>${JSDNI}
document.getElementById('ile').textContent=', '+opis(zaIle('${x.d}'));
for(const b of document.querySelectorAll('[data-kopiuj]'))b.onclick=async()=>{const p=b.closest('li').querySelector('p');let ok=true;try{await navigator.clipboard.writeText(p.textContent.replace(/\\u00a0/g,' '))}catch(e){ok=false;const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r)}b.textContent=ok?'Skopiowane':'Zaznaczone, skopiuj';setTimeout(()=>b.textContent='Kopiuj',2500)};${film ? `
document.getElementById('wyslij').onclick=async(ev)=>{const b=ev.currentTarget,u=document.getElementById('film').src,n='zyczenia-${x.id}.mp4';b.disabled=true;b.textContent='Przygotowuję…';try{const f=new File([await(await fetch(u)).blob()],n,{type:'video/mp4'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click()}}catch(e){if(e.name!=='AbortError')location.href=u}b.disabled=false;b.textContent='Wyślij film'};` : ""}
</script></body></html>`;
  fs.mkdirSync(`imieniny/${x.id}`, { recursive: true });
  fs.writeFileSync(`imieniny/${x.id}/index.html`, html);
}
const mies = MN.map((nazwa, m) => [nazwa, poDacie.filter((x) => +x.d.slice(0, 2) === m + 1)]).filter(([, l]) => l.length);
fs.writeFileSync("imieniny/index.html", glowa("Życzenia imieninowe z imieniem. Gotowe teksty na każde imieniny", `Gotowe życzenia imieninowe dla ${dane.length} imion: krótkie, z uśmiechem, od serca i oficjalne. Do każdego krótki film z imieniem. Za darmo.`, "/imieniny/", "/img/podglad-linku.jpg", "../") + `
<main><section class="hero"><div class="w jeden"><div><h1>Życzenia imieninowe z&nbsp;imieniem</h1><p>Wybierz imię i wyślij krótki film, w którym jeże składają życzenia po imieniu. Obok są gotowe teksty do skopiowania. Wszystko za darmo.</p></div></div></section>
<section><div class="w"><h2>Najbliższe imieniny</h2><ul class="lk" id="blisko"></ul></div></section>
<section class="pas"><div class="w">${mies.map(([nazwa, l]) => `<h3 style="margin-top:22px">${nazwa}</h3><ul class="lk" data-lista>${l.map((x) => `<li><a href="${x.id}/" data-d="${x.d}">${e(x.n)}<span>${dz(x.d)}</span></a></li>`).join("")}</ul>`).join("")}<p style="margin-top:22px;color:var(--soft)">Podaję datę obchodzoną najczęściej. Wiele imion ma ich w kalendarzu kilka, pozostałe są na stronie imienia.</p></div></section>
<section><div class="w"><h2>Nie ma Twojego imienia?</h2><p style="max-width:40em">Napisz, dopiszę je. A jeśli chcesz film z życzeniami od Ciebie, zrobię go na zamówienie dla każdego imienia.</p><a class="btn red" href="../?co=imieniny#zamow">Napisz albo zamów</a></div></section></main>${STOPKA("../")}
<script>${JSDNI}
const b=document.getElementById('blisko');[...document.querySelectorAll('[data-d]')].map(a=>({a,n:zaIle(a.dataset.d)})).sort((x,y)=>x.n-y.n).slice(0,6).forEach(({a,n})=>{const l=document.createElement('li'),c=a.cloneNode(true);c.querySelector('span').textContent=opis(n);l.append(c);b.append(l)});
</script></body></html>`);
// mapa strony: stare adresy zostają, imieniny dopisane
const stare = fs.readFileSync("sitemap.xml", "utf8").match(/<loc>[^<]+<\/loc>/g).map((s) => s.slice(5, -6)).filter((u) => !u.includes("/imieniny/"));
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...stare, `${W}/imieniny/`, ...poDacie.map((x) => `${W}/imieniny/${x.id}/`)].map((u) => `<url><loc>${u}</loc></url>`).join("")}</urlset>\n`);
console.log(`Gotowe: ${dane.length} imion, z filmikiem: ${dane.filter(maFilm).length}`);
