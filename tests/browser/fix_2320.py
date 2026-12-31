"""v23.20 전체 검수에서 찾은 화면 고장 (Playwright)
사용: python3 tests/browser/fix_2320.py [게임.html] [캡처 폴더] [글꼴 도우미 realfont.py가 있는 곳]
 1) 막 이름: 좁은 휴대폰에서도 낱말 가운데에서 끊기지 않음(폭 다섯 × 열다섯 막 × 두 언어는 넘침만)
 2) 쌍신 축복: 정지 화면의 칸에서 두 글자가 다 보임. 칸의 레벨 숫자에 어두운 테두리(금색 바탕에서도 읽힘)
 3) 방향 표시: 성황당·괴이·도깨비의 표지와 말이 위쪽 정보창 · 오른쪽 아래 단추 · 퇴마사 · 서로를 덮지 않음. 작은 세모는 정보창과 퇴마사를 덮지 않음
    눕힌 휴대폰은 위아래가 좁아, 빈자리가 없으면 표지와 세모가 보스 막대와 무기 칸의 아래쪽에는 걸쳐도 된다(숫자와 퇴마사는 안 됨)
 4) 본부 맨 아래에서 연 기록관, 눕힌 휴대폰에서 돌아온 시작 화면이 맨 위부터
 5) 정지 화면의 글자 아이콘: 실제로 칠해진 글자와 바탕의 밝기 대비가 3 이상
 6) 설화만 해 본 퇴마사가 있어도 기록관 「퇴마사별」이 열림(실제로 눌러서)"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
GAME = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').resolve()
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
real = None
if len(sys.argv) > 3: sys.path.insert(0, sys.argv[3]); import realfont; real = realfont.real
if OUT: OUT.mkdir(parents=True, exist_ok=True)
fails = []
def ok(c, m):
    if not c: fails.append(m)
def page(br, w, h, loc='ko-KR'):
    t = w < 800 or h < 500
    c = br.new_context(locale=loc, viewport={'width': w, 'height': h}, is_mobile=t, has_touch=t, device_scale_factor=2 if t else 1, service_workers='block')
    if real: real(c)
    else: c.route('**/fonts.g*/**', lambda r: r.abort())
    g = c.new_page(); g.errs = []; g.on('pageerror', lambda e: g.errs.append(str(e)[:200]))
    g.goto(GAME.as_uri()); g.wait_for_function("()=>typeof modal!=='undefined'&&modal==='title'"); g.evaluate('()=>document.fonts.ready.then(()=>1)')
    g.evaluate("()=>{window.requestAnimationFrame=()=>0;const s=document.createElement('style');s.textContent='#ach,#task,#toast{display:none!important}';document.head.append(s)}")
    return c, g
# 무기·보패·축복이 다 찬 사람
FULL = """([cid,br,stage])=>{FULL_LOADED=FULL_HASH;meta.set.story='off';newGame(cid,[],0,'normal','normal',5);G.queue.length=0;show(null);const P=G.P;P.lvl=78;P.branch=br;
 for(let i=0;i<6;i++){P.tier=i+1;addWeapon(CHARS[cid].branches[br].tiers[i].skill)}
 for(const id of Object.keys(WD).filter(k=>WD[k].type==='w'&&!WD[k].fuse&&jobOk(WD[k])).slice(0,3))addWeapon(id);
 for(const id of Object.keys(PD).filter(k=>jobOk(PD[k])).slice(0,4))G.passives[id]=3;for(const id in BLESS){G.bless[id]=1;G.blessOrder.push(id)}for(const id in DUO)G.duo[id]=1;
 recompute();refreshSlots();G.north=stage>9;if(stage){G.stage=stage-1;nextStage();G.queue.length=0;show(null)}G.shrineN=9;G.kills=1234;G.coins=567;hud()}"""
CUT = """()=>{hud();const e=document.querySelector('#stageName'),t=e.firstChild,s=t.nodeValue,g=document.createRange();let y0=null,cut='';
 for(let k=0;k<s.length;k++){g.setStart(t,k);g.setEnd(t,k+1);const q=g.getClientRects()[0];if(!q||q.width<1)continue;if(y0!==null&&q.top>y0+4&&s[k-1]!==' '&&s[k]!==' ')cut=s.slice(0,k)+'/'+s.slice(k);y0=q.top}
 const r=e.getBoundingClientRect();return [cut,r.left<-1||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1]}"""
HUD = """()=>['.xpbar','#slots','.hudrow .center','#stats','#bossbar','#hudbtns'].map(s=>[s,document.querySelector(s)]).filter(x=>x[1]&&x[1].getBoundingClientRect().height).map(([s,e])=>{const r=e.getBoundingClientRect();return [s,r.left,r.top,r.right,r.bottom]})"""
# 표지 하나 또는 셋을 화면 밖 a쪽으로 보내고 그린다. 표지와 말의 자리, 퇴마사의 자리(화면 점)를 돌려준다
SIGN = """([a,say,many])=>{const P=G.P,at=(k,d)=>{const o={x:P.x+Math.cos(a+d)*900,y:P.y+Math.sin(a+d)*900,prog:0,need:3,t:0,life:45,id:'flip'};if(say)o.edgeSay={txt:'퇴마사 나리, 여기요!',t:99};return o};
 G.shrine=at('shrine',0);if(many){G.anom=at('anom',.25);G.dk=at('dk',-.25)}G.say=null;render();blit();drawGuideUI();const L=GUIR.filter(q=>q.t==='e'||q.t==='s').map(q=>[q.t+' '+q.k,q.x/DPR,q.y/DPR,(q.x+q.w)/DPR,(q.y+q.h)/DPR]);G.shrine=G.anom=G.dk=null;
 const x=(P.x-RCX)*S,y=(P.y-RCY)*S,k=heroK()*S;return [L,[x-12*k,y-30*k,x+12*k,y]]}"""
# 작은 세모: 빈 판에 자홍으로 그려 점의 자리를 읽는다
TRI = """a=>{b.clearRect(0,0,W,H);edgeArrow(W/2+Math.cos(a)*900,H/2+Math.sin(a)*900,0,0,'#ff00ff');const d=b.getImageData(0,0,W,H).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i]>200&&d[i+1]<60&&d[i+2]>200){x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1)}}return x1<0?null:[x0*S,y0*S,x1*S,y1*S]}"""
def hit(a, b, m=0): return a[0] < b[2] - m and a[2] > b[0] + m and a[1] < b[3] - m and a[3] > b[1] + m
LUM = """()=>{const L=c=>{const m=c.match(/[\\d.]+/g).map(Number);return m.slice(0,3).reduce((a,v,i)=>{v/=255;return a+[.2126,.7152,.0722][i]*(v>.03928?((v+.055)/1.055)**2.4:v/12.92)},.05)};
 return [...document.querySelectorAll('#pause .si,#pause .seal')].filter(e=>e.textContent.trim()).map(e=>{const s=getComputedStyle(e),a=L(s.color),b=L(s.backgroundColor);return [e.textContent,Math.max(a,b)/Math.min(a,b)]}).filter(x=>x[1]<3).map(x=>x[0]+' '+x[1].toFixed(2))}"""
DUO = """q=>[...document.querySelectorAll(q+' .slot.duo')].map(s=>{const e=s.querySelector('.si'),g=document.createRange();g.selectNodeContents(e);const R=[...g.getClientRects()].filter(r=>r.width>1),b=s.getBoundingClientRect(),i=e.getBoundingClientRect();
 return [e.textContent,R.length===1&&R[0].left>=b.left-.5&&R[0].right<=b.right+.5&&e.scrollHeight<=e.clientHeight+3&&Math.abs(i.left+i.right-b.left-b.right)<2.1&&Math.abs(i.top+i.bottom-b.top-b.bottom)<2.1&&i.width>b.width*.7]})"""
NUM = """()=>{const L=[...document.querySelectorAll('#pause .slot b,#slots .slot b')],dark=c=>c.match(/\\d+/g).slice(0,3).every(v=>v<40),bad=L.filter(e=>{const T=getComputedStyle(e).textShadow.match(/rgba?\\([^)]*\\)( -?[\\d.]+px)+/g)||[];
 return !['1px 0px','-1px 0px','0px 1px','0px -1px'].every(o=>T.some(t=>dark(t.split(')')[0])&&t.split(') ')[1].startsWith(o)))});return [L.length,bad.length]}"""
TOP = "()=>[modal,Math.round(document.querySelector('#overlay').scrollTop)]"
LOW = "()=>document.querySelector('#overlay').scrollTo(0,99999)"
n = 0
with sync_playwright() as p:
    br = p.chromium.launch()
    # 1) 막 이름
    for loc in ('ko-KR', 'zh-CN'):
        for w, h in ((320, 568), (360, 640), (390, 844), (402, 874), (430, 932)):
            c, g = page(br, w, h, loc)
            for st in range(15):
                g.evaluate(FULL, ['mudang', 0, st]); cut, over = g.evaluate(CUT); n += 1
                if loc == 'ko-KR': ok(not cut, f'{w}×{h} 막 이름이 낱말 가운데에서 끊김: {cut}')
                ok(not over, f'{loc} {w}×{h} 제{st + 1}막 이름이 넘침')
            ok(not g.errs, f'{loc} {w}: {g.errs[:2]}'); c.close()
    # 2) · 5) 정지 화면의 칸
    for w, h in ((390, 844), (1280, 720)):
        c, g = page(br, w, h)
        for cid in ('seonbi', 'uiwon', 'mudang', 'jangsu', 'gisaeng', 'sangin', 'baekjeong'):
            for b in (0, 1):
                g.evaluate(FULL, [cid, b, 0]); g.evaluate('()=>openPause()'); n += 1
                for q in ('#pause', '#slots'): d = g.evaluate(DUO, q); ok(len(d) == 8 and all(x[1] for x in d), f'{w} {cid} {q} 쌍신 칸의 글자가 잘리거나 치우침: {[x[0] for x in d if not x[1]]}')
                m = g.evaluate(LUM); ok(not m, f'{w} {cid} {b} 묻히는 글자: {m}')
                m = g.evaluate(NUM); ok(m[0] > 20 and not m[1], f'{w} {cid} {b} 레벨 숫자에 테두리가 없음: {m}')
                if OUT and cid == 'mudang' and not b: g.wait_for_timeout(500); g.screenshot(path=str(OUT / f'pause_{w}.png'))
        ok(not g.errs, f'{w}: {g.errs[:2]}'); c.close()
    # 3) 방향 표시
    import math
    for w, h in ((360, 640), (390, 844), (844, 390), (667, 331), (1280, 720), (1920, 1080)):
        c, g = page(br, w, h); soft = ('#bossbar', '#slots') if h < 500 else ()
        for full in (0, 1):
            g.evaluate(FULL, ['mudang', 0, 12])
            if not full: g.evaluate("()=>{G.bless={};G.blessOrder=[];G.duo={};for(const id of Object.keys(BLESS).slice(0,3)){G.bless[id]=1;G.blessOrder.push(id)}recompute();refreshSlots();hud()}")
            for boss in (0, 1):
                if boss: g.evaluate("()=>{spawnBoss(STAGES[G.stage].boss,false);hud();const e=document.querySelector('#bossbar');e.hidden=false}")
                g.wait_for_timeout(300); box = g.evaluate(HUD); ok(len(box) == 5 + boss, f'{w}×{h} 정보창 {[x[0] for x in box]}'); said = 0; R = lambda q: [round(v) for v in q]
                for k in range(24):
                    a = k * math.pi / 12; at = f'{w}×{h}{" 칸 가득" if full else ""}{" 보스" if boss else ""} {round(math.degrees(a))}도'
                    for say, many in ((0, 0), (1, 0), (0, 1), (1, 1)):
                        L, hero = g.evaluate(SIGN, [a, say, many]); n += 1; said += say and not many and any(q[0][0] == 's' for q in L)
                        ok(sum(q[0][0] == 'e' for q in L) == (3 if many else 1), f'{at} 표지 {len(L)}')
                        for i, q in enumerate(L):
                            for r in box: ok((q[0][0] == 'e' and r[0] in soft) or not hit(q[1:], r[1:], 1), f'{at} 표지 {q[0]}가 {r[0]}을 덮음 {R(q[1:])} {R(r[1:])}')
                            ok(not hit(q[1:], hero, 1), f'{at} 표지 {q[0]}가 퇴마사를 덮음 {R(q[1:])} {R(hero)}')
                            ok(q[1] >= -1 and q[2] >= -1 and q[3] <= w + 1 and q[4] <= h + 1, f'{at} 표지 {q[0]}가 화면 밖')
                            for o in L[:i]: ok(not hit(q[1:], o[1:], 1), f'{at} 표지 {q[0]}와 {o[0]}가 포개짐')
                            if q[0][0] == 'e' and math.sin(a) < -.3 and not many and abs((q[1] + q[3]) / 2 - w / 2) < w * .29: ok(q[4] <= hero[1] + 1, f'{at} 위쪽 표지가 화면 가운데까지 내려옴 {R(q[1:])} {R(hero)}')
                    t = g.evaluate(TRI, a); ok(t, f'{at} 세모가 없음')
                    if t:
                        for r in box: ok(r[0] == '#hudbtns' or r[0] in soft or not hit(t, r[1:], 2), f'{at} 세모가 {r[0]}을 덮음 {R(t)} {R(r[1:])}')
                        ok(not hit(t, hero, 1), f'{at} 세모가 퇴마사를 덮음 {R(t)} {R(hero)}')
                ok(said >= 22, f'{w}×{h} 칸 {full} 보스 {boss}: 말이 나온 쪽 {said}/24')
                if OUT and not full: g.evaluate("()=>{const P=G.P;G.shrine={x:P.x+700,y:P.y-620,prog:0,need:3,edgeSay:{txt:'서낭님께 빌어 보시게',t:99}};render();blit();drawGuideUI();G.shrine=null}"); g.screenshot(path=str(OUT / f'sign_{w}x{h}_{boss}.png'))
        ok(not g.errs, f'{w}×{h}: {g.errs[:2]}'); c.close()
    # 4) 맨 위부터
    for w, h in ((390, 844), (844, 390), (360, 640)):
        c, g = page(br, w, h); g.evaluate('()=>openHub()'); g.wait_for_timeout(600); g.evaluate(LOW); g.locator('#hubArch').click(); g.wait_for_timeout(600)
        t = g.evaluate(TOP); ok(t == ['arch', 0], f'{w}×{h} 본부 맨 아래 → 기록관 {t}'); g.evaluate(LOW); g.locator('#archBack').click(); g.wait_for_timeout(600)
        t = g.evaluate(TOP); ok(t == ['hub', 0], f'{w}×{h} 기록관 → 본부 {t}'); g.evaluate(LOW); g.locator('#hubGo').click(); g.wait_for_timeout(600)
        t = g.evaluate(TOP); ok(t == ['title', 0], f'{w}×{h} 본부 → 시작 화면 {t}'); g.locator('#helpBtn').click(); g.wait_for_timeout(600); g.evaluate(LOW); g.locator('#helpBack').click(); g.wait_for_timeout(600)
        t = g.evaluate(TOP); ok(t == ['title', 0], f'{w}×{h} 도움말 → 시작 화면 {t}'); n += 4; ok(not g.errs, f'{w}×{h}: {g.errs[:2]}'); c.close()
    # 6) 기록관
    c, g = page(br, 390, 844)
    g.evaluate("""()=>{FULL_LOADED=FULL_HASH;meta.set.story='off';newGame('seonbi',[],0,'normal','normal',5);G.queue.length=0;show(null);G.kills=G.rs.kills=50;G.time=G.st=60;endGame(false);meta.tale.frag.jiha=3;taleStart('jiha');
      G.queue.length=0;show(null);G.kills=G.rs.kills=80;G.rs.dmg={hwando:4000};G.time+=60;G.st=60;endGame(false)}"""); g.wait_for_timeout(1000); g.evaluate('()=>openHub()'); g.wait_for_timeout(600)
    g.locator('#hubArch').click(); g.wait_for_timeout(600); g.locator('#tabCls').click(); g.wait_for_timeout(200); t = g.evaluate("()=>document.querySelector('#archBody').innerText"); n += 1
    ok('설화 출정만' in t and '장수' in t and not g.errs, f'「퇴마사별」 {t[:60]!r} {g.errs[:2]}')
    if OUT: g.evaluate("()=>{const e=[...document.querySelectorAll('#archBody .hcard')].find(e=>/설화 출정만/.test(e.textContent));if(e)e.scrollIntoView({block:'center'})}"); g.screenshot(path=str(OUT / 'arch.png'))
    c.close(); br.close()
print(('FAIL' if fails else 'PASS') + f' fix_2320 (막 이름 150 · 정지 화면 28 · 방향 표시 여섯 화면 × 칸 둘 × 보스 있고 없고 × 24쪽 · 맨 위부터 · 기록관, 모두 {n}번)')
for m in list(dict.fromkeys(fails))[:40]: print('  ' + m)
if len(set(fails)) > 40: print('  …', len(set(fails)) - 40, '개 더')
sys.exit(1 if fails else 0)
