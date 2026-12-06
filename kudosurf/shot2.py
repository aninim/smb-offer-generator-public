import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(**p.devices['iPhone 13'])
        pg=await ctx.new_page()
        await pg.goto('https://www.ksboardriders.com/',wait_until='load',timeout=90000)
        await pg.wait_for_timeout(9000)
        await pg.screenshot(path='m_popup.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1000)
        for sel in ['button[aria-label*="lose"]','.klaviyo-close-form','[class*="popup"] [class*="close"]']:
            try:
                l=pg.locator(sel)
                if await l.count(): await l.first.click(timeout=2000); print('closed via',sel)
            except Exception as e: pass
        await pg.wait_for_timeout(1500)
        await pg.get_by_role('button',name='Chat').first.click(timeout=8000)
        await pg.wait_for_timeout(10000)
        await pg.screenshot(path='m_chat2.png')
        await b.close()
asyncio.run(main())
