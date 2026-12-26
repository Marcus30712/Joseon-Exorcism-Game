"""퇴마사 공격 모션 화면 시험(v23.0, Playwright)
사용: python3 tests/browser/hero_swing.py [게임.html]
1) 동작 열 가지 × 오른쪽·왼쪽 × PC(1280×720)·휴대폰(390×844): 모션이 나올 때 화면이 도트 30칸 넘게 달라지고, 다섯 순간이 서로 다름
2) 절약 모드에서도 팔과 물건이 보임 · 크기 「2배」에서도 그려짐
3) 실제로 싸우는 10초 동안(직업 일곱) 화면 오류 0, 모션이 나옴
4) 커진 그림이 든 창(고르기·전직 두 갈래·6차·상태·도움말)이 폭 360px에서 가로로 넘치지 않고, 고르기 카드의 낙관(v23.9 왼쪽 아래)이 퇴마사를 거의 가리지 않음
다섯 순간씩 찍은 모음 그림을 tests/browser/out/hero_swing/ 에 남긴다"""
import sys, pathlib, base64
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
game = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / 'index.html'
OUT = ROOT / 'tests' / 'browser' / 'out' / 'hero_swing'; OUT.mkdir(parents=True, exist_ok=True)
# 동작마다 대표 무기 하나(직업, 무기)
REP = {'swing': ('jangsu', 'hwando'), 'thrust': ('baekjeong', 'galgori'), 'shoot': ('jangsu', 'singijeon'), 'throw': ('uiwon', 'chim'), 'spin': ('jangsu', 'pyeongon'),
       'up': ('mudang', 'bujeok'), 'push': ('jangsu', 'deungpae'), 'draw': ('jangsu', 'hwasal'), 'play': ('gisaeng', 'gayageum'), 'kick': ('sangin', 'jegi')}
MOVE = """([m,c,id,s,opt])=>{meta.set.ent=opt.ent||1;entOff=false;meta.set.perf=opt.low?'low':'high';applyPerf();resize();
 newGame(c,'gilil',0,'normal','normal');G.queue.length=0;show(null);G.enemies.length=0;G.spirits.length=0;G.P.iframe=0;G.time=.1;G.P.face=s;G.P.moving=false;
 const k=S*DPR,w=Math.round(76*k),h=Math.round(70*k),X=Math.round(W*k/2-38*k),Y=Math.round(H*k/2-52*k);
 /* 같은 장면을 두 번 그려 한 점도 다르지 않은지(모션 말고 다른 것이 움직이지 않는지) 먼저 본다 */
 const grab=()=>{let z=7;const r0=Math.random;Math.random=()=>{z=(z*16807)%2147483647;return z/2147483647;};G.parts&&(G.parts.length=0);render();Math.random=r0;return ctx.getImageData(X,Y,w,h);};
 const dif=(a,c)=>{let n=0;for(let i=0;i<a.data.length;i+=4)if(a.data[i]!==c.data[i]||a.data[i+1]!==c.data[i+1]||a.data[i+2]!==c.data[i+2])n++;return n/(k*k);};
 const sheet=document.createElement('canvas');sheet.width=w*5;sheet.height=h;const x=sheet.getContext('2d');
 G.hm=null;let rest=grab(),same=1;for(let i=0;i<60&&same;i++){const q=grab();same=dif(rest,q);rest=q;}/* 바닥 조각은 처음 몇 장면에 걸쳐 만들어지므로 멎을 때까지 */const pic=[];
 const t=HM_HIT[m];[.1,t*.6,t,t+.2,t+.4].forEach((p,i)=>{G.hm=null;heroMotion(id,...hmOf(id));G.hm.s=s;G.hm.t=G.hm.max*(1-p);const q=grab();pic.push(q);x.putImageData(q,i*w,0);});G.hm=null;
 return {m:hmOf(id)[0],same,moved:pic.map(q=>Math.round(dif(rest,q))),frames:new Set(pic.map(q=>q.data.join().length+':'+q.data.reduce((a,v,i)=>(a*31+v*(i%97))%1000003,7))).size,img:sheet.toDataURL('image/png')};}"""
FIGHT = """(c)=>{meta.set.perf='high';applyPerf();newGame(c,'gilil',0,'normal','normal');G.queue.length=0;show(null);G.P.hp=G.P.maxHp=1e9;let n=0;const kinds=new Set();
 for(let i=0;i<600;i++){G.P.hp=1e9;G.P.xp=0;if(modal){G.queue.length=0;show(null);}if(i===200)castUlt();update(1/60);if(G.hm){n++;kinds.add(G.hm.m+':'+G.hm.id);}if(i%4===0)render();}return [n,[...kinds]];}"""
