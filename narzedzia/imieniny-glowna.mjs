// /imieniny/ („Kto ma dziś imieniny?” + film z dowolnym imieniem) i /imieniny/film/ (strona, którą otwiera obdarowana osoba)
export default function ({ fs, dane, poDacie, KAL, MIES, MN, dz, e, glowa, STOPKA, JSDNI, CSSF, LOGO }) {
  const strona = Object.fromEntries(dane.map((x) => [x.n, x.id]));
  const imiona = [...new Set(Object.values(KAL).join(" ").split(" "))];
  const V = "?v=1";
  const css = `${CSSF}.hero h1{margin-bottom:.25em}.dzis{list-style:none;display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0 0 12px}.dzis button{min-height:48px;border:0;border-radius:14px;padding:2px 16px;background:#fff;color:#7d0f22;font:800 23px "Baloo 2",sans-serif;cursor:pointer}.dzis button:hover{background:#ffe9bd}.hero p.jutro{font-size:17px;margin-bottom:22px;color:#ffe3dc}
.rob{background:light-dark(#fffaf6,#2a191d);color:var(--ink);border-radius:20px;padding:20px;display:grid;gap:14px}.rob h2{font-size:27px;margin:0}.rob label{font-weight:800;display:grid;gap:5px}.rob label small{font-weight:400;color:var(--soft);font-size:16px}.rob input{font:800 20px Nunito,sans-serif;min-height:52px;width:100%;padding:0 14px;border-radius:12px;border:2px solid light-dark(#c9a7a4,#7a5059);background:light-dark(#fff,#1b1013);color:inherit}.rob input:focus{outline:3px solid var(--gold);outline-offset:1px}.pary{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:14px}.rob .rz{margin:0}.rob .btn{flex:1 1 170px}.kiedy{margin:0!important;font-size:17px!important}.blad{color:light-dark(#a3172f,#ff9dab);font-weight:800;margin:0!important;font-size:17px!important}.uw{font-size:16px!important;color:var(--soft);margin:0!important}
.tel .fi{border-radius:20px}.kal details{border-bottom:1px solid var(--line)}.kal summary{cursor:pointer;font:800 24px "Baloo 2",sans-serif;padding:10px 0;min-height:48px}.kal ol{list-style:none;padding:0;margin:0 0 20px;columns:2 340px;column-gap:44px}.kal li{break-inside:avoid;display:grid;grid-template-columns:2.2em 1fr;gap:8px;padding:5px 0;font-size:17px}.kal li b{font-family:"Baloo 2",sans-serif;font-size:19px;line-height:1.35;text-align:right}.kal li.tu{background:#f3b33d;color:#2b171c;border-radius:10px}
@media(max-width:760px){.hero{padding-top:22px}.tel{width:min(74vw,290px)!important}}`;
  const dzien = (k) => KAL[k].split(" ");
  const opisK = "Sprawdź, kto ma dziś imieniny, i wyślij darmowy film z jego imieniem. Wpisujesz imię, dostajesz link. Do tego kalendarz imienin na cały rok.";
  const pyt = [["Czy to naprawdę nic nie kosztuje?", "Tak. Film z imieniem, link i teksty życzeń są za darmo, bez logowania. Płatne są tylko filmy robione na zamówienie."],
    ["Co się dzieje z imieniem, które wpiszę?", "Jest zapisane w samym linku. Nie trafia na mój serwer i nie zbieram go."],
    ["Dlaczego w innym kalendarzu są inne daty?", "Nie ma jednej oficjalnej listy imienin. Podaję daty, które powtarzają się w kilku kalendarzach. Gdy imię ma ich kilka, zwykle świętuje się tę pierwszą po urodzinach, ale najpewniej jest zapytać rodzinę."]];
  fs.writeFileSync("imieniny/index.html", glowa("Kto ma dziś imieniny? Kalendarz imienin i film z imieniem za darmo", opisK, "/imieniny/", "/film/imieniny/dowolne.jpg", "../", css) + `
<main><section class="hero"><div class="w"><div><p class="data" id="data">Imieniny</p><h1>Kto ma dziś imieniny?</h1><ul class="dzis" id="dzis"></ul><p class="jutro" id="jutro">Kalendarz na cały rok jest niżej.</p>
<form class="rob" id="zrob" autocomplete="off"><h2>Wyślij film z imieniem</h2>
<label>Imię<input id="imie" maxlength="24" placeholder="np. Hania" list="lista-imion" autocapitalize="words" enterkeyhint="done"></label><datalist id="lista-imion">${imiona.filter((n) => dane.some((x) => x.n === n) || Object.values(KAL).some((v) => v.split(" ").slice(0, 3).includes(n))).sort((a, b) => a.localeCompare(b, "pl")).map((n) => `<option value="${n}">`).join("")}</datalist>
<p class="kiedy" id="kiedy" hidden></p>
<div class="pary"><label>Napis na filmie<input id="zwrot" maxlength="24"></label><label>Od kogo<input id="od" maxlength="28" placeholder="np. Ela z rodziną"></label></div>
<p class="blad" id="blad" role="alert" hidden></p>
<div class="rz"><button class="btn gold" type="submit" id="wyslij">Wyślij</button><button class="btn line" type="button" id="kopiuj">Kopiuj link</button></div><p class="uw" id="uw">Za darmo i bez logowania.</p></form></div>
<div class="tel"><div id="film"></div></div></div></section>
<section class="kal" id="kalendarz"><div class="w"><h2>Kalendarz imienin</h2>${MN.map((nazwa, m) => { const mm = String(m + 1).padStart(2, "0"); return `<details data-m="${m + 1}"><summary>${nazwa}</summary><ol>${Object.keys(KAL).filter((k) => k.startsWith(mm)).sort().map((k) => `<li id="d${k}"><b>${+k.slice(3)}</b><span>${dzien(k).map((n) => strona[n] ? `<a href="${strona[n]}/">${n}</a>` : n).join(", ")}</span></li>`).join("")}</ol></details>`; }).join("")}</div></section>
<section class="pas"><div class="w"><h2>Gotowe teksty życzeń</h2><p style="max-width:40em">Dla ${dane.length} imion jest osobna strona: krótkie życzenia, z uśmiechem, od serca i oficjalne. W filmie jeże mówią imię na głos.</p><ul class="lk">${poDacie.map((x) => `<li><a href="${x.id}/">${e(x.n)}<span>${dz(x.d)}</span></a></li>`).join("")}</ul></div></section>
<section><div class="w dwa"><div><h2>Pytania</h2>${pyt.map(([p, o]) => `<h3>${p}</h3><p>${o}</p>`).join("")}</div><div><h2>Film tylko od Ciebie</h2><p>Mogę zrobić osobny film: z Twoim tekstem, Twoim podpisem i&nbsp;głosem, który czyta całe życzenia. Postacie wybierasz Ty. Najpierw przysyłam Ci tekst do akceptacji. Animowany film kosztuje 49&nbsp;zł.</p><div class="rz"><a class="btn red" href="../?co=imieniny#zamow">Zamów film</a><a class="btn line" href="../#przyklady">Zobacz przykłady</a></div></div></div></section></main>${STOPKA("../")}
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: pyt.map(([p, o]) => ({ "@type": "Question", name: p, acceptedAnswer: { "@type": "Answer", text: o } })) })}</script>
<script src="imiona.js${V}"></script><script src="film.js${V}"></script>
<script>
const KAL=${JSON.stringify(KAL)},MIES=${JSON.stringify(MIES)},GL=${JSON.stringify(Object.fromEntries(dane.map((x) => [x.n, x.d])))};
${JSDNI}
const $=(i)=>document.getElementById(i),I=Imiona,kl=(d)=>String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),dzis=new Date(),jutro=new Date(dzis.getFullYear(),dzis.getMonth(),dzis.getDate()+1);
const slownie=(k)=>+k.slice(3)+' '+MIES[+k.slice(0,2)-1];
$('data').textContent=dzis.toLocaleDateString('pl',{weekday:'long',day:'numeric',month:'long'});
for(const n of KAL[kl(dzis)].split(' ')){const l=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{wybierz(n);$('zrob').scrollIntoView({block:'nearest',behavior:'smooth'})};l.append(b);$('dzis').append(l)}
$('jutro').textContent='Jutro: '+KAL[kl(jutro)].split(' ').slice(0,6).join(', ')+'.';
const m=document.querySelector('[data-m="'+(dzis.getMonth()+1)+'"]');m.open=true;$('d'+kl(dzis)).classList.add('tu');
const film=FilmImieninowy($('film'),'../');let reczny=false;
function daty(n){const p=I.SKROTY[n]||n,d=Object.keys(KAL).filter(k=>KAL[k].split(' ').includes(p)).sort((a,b)=>zaIle(a)-zaIle(b));return{p,d}}
function odswiez(){const n=I.duza(I.czyste($('imie').value).trim());if(!reczny)$('zwrot').value=n?I.wolacz(n):'';
 const{p,d}=daty(n),k=$('kiedy');k.hidden=n.length<2;if(d.length){const g=GL[p],x=d.slice(0,5).map(slownie);const j=zaIle(d[0]);k.textContent=p+' ma imieniny '+(j===0?'dzisiaj':j===1?'jutro':x[0])+(d.length>1?', potem '+x.slice(1).join(', '):'')+'.'+(g&&d.length>1&&g!==d[0]?' Najwięcej osób świętuje '+slownie(g)+'.':'')}else k.textContent='Tego imienia nie mam w kalendarzu, ale film zrobisz bez problemu.';
 pokaz()}
function pokaz(){const z=I.czyste($('zwrot').value).trim(),o=I.czyste($('od').value,28).trim(),zle=!I.dobre(z)||!I.dobre(o);$('blad').hidden=!zle;if(zle)$('blad').textContent='Tego nie napiszę na filmie z życzeniami.';film.ustaw(zle?'':z,zle?'':o);$('uw').textContent=film.zGlosem()?'W tym filmie jeże mówią imię na głos. Za darmo i bez logowania.':'Za darmo i bez logowania.';return zle?null:{z,o}}
$('imie').oninput=()=>{reczny=false;odswiez()};$('zwrot').oninput=()=>{reczny=true;pokaz()};$('od').oninput=pokaz;
function wybierz(n){$('imie').value=n;reczny=false;odswiez()}
function link(){const s=pokaz();if(!s)return null;if(!s.z){$('blad').hidden=false;$('blad').textContent='Najpierw wpisz imię.';$('imie').focus();return null}return{z:s.z,u:'https://www.zyczeniazimieniem.pl/imieniny/film/#'+I.koduj(s.z,s.o)}}
$('zrob').onsubmit=async(ev)=>{ev.preventDefault();const l=link();if(!l)return;const t=l.z+', mam coś dla Ciebie 🎁';if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:t,url:l.u});return}catch(e){if(e.name==='AbortError')return}}window.open('https://wa.me/?text='+encodeURIComponent(t+' '+l.u),'_blank','noopener')};
$('kopiuj').onclick=async()=>{const l=link();if(!l)return;const b=$('kopiuj');try{await navigator.clipboard.writeText(l.u);b.textContent='Skopiowane'}catch(e){prompt('Skopiuj link:',l.u)}setTimeout(()=>b.textContent='Kopiuj link',2500)};
if(!matchMedia('(pointer:coarse)').matches)$('wyslij').textContent='Wyślij na WhatsApp';
wybierz(KAL[kl(dzis)].split(' ')[0]);
const q=new URLSearchParams(location.search).get('imie');if(q)wybierz(I.duza(I.czyste(q)));
</script></body></html>`);

  // strona dla obdarowanej osoby; imię jest za znakiem #, więc serwer go nie widzi
  fs.mkdirSync("imieniny/film", { recursive: true });
  const cssF = `${CSSF}body{background:#7d0f22;color:#fff}.scena{min-height:100svh;display:grid;place-content:center;justify-items:center;gap:18px;padding:18px 16px 30px;text-align:center}.scena h1{font-size:clamp(30px,8vw,46px);margin:0}.scena p{margin:0;font-size:19px;max-width:24em}
#film{width:min(92vw,calc((100svh - 262px)*9/16),430px);min-width:240px;border-radius:24px;box-shadow:0 24px 60px rgba(0,0,0,.45)}.scena .rz{justify-content:center;margin:0}.mala{font-size:16px!important;opacity:.85}`;
  fs.writeFileSync("imieniny/film/index.html", glowa("Ktoś ma dla Ciebie imieninowy film", "Otwórz i włącz dźwięk. Dwa jeże mają Ci coś do powiedzenia.", "/imieniny/film/", "/film/imieniny/dowolne.jpg", "../../", cssF, `<meta name="robots" content="noindex">`).replace(/<header[\s\S]*<\/header>/, "") + `
<main class="scena"><h1 id="tyt">Ten film jest dla Ciebie</h1><div id="film"></div><p id="pod">Włącz dźwięk i naciśnij żółty przycisk.</p>
<div class="rz" id="po"><a class="btn gold" href="../#zrob">Zrób taki film dla kogoś</a></div><p class="mala">Za darmo, z każdym imieniem. <a href="../../">zyczeniazimieniem.pl</a></p></main>
<script src="../imiona.js${V}"></script><script src="../film.js${V}"></script>
<script>
const d=Imiona.dekoduj(location.hash),f=FilmImieninowy(document.getElementById('film'),'../../'),po=document.getElementById('po'),pod=document.getElementById('pod');
f.ustaw(d.zwrot,d.od);if(d.zwrot)document.getElementById('tyt').textContent=d.zwrot+', masz niespodziankę!';
po.hidden=true;f.video.preload='auto';f.video.addEventListener('ended',()=>{po.hidden=false;pod.textContent='Możesz obejrzeć jeszcze raz.'});if(!d.zwrot)po.hidden=false;
addEventListener('hashchange',()=>location.reload());
</script></body></html>`);
}
