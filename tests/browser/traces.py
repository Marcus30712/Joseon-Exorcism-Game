"""싸움터의 흔적(v23.4, Playwright): 쓰러진 요괴와 핏자국이 보이기만 하고 싸움을 가리지 않는지
사용: python3 tests/browser/traces.py [게임.html] [그림 폴더]
1. 열다섯 막 × PC·휴대폰 × 보통·진하게: 한자리에서 300마리를 쓰러뜨린 뒤(피는 땅에 쌓이고 몸은 90구) 끈 같은 순간과 견준다
   - 페이지 오류 0 · 켜면 정말 달라짐(화면의 0.5% 이상)
   - 몸 위에 놓은 요괴 탄이 둘레보다 밝은 정도가 끈 때의 80% 이상
   - 몸과 피 위에 놓은 경고 원의 붉은 테가 끈 때의 85% 이상
   - 흔적 때문에 경고와 비슷한 붉은색이 된 자리가 화면의 0.1% 이하
2. 요괴마다: 남은 몸이 산 그림의 칸 수의 40% 이상으로 정말 그려지고(물건은 6%), 남은 몸의 밝기가 산 요괴의 60% 이하, 물건은 70% 이하(원래 어두운 요괴의 몸은 산 요괴보다 밝지 않고 40 이하, 물건은 50 이하면 된다). 「진하게」의 부서진 몸은 뼈가 보이므로 70%
   「진하게」의 몸은 정말 벌어져 있다. 부서지지 않는 것은 두 단계의 그림이 같다
   숯이 된 몸은 더 어둡고, 옷에 묻은 피는 단계마다 늘고, 웅덩이는 번지며 커지고, 피는 퇴마사의 반대쪽에 놓인다(점을 직접 센다)
3. 설정 창에서 끔·진하게를 골라 저장되고 땅을 다시 굽는지, 「진하게」는 물어보며 아니라고 하면 되돌아가는지. 시작 화면의 안내가 한 줄로 보이고 끄면 사라지는지
4. 휴대폰 흉내(CPU 4배 느림)에서 흔적의 몫: 몸 90구와 젖은 피 16곳 3.5ms 이하 · 절약 모드 14구 1ms 이하 ·
   피가 쌓인 땅 조각 하나를 다시 굽기 15ms 이하 · 막 보스와 함께 300마리가 한꺼번에 스러지는 장면에서 가장 긴 몫 60ms 이하"""
import sys, pathlib, statistics
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from vfx_scene import INIT
ROOT = pathlib.Path(__file__).resolve().parents[2]
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').resolve()
out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
VIEW = {'pc': dict(viewport={'width': 1280, 'height': 720}), 'phone': dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)}
# 같은 씨앗의 판: 열 번에 걸쳐 300마리를 쓰러뜨린다(피는 마르며 땅에 새겨지고, 마지막 것은 아직 젖어 있다)
SCENE = """(o)=>{show(null);meta.set.vfx='on';meta.set.perf='high';meta.set.gore=o.gore||'on';meta.set.story=false;fullOn=()=>true;applyPerf();newGame('seonbi',null,0,'normal','normal',7+o.st);G.queue.length=0;show(null);G.stage=o.st;G.shrineN=9;G.midDone=G.swarmDone=true;const P=G.P;P.hp=P.maxHp=1e9;
 let s=7;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};P.x=o.x;P.y=o.y;const st=curStg(),K=[...st.early,...st.late];G.enemies.length=0;G.weapons.length=0;window.__t=100000;last=window.__t;
 const run=n=>{for(let i=0;i<n;i++){P.hp=1e9;P.xp=0;G.enemies.length=0;G.queue.length=0;G.spawnT=G.eliteT=G.potT=1e9;if(modal)show(null);P.x=o.x;P.y=o.y;frame(window.__t+=16);}};
 for(let k=0;k<300;k++){const i=(k*7)%300,a=i*2.399,d=34+Math.sqrt(i/300)*o.R;const e=spawnEnemy(K[i%K.length],P.x+Math.cos(a)*d*o.ax,P.y+Math.sin(a)*d*o.ay);e.elite=false;e.vx=Math.cos(i);kill(e);if(k%30===29)run(20);}
 G.gems.length=0;G.items.length=0;G.ebul.length=0;G.fx.length=0;run(26);
 G.enemies.length=0;G.fx.length=0;G.warns.length=0;G.ezones.length=0;G.projs.length=0;G.zones.length=0;P.iframe=0;P.hitT=0;P.x=o.x;P.y=o.y;return G.fallen.length;}"""
