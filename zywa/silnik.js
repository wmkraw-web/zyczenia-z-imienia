// Laurka, która ożywa – silnik. Wszystko dzieje się w telefonie: obraz z kamery nigdzie nie jest wysyłany.
(function(){
'use strict';
const PW=210,PH=297,M=20,ROGI=[[7,7],[183,7],[183,270],[7,270]];      // arkusz w mm
const POLE={x0:14.5,y0:35.5,x1:195.5,y1:236.5};                         // miejsce na rysunek (bez kreskowanej ramki)
const S=4;                                                              // px na mm po wyprostowaniu

// ---------- algebra ----------
function solve(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];const d=A[i][i];if(Math.abs(d)<1e-12)return null;
 for(let r=i+1;r<n;r++){const f=A[r][i]/d;if(!f)continue;for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}
 const x=new Array(n);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i]}return x}
// homografia papier(mm) -> obraz(px); współrzędne przeskalowane, żeby obliczenia były stabilne
function homografia(pary){const N=8,A=[...Array(N)].map(()=>Array(N).fill(0)),b=Array(N).fill(0);
 let sx=0,sy=0;for(const [,q] of pary){sx+=q[0];sy+=q[1]}sx/=pary.length;sy/=pary.length;let sk=0;for(const [,q] of pary)sk+=Math.hypot(q[0]-sx,q[1]-sy);sk/=pary.length;
 for(const [p,q] of pary){const x=(p[0]-105)/100,y=(p[1]-148.5)/100,u=(q[0]-sx)/sk,v=(q[1]-sy)/sk;
  for(const [w,z] of [[[x,y,1,0,0,0,-u*x,-u*y],u],[[0,0,0,x,y,1,-v*x,-v*y],v]])for(let i=0;i<N;i++){b[i]+=w[i]*z;for(let j=0;j<N;j++)A[i][j]+=w[i]*w[j]}}
 const h=solve(A,b);if(!h)return null;h.push(1);
 // odkręcenie normalizacji: H = T2^-1 * h * T1
 const a=[];for(let r=0;r<3;r++){const [p,q,s]=[h[r*3]/100,h[r*3+1]/100,h[r*3+2]];a.push([p,q,s-p*105-q*148.5])}
 const H=[[],[],[]];for(let c=0;c<3;c++){H[2][c]=a[2][c];H[0][c]=a[0][c]*sk+a[2][c]*sx;H[1][c]=a[1][c]*sk+a[2][c]*sy}return H}
const rzut=(H,x,y)=>{const w=H[2][0]*x+H[2][1]*y+H[2][2];return[(H[0][0]*x+H[0][1]*y+H[0][2])/w,(H[1][0]*x+H[1][1]*y+H[1][2])/w]};
const iloczyn=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dl=a=>Math.hypot(...a);

