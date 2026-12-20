"""Run from the project root using Playwright."""
import json, re
from pathlib import Path
from urllib.parse import urlparse
import os
from playwright.sync_api import sync_playwright

def assets(route):
    path = Path(urlparse(route.request.url).path.lstrip('/') or 'index.html')
    if path.is_file() and (len(path.parts)==1 or path.parent==Path("worlds")):
        route.fulfill(path=path)
    else:
        route.abort()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--ignore-certificate-errors'])
    for path in ['', 'orbit.html']:
        p=browser.new_page(viewport={'width':1024,'height':600},has_touch=True,reduced_motion='reduce',service_workers='block')
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.route('https://orbit.test/**',assets)
        p.goto(os.getenv('GAME_URL','https://orbit.test/')+path)
        assert not errors,errors
        p.locator('.world').evaluate('img=>img.decode()')
        assert p.locator('.world').get_attribute('data-world')=='Pluto'
        version=json.loads(Path('package.json').read_text())['version']
        label=p.inner_text('#buildInfo')
        assert label.startswith('v'+version+' · ') and re.search(r'\d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC$',label)
        assert p.locator('#actions button').count()==2
        assert p.inner_text('#actions').strip()=='Divide'
        for _ in range(2):
            assert ' / ' in p.inner_text('#question')
            p.evaluate('switchLanguage()')
        p.evaluate('auto();auto()')
        p.get_by_text('Resume',exact=True).tap()
        p.get_by_text('Check',exact=True).tap()
        p.get_by_text('Next lesson →',exact=True).wait_for()
        assert '×' in p.inner_text('#question')
        p.get_by_label('Restart').tap()
        assert '?' in p.inner_text('#question')
        p.locator('nav button').last.tap()
        p.set_default_timeout(5000)
        p.evaluate("""async ()=>{
          for(let i=0;i<26;i++){
            await document.querySelector('.world').decode()
            const data=JSON.parse(localStorage.orbitProgress).campaign.problem
            if(!i && !document.querySelector('.task').textContent.includes(' / '))throw Error('Missing slash')
            const options=[...document.querySelectorAll('#arena button')]
            if(options.length!==3)throw Error('Missing options')
            if(!i){
              options.filter((_,k)=>data.options[k]!==data.answer).forEach(b=>b.click())
              if(!document.querySelector('.guide')?.textContent.includes(' / '))throw Error('Missing guide')
            }
            const target=options[data.options.indexOf(data.answer)]
            target.click()
            for(let n=0;n<150;n++){
              if(!target.isConnected&&document.querySelector('.task,.landing'))break
              await new Promise(resolve=>setTimeout(resolve,25))
            }
          }
        }""")
        assert 'Earth reached' in p.inner_text('.landing')
        p.reload()
        p.locator('nav button').last.tap()
        assert 'Earth reached' in p.inner_text('.landing')
        p.locator('.modeBtn').first.tap()
        p.get_by_text('Flight log').tap()
        p.locator('.routeStop button').first.tap()
        assert p.inner_text('#title')=='Pluto'
        p.evaluate('selectMode(2);menu()')
        before=p.inner_text('#formula')
        p.wait_for_timeout(1300)
        assert p.inner_text('#formula')==before
        p.keyboard.press('Escape')
        p.wait_for_timeout(1200)
        assert p.inner_text('#formula')!=before
        p.evaluate('switchLanguage();selectMode(3,12)')
        assert p.inner_text('.task').startswith('12 ×')
        assert p.inner_text('#buildInfo')==label
        assert not errors,errors
        print('Passed',path or 'web',flush=True)
        p.close()