DRAW = """(o)=>{const P=G.P;meta.set.gore=o.gore;trReset();G.warns.length=0;G.ebul.length=0;
 for(let i=0;i<30;i++)render();
 const pts=[];const F=G.fallen.filter(q=>Math.hypot(q.x-P.x,q.y-P.y)<o.R);
 if(o.probe){for(let i=0;i<20;i++){const q=F[(i*7)%F.length];G.ebul.push({x:q.x,y:q.y,vx:0,vy:0,r:2,dmg:0,life:99,col:'#ff5a8a'});pts.push(['ebul',q.x,q.y]);}
  for(let i=0;i<6;i++){const a=i*1.05,x=P.x+Math.cos(a)*o.R*o.ax*0.62,y=P.y+Math.sin(a)*o.R*o.ay*0.62;warn({x,y,r:20,t:1,dmg:5,col:'#ff3a2a'});const r=zHitR(G.warns[G.warns.length-1]);for(let j=0;j<8;j++){const t=j*0.785;pts.push(['warn',x+Math.cos(t)*r,y+Math.sin(t)*r]);}}}
 render();const c=document.getElementById('game'),x=c.getContext('2d'),k=c.width/W,I=x.getImageData(0,0,c.width,c.height).data,w=c.width;
 const at=(X,Y)=>{const i=(Math.max(0,Math.min(c.height-1,Y))*w+Math.max(0,Math.min(w-1,X)))*4;return [I[i],I[i+1],I[i+2]];};const L=p=>0.2126*p[0]+0.7152*p[1]+0.0722*p[2];
 const res=pts.map(([kind,wx,wy])=>{const sx=Math.round((wx-RCX)*k),sy=Math.round((wy-RCY)*k);let hi=0,red=0;const ring=[];
  const r=Math.round((kind==='ebul'?2.5:3)*k),r2=Math.round(9*k);
  for(let y=-r2;y<=r2;y+=1)for(let X=-r2;X<=r2;X+=1){const p=at(sx+X,sy+y),d=Math.hypot(X,y);if(d<=r){hi=Math.max(hi,L(p));red=Math.max(red,p[0]-Math.max(p[1],p[2]));}else if(d>5.5*k)ring.push(L(p));}
  ring.sort((a,b)=>a-b);return [kind,hi-ring[ring.length>>1],red];});
 const N=w*c.height,small=new Uint8Array(Math.ceil(N/16)*3);let n=0;
 for(let i=0;i<N;i+=16){const j=i*4;small[n++]=I[j];small[n++]=I[j+1];small[n++]=I[j+2];}
 window['__'+o.key]=small;return res;}"""
DIFF = """()=>{const A=window.__on,B=window.__off;let ch=0,red=0;const n=A.length/3,D=(q,i)=>Math.hypot(q[i]-255,q[i+1]-58,q[i+2]-42);
 for(let i=0;i<A.length;i+=3){if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>14)ch++;if(D(A,i)<100&&D(B,i)>=100)red++;}return [ch/n,red/n];}"""