// ---------- szukanie kartki ----------
const det=new AR.Detector({dictionaryName:'ARUCO_4X4_1000',maxHammingDistance:0});
const mc=document.createElement('canvas'),mx=mc.getContext('2d',{willReadFrequently:true});
function zPar(pary,n,W,H){if(n<2)return{n};const h=homografia(pary);if(!h)return{n:0};let bl=0;for(const [p,q] of pary){const a=rzut(h,...p);bl+=Math.hypot(a[0]-q[0],a[1]-q[1])}bl/=pary.length;return bl<Math.max(W,H)*.008?{n,H:h,blad:bl}:{n:0}}
const tc=document.createElement('canvas'),tx=tc.getContext('2d',{willReadFrequently:true}),KAF=84;tc.width=tc.height=KAF*2;
function dogon(src,W,H,h){tx.fillStyle='#888';tx.fillRect(0,0,KAF*2,KAF*2);const okna=ROGI.map(([x,y],i)=>{const c=rzut(h,x+M/2,y+M/2),r=Math.max(...[[0,0],[M,0],[M,M],[0,M]].map(d=>{const q=rzut(h,x+d[0],y+d[1]);return Math.hypot(q[0]-c[0],q[1]-c[1])}))*1.55;
  if(c[0]<0||c[1]<0||c[0]>W||c[1]>H||r<8)return null;const k=KAF/(2*r),ox=(i%2)*KAF,oy=(i>>1)*KAF;tx.save();tx.beginPath();tx.rect(ox,oy,KAF,KAF);tx.clip();const x0=Math.max(0,c[0]-r),y0=Math.max(0,c[1]-r),x1=Math.min(W,c[0]+r),y1=Math.min(H,c[1]+r);
  tx.drawImage(src,x0,y0,x1-x0,y1-y0,ox+(x0-c[0]+r)*k,oy+(y0-c[1]+r)*k,(x1-x0)*k,(y1-y0)*k);tx.restore();return{k,ox,oy,x:c[0]-r,y:c[1]-r}});
 let l=[];try{l=det.detect(tx.getImageData(0,0,KAF*2,KAF*2))}catch(e){}const pary=[],jest=new Set();
 for(const m of l){const o=okna[m.id];if(!o||m.id>3||jest.has(m.id))continue;const c=m.corners.map(q=>[(q.x+.5-o.ox)/o.k+o.x,(q.y+.5-o.oy)/o.k+o.y]);if(m.corners.some(q=>q.x<o.ox||q.y<o.oy||q.x>o.ox+KAF||q.y>o.oy+KAF))continue;jest.add(m.id);const [x,y]=ROGI[m.id];[[x,y],[x+M,y],[x+M,y+M],[x,y+M]].forEach((p,i)=>pary.push([p,c[i]]))}
 return zPar(pary,jest.size,W,H)}
function szukaj(src,W,H,bok,poprz){if(poprz){const r=dogon(src,W,H,poprz);if(r.H)return r}const k=Math.min(1,bok/Math.max(W,H));mc.width=Math.round(W*k);mc.height=Math.round(H*k);mx.drawImage(src,0,0,mc.width,mc.height);
 const im=mx.getImageData(0,0,mc.width,mc.height);let r=[];try{r=det.detect(im)}catch(e){}
 const pary=[],jest=new Set();for(const m of r){if(m.id>3||jest.has(m.id))continue;jest.add(m.id);const [x,y]=ROGI[m.id];[[x,y],[x+M,y],[x+M,y+M],[x,y+M]].forEach((p,i)=>pary.push([p,[(m.corners[i].x+.5)/k,(m.corners[i].y+.5)/k]]))}
 return zPar(pary,jest.size,W,H)}

// ---------- wyprostowanie i wycinanie postaci ----------
function wyprostuj(src,W,H,h){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,W,H);const s=x.getImageData(0,0,W,H).data;
 const w=Math.round((POLE.x1-POLE.x0)*S),g=Math.round((POLE.y1-POLE.y0)*S),o=new Uint8ClampedArray(w*g*4);
 for(let j=0;j<g;j++)for(let i=0;i<w;i++){const [u,v]=rzut(h,POLE.x0+(i+.5)/S,POLE.y0+(j+.5)/S);const a=Math.max(0,Math.min(W-1.01,u-.5)),b=Math.max(0,Math.min(H-1.01,v-.5)),p=a|0,q=b|0,fa=a-p,fb=b-q,k=(q*W+p)*4,l=k+W*4,d=(j*w+i)*4;
  for(let e=0;e<3;e++)o[d+e]=(s[k+e]*(1-fa)+s[k+4+e]*fa)*(1-fb)+(s[l+e]*(1-fa)+s[l+4+e]*fa)*fb;o[d+3]=255}
 const w0={w,g,d:o};w0.pe=papier(w0,s,W,H,h);return w0}
