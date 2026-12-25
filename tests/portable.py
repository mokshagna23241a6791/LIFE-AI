from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    for width in (360,1280):
        page=browser.new_page(viewport={'width':width,'height':820},offline=True)
        page.set_default_timeout(5000)
        page.on('pageerror',lambda err:print(err))
        page.route('http://localhost/',lambda route: route.fulfill(path='dist/index.html',content_type='text/html'))
        page.goto('http://localhost/')
        assert page.locator('#space-grid button').count()==7
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        def plan():
            page.locator('.top-new').click()
            page.locator('#sample').click()
            page.locator('#generate').click()
            page.get_by_role('button',name='Save objective').wait_for()
        plan()
        for create in (True,False):
            page.locator('#account').click()
            if create: page.locator('#switch').click()
            page.locator('#username').fill('sample')
            page.locator('#password').fill('portable test only')
            page.locator('#submit-auth').click()
            page.get_by_text('Sign out',exact=True).wait_for()
            if create:
                plan()
                page.get_by_role('button',name='Save objective').click()
            page.locator('.check-step').first.wait_for()
            page.locator('#account').click()
            page.locator('.objective-empty').wait_for()
        print(width,'offline PASS')
        page.close()
    browser.close()