# 요괴마다 산 그림과 남은 그림의 평균 밝기(비지 않은 칸만)와 칸 수
FORMS = "const boss='bm'.includes(EN[k].c);if(lvOf(k)[0]==='none')continue;for(const pn of boss&&bigBoss(k)?BOSS_ART[k].map((_,i)=>i):[0]){const e={kind:k,spr:k,boss,pn,sc:1};"
DARK = """(lv)=>{const mean=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>40){s+=(0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2])*d[i+3]/255;n++;}return n?[s/n,n]:[0,0];};
 meta.set.gore=lv;meta.set.vfx='on';const R=[];for(const k in EN){""" + FORMS + """const [a,an]=mean(lvSrc(e).n),[c,cn]=mean(lvImg({e,flip:false}));R.push([EN[k].n+(pn?' '+(pn+1):''),a,c,LV_BODY.has(lvOf(k)[0]),cn/an]);}}return R;}"""
# 「진하게」: 부서진 몸에 정말 틈이 있는지, 짐승은 뼈가 드러나는지
TORN = """()=>{const R=[],img=(e,lv)=>{meta.set.gore=lv;return lvImg({e,flip:false});};
 const bone=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&Math.hypot(d[i]-203,d[i+1]-191,d[i+2]-159)<26)n++;return n;};
 for(const k in EN){""" + FORMS + """const a=img(e,'on'),c=img(e,'max');R.push([EN[k].n+(pn?' '+(pn+1):''),tnKind(e),a===c,c.width-a.width,bone(c)-bone(a)]);}}meta.set.gore='on';return R;}"""
# 그림의 점을 직접 센다: 숯, 옷, 웅덩이, 발자국, 피가 놓이는 쪽
PIXELS = """()=>{meta.set.gore='on';meta.set.vfx='on';LOW=false;const px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=(c,f)=>{const d=px(c);let k=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>40&&f(d[i],d[i+1],d[i+2]))k++;return k;},
  lum=c=>{const d=px(c);let s=0,k=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>40){s+=(0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2])*d[i+3]/255;k++;}return s/k;},R={};
  R.burn=['sikingyeon','heukho','dokkaebi','ieoin'].map(k=>{const e={kind:k,spr:k,boss:false,pn:0,sc:1};return [EN[k].n,lum(lvImg({e,flip:false})),lum(lvImg({e:{...e,burn:true},flip:false}))];});
  const H=heroFrames(playerLook()).stand,hue=['f','m'].map(k=>pxHex(blHue(TRB)[k])),red=(r,g,b2)=>hue.some(h=>Math.abs(h[0]-r)+Math.abs(h[1]-g)+Math.abs(h[2]-b2)<9);
  R.coat=[0,6,25,70].map(v=>{G.gory=v;const s=blHero(H);return [n(s.n,red),n(s.f,red)];});G.gory=0;
  R.pool=[0,1,2,3].map(z=>[0,1,2].map(st=>n(blPool(z,1,st,TRB),()=>1)));R.foot=[0,1].flatMap(v=>[0,1].map(d=>n(blPrint(v,d,TRB),()=>1)));
  const P=G.P,at=(dx,dy)=>{G.enemies.length=G.fallen.length=G.fresh.length=G.due.length=0;G.blood.clear();trReset();P.x=2000;P.y=2000;P.iframe=0;for(let i=0;i<24;i++)render();const c=cvs,x=c.getContext('2d'),A=x.getImageData(0,0,c.width,c.height).data;
   const e=spawnEnemy('sikingyeon',P.x+dx,P.y+dy,{novr:1});e.elite=false;kill(e);VFXS.debris.length=0;G.fx.length=0;G.gems.length=0;G.items.length=0;G.fallen.length=0;G.time+=0.6;render();const B=x.getImageData(0,0,c.width,c.height).data,k=c.width/W;let sx=0,sy=0,m=0;
   for(let i=0;i<A.length;i+=4)if(B[i]-A[i]>14&&B[i]-B[i+1]>30){const q=i/4;sx+=(q%c.width)/k+RCX-P.x-dx;sy+=Math.floor(q/c.width)/k+RCY-P.y-dy;m++;}G.time-=0.6;return [m,sx/m,sy/m];};
  /* v23.8 길가의 짐승이 달아나며 드러나는 사체의 붉은색이 섞이지 않게, 이 재기에서만 새와 짐승을 뺀다 */
  const live=scLive;scLive=()=>{};G.zones.length=0;G.weapons.length=0;R.side=[[60,0],[-60,0],[0,44],[0,-44]].map(d=>[...d,...at(...d)]);scLive=live;return R;}"""