function rozmyj(a,w,g,r){const t=new Float32Array(a.length),n=2*r+1;for(let p=0;p<2;p++){for(let j=0;j<g;j++){let s=0;for(let i=-r;i<=r;i++)s+=a[j*w+Math.min(w-1,Math.max(0,i))];for(let i=0;i<w;i++){t[j*w+i]=s/n;s+=a[j*w+Math.min(w-1,i+r+1)]-a[j*w+Math.max(0,i-r)]}}
 for(let i=0;i<w;i++){let s=0;for(let j=-r;j<=r;j++)s+=t[Math.min(g-1,Math.max(0,j))*w+i];for(let j=0;j<g;j++){a[j*w+i]=s/n;s+=t[Math.min(g-1,j+r+1)*w+i]-t[Math.max(0,j-r)*w+i]}}}return a}
// Kolor czystego papieru w każdym miejscu (cień ręki i żółta żarówka nie mogą udawać rysunku).
// Zaczynamy od marginesów arkusza, które na pewno są białe, potem dokładamy pasujące miejsca ze środka.
function papier(o,s,W,H,h){const pk=[];const wez=(x,y,mar)=>{const L=[];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const [u,v]=rzut(h,x+i*.7,y+j*.7),p=u|0,q=v|0;if(p<0||q<0||p>=W||q>=H)return;const k=(q*W+p)*4;L.push([s[k],s[k+1],s[k+2]])}
  const c=[0,1,2].map(e=>L.reduce((a,l)=>a+l[e],0)/9);pk.push({x:(x-105)/105,y:(y-148.5)/148.5,c:c.map(v=>Math.log(Math.max(4,v))),mar,j:c[1]+Math.min(...c)})};
 for(let x=30;x<=180;x+=6)for(const y of [3,31,240.8,243,292.5])wez(x,y,1);for(let y=33;y<=262;y+=6)for(const x of [2,10.2,199.8,208])wez(x,y,1);for(let y=250;y<285;y+=5)for(const x of [36,50,64,78,132,146,160,174])wez(x,y,1);
 for(let y=39;y<235;y+=5)for(let x=17;x<194;x+=5)wez(x,y,0);
 const baza=p=>[1,p.x,p.y,p.x*p.x,p.y*p.y,p.x*p.y];let zb=pk.filter(p=>p.mar);let wsp=null,sz=.02;
 const dop=z=>[0,1,2].map(e=>{const A=[...Array(6)].map(()=>Array(6).fill(0)),b=Array(6).fill(0);for(const p of z){const f=baza(p);for(let i=0;i<6;i++){b[i]+=f[i]*p.c[e];for(let j=0;j<6;j++)A[i][j]+=f[i]*f[j]}}for(let i=0;i<6;i++)A[i][i]+=i>2?.4:1e-4;return solve(A,b)});
 const bl=p=>{const f=baza(p);return[0,1,2].map(e=>p.c[e]-wsp[e].reduce((a,v,i)=>a+v*f[i],0))};
 for(let k=0;k<6;k++){wsp=dop(zb);const pr=k<2?.12:.07;const N=pk.filter(p=>{const r=bl(p);return r.every(v=>v>-pr&&v<pr*1.5)});if(N.length<40)break;zb=N}
 const R=zb.filter(p=>p.mar).map(p=>Math.max(...bl(p).map(Math.abs))).sort((a,b)=>a-b);sz=R[R.length*.6|0]||.02;
 const {w,g}=o,pe=[0,1,2].map(()=>new Float32Array(w*g));for(let e=0;e<3;e++){const q=wsp[e];for(let j=0;j<g;j++){const y=(POLE.y0+(j+.5)/S-148.5)/148.5,c0=q[0]+q[2]*y+q[4]*y*y,c1=q[1]+q[5]*y;for(let i=0;i<w;i++){const x=(POLE.x0+(i+.5)/S-105)/105;pe[e][j*w+i]=Math.exp(c0+c1*x+q[3]*x*x)}}}
 pe.szum=sz;return pe}
