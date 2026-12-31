(function(){'use strict';
const L=Laurka,$=i=>document.getElementById(i),cv=$('c'),{PW,POLE}=L;let sc,stan=null,poza=null,ost=-9,seria=0,t0=0,W=0,G=0,utrata=0;const cz=[];let ac=null;
const info=s=>{if($('info').textContent!==s)$('info').textContent=s};
// ---------- dźwięk: pozytywka liczona w telefonie, bez plików ----------
const nuta=(f,t,g,d)=>{if(!ac)return;const o=ac.createOscillator(),a=ac.createGain();o.type='triangle';o.frequency.value=f;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d+.05)};
const HZ=n=>440*Math.pow(2,(n-69)/12);let zagrane=0;
const MEL=[[72,.5],[76,.5],[79,.5],[84,1],[83,.5],[79,1],[77,.5],[81,.5],[79,1],[76,1],[74,.5],[77,.5],[76,.5],[72,1],[74,.5],[76,1],[74,.5],[71,.5],[72,2]];
function gra(t){if(!ac)return;while(zagrane<t+1.2){let p=Math.max(zagrane,t+.4);let T=ac.currentTime+(p-t);for(const [n,d] of MEL){nuta(HZ(n),T,.09,1.1);nuta(HZ(n-12),T,.03,.9);T+=d*.42;p+=d*.42}zagrane=p+1.5}}
// ---------- głos dziecka: zaszyfrowany plik z serwera, klucz tylko w kodzie QR ----------
const b64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
let glosDane=null,glosBuf=null,glosOd=-1,anal=null,probki=null,sila=0,zrodlo=null;
const kod=/^#([\w-]{16})\.([\w-]{22})$/.exec(location.hash);
const glosGotowy=kod?(async()=>{let r;for(let p=0;p<4;p++){try{r=await fetch('/glos/'+kod[1]);if(r.ok||r.status===404)break}catch(e){}await new Promise(w=>setTimeout(w,1200))}
 if(!r||!r.ok)throw Error(r&&r.status===404?'brak':'siec');const x=new Uint8Array(await r.arrayBuffer()),k=await crypto.subtle.importKey('raw',b64(kod[2]),'AES-GCM',false,['decrypt']);glosDane=await crypto.subtle.decrypt({name:'AES-GCM',iv:x.slice(0,12)},k,x.slice(12))})():null;
if(glosGotowy)glosGotowy.then(()=>{$('opis').textContent='Na tej kartce czeka na Ciebie nagranie. Połóż ją na stole, dotknij przycisku i skieruj telefon na rysunek.'},e=>{$('opis').textContent=e.message==='brak'?'Nagranie głosu już wygasło, ale rysunek nadal ożywa. Połóż kartkę na stole i dotknij przycisku.':'Nie udało się pobrać nagrania. Sprawdź internet i odśwież stronę. Rysunek ożyje i tak.'});
function mow(t,za){if(!ac||!glosBuf)return;if(zrodlo)try{zrodlo.stop()}catch(e){}zrodlo=ac.createBufferSource();zrodlo.buffer=glosBuf;const g=ac.createGain();g.gain.value=1.15;if(!anal){anal=ac.createAnalyser();anal.fftSize=512;probki=new Uint8Array(anal.fftSize);anal.connect(ac.destination)}zrodlo.connect(g).connect(anal);zrodlo.start(ac.currentTime+za);glosOd=t+za;zagrane=Math.max(zagrane,t+za+glosBuf.duration+.7)}
const mowi=t=>glosBuf&&glosOd>0&&t>=glosOd&&t<glosOd+glosBuf.duration;
function miernik(t){let v=0;if(mowi(t)&&anal){anal.getByteTimeDomainData(probki);for(const p of probki)v+=(p-128)*(p-128);v=Math.min(1,Math.sqrt(v/probki.length)/26)}sila+=(v-sila)*(v>sila?.6:.22);return sila}
// ---------- życie postaci ----------
const pruz=x=>x<=0?0:x>=1?1:1-Math.pow(2,-9*x)*Math.cos(x*12.5);const gl=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function ozyw(src,H){const o=L.wyprostuj(src,W,G,H),r=L.wytnij(o);if(!r.czesci.length)return false;
 const cc=r.czesci.map(p=>({...p,t:sc.tex(p.c)})).sort((a,b)=>(a.y+a.h)-(b.y+b.h));
 // podpis o kolejności: najpierw małe, na końcu największa postać
 [...cc].sort((a,b)=>a.w*a.h-b.w*b.h).forEach((p,i)=>p.op=.5+i*.38);
 cc.forEach((p,i)=>{p.lata=p.y+p.h<POLE.y0+(POLE.y1-POLE.y0)*.52&&p.h<95;p.f=i*1.7;p.duza=p.w>150&&p.h>150;p.skok=-9});
 const bi=document.createElement('canvas');bi.width=bi.height=64;const x=bi.getContext('2d');x.fillStyle='#fff';x.translate(32,36);x.scale(5.2,5.2);x.fill(new Path2D('M0 5C-9-1-6-6.500-2.500-6-1-5.800 0-4.500 0-4 0-4.500 1-5.800 2.500-6 6-6.500 9-1 0 5z'));
 stan={cz:cc,tlo:sc.tex(r.kartka),wolne:r.wolne,sw:null,kol:r.kolory,serce:sc.tex(bi),zakryte:r.zakryte};return true}
function skok(p,t){p.skok=t;if(ac){const T=ac.currentTime,b=60+Math.round(20*Math.random());[0,4,7].forEach((d,i)=>nuta(HZ(b+12+d),T+i*.06,.14,.35))}iskry(p,t,14)}
function iskry(p,t,n){for(let i=0;i<n;i++)cz.push({x:p.x+p.w*Math.random(),y:p.y+p.h*.6,z:12,vx:(Math.random()-.5)*70,vy:(Math.random()-.7)*60,vz:70+Math.random()*80,t,r:3+Math.random()*4,k:stan.kol[Math.random()*stan.kol.length|0],o:Math.random()*6})}
const siatka=(f,n=14)=>{const o=[];for(let i=0;i<=n;i++){const v=i/n;o.push(...f(0,v),0,1-v,...f(1,v),1,1-v)}return o};
function rysuj(src,H,t){sc.kamera(src,1);if(!stan||!H)return;const {m,kat}=L.macierz(H,W,G),T=t-t0,gs=miernik(t);
 const P=(a,b,c,d)=>[a,b,0,0,0,a,d,0,0,1,c,b,0,1,0,c,d,0,1,1];const w=gl(T/.35);if(!stan.sw||(rysuj.i=(rysuj.i||0)+1)%3===0){stan.sw=L.swiatlo(src,W,G,H,stan.wolne,stan.sw);if(stan.sw)sc.papier(stan.sw)}if(stan.sw)sc.pasek(stan.tlo,P(POLE.x0,POLE.y0,POLE.x1,POLE.y1),m,[1,1,1,w],2);
 const bok=Math.max(.45,Math.min(1.3,kat+.28));
 const licz=p=>{const u=pruz((T-p.op)/1.25),s=t-p.skok,hop=s<1?Math.abs(Math.sin(s*Math.PI*2))*(1-s)*34:0,rytm=T-p.op-1.2>0?gl((T-p.op-1.2)/1):0,b=t*4.6+p.f;
  const a=u*bok*(p.duza?.55:1),z0=(p.lata?u*(20+5*Math.sin(t*1.9+p.f)):u*2+rytm*Math.max(0,Math.sin(b))*7*(1-gs*.6)+gs*7)+hop,sk=1+(p.lata?rytm*.05*Math.sin(t*3.4+p.f)+gs*.13:0),zg=(p.lata?.05:.1)*rytm*Math.sin(b/2)+(s<1?.12*Math.sin(s*12)*(1-s):0),sq=1+(p.lata?0:rytm*.045*Math.sin(b+1.2)+gs*.09);return{u,a,z0,sk,zg,sq}};
 for(const p of stan.cz){const q=licz(p),x0=p.x,by=p.y+p.h,cx=p.x+p.w/2,roz=1+q.z0*.004;if(q.u<=.02)continue;const spl=1-.62*Math.min(1,q.u);
  sc.pasek(p.t,siatka((u,v)=>[cx+(u-.5)*p.w*roz+q.z0*.25+v*p.h*.12*q.u,by-v*p.h*spl-q.z0*.15+(p.lata?-p.h*.2*q.u:0),0]),m,[1,1,1,Math.min(1,q.u)*.34/(1+q.z0*.022)],1)}
 for(const p of stan.cz){const q=licz(p),by=p.y+p.h,cx=p.x+p.w/2;sc.pasek(p.t,siatka((u,v)=>{const l=v*p.h*q.sq,gi=q.zg*p.h*v*v;return[cx+(u-.5)*p.w*q.sk/Math.sqrt(q.sq)+gi,by-l*Math.cos(q.a)*q.sk,q.z0+l*Math.sin(q.a)*q.sk]}),m,[1,1,1,w])}
 // serduszka i konfetti
 if(T>1.6&&Math.random()<.16&&cz.length<90){const p=stan.cz[Math.random()*stan.cz.length|0];cz.push({x:p.x+p.w*Math.random(),y:p.y+p.h*.5,z:14,vx:(Math.random()-.5)*14,vy:-6,vz:26+Math.random()*14,t,r:4+Math.random()*4,k:Math.random()<.5?[.93,.22,.36]:stan.kol[Math.random()*stan.kol.length|0],o:Math.random()*6,wolne:1})}
 for(let i=cz.length-1;i>=0;i--){const c=cz[i],s=t-c.t,zy=c.wolne?3.4:1.5;if(s>zy){cz.splice(i,1);continue}const z=c.z+c.vz*s-(c.wolne?0:75*s*s),x=c.x+c.vx*s+Math.sin(s*3+c.o)*3,y=c.y+c.vy*s,r=c.r*Math.min(1,s*6),ca=Math.cos(bok),sa=Math.sin(bok),al=gl((zy-s)/.8);
  sc.pasek(stan.serce,[x-r,y-r*ca,z+r*sa,0,0,x-r,y+r*ca,z-r*sa,0,1,x+r,y-r*ca,z+r*sa,1,0,x+r,y+r*ca,z-r*sa,1,1],m,[...c.k,al])}}
// ---------- śledzenie ----------
const ROG=[[0,0],[210,0],[210,297],[0,297]];
function krok(src,w,h,t){if(!sc)sc=L.Scena(cv);if(w!==W||h!==G){poza=null;W=cv.width=w;G=cv.height=h}
 const r=L.szukaj(src,W,G,krok.bok,stan&&poza&&t-ost<.3?krok.H:null);if(r.H){const n=ROG.map(p=>L.rzut(r.H,...p));if(poza&&t-ost<.6){const d=n.reduce((a,p,i)=>a+Math.hypot(p[0]-poza[i][0],p[1]-poza[i][1]),0)/4,k=Math.min(1,.22+d/Math.max(W,G)*28);poza=poza.map((p,i)=>[p[0]+(n[i][0]-p[0])*k,p[1]+(n[i][1]-p[1])*k])}else poza=n;ost=t;
  if(!stan){seria=r.n>2?seria+1:0;info(r.n>2?'Trzymaj chwilę nieruchomo…':'Pokaż całą kartkę, z czterema rogami');if(seria>=6){if(ozyw(src,r.H)){t0=t;zagrane=t;info('');mow(t,Math.min(3.2,.5+stan.cz.length*.38+.7))}else{info('Nie widzę rysunku. Podejdź bliżej albo zapal światło.');seria=-10}}}else info('')}
 else if(t-ost>.7){info(stan?'Skieruj telefon na laurkę':'Skieruj telefon na kartkę, tak żeby było widać cztery rogi');seria=0}
 const H=poza&&t-ost<.7?L.homografia(ROG.map((p,i)=>[p,poza[i]])):null;krok.H=H;krok.n=r.n||0;if(stan&&H)gra(t);rysuj(src,H,t);return{n:r.n||0,ma:!!stan}}
krok.bok=720;
cv.addEventListener('pointerdown',e=>{if(!stan||!krok.H)return;const b=cv.getBoundingClientRect(),k=Math.max(b.width/W,b.height/G),x=(e.clientX-b.left-(b.width-W*k)/2)/k,y=(e.clientY-b.top-(b.height-G*k)/2)/k,{m}=L.macierz(krok.H,W,G);let q=null,o=1e9;for(const p of stan.cz){const s=L.naEkran(m,p.x+p.w/2,p.y+p.h*.6,p.h*.35,W,G),d=Math.hypot(s[0]-x,s[1]-y);if(d<o){o=d;q=p}}if(q)skok(q,performance.now()/1000)});
$('go').onclick=async()=>{try{ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
 if(glosGotowy){$('go').disabled=true;try{await Promise.race([glosGotowy,new Promise(w=>setTimeout(w,6000))]);if(glosDane&&ac)glosBuf=await ac.decodeAudioData(glosDane.slice(0))}catch(e){}$('go').disabled=false}
 const v=document.createElement('video');v.playsInline=true;v.muted=true;v.setAttribute('playsinline','');document.body.append(v);
 try{v.srcObject=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}}});await v.play()}catch(e){$('opis').textContent=e.name==='NotAllowedError'?'Telefon nie pozwolił użyć kamery. Odśwież stronę i wybierz „Zezwól”.':'Nie udało się włączyć kamery. Otwórz tę stronę w Chrome albo Safari.';return}
 $('start').hidden=true;try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(e){}
 let kl=0,od=performance.now();$('diag').hidden=false;const petla=()=>{if(v.videoWidth&&v.readyState>1){const a=performance.now();krok(v,v.videoWidth,v.videoHeight,a/1000);const d=performance.now()-a;kl++;if(a-od>1000){$('diag').textContent=`próba 3 · ${Math.round(kl*1000/(a-od))} kl./s · rogi ${krok.n}/4`;kl=0;od=a}$('inna').hidden=!stan||!!kod;$('jeszcze').hidden=!(stan&&glosBuf&&a/1000>glosOd+glosBuf.duration+.3);$('diag').style.opacity=stan?.6:1;window.ms=(window.ms||d)*.9+d*.1;if(window.ms>45&&krok.bok>480)krok.bok-=10}requestAnimationFrame(petla)};petla()};
$('inna').onclick=()=>{stan=null;poza=null;seria=-25;cz.length=0;info('Połóż następną kartkę i skieruj na nią telefon')};
$('jeszcze').onclick=()=>{const t=performance.now()/1000;mow(t,.15);for(const p of stan.cz)iskry(p,t,5)};
window.LaurkaTest={glos:()=>({dl:glosBuf&&glosBuf.duration,od:glosOd,sila}),krok,skok:(i,t)=>skok(stan.cz[i],t),stan:()=>stan,start(){$('start').hidden=true}};
})();