fails, note = [], []
def page(br, view, **kw):
    ctx = br.new_context(locale='ko-KR', **{**VIEW[view], **kw}); ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort())
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + str(game)); pg.wait_for_timeout(300)
    return ctx, pg, errs
with sync_playwright() as p:
    br = p.chromium.launch()
    worst = {'ebul': 9, 'warn': 9}; seen = {'ebul': 0, 'warn': 0}; most = 0; cover = {}
    for view in ('pc', 'phone'):
        ctx, pg, errs = page(br, view)
        geo = dict(R=130, ax=1.25, ay=0.6) if view == 'pc' else dict(R=130, ax=1, ay=1.35)
        for st in range(15):
            o = {'st': st, 'x': 300 + st * 40, 'y': 200, **geo}
            for lv in ('on', 'max'):
                nm = f'{view} {st+1}막 {"보통" if lv == "on" else "진하게"}'
                n = pg.evaluate(SCENE, {**o, 'gore': lv})
                if n != 90: fails.append(f'{nm}: 남은 몸 {n}구')
                for key, gore in (('off', 'off'), ('on', lv)): pg.evaluate(DRAW, {**o, 'gore': gore, 'key': key, 'probe': False})
                ch, red = pg.evaluate(DIFF)
                if ch < 0.005: fails.append(f'{nm}: 켜도 달라진 자리가 {ch:.2%}뿐')
                if red > 0.001: fails.append(f'{nm}: 경고처럼 붉어진 자리 {red:.3%} > 0.1%')
                most = max(most, red); cover.setdefault((view, lv), []).append(ch)
                res = {key: pg.evaluate(DRAW, {**o, 'gore': gore, 'key': key, 'probe': True}) for key, gore in (('off', 'off'), ('on', lv))}
                for (kind, a, ra), (_, c, rc) in zip(res['off'], res['on']):
                    base, now, low, lim = (a, c, 8, 0.8) if kind == 'ebul' else (ra, rc, 20, 0.85)
                    if base <= low: continue # 화면 밖이거나 막대에 가린 자리
                    seen[kind] += 1; worst[kind] = min(worst[kind], now / base)
                    if now / base < lim: fails.append(f'{nm} {"요괴 탄" if kind == "ebul" else "경고 테"}: 끈 때의 {now / base:.0%}')
                if out:
                    out.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(out / f'traces_{view}_{st+1}_{lv}.png'))
        if errs: fails.append(f'{view} 페이지 오류: {errs[:2]}')
        if view == 'pc':
            for lv, lim in (('on', 0.6), ('max', 0.7)):
                rows = pg.evaluate(DARK, lv); bad = [f'{n} {a:.0f}→{c:.0f}' for n, a, c, body, _ in rows if c > a * (lim if body else 0.7) and c > (min(40, max(a, 24)) if body else 50)]
                if bad: fails.append(f'{lv}: 산 요괴만큼 밝음: ' + ', '.join(bad))
                empty = [f'{n} {k:.0%}' for n, _, _, body, k in rows if k < (0.4 if body else 0.06)]
                if empty: fails.append(f'{lv}: 남은 그림이 비었거나 너무 작음(산 그림의 칸 수에 견주어): ' + ', '.join(empty))
            note.append(f'남기는 것 {len(rows)}가지')
            T = pg.evaluate(TORN); n = 0
            for name, t, same, wide, bones in T:
                if not t and not same: fails.append(f'{name}: 부서지지 않는데 「진하게」의 그림이 다름')
                if t: n += 1
                if t and (same or wide < 6): fails.append(f'{name}: 부서지지 않음(너비 +{wide})')
                if t == 'flesh' and bones < 2: fails.append(f'{name}: 드러난 뼈 {bones}칸')
                if t and t != 'flesh' and bones > 0: fails.append(f'{name}: 뼈가 없어야 하는데 {bones}칸')
            note.append(f'부서지는 것 {n}가지')
            X = pg.evaluate(PIXELS)
            for name, a, c in X['burn']:
                if c > a * 0.7: fails.append(f'숯이 된 {name}이(가) 어둡지 않음 {a:.0f}→{c:.0f}')
            for side in (0, 1):
                q = [v[side] for v in X['coat']]
                if not (q[0] < 3 and q[0] + 4 < q[1] < q[2] < q[3]): fails.append(f'옷에 묻은 피의 점(단계 0~3): {q}')
            for z, q in enumerate(X['pool']):
                if not q[0] * 1.5 < q[1] < q[2] / 1.3: fails.append(f'크기 {z}의 웅덩이가 번지지 않음: {q}')
            if min(X['foot']) < 3: fails.append(f"발자국의 점 {X['foot']}")
            for dx, dy, m, mx, my in X['side']:
                if m < 60 or (dx and mx * dx <= 0) or (dy and my * dy <= 0) or abs(mx) > 40 or abs(my) > 40: fails.append(f'({dx},{dy})에서 쓰러진 피의 점 {m}개, 가운데가 쓰러진 자리에서 ({mx},{my})')
        else:
            # 설정 창에서 직접 고르기: 끔 → 사라짐, 진하게 → 물어보고 아니라고 하면 되돌아감, 그렇다고 하면 켜짐
            pg.evaluate("()=>{meta.set.gore='on';G=null;openSettings('title');}"); pg.wait_for_timeout(200); pg.click('#tab-view')
            pick = lambda v: pg.click(f'#setGore + .seg button[value="{v}"]')   # v23.9 나란한 단추
            lit = lambda: pg.evaluate("()=>[...document.querySelectorAll('#setGore + .seg button')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.value).join()")
            asked = []; yes = [False]
            pg.on('dialog', lambda d: (asked.append(d.message), d.accept() if yes[0] else d.dismiss()))
            see = lambda: pg.evaluate("()=>[meta.set.gore,document.getElementById('setGore').value,(JSON.parse(localStorage.getItem(SAVE_KEY))||{set:{}}).set.gore,VFXS.chunkSi]")
            pick('off'); got = see()
            if got != ['off', 'off', 'off', -1] or asked: fails.append(f'설정 창에서 끄기: {got} {asked}')
            pick('max'); got = see()
            if got[:3] != ['off', 'off', 'off'] or len(asked) != 1 or lit() != 'off': fails.append(f'「진하게」를 물었을 때 아니라고 함: {got} {asked}')
            yes[0] = True; pick('max'); got = see()
            if got != ['max', 'max', 'max', -1] or len(asked) != 2 or lit() != 'max': fails.append(f'「진하게」를 켬: {got} {asked}')
            box = "()=>{const r=document.getElementById('goreNote').getBoundingClientRect();return [r.width,r.height,r.left,r.right,r.top];}"
            pg.click('#setBack'); pg.wait_for_timeout(200); w, h, l, r, t = pg.evaluate(box)
            if not (w > 100 and 0 < h < 30 and l >= 0 and r <= 390 and t < 844): fails.append(f'시작 화면의 안내가 한 줄로 보이지 않음: 너비 {w:.0f} 높이 {h:.0f} 위 {t:.0f}')
            pg.evaluate("()=>openSettings('title')"); pg.click('#tab-view'); pick('off'); pg.click('#setBack'); pg.wait_for_timeout(200)
            if pg.evaluate(box)[1] != 0: fails.append('끈 뒤에도 시작 화면에 안내가 남음')
            pic = "g=>{meta.set.gore=g;helpTab='basic';openHelp('title');return [...document.querySelectorAll('#help .hrow')].find(x=>/시체와 핏자국/.test(x.textContent)).querySelector('img').src;}"
            if pg.evaluate(pic, 'on') == pg.evaluate(pic, 'off'): fails.append('끈 사람의 도움말에도 피 웅덩이 그림')
        ctx.close()
    br.close()