function odleglosc(m,w,g,v){// odległość (chamfer) do pikseli o wartości v
 const D=new Float32Array(w*g).fill(1e6);for(let i=0;i<w*g;i++)if(m[i]===v)D[i]=0;
 for(let j=0;j<g;j++)for(let i=0;i<w;i++){const p=j*w+i;let a=D[p];if(i)a=Math.min(a,D[p-1]+1);if(j){a=Math.min(a,D[p-w]+1);if(i)a=Math.min(a,D[p-w-1]+1.41);if(i<w-1)a=Math.min(a,D[p-w+1]+1.41)}D[p]=a}
 for(let j=g-1;j>=0;j--)for(let i=w-1;i>=0;i--){const p=j*w+i;let a=D[p];if(i<w-1)a=Math.min(a,D[p+1]+1);if(j<g-1){a=Math.min(a,D[p+w]+1);if(i<w-1)a=Math.min(a,D[p+w+1]+1.41);if(i)a=Math.min(a,D[p+w-1]+1.41)}D[p]=a}return D}
function wytnij(o){const {w,g,d}=o,pe=o.pe,n=w*g,r=new Float32Array(n);
 for(let i=0;i<n;i++){const a=d[i*4]/pe[0][i],b=d[i*4+1]/pe[1][i],c=d[i*4+2]/pe[2][i],mn=Math.min(a,b,c),mx=Math.max(a,b,c);r[i]=Math.max(0,1-mn)*.75+(mx-mn)*.6}
 rozmyj(r,w,g,pe.szum>.03?3:pe.szum>.018?2:1);
 const pr=[];for(let i=0;i<n;i+=37)pr.push(r[i]);pr.sort((a,b)=>a-b);const med=pr[pr.length*.25|0],prog=Math.max(.075,Math.min(.17,Math.min(med,.09)+.055+pe.szum*.6));
 const m=new Uint8Array(n);for(let i=0;i<n;i++)m[i]=r[i]>prog?1:0;
 // sklejenie kresek leżących blisko siebie (głowa–szyja–sukienka)
 const laczenie=R=>{const D=odleglosc(m,w,g,1),z=new Uint8Array(n);for(let i=0;i<n;i++)z[i]=D[i]<=R*S?1:0;const id=new Int32Array(n),L=[];let k=0;const st=new Int32Array(n);
  for(let i=0;i<n;i++){if(!z[i]||id[i])continue;k++;let t=0;st[t++]=i;id[i]=k;const q={id:k,n:0,x0:w,y0:g,x1:0,y1:0};while(t){const p=st[--t],x=p%w,y=p/w|0;if(m[p]){q.n++;if(x<q.x0)q.x0=x;if(x>q.x1)q.x1=x;if(y<q.y0)q.y0=y;if(y>q.y1)q.y1=y}
   if(x&&z[p-1]&&!id[p-1])id[p-1]=k,st[t++]=p-1;if(x<w-1&&z[p+1]&&!id[p+1])id[p+1]=k,st[t++]=p+1;if(y&&z[p-w]&&!id[p-w])id[p-w]=k,st[t++]=p-w;if(y<g-1&&z[p+w]&&!id[p+w])id[p+w]=k,st[t++]=p+w}L.push(q)}return{id,L}};
 let {id,L}=laczenie(1.1);
 const mm2=q=>q.n/S/S,duze=L.filter(q=>mm2(q)>22&&Math.max(q.x1-q.x0,q.y1-q.y0)>9*S);
 // drobiazgi (promyki, guziki) dołączają do najbliższej dużej części, reszta to kurz
 const cel=new Map(duze.map(q=>[q.id,q.id])),poj=new Map(duze.map(q=>[q.id,q]));
 for(const q of L){if(cel.has(q.id)||mm2(q)<3)continue;let b=null,bd=13*S;for(const p of duze){const dx=Math.max(0,p.x0-q.x1,q.x0-p.x1),dy=Math.max(0,p.y0-q.y1,q.y0-p.y1),D=Math.hypot(dx,dy);if(D<bd){bd=D;b=p}}if(b)cel.set(q.id,b.id)}
 // część leżąca w środku innej (oczy w twarzy z cienkiej kreski) – do środka
 for(const a of duze)for(const b of duze)if(a!==b&&cel.get(a.id)===a.id&&cel.get(b.id)===b.id&&a.x0>=b.x0-2&&a.x1<=b.x1+2&&a.y0>=b.y0-2&&a.y1<=b.y1+2&&a.n<b.n)cel.set(a.id,b.id);
 for(const [k0,v] of cel){let c=v;while(cel.get(c)!==c)c=cel.get(c);cel.set(k0,c)}
 for(const q of L){const c=cel.get(q.id);if(!c||c===q.id)continue;const p=poj.get(c);p.x0=Math.min(p.x0,q.x0);p.x1=Math.max(p.x1,q.x1);p.y0=Math.min(p.y0,q.y0);p.y1=Math.max(p.y1,q.y1);p.n+=q.n}
 let cz=duze.filter(q=>cel.get(q.id)===q.id).sort((a,b)=>b.n-a.n).slice(0,14);
 const ob=Math.round(1.5*S),czesci=[],zakryj=new Uint8Array(n);
 for(const q of cz){const x0=q.x0-ob*2,y0=q.y0-ob*2,x1=q.x1+ob*2,y1=q.y1+ob*2,W=x1-x0+1,G=y1-y0+1,a=new Uint8Array(W*G);
  for(let j=0;j<G;j++)for(let i=0;i<W;i++){const X=i+x0,Y=j+y0;if(X<0||Y<0||X>=w||Y>=g)continue;const p=Y*w+X;if(m[p]&&cel.get(id[p])===q.id)a[j*W+i]=1}
  // domknięcie + wypełnienie środka (białe miejsca między kreskami należą do postaci)
  const D1=odleglosc(a,W,G,1),z=new Uint8Array(W*G);for(let i=0;i<W*G;i++)z[i]=D1[i]<=ob?1:0;const tlo=new Uint8Array(W*G),st=[];
  for(let i=0;i<W;i++)st.push(i,(G-1)*W+i);for(let j=0;j<G;j++)st.push(j*W,j*W+W-1);while(st.length){const p=st.pop();if(tlo[p]||z[p])continue;tlo[p]=1;const x=p%W,y=p/W|0;if(x)st.push(p-1);if(x<W-1)st.push(p+1);if(y)st.push(p-W);if(y<G-1)st.push(p+W)}
  const Dt=odleglosc(tlo,W,G,1),c=document.createElement('canvas');c.width=W;c.height=G;const cx=c.getContext('2d'),im=cx.createImageData(W,G);
  for(let j=0;j<G;j++)for(let i=0;i<W;i++){const p=j*W+i,X=i+x0,Y=j+y0,wsr=X>=0&&Y>=0&&X<w&&Y<g,s=Math.max(0,Math.min(g-1,Y))*w+Math.max(0,Math.min(w-1,X)),al=tlo[p]||i<3||j<3||i>W-4||j>G-4?0:Math.min(1,Dt[p]/2);if(wsr&&(!tlo[p]||D1[p]<ob+3))zakryj[s]=1;
   for(let e=0;e<3;e++){let v=wsr?d[s*4+e]/pe[e][s]:1;v=v>.93?1:v;im.data[p*4+e]=Math.min(255,Math.pow(Math.min(1,v),1.12)*255)}im.data[p*4+3]=al*255}
  cx.putImageData(im,0,0);czesci.push({c,n:q.n,x:POLE.x0+x0/S,y:POLE.y0+y0/S,w:W/S,h:G/S})}
 // czysta kartka pod spodem (także pod drobinkami)
 for(let i=0;i<n;i++)if(m[i])zakryj[i]=1;
 const Dz=odleglosc(zakryj,w,g,1),pc=document.createElement('canvas');pc.width=w>>1;pc.height=g>>1;const px=pc.getContext('2d'),pi=px.createImageData(pc.width,pc.height);
 for(let j=0;j<pc.height;j++)for(let i=0;i<pc.width;i++){const t=Math.max(0,Math.min(1,(8*S-Dz[j*2*w+i*2])/(3.5*S)));pi.data[(j*pc.width+i)*4+3]=255*t*t*(3-2*t)}px.putImageData(pi,0,0);
 const wolne=[];for(let y=38;y<235;y+=6)for(let x=17;x<194;x+=6){const i=(y-POLE.y0)*S|0,k=(x-POLE.x0)*S|0;if(Dz[i*w+k]>5*S)wolne.push([x,y])}
 for(let x=34;x<=178;x+=9)wolne.push([x,31],[x,241.5]);for(let y=36;y<=262;y+=8)wolne.push([10.4,y],[199.6,y]);
 // ulubione kolory dziecka – z nich będzie konfetti
 const H={};for(let i=0;i<n;i+=11)if(m[i]){const a=[0,1,2].map(e=>Math.min(1,d[i*4+e]/pe[e][i])),mx=Math.max(...a),mn=Math.min(...a);if(mx-mn<.25)continue;const k=a.map(v=>Math.round(v*4)).join();(H[k]=H[k]||[0,0,0,0]);H[k][3]++;for(let e=0;e<3;e++)H[k][e]+=a[e]}
 const kol=Object.values(H).sort((a,b)=>b[3]-a[3]).slice(0,8).map(q=>[q[0]/q[3],q[1]/q[3],q[2]/q[3]]);
 return{czesci,kartka:pc,wolne,kolory:kol.length?kol:[[.94,.3,.39],[1,.7,.18],[.23,.72,.64],[.36,.55,.94]],zakryte:zakryj.reduce((a,b)=>a+b,0)/n}}

