import asyncio,sys,os,base64,time
from playwright.async_api import async_playwright
kl,out,N=sys.argv[1],sys.argv[2],int(sys.argv[3]);os.makedirs(out,exist_ok=True)
skoki=dict(x.split(':') for x in sys.argv[4].split(',')) if len(sys.argv)>4 and sys.argv[4] else {}
co=int(sys.argv[5]) if len(sys.argv)>5 else 1
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport=dict(width=405,height=720));pg.on('pageerror',lambda e:print('ERR',e));pg.on('console',lambda e:print('LOG',e.text))
        await pg.goto('http://localhost:8099/strona/index.html');await pg.evaluate('LaurkaTest.start()')
        await pg.evaluate("Math.random=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(7)")
        zl=0;czasy=[]
        for i in range(N):
            r=await pg.evaluate("""async([u,t,s])=>{const im=new Image();im.src=u;await im.decode();if(s!=null&&LaurkaTest.stan())LaurkaTest.skok(s%LaurkaTest.stan().cz.length,t);const a=performance.now();const r=LaurkaTest.krok(im,im.naturalWidth,im.naturalHeight,t);r.ms=performance.now()-a;r.u=document.getElementById('c').toDataURL('image/jpeg',.93);r.s=LaurkaTest.stan()&&{k:LaurkaTest.stan().cz.map(p=>[p.x,p.y,p.w,p.h].map(Math.round)),z:LaurkaTest.stan().zakryte};return r}""",[f'http://localhost:8099/{kl}/{i:04d}.jpg',i/25+100,int(skoki[str(i)]) if str(i) in skoki else None])
            zl+=r['n']>=2;czasy.append(r['ms'])
            if i%co==0:open(f'{out}/{i:04d}.jpg','wb').write(base64.b64decode(r['u'].split(',')[1]))
        print('wykryte',zl,'/',N,'ms sr',sum(czasy)/N,'max',max(czasy),r['s'])
        await b.close()
asyncio.run(m())