if seen['ebul'] < 900 or seen['warn'] < 1500: fails.append(f'잰 자리가 적음: {seen}')
# 성능: 화면 전체의 시간은 ±3ms씩 흔들려 흔적의 몫이 묻힌다. 흔적만 40번 그리고, 점 하나를 읽어 정말 칠해질 때까지 잰다(÷ 40, 아홉 번의 가운데값)
TIME = """()=>{const keep=G.fallen.map(q=>({...q,life:1e9})),wet=G.fresh.length,T=[];G.fallen=keep;b.getImageData(0,0,1,1);
 for(let r=0;r<9;r++){for(const q of G.fresh)q.t=G.time-0.6;const t=performance.now();for(let i=0;i<40;i++)drawFallen(RCX,RCY);b.getImageData(0,0,1,1);T.push((performance.now()-t)/40);}
 return [keep.length,T.sort((p,q)=>p-q)[4],wet];}"""
# 피가 가장 많이 쌓인 땅 조각을 다시 굽기(멀리 갔다 돌아옴). 점 하나를 읽어 정말 칠해질 때까지 잰다
REBAKE = """()=>{const k=[...G.blood.entries()].sort((a,b)=>b[1].big.length-a[1].big.length)[0][0],[si,ix,iy]=k.split(':').map(Number),T=[];for(let i=0;i<9;i++){VFXS.chunks.delete(k);const t=performance.now();vfxChunk(si,ix,iy).getContext('2d').getImageData(0,0,1,1);T.push(performance.now()-t);}return [T.sort((a,b)=>a-b)[4],G.blood.get(k).big.length];}"""
# 막 보스가 쓰러지며 300마리가 한꺼번에 스러진 뒤 90장면: 흔적이 한 장면에 쓰는 시간 가운데 가장 긴 것 [쓰러지는 순간, 그 뒤]
# 실제 싸움처럼 그 막의 졸개는 보스전 전에 이미 쓰러뜨려 보았다(그림이 만들어져 있음). 보스의 것은 모두 처음 만든다
BOSS = """(o)=>{let own=0,deep=0;for(const n of ['trFall','drawFallen','blBake','blHero','blObDots','bossWarm']){const f=window[n];window[n]=(...a)=>{if(deep)return f(...a);deep++;const t=performance.now();try{return f(...a);}finally{own+=performance.now()-t;deep--;}};}
 show(null);meta.set.vfx='on';meta.set.perf='high';meta.set.gore=o.gore;meta.set.story=false;fullOn=()=>true;applyPerf();newGame('seonbi',null,0,'normal','normal',9);G.queue.length=0;show(null);G.stage=o.st;const P=G.P;P.hp=P.maxHp=1e9;P.x=300;P.y=200;G.weapons.length=0;let t=1e5;last=t;
 const step=()=>{own=0;P.hp=1e9;P.xp=0;G.queue.length=0;G.spawnT=G.eliteT=G.potT=1e9;if(modal)show(null);frame(t+=16);return own;};
 for(let k=0;k<64;k++){const L=[...STAGES[o.st].early,...STAGES[o.st].late],a=k*2.399,e=spawnEnemy(L[k%L.length],P.x+Math.cos(a)*60,P.y+Math.sin(a)*60);e.elite=false;e.vx=k&8?1:-1;kill(e);if(k%8===7)for(let i=0;i<30;i++)step();}
 spawnBoss(STAGES[o.st].boss,false);const B=G.boss;B.x=P.x+60;B.y=P.y;if(B.segs)for(const s of B.segs){s.x=B.x;s.y=B.y;}
 const K=[...STAGES[o.st].early,...STAGES[o.st].late];for(let i=0;i<300;i++){const a=i*2.399,d=30+Math.sqrt(i/300)*170;const e=spawnEnemy(K[i%K.length],P.x+Math.cos(a)*d,P.y+Math.sin(a)*d);e.elite=false;}
 for(let i=0;i<o.warm;i++){B.hp=B.maxHp*0.2;B.act=null;step();}
 own=0;kill(B);const k=own,xs=[];for(let i=0;i<90;i++)xs.push(step());return [k,Math.max(...xs),G.fallen.length];}"""