// ---------- bieżący kolor papieru pod zaklejką (telefon sam zmienia jasność i odcień) ----------
const KX=14,KY=16,lc=document.createElement('canvas'),lx=lc.getContext('2d',{willReadFrequently:true});
function swiatlo(src,W,H,h,wolne,stare){const k=320/Math.max(W,H);lc.width=Math.round(W*k);lc.height=Math.round(H*k);lx.drawImage(src,0,0,lc.width,lc.height);const d=lx.getImageData(0,0,lc.width,lc.height).data,P=[];
 for(const [x,y] of wolne){const [u,v]=rzut(h,x,y),i=u*k|0,j=v*k|0;if(i<1||j<1||i>=lc.width-1||j>=lc.height-1)continue;const q=(j*lc.width+i)*4;P.push([x,y,d[q],d[q+1],d[q+2]])}
 if(P.length<12)return stare;const g=P.map(p=>p[3]).sort((a,b)=>a-b),md=g[g.length>>1],Q=P.filter(p=>p[3]>md*.6),o=new Float32Array(KX*KY*3);
 for(let j=0;j<KY;j++)for(let i=0;i<KX;i++){const x=POLE.x0+(i+.5)/KX*(POLE.x1-POLE.x0),y=POLE.y0+(j+.5)/KY*(POLE.y1-POLE.y0);let w=0,s=[0,0,0];for(const p of Q){const a=1/Math.pow((p[0]-x)**2+(p[1]-y)**2+90,2);w+=a;s[0]+=p[2]*a;s[1]+=p[3]*a;s[2]+=p[4]*a}for(let e=0;e<3;e++){const v=s[e]/w,n=(j*KX+i)*3+e;o[n]=stare?stare[n]+(v-stare[n])*.6:v}}return o}

