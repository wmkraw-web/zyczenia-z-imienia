// Arkusz A4 z magiczną ramką rysowany w przeglądarce + prosty plik PDF z gotowych stron
(function(){'use strict';
const KODY=['1011010100110010','0000111110011010','0011001100101101','1001100101000110'],ROGI=[[7,7],[183,7],[183,270],[7,270]],KOL=['#f04e63','#ffb52e','#3bb7a4','#5b8def'],SERCE='M0 3.2C-6-1-4-5.4-1.6-5.4-.6-5.4 0-4.6 0-4 0-4.6 .6-5.4 1.6-5.4 4-5.4 6-1 0 3.2z';
async function arkusz(cv,adres,podpis,dpi){await Promise.all([document.fonts.load('800 40px "Baloo 2"','Aż'),document.fonts.load('700 40px "Baloo 2"','Aż')]).catch(()=>{});
 const k=dpi/25.4;cv.width=Math.round(210*k);cv.height=Math.round(297*k);const x=cv.getContext('2d');x.scale(k,k);x.fillStyle='#fff';x.fillRect(0,0,210,297);
 const p=new Path2D(SERCE);let i=0;for(let y=38;y<262;y+=14,i++)for(const [a,b] of [[6.2,0],[203.8,2]]){x.save();x.translate(a,y);x.scale(.75,.75);x.fillStyle=KOL[(i+b)%4];x.fill(p);x.restore()}
 const t=(s,X,Y,r,w,c,max)=>{x.font=`${w} ${r}px "Baloo 2",sans-serif`;x.fillStyle=c;x.textAlign='center';x.fillText(s,X,Y,max)};
 t(adres.includes('#')?'Ta laurka ożywa i mówi!':'Ta laurka ożywa!',105,20,11,800,'#a3172f');t('Narysuj coś w środku. Najlepiej grubo i kolorowo.',105,28,4.6,500,'#4a3a55');
 x.strokeStyle='#d9c9ee';x.lineWidth=.7;x.setLineDash([2.4,2]);x.beginPath();x.roundRect?x.roundRect(12,33,186,206,6):x.rect(12,33,186,206);x.stroke();x.setLineDash([]);
 ROGI.forEach(([a,b],n)=>{x.fillStyle='#1b1440';x.fillRect(a,b,20,20);x.fillStyle='#fff';const c=20/6;for(let r=0;r<4;r++)for(let q=0;q<4;q++)if(KODY[n][r*4+q]==='1')x.fillRect(a+c*(q+1)-.02,b+c*(r+1)-.02,c+.04,c+.04)});
 const q=qrcode(0,'M');q.addData(adres);q.make();const n=q.getModuleCount(),B=36,m=Math.floor(B*k/n)/k,o=105-m*n/2;x.setTransform(1,0,0,1,0,0);x.fillStyle='#1b1440';const X0=Math.round(o*k),Y0=Math.round(244.5*k),mp=Math.round(m*k);for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))x.fillRect(X0+c*mp,Y0+r*mp,mp,mp);x.scale(k,k);
 t('Zeskanuj telefonem i skieruj go na rysunek',105,287,4.6,700,'#1b1440');
 if(podpis){const L=[''];x.font='700 6.4px "Baloo 2",sans-serif';for(const cz of podpis.split(/\s+(?=od\s)/)){if(L[L.length-1])L.push('');for(const s of cz.split(/\s+/)){const a=(L[L.length-1]+' '+s).trim();if(x.measureText(a).width>50&&L[L.length-1])L.push(s);else L[L.length-1]=a}}L.slice(0,3).forEach((l,j)=>t(l,57,259+(j-(Math.min(3,L.length)-1)/2)*7.4,6.4,700,'#4a2f8f',50))}}
function pdf(strony){const e=new TextEncoder(),cz=[];let dl=0;const of=[];const dod=b=>{const u=typeof b==='string'?e.encode(b):b;cz.push(u);dl+=u.length};const ob=(n,f)=>{of[n]=dl;dod(n+' 0 obj\n');f();dod('\nendobj\n')};
 dod('%PDF-1.4\n');const N=strony.length;ob(1,()=>dod('<</Type/Catalog/Pages 2 0 R>>'));ob(2,()=>dod(`<</Type/Pages/Count ${N}/Kids[${strony.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`));
 strony.forEach((s,i)=>{const a=3+i*3;ob(a,()=>dod(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${a+1} 0 R>>>>/Contents ${a+2} 0 R>>`));
  ob(a+1,()=>{dod(`<</Type/XObject/Subtype/Image/Width ${s.w}/Height ${s.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${s.d.length}>>\nstream\n`);dod(s.d);dod('\nendstream')});
  const t='q 595.28 0 0 841.89 0 0 cm /I Do Q';ob(a+2,()=>dod(`<</Length ${t.length}>>\nstream\n${t}\nendstream`))});
 const x=dl,M=3+N*3;dod(`xref\n0 ${M}\n0000000000 65535 f \n`+of.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${M}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(cz,{type:'application/pdf'})}
window.Arkusz={arkusz,pdf};
})();