def slow(js, arg, prep=None):
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx, pg, errs = page(br, 'phone', device_scale_factor=3)
        ctx.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': 4})
        if prep: prep(pg)
        r = pg.evaluate(js, arg); br.close()
    if errs: fails.append(f'느린 휴대폰 흉내에서 페이지 오류: {errs[:2]}')
    return r
def crowd(low):
    def f(pg):
        pg.evaluate(SCENE, {'st': 2, 'x': 300, 'y': 200, 'R': 130, 'ax': 1, 'ay': 1.35, 'gore': 'max'})
        if low: pg.evaluate("()=>{meta.set.perf='low';applyPerf();resize();G.fallen=G.fallen.slice(0,14);}")
    return f
cost = {}
for low, lim in ((False, 3.5), (True, 1)):
    xs = [slow(TIME, None, crowd(low)) for _ in range(3)]; cost[low] = statistics.median(x[1] for x in xs)
    if not low and xs[0][2] < 14: fails.append(f'잰 젖은 피 {xs[0][2]}곳')
    if xs[0][0] != (14 if low else 90): fails.append(f'잰 몸의 수 {xs[0][0]}')
    if cost[low] > lim: fails.append(f"몸 {xs[0][0]}구({'절약' if low else '고화질'}) {cost[low]:.1f}ms > {lim}ms")