// ---------- rysowanie ----------
function Scena(cv){const gl=cv.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true});if(!gl)throw Error('webgl');
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec2 t;uniform mat4 m;varying vec2 v;void main(){v=t;gl_Position=m*vec4(p,1.);}`));
 gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec4 k;uniform float cien;uniform sampler2D s2;void main(){vec4 c=texture2D(s,v);if(cien>1.5){vec3 p=texture2D(s2,v).rgb;float n=fract(sin(dot(floor(v*vec2(420.,480.)),vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(p+n*.022,1.)*(c.a*k.a);}else if(cien>.5){float a=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)a+=texture2D(s,v+vec2(float(i),float(j))*.018).a;gl_FragColor=vec4(0.08,0.05,0.12,1.)*(a/25.*k.a);}else gl_FragColor=vec4(c.rgb*k.rgb*c.a,c.a)*k.a;}`));
 gl.linkProgram(P);gl.useProgram(P);const L=n=>gl.getUniformLocation(P,n),um=L('m'),uk=L('k'),uc=L('cien'),bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);
 const ap=gl.getAttribLocation(P,'p'),at=gl.getAttribLocation(P,'t');gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(at,2,gl.FLOAT,false,20,12);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const tex=src=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);return t};
 const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],vt=tex(),pt2=tex(),pb=new Uint8Array(KX*KY*4);gl.uniform1i(L('s2'),1);
 return{gl,tex,papier(o){for(let i=0;i<KX*KY;i++){for(let e=0;e<3;e++)pb[i*4+e]=o[i*3+e];pb[i*4+3]=255}gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,pt2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,KX,KY,0,gl.RGBA,gl.UNSIGNED_BYTE,pb);gl.activeTexture(gl.TEXTURE0)},pasek(t,pt,m,k,cien){gl.bindTexture(gl.TEXTURE_2D,t);gl.uniformMatrix4fv(um,false,m||I);gl.uniform4fv(uk,k||[1,1,1,1]);gl.uniform1f(uc,cien||0);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pt),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLE_STRIP,0,pt.length/5)},
  kamera(src,przyc){gl.viewport(0,0,cv.width,cv.height);gl.bindTexture(gl.TEXTURE_2D,vt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);const j=przyc||1;this.pasek(vt,[-1,1,0,0,0,-1,-1,0,0,1,1,1,0,1,0,1,-1,0,1,1],I,[j,j,j,1])}}}
