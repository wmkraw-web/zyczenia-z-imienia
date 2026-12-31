// arkusz A4 pion z magiczną ramką + przykładowy rysunek "dziecka"
const {AR}=require('js-aruco2/src/aruco.js');require('js-aruco2/src/dictionaries/aruco_4x4_1000.js');
const QR=require('qrcode'),fs=require('fs');
const dic=new AR.Dictionary('ARUCO_4X4_1000');
const M=20,ROGI=[[7,7],[183,7],[183,270],[7,270]];
function marker(id,x,y){const s=dic.generateSVG(id);// tylko komórki
 const code=dic.codeList[id];const n=4,c=M/(n+2);let o=`<rect x="${x-3}" y="${y-3}" width="${M+6}" height="${M+6}" rx="4" fill="#fff"/><rect x="${x}" y="${y}" width="${M}" height="${M}" fill="#1b1440"/>`;
 for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(code[r*n+k]=='1')o+=`<rect x="${x+c*(k+1)}" y="${y+c*(r+1)}" width="${c+.03}" height="${c+.03}" fill="#fff"/>`;return o}
const serce=(x,y,s,f)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 3.2C-6-1-4-5.4-1.6-5.4-.6-5.4 0-4.6 0-4 0-4.6 .6-5.4 1.6-5.4 4-5.4 6-1 0 3.2z" fill="${f}"/>`;
(async()=>{
 const qr=(await QR.toString('https://www.zyczeniazimieniem.pl/zywa/',{type:'svg',margin:0,color:{dark:'#1b1440',light:'#0000'}})).replace('<svg ','<svg x="88" y="246" width="34" height="34" ');
 let deco='';const kol=['#f04e63','#ffb52e','#3bb7a4','#5b8def'];let i=0;
 for(let y=38;y<262;y+=14){deco+=serce(6.2,y,.75,kol[i%4]);deco+=serce(203.8,y,.75,kol[(i+2)%4]);i++}
 const rama=`<rect width="210" height="297" fill="#fff"/>${deco}
 <text x="105" y="20" font-size="11" font-weight="800" text-anchor="middle" fill="#a3172f">Ta laurka ożywa!</text><text x="105" y="28" font-size="4.6" text-anchor="middle" fill="#4a3a55">Narysuj coś w środku. Najlepiej grubo i kolorowo.</text>
 <rect x="12" y="33" width="186" height="206" rx="6" fill="none" stroke="#d9c9ee" stroke-width=".7" stroke-dasharray="2.4 2"/>
 ${qr}<text x="105" y="286.5" font-size="4.6" font-weight="700" text-anchor="middle" fill="#1b1440">Zeskanuj telefonem i skieruj go na rysunek</text>${ROGI.map((r,i)=>marker(i,...r)).join('')}`;
 const kid=fs.existsSync('dziecko.svg')?fs.readFileSync('dziecko.svg','utf8'):'';
 const css='<style>text{font-family:"Baloo 2","Nunito","Fredoka",Inter,sans-serif}</style>';
 fs.writeFileSync('arkusz-pusty.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="2100" height="2970">${css}${rama}</svg>`);
 fs.writeFileSync('arkusz-rysunek.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="2100" height="2970">${css}${rama}${kid}</svg>`);
})();
