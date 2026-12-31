import asyncio,re,json
from playwright.async_api import async_playwright
U='http://localhost:8787'
A=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/home/claude/zywa/mik.wav','--use-file-for-fake-video-capture=/home/claude/zywa/kam.mjpeg','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A);c=await b.new_context(viewport=dict(width=390,height=844),permissions=['camera','microphone'],accept_downloads=True);pg=await c.new_page();pg.on('pageerror',lambda e:print('ERR',e));zew=set();pg.on('request',lambda r:zew.add(r.method+' '+r.url.split('?')[0][:60]))
        await pg.goto(U+'/zywa/nagraj/');await pg.wait_for_timeout(500);print('przed zgoda zablokowane:',await pg.is_disabled('#nag'));await pg.screenshot(path='n0.png',full_page=True)
        adr=[]
        for imie,sek in(('Dla Babci Zosi od Stasia',7),('Dla Dziadka od Hani',4)):
            await pg.fill('#pod1',imie);await pg.check('#zgoda');await pg.click('#nag');await pg.wait_for_timeout(sek*1000);await pg.click('#nag');await pg.wait_for_selector('#po:not([hidden])',timeout=9000);print(await pg.inner_text('#kom'));await pg.click('#zrob');await pg.wait_for_function("document.getElementById('kom').textContent.includes('gotowa')",timeout=9000)
        await pg.wait_for_timeout(700);await pg.screenshot(path='n1.png',full_page=True)
        async with pg.expect_download() as d: await pg.click('#pdf')
        await (await d.value).save_as('laurki.pdf');print('zapytania',sorted(zew))
        await pg.click('#lista li:nth-child(2) button');await pg.wait_for_timeout(600);print('po usunieciu na liscie',await pg.locator('#lista li').count())
        await b.close()
asyncio.run(m())
