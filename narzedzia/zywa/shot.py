import asyncio,sys
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for n in ('pusty','rysunek'):
            pg=await b.new_page(viewport=dict(width=1050,height=1485),device_scale_factor=2)
            await pg.set_content(f'<body style="margin:0"><img src="data:image/svg+xml;base64,{__import__("base64").b64encode(open(f"arkusz-{n}.svg","rb").read()).decode()}" style="width:1050px;display:block">')
            await pg.wait_for_timeout(1200);await pg.screenshot(path=f'arkusz-{n}.png')
        await b.close()
asyncio.run(m())
