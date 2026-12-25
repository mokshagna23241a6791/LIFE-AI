"""Optional Chromium smoke suite: Python Playwright + local Chromium required."""
import json, os, subprocess, time, urllib.request, pathlib
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=pathlib.Path(os.environ.get('LIFE_AI_SCREENSHOTS', str(ROOT/'artifacts')))
OUT.mkdir(parents=True,exist_ok=True)
port=38751
proc=subprocess.Popen(['node','server.mjs'],cwd=ROOT,env={**os.environ,'PORT':str(port),'LIFE_AI_ENABLE_OPENAI':'false','LIFE_DB':':memory:'},stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
url=f'http://127.0.0.1:{port}'
try:
    for _ in range(50):
        try:
            urllib.request.urlopen(url,timeout=1).close();break
        except OSError: time.sleep(.1)
    else: raise RuntimeError('Server did not start')
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1440,'height':1050},device_scale_factor=1, reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto(url);page.locator('#space-grid button').last.wait_for();page.evaluate("window.scrollTo({top:0,behavior:'instant'})");page.screenshot(path=str(OUT/'desktop.png'),full_page=True)
        assert page.locator('#space-grid button').count()==7
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('#space-grid button').filter(has_text='Learning').click();assert page.locator('#domain').input_value()=='learning'
        page.locator('#sample').click();page.locator('#generate').click();page.get_by_role('button',name='Save objective').wait_for();page.evaluate("window.scrollTo({top:0,behavior:'instant'})");page.screenshot(path=str(OUT/'planner.png'),full_page=True)
        page.get_by_role('button',name='Save objective').click();page.locator('.check-step input').first.check();assert '25%' in page.locator('.objective-meta').inner_text();page.reload();assert page.locator('.check-step input').first.is_checked();page.evaluate("window.scrollTo({top:0,behavior:'instant'})");page.screenshot(path=str(OUT/'objectives.png'),full_page=True)
        page.locator('.nav[data-page=tools]').click();page.locator('#income').fill('1000.10');page.locator('#fixed').fill('300.01');page.locator('#variable').fill('100.09');page.locator('#saving').fill('100');page.get_by_role('button',name='Calculate budget').click();page.wait_for_function("document.querySelector('#budget-available').textContent.includes('500')");assert page.locator('#budget-available').inner_text()=='₹500';page.evaluate("window.scrollTo({top:0,behavior:'instant'})");page.screenshot(path=str(OUT/'tools.png'),full_page=True)
        page.locator('#theme').click();assert page.locator('html').get_attribute('data-theme')=='light';page.locator('.nav[data-page=home]').click();page.evaluate("window.scrollTo({top:0,behavior:'instant'})");page.screenshot(path=str(OUT/'light.png'),full_page=True)
        page.locator('.nav[data-page=settings]').click();page.locator('#clear').click();page.locator('#confirm-delete').click();page.locator('.nav[data-page=objectives]').click();assert page.locator('.objective-empty').is_visible();assert page.evaluate("JSON.parse(localStorage.getItem('life-ai-objectives-v1')).length")==0
        assert not errors,errors
        mobile=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce')
        mobile.goto(url);mobile.locator('#space-grid button').last.wait_for();assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth');mobile.evaluate("window.scrollTo({top:0,behavior:'instant'})");mobile.screenshot(path=str(OUT/'mobile.png'),full_page=True)
        mobile.locator('#menu').click();assert mobile.locator('#menu').get_attribute('aria-expanded')=='true';mobile.locator('.nav[data-page=plan]:not([data-domain])').click();assert mobile.locator('#page-plan').is_visible();assert mobile.locator('#menu').get_attribute('aria-expanded')=='false';mobile.locator('#sample').click();mobile.locator('#generate').click();mobile.get_by_role('button',name='Save objective').wait_for();assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth');mobile.evaluate("window.scrollTo({top:0,behavior:'instant'})");mobile.screenshot(path=str(OUT/'mobile-planner.png'),full_page=True)
        for width in (360, 1280):
            ui = browser.new_page(viewport={'width':width,'height':800}, reduced_motion='reduce')
            ui.set_default_timeout(5000)
            ui.on('pageerror', lambda error: errors.append(str(error)))
            ui.goto(url)
            ui.locator('#space-grid button').last.wait_for()
            def fits():
                assert ui.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, ui.url)
            fits()
            ui.evaluate("window.scrollTo({top:0,behavior:'instant'})");ui.screenshot(path=str(OUT/f'overview-{width}.png'),full_page=True)
            ui.keyboard.press('Tab')
            assert ui.locator('.skip-link:focus').count()
            if width == 360:
                ui.keyboard.press('Tab')
                assert ui.locator('#menu:focus').count()
                ui.keyboard.press('Enter')
                assert ui.locator('#sidebar button:focus').count()
                ui.keyboard.press('Escape')
                assert ui.locator('#menu:focus').count()
                assert ui.get_by_role('button',name='New objective',exact=True).first.is_visible()
            quick = ui.locator('#quick-problem')
            quick.fill('   ')
            quick.press('Enter')
            assert ui.locator('#quick-error').is_visible()
            quick.fill('Test objective')
            quick.press('Enter')
            assert ui.locator('#problem:focus').count()
            problem = ui.locator('#problem')
            button = ui.locator('#generate')
            for value in ('', '   ', 'x'*2001):
                problem.fill(value)
                button.press('Enter')
                assert ui.locator('#plan-error').is_visible() or problem.evaluate('el=>el.validity.valueMissing')
                assert ui.locator('#problem:focus').count()
            problem.fill('  '+'x'*2000+'  ')
            calls = []
            def respond(route):
                calls.append(route.request.post_data_json)
                if len(calls) == 1:
                    assert button.is_disabled()
                    assert 'Generating' in button.inner_text()
                    ui.locator('#plan-form').evaluate('form=>form.requestSubmit()')
                    route.fulfill(status=500,json={'error':{'message':'private detail'}})
                elif len(calls) == 2:
                    route.abort()
                else:
                    route.continue_()
            ui.route('**/api/workflow/preview',respond)
            for attempt in (1,2):
                button.press('Enter')
                ui.locator('#plan-error').wait_for()
                assert len(calls)==attempt and 'Retry' in button.inner_text()
                assert 'private detail' not in ui.locator('#plan-error').inner_text()
                assert problem.input_value().strip()=='x'*2000
            button.press('Enter')
            ui.locator('#result:focus').wait_for()
            assert len(calls)==3 and calls[-1]['mode']=='local'
            fits()
            problem.fill('Changed goal')
            assert ui.locator('#result').is_hidden()
            ui.locator('#sample').click()
            button.press('Enter')
            ui.locator('#result:focus').wait_for()
            ui.evaluate("window.scrollTo({top:0,behavior:'instant'})");ui.screenshot(path=str(OUT/f'plan-{width}.png'),full_page=True)
            ui.get_by_role('button',name='Save objective').press('Enter')
            fits()
            for name in ('tools','settings'):
                if width == 360:
                    ui.locator('#menu').press('Enter')
                ui.locator(f'.nav[data-page={name}]').press('Enter')
                fits()
            with ui.expect_download() as download:
                ui.locator('#export').press('Enter')
            assert len(json.loads(download.value.path().read_text())['objectives'])==1
            ui.locator('.top-new').press('Enter')
            assert problem.input_value()=='' and ui.locator('#result').is_hidden()
            ui.close()
        assert not errors, errors
        user = browser.new_page(viewport={'width':390,'height':844})
        user.set_default_timeout(6000)
        user.goto(url)
        user.locator('#account').click()
        user.locator('#switch').click()
        user.locator('#username').fill('demo_user')
        user.locator('#password').fill('only for browser testing')
        user.screenshot(path=str(OUT/'account.png'))
        user.locator('#submit-auth').click()
        user.get_by_text('Sign out',exact=True).wait_for()
        user.locator('.top-new').click()
        user.locator('#sample').click()
        user.locator('#generate').click()
        user.get_by_role('button',name='Save objective').click()
        user.locator('.check-step').first.wait_for()
        assert user.evaluate("localStorage.getItem('life-ai-objectives-v1')") is None
        user.locator('#account').click()
        user.locator('.objective-empty').wait_for()
        user.locator('#account').click()
        user.locator('#username').fill('demo_user')
        user.locator('#password').fill('only for browser testing')
        user.locator('#submit-auth').click()
        user.locator('.check-step').first.wait_for()
        browser.close()
    print('Browser smoke PASSED: desktop and mobile, navigation, planning, persistence, completion, exact budget, theme, deletion; no desktop JS errors.')
finally:
    proc.terminate();proc.wait(timeout=5)
