# Plays the whole show on the TV page with a pretend database and a fixed random seed.
# usage: walk.py <public folder> <output name> [WxH] [only,states]
import json,sys,subprocess,time,os
from playwright.sync_api import sync_playwright as P
pub,out=sys.argv[1:3];W,H=(int(x) for x in (sys.argv[3] if len(sys.argv)>3 else '1920x1080').split('x'));only=sys.argv[4].split(',') if len(sys.argv)>4 and sys.argv[4] not in ('many','deep') else None
os.makedirs(out,exist_ok=True);port='81'+str(abs(hash(out))%90+10)
sv=subprocess.Popen([sys.executable,'-m','http.server',port,'-d',pub],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
SEED='''(()=>{let s=12345;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};window.__seed=n=>{s=n}})();'''
FAKE='''\nNN.call=(()=>{let v=0;return async f=>f==='nn_hello'?{time:Date.now(),id:'host',host:true}:f==='nn_sync'?{docs:[],v}:{v:++v}})();\n'''
SETUP='''async q=>{const face=document.createElement('canvas');face.width=face.height=200;const g=face.getContext('2d');g.fillStyle='#e0a070';g.fillRect(0,0,200,200);g.fillStyle='#333';g.fillRect(60,80,20,20);g.fillRect(120,80,20,20);
 q.rounds.forEach(r=>r.on=true);S.quiz=q;store.cache.set('host/quiz',q);const N=[['Grandma','star','Pickled onions','Nose hair trimmers','Dancing Queen','In a minute','Hide the remote'],['Dave','elf','Cheese','One sock','Baby Shark','Literally','Eat all the chips'],['Lottie','cat','Jelly babies','A calendar','Last Christmas','Oh my days','Ride the lift'],['Max','yeti','Cold pizza','Bath salts','Bohemian Rhapsody','To be fair','Move the sofa'],['Auntie Josephine','sprout','Mince pies','A novelty tie','Jingle Bells','Where are my keys?','Haunt next door']];
 if(window.__many)for(let i=0;i<7;i++)N.push(['Player '+(i+6),['bell','gift','star','cat','elf','yeti','sprout'][i],'Crisps '+i,'Socks '+i,'Carol '+i,'Phrase '+i,'Ghost '+i]);N.forEach((n,i)=>{store.set('signup/p'+i,{snack:n[2],present:n[3],song:n[4],phrase:n[5],ghost:n[6]});store.set('players/p'+i,{name:n[0],av:n[1],at:i+1,kid:i==2||i==3})});store.set('pics/p1',{d:face.toDataURL()});
 S.config={mute:true,quiet:true,joinUrl:'https://santas-naughty-list-quiz.netlify.app/',open:false};store.set('game/config',S.config);S.state=null;ui.view='tv';me.isHost=true;me.id='host';render()}'''
try:
  with P() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':W,'height':H});pg=c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.add_init_script(SEED+('window.__many=1;' if 'many' in sys.argv else ''))
    pg.route('**/config.js',lambda r:r.fulfill(body=open(pub+'/config.js',encoding='utf8').read()+FAKE,content_type='text/javascript; charset=utf-8'))
    pg.route('**/*',lambda r:r.fallback() if 'localhost:'+port in r.request.url else r.abort())
    pg.goto(f'http://localhost:{port}/#tv');pg.wait_for_timeout(900);q=json.load(open(pub+'/questions.json'));pg.evaluate(SETUP,q);log={}
    ev=lambda js:pg.evaluate('()=>{__seed('+str(1000+len(log))+');'+js+'}')
    def snap(n,wait=1500):
        pg.wait_for_timeout(wait)
        log[n]=pg.evaluate('''()=>{const a=document.querySelector('#app'),c=a.cloneNode(true);c.querySelectorAll('.joke,.tease,.tm-num,.host-santa .bubble,.chat').forEach(e=>e.remove());const words=e=>{const o=[];const w=document.createTreeWalker(e,4);while(w.nextNode()){const t=w.currentNode.textContent.trim();if(t)o.push(t)}return o.join(' ').replace(/\\s+/g,' ')};
          const kids=[...a.querySelectorAll('.sheet>*,.rbody>*,.rtitle,.rdeck,.qmain>*')].filter(e=>getComputedStyle(e).position!=='absolute').map(e=>[e,e.getBoundingClientRect()]).filter(x=>x[1].height);const hits=[];kids.forEach(([e,r],i)=>kids.slice(i+1).forEach(([f,q])=>{if(!e.contains(f)&&!f.contains(e)&&r.bottom>q.top+5&&q.bottom>r.top+5&&r.right>q.left+5&&q.right>r.left+5)hits.push('HIT '+e.className+' x '+f.className+' '+Math.round(Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)))}));document.querySelectorAll('.qmain').forEach(m=>{const r=m.getBoundingClientRect();[...m.children].forEach(k=>{const q=k.getBoundingClientRect();if(q.top<r.top-4||q.bottom>r.bottom+4)hits.push('SPILL '+m.parentNode.className+' '+Math.round(Math.max(r.top-q.top,q.bottom-r.bottom)))})});const labels=[...a.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label')).join('|');
          const vis=[];a.querySelectorAll('*').forEach(e=>{if(e.closest('svg')&&e.tagName!=='svg')return;const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const cs=getComputedStyle(e);if(e.closest('.scenery,.cap,.ric,.sl,.tiles,.tm,.host-santa svg')||cs.position==='absolute')return;if((r.bottom>innerHeight+3||r.right>innerWidth+3||r.left<-3||r.top<-3)&&e.textContent.trim()&&!e.matches('.host-santa,.host-santa *'))vis.push(e.tagName+'.'+e.className+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));if((cs.overflowY==='hidden'||cs.overflowX==='hidden')&&(e.scrollHeight>e.clientHeight+4||e.scrollWidth>e.clientWidth+4)&&e.textContent.trim()&&!e.matches('.av,.av *,.mem b'))vis.push('CLIP '+e.tagName+'.'+e.className+' '+[e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight])});
          return {words:words(c),labels,acts:[...a.querySelectorAll('[data-act]')].map(e=>e.dataset.act).join(),off:hits.concat(vis).slice(0,5),state:JSON.stringify([st0().status,st0().r,st0().q,st0().step,S.scores.q&&Object.keys(S.scores.q).length,totals()])}}''')
        if log[n]['off']: print(n,log[n]['off'])
        if not only or n in only: pg.screenshot(path=f'{out}/{n}.png')
    snap('00-start');ev("ui.tvOn=true;render()");snap('01-doors-shut');ev("S.config=Object.assign({},S.config,{open:true});render()");snap('02-lobby')
    ev("__seed(777);H.start();S.state.epoch=1;H.begin()")
    n=[10]
    def nm(t): n[0]+=1;return f'{n[0]}-{t}'
    OPEN="const s=st0();setState({openAt:now()-1,endsAt:now()+9000,dur:15000});"
    ANS="""const s=st0(),q=curQ();order().forEach((id,i)=>{if(isAuthor(id,s.cur))return;const d=S.answers[id],a=d&&d.e===s.epoch?clone(d.a):{};a[q.id]=Object.assign({},a[q.id],s.rd.type==='lightning'?{v:q.answers.map((t,k)=>k%4===i%4?!t:t)}:{v:i===1?(q.answer+1)%q.options.length:i===4?(q.answer+2)%q.options.length:q.answer,f:.5});store.set('answers/'+id,{e:s.epoch,a})});"""
    PV="""const P=(id,p)=>store.set('priv/'+id,Object.assign({},privOf(id),p));"""
    for r in range(6):
        t=pg.evaluate("st0().rd.type")
        ev(PV+"order().forEach((id,i)=>P(id,{bet:Object.assign({},privOf(id).bet,{[st0().r]:'p'+(i+1)%5}),done:Object.assign({},privOf(id).done,{[st0().r]:i<3}),ready:Object.assign({},privOf(id).ready,i<3?{[readyKey()]:true}:{})}));render()")
        if r in(0,3): snap(nm(t+'-check'))
        ev("H.toRules()");snap(nm(t+'-rules'));ev("H.startRound()")
        if t=='fib': snap(nm('fib-write'));ev("const q=curQ();store.set('answers/p0',{e:1,a:{[q.id]:{fib:'A very long and very unlikely answer about a goose'}}});store.set('answers/p2',{e:1,a:{[q.id]:{fib:'Prunes'}}});render()");ev("setState({endsAt:now()-1})");snap(nm('fib-wrote'));ev("H.mix()")
        if t=='doodle': snap(nm('doodle-ready'));ev("H.draw()");ev("const s=st0();store.set('draws/'+s.cur.drawer,{q:s.cur.id,s:[[1,6,...Array.from({length:40},(_,k)=>[50+Math.round(26*Math.cos(k/6.2)),58+Math.round(26*Math.sin(k/6.2))]).flat()],[3,8,26,34,74,34,60,8,40,14,26,34]]})")
        if r==0: snap(nm('count'),500);ev("setState({cur:Object.assign({},st0().cur,{gold:true}),openAt:now()+3000,endsAt:now()+18000})");snap(nm('count-gold'),500)
        if r==1: ev("store.set('priv/p0',Object.assign({},privOf('p0'),{joker:1}));setState({frozen:{p2:['p0','p3']}})")
        ev(OPEN);snap(nm(t+'-open'),900);ev(ANS+"H.close();render()");snap(nm(t+'-closed'));ev("H.reveal()");snap(nm(t+'-reveal'))
        if r==0: ev("H.burst()");snap(nm('santa-says'));ev("H.won('p2')");snap(nm('santa-won'),2300);ev("H.rewon();H.noone()");snap(nm('santa-nobody'))
        if r==1: # every remaining question, to catch the longest wording
            for i in range(1,99):
                if not pg.evaluate(f"()=>{{if({i}>=phases(getRound(1)))return false;H.openQ({i});return true}}"): break
        ev("setState({status:'accuse',cur:null,dur:25000,endsAt:now()+16000,paused:false})")
        if r==0: snap(nm('accuse'));ev("setState({endsAt:now()-1})");snap(nm('accused'))
        ev(PV+"order().forEach((id,i)=>P(id,{acc:Object.assign({},privOf(id).acc,{[st0().r]:i%2?S.gen.elf:'p0'})}))");ev("H.court(0)")
        if r==0:
            if pg.evaluate("st0().status")=='court': ev(PV+"P('p3',{court:{[st0().r+'_0']:'y'}});render()");snap(nm('court'));ev("H.award()");snap(nm('court-yes'),2300);ev("H.verdict(false)");snap(nm('court-no'),2300)
            while pg.evaluate("st0().status")=='court': ev("H.award();H.nextCase()")
            snap(nm('missions'),3500);ev("H.secNext()");snap(nm('bets'),3500);ev("H.secNext();if(st0().status==='elfsoon')H.secNext()");snap(nm('elf'))
            if pg.evaluate("st0().status")=='secrets': ev("H.secNext()")
        else: ev("H.toBoard()")
        if r in(0,2,5): snap(nm('board'),2800)
        ev("H.nextRound()")
    snap(nm('final-0'));ev("H.finNext();H.finNext()");snap(nm('final-2'));ev("while((st0().fin||0)<order().length)H.finNext()");snap(nm("final-roll"),700);pg.wait_for_timeout(2600);ev("render()");snap(nm('winner'),2500)
    if 'deep' in sys.argv:
        bad={}
        pg.add_style_tag(content='*,*::before,*::after{animation:none!important;transition:none!important}')
        ev("S.state=Object.assign({},st0(),{status:'board',fin:0});")
        for r in range(6):
            ev(f"H.intro({r});H.toRules()");N=pg.evaluate("phases(getRound(st0().r))")
            for i in range(N):
                ev(f"H.openQ({i});if(st0().status==='write'){{const q=curQ();['p0','p2'].forEach((p,k)=>store.set('answers/'+p,{{e:1,a:{{[q.id]:{{fib:['A very long and very unlikely answer about a goose','Another long one, with a sprout in it'][k]}}}}}}));H.mix()}}else if(st0().status==='ready')H.draw();setState({{openAt:now()-1,endsAt:now()+9000,frozen:{{p2:['p0','p3']}},cur:Object.assign({{}},st0().cur,{{gold:true}})}})")
                for st in('open','reveal'):
                    if st=='reveal': ev(ANS+"H.close();H.reveal()")
                    o=pg.evaluate("()=>{render();const m=document.querySelector('.qmain'),r=m.getBoundingClientRect(),s=document.querySelector('.sheet').getBoundingClientRect();let k=0;[...m.children].forEach(c=>{const q=c.getBoundingClientRect();k=Math.max(k,r.top-q.top,q.bottom-r.bottom)});const l=document.querySelector('.sheet').lastElementChild.getBoundingClientRect();return Math.round(Math.max(k,l.bottom-s.bottom))}")
                    if o>4:
                        key=f'{r}-{i}-{st}';bad[key]=o
                        if o>=max(bad.values()): pg.screenshot(path=out+'/worst.png')
        print('DEEP',bad)
    json.dump(log,open(out+'/log.json','w'),indent=1,ensure_ascii=False);print(len(log),'screens',err[:5])
finally: sv.kill()
