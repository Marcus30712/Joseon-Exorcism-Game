"""v23.19 주막 다섯 가지: 나올 수 있는 서른여섯 짝 × 정표 있음·없음이 휴대폰 한 장에 「길 떠나기」까지 들어가는가. 실제로 눌러 사고 떠난다.
사용: python3 tests/browser/tavern_fit.py [게임.html] [그림 둘 곳] [글꼴 도우미 폴더]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
GAME = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').resolve()
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
REAL = None
if len(sys.argv) > 3: sys.path.insert(0, sys.argv[3]); import realfont; REAL = realfont.real
if OUT: OUT.mkdir(parents=True, exist_ok=True)
SIZES = [(430, 932), (402, 874), (390, 844), (390, 664), (375, 667), (360, 640), (320, 568), (844, 390), (568, 320), (768, 1024), (1280, 720)]
SCROLL_OK = {(320, 568), (844, 390), (568, 320)}   # 아주 작은 화면과 눕힌 화면은 내려도 된다
OPEN = """()=>{fullOn=()=>true;meta.set.story='off';newGame('gisaeng',[],0,'normal','normal',4);show(null);G.queue.length=0;for(const id of ['hwando','bujeok'])if(WD[id])addWeapon(id);for(const id of Object.keys(PD).slice(0,3))G.passives[id]=2;recompute();G.coins=100;G.kills=1630;modal=null;openTavern();}"""
FIT = """()=>{const o=document.querySelector('#overlay'),bad=[];let worst=0,n=0;const A=TAV_SLOT.map(s=>s.ids),P=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)P.push([A[1][i],A[1][j]]);
 for(const ks of [0,1]){meta.hub.aff=ks?{jumo:1}:{};G.ks=ks?NPCS.jumo.ks.id:null;for(const st of [0,8]){G.stage=st;openTavern();for(const a of A[0])for(const p of P)for(const c of A[2]){G.tavShow=['gukbap',a,...p,c];renderTavern();n++;
  const r=document.querySelector('#tavGo').getBoundingClientRect(),over=Math.max(o.scrollHeight-o.clientHeight,r.bottom-innerHeight),it=[...document.querySelectorAll('#tavList .it')];worst=Math.max(worst,over);
  if(it.length!==5+ks)bad.push('줄 수 '+it.length);if(o.scrollWidth>innerWidth)bad.push('옆으로 넘침');
  for(const e of it){const b=e.querySelector('button').getBoundingClientRect(),q=e.getBoundingClientRect();if(b.height<43.5||b.right>q.right+1||b.bottom>q.bottom+1)bad.push('단추 '+b.height+' '+(b.right-q.right)+' '+(b.bottom-q.bottom));for(const t of e.querySelectorAll('b,p')){const u=t.getBoundingClientRect();if(u.bottom>q.bottom+1||t.scrollWidth>t.clientWidth+1&&t.tagName==='P')bad.push('글 '+t.textContent)}}}}}
 return [n,Math.round(worst),[...new Set(bad)].slice(0,4)]}"""
fails = []; n = 0
with sync_playwright() as p:
    br = p.chromium.launch()
    for w, h in SIZES:
        for lang in ('ko', 'zh'):
            cx = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, has_touch=True, locale='ko-KR' if lang == 'ko' else 'zh-CN')
            if REAL: REAL(cx)
            pg = cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(GAME.as_uri() + '?seed=4'); pg.wait_for_timeout(500)
            pg.add_style_tag(content='#ach,#toast{display:none!important}')
            if pg.evaluate('()=>LANG') != lang: fails.append(f'{w}×{h} 언어 {lang}가 아님')
            pg.evaluate(OPEN); r = pg.evaluate(FIT); n += r[0]
            if r[1] > 0: print(f'{lang} {w}×{h} 넘침 {r[1]}')
            if r[1] > 0 and (w, h) not in SCROLL_OK: fails.append(f'{lang} {w}×{h} 한 장에 안 들어감 +{r[1]}')
            if r[2]: fails.append(f'{lang} {w}×{h} {r[2]}')
            # 실제로 누르기: 국밥 → 값이 오르고 물건은 그대로 → 길 떠나기
            pg.evaluate("()=>{meta.hub.aff={};G.ks=null;G.stage=0;G.coins=100;G.P.hp=10;openTavern()}"); pg.wait_for_timeout(900)
            if OUT and w in (390, 360, 844, 1280): pg.screenshot(path=str(OUT / f'{lang}_{w}x{h}.png'))
            a = pg.evaluate('()=>G.tavShow.join()'); pg.tap('#tav-gukbap')
            b = pg.evaluate('()=>[G.tavShow.join(),G.coins,G.P.hp>10]')
            if b != [a, 88, True]: fails.append(f'{lang} {w}×{h} 사기 {a} {b}')
            pg.tap('#tavGo'); pg.wait_for_timeout(200)
            if pg.evaluate('()=>modal') == 'tavern': fails.append(f'{lang} {w}×{h} 떠나지 못함')
            if errs: fails.append(f'{lang} {w}×{h} 오류 {errs[:2]}')
            cx.close()
    br.close()
print(f'FAIL tavern_fit {len(fails)}\n' + '\n'.join(fails) if fails else f'PASS tavern_fit (주막 {n}판 · 누르기 {len(SIZES) * 2}번)'); sys.exit(bool(fails))