again, marks = min(slow(REBAKE, None, crowd(False)) for _ in range(2))
if marks < 14: fails.append(f'다시 구운 땅의 자국 {marks}개')
if again > 15: fails.append(f'피가 쌓인 땅 조각을 다시 굽기 {again:.0f}ms > 15ms')
boom = [[min(q) for q in zip(*(slow(BOSS, {'st': st, 'gore': 'max', 'warm': 40}) for _ in range(2)))] for st in range(5)]
b0, b1 = max(q[0] for q in boom), max(q[1] for q in boom)
if max(b0, b1) > 60: fails.append(f'막 보스와 함께 300마리가 스러질 때 가장 긴 몫: 쓰러지는 순간 {b0:.0f}ms, 그 뒤 {b1:.0f}ms (막마다 {[[round(v) for v in q[:2]] for q in boom]}) > 60ms')
if fails: print(f'FAIL traces ({len(fails)})\n  ' + '\n  '.join(fails[:40])); sys.exit(1)
span = lambda *k: f'{min(cover[k]):.0%}~{max(cover[k]):.0%}'
print(f"PASS traces (열다섯 막 × 2화면 · 요괴 탄 {worst['ebul']:.0%} · 경고 테 {worst['warn']:.0%} · 붉어진 자리 {most:.3%} · 달라진 자리 PC {span('pc', 'on')}(진하게 {span('pc', 'max')}), 휴대폰 {span('phone', 'on')}(진하게 {span('phone', 'max')}) · {' · '.join(note)} · 90구+피 {cost[False]:.1f}ms · 절약 14구 {cost[True]:.1f}ms · 자국 {marks}개인 땅 조각 다시 굽기 {again:.1f}ms · 막 보스와 300마리 {b0:.0f}ms, 그 뒤 {b1:.0f}ms)")