// macierz: płaszczyzna kartki dokładnie według homografii, a „w górę” liczone z geometrii
function macierz(H,W,G){const f=.8*Math.max(W,G),cx=W/2,cy=G/2,kol=c=>{const z=H[2][c];return[(H[0][c]-cx*z)/f,(H[1][c]-cy*z)/f,z]};let r1=kol(0),r2=kol(1);const s=Math.sqrt(dl(r1)*dl(r2));let r3=iloczyn(r1,r2);const l=dl(r3);r3=r3.map(v=>-v/l*s);
 const z=[f*r3[0]+cx*r3[2],f*r3[1]+cy*r3[2],r3[2]];const c=[[H[0][0],H[1][0],H[2][0]],[H[0][1],H[1][1],H[2][1]],z,[H[0][2],H[1][2],H[2][2]]];
 // przechylenie: kąt między kierunkiem patrzenia a prostopadłą do kartki
 const sr=[0,1,2].map(i=>r1[i]*105+r2[i]*148.5+kol(2)[i]),n=dl(sr);const kat=Math.acos(Math.min(1,Math.abs(sr[0]*r3[0]+sr[1]*r3[1]+sr[2]*r3[2])/n/s));
 const m=[];const u=1/H[2][2];for(const k of c)m.push((2*k[0]/W-k[2])*u,(k[2]-2*k[1]/G)*u,0,k[2]*u);return{m,kat}}
const naEkran=(m,x,y,z,W,G)=>{const w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(((m[0]*x+m[4]*y+m[8]*z+m[12])/w)+1)/2*W,(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/w)/2*G]};

window.Laurka={swiatlo,PW,PH,S,POLE,szukaj,wyprostuj,wytnij,homografia,rzut,macierz,naEkran,Scena};
})();
