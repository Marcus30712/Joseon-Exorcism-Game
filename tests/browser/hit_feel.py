"""v23.18 타격감: 일곱 퇴마사의 타격과 막 보스 열다섯·엘리트의 마무리를 실제 화면에서 본다.
사용: python3 tests/browser/hit_feel.py [게임.html] [그림 둘 곳] [글꼴 도우미 폴더]"""
import sys, pathlib, base64
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
GAME = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').resolve()
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
REAL = None
if len(sys.argv) > 3: sys.path.insert(0, sys.argv[3]); import realfont; REAL = realfont.real
if OUT: OUT.mkdir(parents=True, exist_ok=True)
fails = []; n = 0
def ok(c, m):
    global n
    n += 1
    if not c: fails.append(m)
HELP = """()=>{
 window.T0=performance.now();last=T0;window.go=k=>{for(let i=0;i<k;i++){T0+=1000/60;if(G){G.P.hp=G.P.maxHp;G.queue.length=0;}frame(T0);if(modal&&modal!=='title'){show(null)}}};
 window.begin=(cid,st,seed)=>{fullOn=()=>true;meta.set.story='off';meta.set.feel='full';meta.set.shake=meta.set.flash=meta.set.nums=true;meta.set.gore='on';meta.set.vol=0;newGame(cid,[],0,'normal','normal',seed||4);show(null);G.stage=st;G.st=20;G.queue.length=0;G.enemies.length=0;feReset();};
 window.px=()=>{const g=document.createElement('canvas');g.width=buf.width;g.height=buf.height;const q=g.getContext('2d');q.drawImage(buf,0,0);const d=q.getImageData(0,0,g.width,g.height).data,m={};for(let i=0;i<d.length;i+=16){const k=(d[i]>>5)+','+(d[i+1]>>5)+','+(d[i+2]>>5);m[k]=(m[k]||0)+1}return Object.values(m).sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b,0)/(d.length/16)};
 window.solid=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>200)n++;return n/(d.length/4)};
}"""
with sync_playwright() as p:
    br = p.chromium.launch()
    for name, w, h in (('phone', 390, 844), ('pc', 1280, 800)):
        cx = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
        if REAL: REAL(cx)
        cx.add_init_script('window.requestAnimationFrame=()=>0')
        pg = cx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: 'frame error' in m.text and errs.append(m.text))
        pg.goto(GAME.as_uri() + '?seed=4'); pg.wait_for_timeout(700)
        pg.add_style_tag(content='#ach,#toast{display:none!important}'); pg.evaluate(HELP)
        shot = lambda k: OUT and pg.screenshot(path=str(OUT / f'{name}_{k}.png'))
        # ① 일곱 퇴마사: 맞는 순간
        for cid in ('seonbi', 'uiwon', 'mudang', 'jangsu', 'gisaeng', 'sangin', 'baekjeong'):
            r = pg.evaluate("""cid=>{begin(cid,0);G.P.crit=.3;G.weapons[0].lv=5;for(let i=0;i<16;i++){const a=i/16*6.28,e=spawnEnemy(curStg().early[i%2],G.P.x+Math.cos(a)*(24+i%3*9),G.P.y+Math.sin(a)*(20+i%3*7));e.hp=e.maxHp=400}
              let best=0,k=0,st=0;const E=G.enemies.slice(),X=E.map((e,i)=>{const a=i/16*6.28,r=26+i%4*4;return [G.P.x+Math.cos(a)*r,G.P.y+Math.sin(a)*r]});
              for(;k<420;k++){E.forEach((e,i)=>{e.x=X[i][0];e.y=X[i][1]});go(1);st=Math.max(st,FE.stop);if(FE.spark.length>=9&&G.enemies.some(e=>e.fe))break}return [k,FE.spark.length,G.enemies.filter(e=>e.fe).length,st]}""", cid)
            ok(r[0] < 420 and r[1] >= 9 and r[2] > 0, f'{name} {cid} 타격이 보이지 않음 {r}')
            shot('hit_' + cid)
        # ② 막 보스 열다섯
        for st in range(15) if name == 'phone' else (0, 4, 12):
            a = pg.evaluate("""st=>{begin('jangsu',st);spawnBoss(curStg().boss,false);const e=G.boss;e.x=G.P.x+34;e.y=G.P.y-6;go(3);e.inv=e.hidden=false;e.pn=(BOSS[e.kind]||{}).p3?2:e.pn;go(1);e.x=G.P.x+34;e.y=G.P.y-6;kill(e);go(1);const h=FE.half[0];return [e.kind,!!(h&&h.img),h&&h.img?solid(h.img):0,FE.bw>0,px()]}""", st)
            ok(a[1] and a[2] > 0.03, f'{name} {st + 1}막 {a[0]} 몸을 찍지 못함 {a}')
            ok(a[3] and a[4] > 0.9, f'{name} {st + 1}막 {a[0]} 흑백 장면이 두 빛깔이 아님 {a}')
            shot(f'boss{st + 1:02d}_1')
            pg.evaluate("()=>go(6)"); shot(f'boss{st + 1:02d}_2')
            pg.evaluate("()=>go(26)"); shot(f'boss{st + 1:02d}_3')
            z = pg.evaluate("()=>{const f0=px();go(110);return [FE.half.length,FE.bw,FE.zoom,FE.stamp,FE.slow,f0,G.fallen.filter(q=>q.fe&&q.fe.on).length]}")
            ok(z[0] == 0 and not z[1] and not z[2] and not z[3] and not z[4] and z[5] < 0.9 and z[6] == 0, f'{name} {st + 1}막 마무리가 끝나지 않음 {z}')
        # ③ 엘리트
        for st in (0, 6, 11):
            a = pg.evaluate("""st=>{begin('jangsu',st);const e=spawnEnemy(STAGES[st].elite,G.P.x+34,G.P.y);e.elite=true;go(2);e.hidden=e.inv=false;e.x=G.P.x+34;e.y=G.P.y;let n=0;while(!e.dead&&n++<4){e.hp=1;hurt(e,99,30,G.P.x,G.P.y)}go(7);const h=FE.half[0];return [e.kind,e.dead,!!(h&&h.img),h&&h.img?solid(h.img):0,FE.wave.length]}""", st)
            ok(a[1] and a[2] and a[3] > 0.01 and a[4] > 0, f'{name} 엘리트 {a}')
            shot(f'elite{st + 1}')
        # ④ 설정: 끔은 예전 그림
        r = pg.evaluate("()=>{begin('jangsu',0);meta.set.feel='off';const e=spawnEnemy(curStg().early[0],G.P.x+20,G.P.y);e.hp=1e5;go(90);return [!!e.fe,FE.spark.length,G.fx.some(f=>f.fe)]}")
        ok(not r[0] and not r[1] and not r[2], f'{name} 끔 {r}')
        pg.evaluate("()=>{G=null;meta.set.feel='soft';openSettings('title')}"); pg.evaluate("()=>document.querySelector('#tab-base').click()"); pg.wait_for_timeout(300)
        v = pg.evaluate("()=>{const e=document.querySelector('#setFeel'),t=e.closest('.srow').getBoundingClientRect(),r=[...e.closest('.srow').children].pop().getBoundingClientRect();return [r.width>40,r.right<=innerWidth,t.height<90,e.value==='soft',document.documentElement.scrollWidth<=innerWidth]}")
        ok(all(v), f'{name} 설정 줄 {v}'); shot('settings')
        ok(not errs, f'{name} 오류 {errs[:3]}')
        cx.close()
    br.close()
print(f'FAIL {len(fails)}/{n}\n' + '\n'.join(fails) if fails else f'PASS hit_feel {n}가지'); sys.exit(bool(fails))
