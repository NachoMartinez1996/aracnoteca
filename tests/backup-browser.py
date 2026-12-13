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
  page.locator('#pasteAdd').evaluate('el=>el.click()')
  page.locator('#plainText').fill('Ficha ficticia sin confirmar')
  page.reload()
  page.wait_for_function('!!db')
  page.locator('#pasteAdd').evaluate('el=>el.click()')
  expect(page.locator('#plainText')).to_have_value('Ficha ficticia sin confirmar')
  page.locator('#pasteCancel').click()
  page.locator('#gameAdd').evaluate('el=>el.click()')
  page.locator('#gameForm [name=title]').fill('Prueba ficticia')
  page.locator('#gameCancel').click()
  page.locator('#gameAdd').evaluate('el=>el.click()')
  expect(page.locator('#gameForm [name=title]')).to_have_value('Prueba ficticia')
  browser.close()
finally:
 server.shutdown()
print('OK: biblioteca local, fusión, rechazo, confirmación, recarga y restauración.')
