import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(**p.devices['iPhone 13'])
        pg=await ctx.new_page()
        await pg.goto('https://www.ksboardriders.com/',wait_until='load',timeout=60000)
        await pg.wait_for_timeout(4000)
        await pg.screenshot(path='m_home.png')
        # find chat activator in shadow dom
        el=pg.locator('shopify-chat')
        print('chat el count',await el.count())
        try:
            btn=pg.get_by_role('button',name='Chat')
            print('btn',await btn.count())
            await btn.first.click(timeout=8000)
            await pg.wait_for_timeout(5000)
            await pg.screenshot(path='m_chat.png')
            txt=await pg.evaluate("()=>{const e=document.querySelector('shopify-chat');function t(n){let s='';if(n.shadowRoot)s+=t(n.shadowRoot);for(const c of n.childNodes){if(c.nodeType===3)s+=c.textContent+' ';else s+=t(c)}return s}return e?t(e):''}")
            print('CHAT TEXT:',' '.join(txt.split())[:2000])
        except Exception as e: print('err',e)
        await b.close()
asyncio.run(main())