OVER = "()=>[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&e.offsetParent!==null&&(r.right>innerWidth+1||r.left<-1);}).slice(0,4).map(e=>e.tagName+'.'+e.className)"
RUN = "newGame('%s','gilil',0,'normal','normal');G.queue.length=0;show(null);"
WINS = {'고르기': "()=>{G=null;show('title');}", '전직 두 갈래': "()=>{show(null);" + RUN % 'sangin' + "G.P.lvl=10;openAdv();}",
        '전직 6차': "()=>{show(null);" + RUN % 'jangsu' + "Object.assign(G.P,{branch:0,tier:5,lvl:60});openAdv();}",
        '상태': "()=>{show(null);" + RUN % 'mudang' + "Object.assign(G.P,{branch:1,tier:3,lvl:35});openStatus();}", '도움말': "()=>{show(null);openHelp('title');helpTab='class';renderHelp();}"}
SEAL = """async()=>{const o=[],u0=meta.unl;meta.unl=Object.keys(CHARS).map(c=>'char:'+c);
 for(const id in CHARS){pickFace(id);const im=document.querySelector('#charCard img'),s=document.querySelector('#charCard .seal');await im.decode();const p=im.getBoundingClientRect(),q=s.getBoundingClientRect(),k=im.naturalWidth/p.width,c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);
  const d=x.getImageData(0,0,c.width,c.height).data;let all=0,hid=0;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){if(d[(j*c.width+i)*4+3]<128)continue;all++;const X=p.left+i/k,Y=p.top+j/k;if(X>=q.left&&X<q.right&&Y>=q.top&&Y<q.bottom)hid++;}
  const t=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);if(t!==s||s.textContent!==CHARS[id].seal||hid/all>.04)o.push(CHARS[id].name+' '+(hid/all*100).toFixed(1)+'%'+(t===s?'':' 덮임'));}
 meta.unl=u0;return o;}"""
fails = []; errs = []
with sync_playwright() as p:
    br = p.chromium.launch()
    for vname, vopt in (('pc', dict(viewport={'width': 1280, 'height': 720})), ('phone', dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2))):
        ctx = br.new_context(**vopt); ctx.add_init_script('window.requestAnimationFrame=()=>0;'); ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto('file://' + str(game)); pg.wait_for_timeout(400)
        for m, (c, wid) in REP.items():
            for s in (1, -1):
                r = pg.evaluate(MOVE, [m, c, wid, s, {}]); at = f'{vname} {m} {"오른쪽" if s > 0 else "왼쪽"}'
                (OUT / f'{vname}_{m}_{"R" if s > 0 else "L"}.png').write_bytes(base64.b64decode(r['img'].split(',')[1]))
                if r['m'] != m: fails.append(f'{at}: {wid}의 동작이 {r["m"]}')
                if r['same']: fails.append(f'{at}: 가만히 있어도 화면이 달라짐 {r["same"]}')
                need = 8 if m == 'push' else 30   # 밀치기는 몸만 앞으로 나감
                if min(r['moved'][1:4]) < need: fails.append(f'{at}: 화면이 거의 그대로 {r["moved"]}')
                if r['frames'] < (3 if m == 'push' else 5): fails.append(f'{at}: 순간 다섯이 서로 다르지 않음 {r["frames"]}')
        for name, opt in (('절약 모드', {'low': 1}), ('크기 2배', {'ent': 2})):
            r = pg.evaluate(MOVE, ['swing', 'jangsu', 'hwando', 1, opt])
            if min(r['moved'][1:4]) < 30: fails.append(f'{vname} {name}: 모션이 보이지 않음 {r["moved"]}')
        pg.evaluate("()=>{meta.set.ent=1;resize();}")
        for c in ('seonbi', 'uiwon', 'mudang', 'jangsu', 'gisaeng', 'sangin', 'baekjeong'):
            n, kinds = pg.evaluate(FIGHT, c)
            if n < 60 or not any(k.endswith(':ult') for k in kinds): fails.append(f'{vname} {c}: 10초 싸우는 동안 모션 {n}장면 {kinds}')
        ctx.close()
    ctx = br.new_context(viewport={'width': 360, 'height': 740}, is_mobile=True, has_touch=True, device_scale_factor=2); ctx.add_init_script('window.requestAnimationFrame=()=>0;'); ctx.route('**/fonts.g*/**', lambda r: r.abort())
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto('file://' + str(game)); pg.wait_for_timeout(400)
    for name, js in WINS.items():
        pg.evaluate(js); pg.wait_for_timeout(150); o = pg.evaluate(OVER)
        if o: fails.append(f'폭 360 {name}: 넘침 {o}')
        if name == '고르기' and (k := pg.evaluate(SEAL)): fails.append(f'폭 360 고르기: 낙관이 그림을 가린 카드 {k}')
    ctx.close(); br.close()
if errs: fails.append('화면 오류 ' + '; '.join(errs[:3]))
if fails: print(f'FAIL hero_swing ({len(fails)})\n  ' + '\n  '.join(fails[:20])); sys.exit(1)
print('PASS hero_swing (동작 열 가지 × 좌우 × PC·휴대폰 · 절약 모드 · 2배 · 일곱 직업 10초 · 폭 360 창 다섯 넘침 0 · 화면 오류 0)')
