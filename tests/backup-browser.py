from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
import json
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(args=['--no-sandbox'])
  ctx=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True,service_workers='block')
  ctx.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base) or route.request.url.startswith('data:') else route.abort())
  page=ctx.new_page()
  page.goto(base)
  # Controles PWA comunes: pie fijo, menú independiente, foco y ajuste móvil/escritorio.
  for width in (390, 1000):
   page.set_viewport_size({'width':width,'height':844})
   dock=page.locator('#pwa-dock')
   expect(dock).to_be_visible()
   assert dock.evaluate('(e)=>getComputedStyle(e).position') == 'fixed'
   assert dock.evaluate('(e)=>Math.abs(e.getBoundingClientRect().bottom-innerHeight)<2')
   assert dock.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
   assert dock.evaluate("(e)=>parseFloat(getComputedStyle(document.body).paddingBottom)>=e.getBoundingClientRect().height")
   expect(dock.locator('#pwa-share-open')).to_be_visible()
   expect(dock.locator('#pwa-update-check')).to_be_visible()
   expect(page.locator('#pwa-settings-menu')).not_to_be_visible()
   page.click('#pwa-settings-open')
   expect(page.locator('#pwa-settings-menu')).to_be_visible()
   expect(page.locator('#pwa-settings-menu [data-aracnoteca-theme=light]')).to_be_visible()
   expect(page.locator('#pwa-settings-menu #pwa-offline-readiness')).to_be_visible()
   page.click('#pwa-settings-close')
   expect(page.locator('#pwa-settings-open')).to_be_focused()
   page.click('#pwa-share-open')
   expect(page.locator('#pwa-share-dialog')).to_be_visible()
   page.click('#pwa-share-close')
   expect(page.locator('#pwa-share-dialog')).not_to_be_visible()
  page.set_viewport_size({'width':390,'height':844})

  def open_backup():
   page.locator('nav button[data-page=backup]').evaluate('e=>e.click()')
   expect(page.locator('#cloudStatus')).not_to_have_text('Iniciando almacenamiento local…',timeout=20000)
  open_backup()
  issue={'series':'Serie ficticia de prueba','seriesYear':'2001','number':'1','earth':'616','title':'Ficha de prueba','notes':'Nota de prueba'}
  key='serie ficticia de prueba|2001|1'
  payload={'schemaVersion':1,'manualIssues':[issue],'read':{key:True}}
  def export():
   with page.expect_download() as info:
    page.locator('#export').click()
   return json.loads(info.value.path().read_text())
  def load(data):
   page.locator('#importText').fill(json.dumps(data))
  load(payload)
  page.locator('#merge').click()
  expect(page.locator('#importStatus')).to_contain_text('Importación completa')
  state=export()
  assert len(state['manualIssues'])==1 and state['manualIssues'][0]['notes']=='Nota de prueba' and state['read'][key] is True
  load(payload)
  page.locator('#merge').click()
  expect(page.locator('#importStatus')).to_contain_text('0 historietas nuevas')
  assert len(export()['manualIssues'])==1
  load({'schemaVersion':99,'manualIssues':[]})
  page.locator('#merge').click()
  expect(page.locator('#importStatus')).to_contain_text('Error:')
  assert len(export()['manualIssues'])==1
  load({'schemaVersion':1,'manualIssues':[]})
  page.locator('#replace').click()
  page.locator('#pwa-dialog-cancel').click()
  assert len(export()['manualIssues'])==1
  page.reload()
  open_backup()
  assert export()['read'][key] is True
  load({'schemaVersion':1,'manualIssues':[]})
  page.locator('#replace').click()
  page.locator('#pwa-dialog-accept').click()
  expect(page.locator('#importStatus')).to_contain_text('Importación completa')
  assert export()['manualIssues']==[]
  load(state)
  page.locator('#replace').click()
  page.locator('#pwa-dialog-accept').click()
  expect(page.locator('#importStatus')).to_contain_text('Importación completa')
  assert export()['read'][key] is True
  # Simulate an unexpected partial IndexedDB read after the last good local save.
  page.evaluate("""() => localStorage.setItem(
   'aracnoteca-library-integrity-v1:guest',
   JSON.stringify({books:0,manualIssues:2,wishlist:1,games:0,films:0,characters:0,read:1,seriesSeen:0,documentary:0})
  )""")
  page.reload()
  open_backup()
  expect(page.locator('#cloudStatus')).to_contain_text('ALERTA DE INTEGRIDAD')
  page.locator('#export').click()
  expect(page.locator('#toast')).to_contain_text('No exportamos una biblioteca que parece incompleta')
  assert page.evaluate("indexedDB.databases().then(xs=>xs.some(x=>x.name==='aracnoteca'))")
  browser.close()
finally:
 server.shutdown()
print('OK: biblioteca local, fusión, rechazo, confirmación, recarga y restauración.')
