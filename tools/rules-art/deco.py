import base64,io,sys,subprocess,time,os
from PIL import Image,ImageFilter
from playwright.sync_api import sync_playwright as P
sv=subprocess.Popen([sys.executable,'-m','http.server','8123'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
D=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
try:
  with P() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page();pg.on('pageerror',lambda e:print('ERR',e));pg.on('console',lambda m:m.type=='error' and print(m.text[:200]))
    pg.goto('http://localhost:8123/deco.html');pg.wait_for_function('window.ready',timeout=30000)
    g=D(pg.evaluate('garland()'));g.save('out/garland.png')
    for w in (0,1):
        L=D(pg.evaluate(f'lit({w})'));gl=Image.new('RGBA',L.size)
        for rad,n in ((26,2),(9,1)):
            bl=L.filter(ImageFilter.GaussianBlur(rad))
            for _ in range(n): gl=Image.alpha_composite(gl,bl)
        Image.alpha_composite(gl,L).save(f'out/lights-{w+1}.png')
    D(pg.evaluate('snowcap()')).save('out/snowcap.png')
    os.makedirs('coin',exist_ok=True);pg.goto('http://localhost:8123/icons.html');pg.wait_for_function('window.ready')
    for i in range(24): D(pg.evaluate(f"go('coin',480,{i}*Math.PI/24)")).resize((300,300),Image.LANCZOS).save(f'coin/{i}.png')
finally: sv.kill()
bg=Image.new('RGB',(1600,760),(18,28,96))
for f in ('garland','lights-1','lights-2'):
    x=Image.open(f'out/{f}.png').resize((1600,240));bg.paste(x,(0,0),x)
x=Image.open('out/snowcap.png').resize((540,320));bg.paste(x,(20,300),x)
for i in range(0,24,5):
    x=Image.open(f'coin/{i}.png').resize((200,200));bg.paste(x,(580+(i//5)*200,400),x)
bg.save('deco.png')
