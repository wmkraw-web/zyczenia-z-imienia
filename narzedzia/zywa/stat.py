import asyncio
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for K in (150,120,100,84,70):
            pg=await b.new_page()
            async def h(r):
                s=open('strona/silnik.js').read().replace('KAF=150','KAF=%d'%K).replace('KAF=100','KAF=%d'%K);await r.fulfill(body=s,content_type='text/javascript')
            await pg.route('**/silnik.js',h);await pg.goto('http://localhost:8099/strona/index.html');o=[]
            for z,N,W,H in(('telefon',130,960,1280),('wieczor',75,720,1280),('film',130,720,1280)):
                o.append(await pg.evaluate("""async([z,N,W,H])=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),k=[0,0,0,0,0];let h=null,ms=0,dr=0,p=null,kk=0;for(let i=0;i<N;i+=2){const im=new Image();im.src=`/klatki/${z}/${String(i).padStart(4,'0')}.jpg`;await im.decode();x.drawImage(im,0,0);const P=Laurka.szukaj(c,W,H,1280);if(!h){h=P.H;continue}const a=performance.now();const r=Laurka.szukaj(c,W,H,10,h);ms+=performance.now()-a;k[r.n]++;if(r.H){h=r.H;if(P.H)for(const q of [[0,0],[210,297]]){const u=Laurka.rzut(r.H,...q),v=Laurka.rzut(P.H,...q);dr+=Math.hypot(u[0]-v[0],u[1]-v[1]);kk++}}else h=P.H}return z+' znaki '+k+' ms '+(ms/N*2).toFixed(1)+' roznica px '+(dr/kk).toFixed(1)}""",[z,N,W,H]))
            print(K,o);await pg.close()
        await b.close()
asyncio.run(m())
