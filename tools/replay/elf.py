# Five players, with a TV, the host's page and three real phones (elf, victim, bystander) sharing one pretend database.
import json,sys,subprocess,time
from playwright.sync_api import sync_playwright as P
pub='/home/claude/quiz/public';W,H=(int(x) for x in (sys.argv[1] if len(sys.argv)>1 else '1920x1080').split('x'))
sv=subprocess.Popen([sys.executable,'-m','http.server','8177','-d',pub],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
db={};ver=[0]
def put(p,d): ver[0]+=1;db[p]=(d,ver[0]);return ver[0]
def see(who,p):
    c,_,i=p.partition('/')
    if who=='host': return True
    return c in('game','players','pics') or (c in('secret','priv','answers','signup') and i==who)
def call(who,fn,body):
    if fn=='nn_hello': return {'time':time.time()*1000,'id':who,'host':who=='host'}
    if fn=='nn_sync': return {'docs':[[p,d,v] for p,(d,v) in sorted(db.items(),key=lambda x:x[1][1]) if v>body['since'] and see(who,p)],'v':ver[0]}
    return {'v':put(body['path'],body['data'])}
q=json.load(open(pub+'/questions.json'));[r.__setitem__('on',True) for r in q['rounds']]
put('host/quiz',q);put('game/config',{'mute':True,'quiet':True,'open':True,'joinUrl':'https://x/'});put('game/state',{'status':'lobby','epoch':1});put('game/scores',{})
for i,(n,a) in enumerate([('Grandma','star'),('Auntie Josephine','elf'),('Lottie','cat'),('Max','yeti'),('Dave','sprout')]):
    put(f'signup/p{i}',{'snack':'Crisps','present':'Socks','song':'Carols','phrase':'','ghost':'Hide'});put(f'players/p{i}',{'name':n,'av':a,'at':i+1})
bad=[];ok=0
def check(c,t):
    global ok
    if c: ok+=1
    else: bad.append(t);print('  FAIL',t)
try:
  with P() as p:
    b=p.chromium.launch();cfg=open(pub+'/config.js',encoding='utf8').read()
    def client(who,view,w,h,touch=False):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=1);pg=c.new_page();pg.on('pageerror',lambda e:bad.append(f'{view} {who}: {e}'))
        pg.expose_function('__db',lambda fn,body:call(who,fn,body))
        pg.route('**/config.js',lambda r:r.fulfill(body=cfg+'\nNN.call=(f,b)=>window.__db(f,JSON.parse(JSON.stringify(b||{})));',content_type='text/javascript; charset=utf-8'))
        pg.route('**/*',lambda r:r.fallback() if 'localhost:8177' in r.request.url else r.abort());pg.goto('http://localhost:8177/'+view);pg.wait_for_timeout(500);return pg
    host=client('host','#host',1200,800);tv=client('host','#tv',W,H);elf=client('p0','',390,844,True);vic=client('p1','',390,844,True);by=client('p2','',390,844,True)
    tv.click('.tvgo');ph={'p0':elf,'p1':vic,'p2':by}
    hv=lambda js:host.evaluate('()=>{'+js+'}')
    frozen_=lambda pg:pg.evaluate('frozen()')
    def until(pg,js,t=9000,what=''):
        try: pg.wait_for_function(js,timeout=t);return True
        except Exception: check(False,'waiting for '+(what or js));return False
    hv("H.start();");time.sleep(.3)
    def opensec():
        elf.wait_for_selector('[data-act=trick][data-k=secret]')
        if not elf.query_selector('#tray'): elf.click('[data-act=trick][data-k=secret]')
        elf.wait_for_timeout(150)
    def round_(r,pw,victim=vic,vid='p1'):
        hv(f"order().forEach(id=>{{S.answers={{}};store.set('answers/'+id,{{e:0,a:{{}}}})}});H.intro({r});gset({{elf:'p0',pw:'{pw}',gold:-1,burstAt:-1}});order().forEach((id,i)=>put(id,Object.assign({{}},S.secret[id],{{elf:id==='p0',pw:id==='p0'?'{pw}':'',mission:id==='p0'?'':'Yawn until somebody else yawns.'}})));")
        until(elf,f"(secOf('p0')||{{}}).pw==='{pw}'&&st0().r==={r}");elf.wait_for_timeout(500);(elf.query_selector('[data-act=peek]') and elf.click('[data-act=peek]'));elf.wait_for_timeout(200);check(pw_name[pw] in elf.inner_text('#app'),pw+': elf sees their power before the round')
        if pw=='flip': elf.screenshot(path='elf/elf-check.png',full_page=True)
        hv("H.toRules()");until(elf,"!st0().chk");opensec();elf.click(f'#tray [data-act=prank][data-id={vid}]');until(host,"(privOf('p0').prank||{})[st0().r]",what='host hears the elf')
        if pw=='flip': elf.screenshot(path='elf/elf-pick.png',full_page=True)
    pw_name={'flip':'Upside Down','blizzard':'Blizzard','jumble':'Jumble','elfish':'Elf Speak','jinx':'Jinx'}
    def openq(i): hv(f"H.openQ({i})");[until(x,"eff()==='open'",what='question opens') for x in(vic,by,elf,tv)]
    def tvcheck(n,want):
        tv.wait_for_timeout(1500);t=tv.inner_text('.struck');check(want in t,f'{n}: TV says "{want}" (got {t!r})')
        o=tv.evaluate('''()=>{const s=document.querySelector('.struck').getBoundingClientRect(),h=[];document.querySelectorAll('.sheet,.opt,.bubble,.santa3,.crew,.q').forEach(e=>{const r=e.getBoundingClientRect();if(r.right>s.left+2&&s.right>r.left+2&&r.bottom>s.top+2&&s.bottom>r.top+2)h.push(e.className)});if(s.top<0||s.bottom>innerHeight||s.right>innerWidth)h.push('off screen '+[s.left,s.top,s.right,s.bottom].map(Math.round));return h}''')
        check(not o,f'{n}: banner overlaps {o}');tv.screenshot(path=f'elf/tv-{n}.png')
    MESS="document.querySelector('.mess')?.className||''"
    def pickopt(pg,idx): pg.click(f'[data-act=pick][data-i="{idx}"]',timeout=4000);pg.wait_for_timeout(120);pg.click('[data-act=lock]',timeout=3000)
    types=[r['type'] for r in q['rounds']]
    # --- the four that mess with the screen, each on a different kind of round
    for pw,r in(('flip',1),('blizzard',0),('jumble',1),('elfish',5)):
        rt=types[r];round_(r,pw);openq(0);print(pw,'on',rt);until(vic,f"({MESS}).includes('{pw}')",2000,pw+' shows on the phone')
        check(pw in vic.evaluate(MESS),pw+': victim phone is pranked');check('The Secret Elf got you' in vic.inner_text('#app'),pw+': victim is told')
        check(not by.evaluate(MESS) and not elf.evaluate(MESS),pw+': nobody else is pranked');vic.wait_for_timeout(700);vic.screenshot(path=f'elf/vic-{pw}.png')
        if pw=='flip': check(vic.evaluate("getComputedStyle(document.querySelector('.mess>*')).transform").startswith('matrix(-1'),'flip: answers are upside down');i=vic.evaluate("st0().cur.options.length-1");pickopt(vic,i);until(host,f"(ansOf('p1',st0().cur.id)||{{}}).v==={i}",what='flip: tapped answer is the one recorded')
        if pw=='jumble':
            f="[...document.querySelectorAll('.mess .opt')].map(e=>e.style.order).join()";a=vic.evaluate(f);vic.wait_for_timeout(1300);check(a!=vic.evaluate(f),'jumble: answers keep moving')
            t=vic.evaluate("st0().cur.options[2]");vic.evaluate("t=>[...document.querySelectorAll('.mess .opt')].find(e=>e.textContent.includes(t)).click()",t);vic.wait_for_timeout(150);vic.click('[data-act=lock]');until(host,"(ansOf('p1',st0().cur.id)||{}).v===2",what='jumble: the words tapped are the answer recorded')
        if pw=='elfish':
            real=vic.evaluate("st0().cur.items[0]");check(real not in vic.inner_text('#app'),'elfish: words are scrambled');until(vic,f"!({MESS})",8000,'elfish: wears off');check(real in vic.inner_text('#app'),'elfish: real words come back')
        if pw=='blizzard':
            top=vic.evaluate("(()=>{const r=document.querySelector('.mess .opt').getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2).closest('.bliz')!==null})()");check(top,'blizzard: snow covers the answers')
            B=vic.evaluate("(()=>{const r=document.querySelector('.bliz').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()");vic.mouse.move(B[0]+5,B[1]+5);vic.mouse.down()
            for y in range(10):
                for x in range(6): vic.mouse.move(B[0]+B[2]*(.05+x*.18),min(B[1]+B[3]*(.05+y*.1),838))
                if y==3: vic.screenshot(path='elf/vic-blizzard-wiped.png')
            vic.mouse.up();until(vic,f"!({MESS})",2500,'blizzard: wiped clear');pickopt(vic,1);until(host,"(ansOf('p1',st0().cur.id)||{}).v===1",what='blizzard: can answer after wiping')
        tvcheck(pw,{'flip':'upside down','blizzard':'snowed in','jumble':'sit still','elfish':'elf language'}[pw]);hv("H.close();H.reveal()");until(tv,"eff()==='reveal'");tv.wait_for_timeout(300);check(tv.query_selector('.struck') is None,pw+': banner goes once the answer shows')
        hv("H.court(0);while(st0().status==='court')H.court(st0().ci+1);H.secNext();H.secNext();H.secNext()");check(host.evaluate("S.scores.q['e_'+st0().r].p0")==25,pw+': elf gets 25');until(tv,"st0().step===2")
        if pw=='flip': tv.wait_for_timeout(1300);tv.screenshot(path='elf/tv-unmasked.png')
        check(pw_name[pw] in tv.inner_text('.unmask'),pw+': named at the reveal')
    # --- jinx, working and failing, over three goes
    round_(1,'jinx')
    for i,wrong in enumerate((True,False,True)):
        if i: elf.wait_for_timeout(700);opensec();elf.click('#tray [data-act=prank][data-id=p1]');until(host,f"privOf('p0').prank[1].n==={i+1}")
        openq(i);check(vic.evaluate(MESS)=='' and 'got you' not in vic.inner_text('#app'),'jinx: victim is not told');leak=vic.evaluate("JSON.stringify(S.state.prank)");check('p1' not in leak,'jinx: victim not named in what phones receive')
        ans=host.evaluate("curQ().answer");pickopt(vic,(ans+1)%4 if wrong else ans)
        if i<2: tvcheck(f'jinx-{i}','Somebody has been jinxed')
        check('Auntie' not in tv.inner_text('.struck'),'jinx: TV keeps the name secret');until(host,"(ansOf('p1',st0().cur.id)||{}).v!==undefined");hv("H.close();H.reveal()");until(tv,"eff()==='reveal'");tvcheck(f'jinx-{i}-answer','worked' if wrong else 'failed')
    check('goes used' in elf.inner_text('#app') or elf.evaluate("st0().pn")==3,'jinx: three goes used');hv("H.court(0);while(st0().status==='court')H.court(st0().ci+1);H.secNext();H.secNext();H.secNext()");check(host.evaluate("S.scores.q['e_1'].p0")==100,'jinx: elf gets 50 for each of the two that worked')
    # --- a snowball and a prank together: snow first, then the prank
    elf.evaluate("()=>{upd({prank:{}})}");until(host,"!(privOf('p0').prank||{})[1]");time.sleep(.6)
    round_(1,'flip');hv("store.set('priv/p2',Object.assign({},privOf('p2'),{snow:{t:'p1',n:snowUsedN('p2')}}))");time.sleep(.3);openq(0);check(until(vic,"document.querySelector('.splat')",2000,'splat') and not vic.evaluate(MESS),'snowball first');
    for k in range(26):
        T=vic.evaluate("st0().dur-remaining()")
        if T>4950: break
        n=vic.evaluate("document.querySelectorAll('[data-act=ans],[data-act=pick],.opt').length");check(n==0,'no answers on the page during the splat') if frozen_(vic) else None
        vic.screenshot(path=f'elf/sp-{int(max(0,T)):04d}.png')
        if 1200<T<2600: vic.set_viewport_size({'width':320,'height':568})
        elif T>2600: vic.set_viewport_size({'width':390,'height':844})
        o=vic.evaluate("document.documentElement.scrollWidth-innerWidth");check(o<=0,f'splat fits across ({o})');check(vic.evaluate("document.documentElement.scrollHeight<=innerHeight+1"),'splat: no scrolling')
        time.sleep(.06 if T<900 or T>4000 else .4)
    vic.set_viewport_size({'width':390,'height':844});until(vic,"document.querySelector('.mess.flip')",8000,'prank follows the snowball');check(host.evaluate("snowUsedN('p2')")==1,'snowball counted');tvcheck('with-snowball','upside down')
    # --- a player claims a mission: the host's live list, their note, and mission court
    hv("H.close();H.reveal();ui.tab='game';render();");by.wait_for_selector('[data-act=trick][data-k=secret]');by.wait_for_timeout(500)
    if not by.query_selector('#tray'): by.click('[data-act=trick][data-k=secret]')
    by.wait_for_timeout(200);by.click('#tray [data-act=done]');check(until(host,"document.querySelector('.watch tr.new')",5000,'claim turns gold') and 'Lottie' in host.inner_text('.watch tr.new'),'host list: claim shows at the top');check('Lottie says they' in host.inner_text('#toast'),'host list: pop-up names the claimer');check('Upside Down' in host.inner_text('.watch'),'host list: elf and power');host.screenshot(path='elf/host-watch.png',full_page=True)
    host.click('.watch [data-act=saw][data-id=p2][data-v=y]');host.wait_for_timeout(400);check(not host.query_selector('.watch tr.new'),'host list: noted');check('watch' not in tv.inner_text('#app').lower().split() and not tv.query_selector('.watch'),'TV never shows the list')
    hv("H.court(0)");until(host,"st0().status==='court'");check('you saw it' in host.inner_text('.mynote'),'court: the note comes back');until(tv,"st0().status==='court'");tv.wait_for_timeout(1200);check('your note' not in tv.inner_text('#app').lower(),'TV hides the note');tv.screenshot(path='elf/tv-zcourt.png');host.screenshot(path='elf/host-court.png');host.click('[data-act=award]');host.wait_for_timeout(300);check(host.evaluate("S.scores.q['m_1'].p2")==50,'court: 50 points awarded')
    # --- the host is told who, and the longest name still fits on every kind of question
    host.evaluate("()=>{ui.tab='missions';render()}");check('Secret Elf: Upside Down' in host.inner_text('#app'),'host page shows the elf and the power');host.screenshot(path='elf/host.png')
    print(ok,'checks passed,',len(bad),'failed');[print(' -',x) for x in bad]
finally: sv.kill()
