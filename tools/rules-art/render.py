import base64,io,sys,subprocess
from PIL import Image
from playwright.sync_api import sync_playwright as P
sv=subprocess.Popen([sys.executable,'-m','http.server','8123'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
import time;time.sleep(1)
D=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
try:
  with P() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page();pg.on('pageerror',lambda e:print('ERR',e));pg.on('console',lambda m:m.type=='error' and print(m.text[:200]))
    pg.goto('http://localhost:8123/icons.html');pg.wait_for_function('window.ready',timeout=30000)
    if len(sys.argv)<2: sys.argv+=["streak"]
    names=sys.argv[1].split(',') if len(sys.argv)>1 else pg.evaluate('names')
    import os;os.makedirs('out',exist_ok=True)
    for k in names: D(pg.evaluate(f"go('{k}',640)")).resize((420,420),Image.LANCZOS).save(f'out/{k}.png')
    ims=[Image.open(f'out/{k}.png') for k in names];W=6;sh=Image.new('RGB',(W*260,((len(ims)+W-1)//W)*260),(30,42,120))
    for i,x in enumerate(ims): y=x.resize((250,250));sh.paste(y,((i%W)*260+5,(i//W)*260+5),y)
    sh.save('sheet.png')
finally: sv.kill()
