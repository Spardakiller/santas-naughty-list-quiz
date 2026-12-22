import base64,io,sys,subprocess,time
from PIL import Image
from playwright.sync_api import sync_playwright as P
sv=subprocess.Popen([sys.executable,'-m','http.server','8123'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
D=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
O='/home/claude/quiz/public/assets/rules/'
try:
  with P() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page();pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto('http://localhost:8123/bigsanta.html');pg.wait_for_function('window.ready',timeout=30000)
    L={n:D(pg.evaluate(f"go('{k}')")).resize((585,650),Image.LANCZOS) for n,k in (('big-santa','body,eyes'),('big-santa-blink','body,lids'),('big-santa-arm','arm'))}
finally: sv.kill()
for n,x in L.items(): x.save(O+n+'.webp',quality=86,method=6)
bg=Image.new('RGB',(1200,660),(30,42,120))
for i,n in enumerate(('big-santa','big-santa-blink')):
    bg.paste(L[n],(i*600,5),L[n]);bg.paste(L['big-santa-arm'],(i*600,5),L['big-santa-arm'])
bg.save('sheet.png')
