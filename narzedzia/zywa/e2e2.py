import asyncio,re,cv2,glob,subprocess
from playwright.async_api import async_playwright
exec(open('e2e.py').read().split('async def m')[0])
async def m():
    a=[cv2.QRCodeDetector().detectAndDecode(cv2.imread(f))[0] for f in sorted(glob.glob('lp-*.png'))]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A);c=await b.new_context(viewport=dict(width=390,height=844),permissions=['camera']);pg=await c.new_page();pg.on('pageerror',lambda e:print('ERR',e))
        await pg.goto(a[0]);await pg.wait_for_timeout(600);print(await pg.inner_text('#opis'));await pg.click('#go');s=[]
        for i in range(56):
            await pg.wait_for_timeout(150);s.append(await pg.evaluate('LaurkaTest.glos()'))
            if s[-1]['sila']>.4 and not glob.glob('g1.png'):await pg.screenshot(path='g1.png')
        print('dlugosc',s[-1]['dl'],'sila max',max(q['sila'] for q in s),'na koncu',s[-1]['sila']);await pg.wait_for_timeout(1500);print('przycisk jeszcze',await pg.is_visible('#jeszcze'));await pg.screenshot(path='g2.png');await pg.click('#jeszcze');await pg.wait_for_timeout(900);print('po powtorce sila',(await pg.evaluate('LaurkaTest.glos()'))['sila'])
        p2=await c.new_page();await p2.goto(a[1]);await p2.wait_for_timeout(900);print('usuniete:',await p2.inner_text('#opis'))
        i=a[0].split('#')[1].split('.')[0]
        print('obrona',await p2.evaluate("""async i=>{const o=[];const k='A'.repeat(22),f=(u,x)=>fetch(u,x).then(async r=>r.status+' '+(await r.text()).slice(0,40));
         o.push(await f('/glos/',{method:'POST',body:new Uint8Array(5000)}));o.push(await f('/glos/',{method:'POST',headers:{'X-Kasuj':k},body:new Uint8Array(300000)}));o.push(await f('/glos/'+i,{method:'DELETE',headers:{'X-Kasuj':k}}));o.push(await f('/zdjecie/'+i));let n=0,r;while(n<130){r=await fetch('/glos/',{method:'POST',headers:{'X-Kasuj':k},body:new Uint8Array(700)});if(!r.ok)break;n++}o.push('limit po '+n+' -> '+r.status);return o}""",i))
        await b.close()
    print(subprocess.run(['curl','-s','-w',' %{http_code}','-X','POST','-H','Origin: https://zla.pl','-H','X-Kasuj: '+'A'*22,'--data-binary','@mik.wav',U+'/glos/'],capture_output=True,text=True).stdout)
asyncio.run(m())
