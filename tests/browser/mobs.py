"""졸개 요괴의 새 그림(v23.11, 실제 브라우저)
사용: python3 tests/browser/mobs.py [게임.html] [캡처 폴더]
1. 열다섯 막 × 휴대폰·PC: 그 막의 졸개를 여섯 자리에 세워, 그림을 뺀 같은 순간과 견준다(여섯 자리의 가운뎃값)
   - 화면에 보이는 칸이 그림의 칠한 칸의 90% 이상 · 둘레의 밝기가 땅과 30 이상 다름(설계서의 기준은 18, 옛 그림에서 가장 낮은 것이 27)
   - 걷는 두 장면, 행동 장면(돌진하는 것은 돌진 장면까지)이 화면에서 서로 다름
2. 열다섯 막: 떼(70마리)에 둘러싸여도 퇴마사 둘레의 또렷함이 빈 땅의 85% 이상, 떼 위의 요괴 탄은 가장자리와 바깥의 빛깔 차이가 평균 180 · 한 발마다 110 이상(v23.10의 떼에서 평균 124~176 · 가장 낮은 것 82)
3. 도감(휴대폰·PC·간체): 만난 졸개의 그림이 제 칸 안에 있고 글과 겹치지 않음, 안 채운 그림 없음, 옆으로 넘치지 않음. 못 만난 것은 그림자
4. 실제로 싸우기: 「캐릭터·요괴 크기 2배」 × 절약 모드 × 「시체와 핏자국」 끔·보통·진하게 × 분위기 끔에서 화면 오류 0
5. 휴대폰: 요괴 300마리를 그리는 한 장면이 8ms 이하(시험하는 컴퓨터가 느려진 때에는 요괴 없는 장면의 4배 이하)
   · 졸개 그림은 한 장면에 한 장씩, 한 장에 15ms 이하로 미리 만들고, 떼가 나온 뒤에는 새로 만들지 않음
설계: docs/superpowers/specs/2026-12-27-small-foes-design.md"""
import sys, pathlib
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from vfx_scene import INIT
ROOT = pathlib.Path(__file__).resolve().parents[2]
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').resolve()
out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
VIEW = {'phone': dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2), 'pc': dict(viewport={'width': 1280, 'height': 720})}
fails = []
def ok(c, m):
    if not c: fails.append(m)
SETUP = r"""()=>{window.__pn=performance.now.bind(performance);fullOn=()=>true;
 /* 퇴마사 혼자 선 자리. 스스로 나오는 요괴와 물건은 없다 */
 window.__field=(st,o={})=>{show(null);Object.assign(meta.set,{vfx:'on',perf:'high',gore:'off',story:false,ent:1},o);applyPerf();newGame('seonbi',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=st;G.st=G.time=38;G.shrineN=9;G.midDone=G.swarmDone=true;
  const P=G.P;P.x=P.y=900;P.iframe=P.hitT=0;P.hp=P.maxHp=1e9;G.weapons.length=G.fx.length=G.enemies.length=0;for(let i=0;i<130;i++)render();return [...new Set([...curStg().early,...curStg().late])];};
 window.__put=(id,x,y)=>{const e=spawnEnemy(id,G.P.x+x,G.P.y+y);e.elite=false;e.vr=null;e.bob=0;return e;};
 window.__grab=()=>b.getImageData(0,0,buf.width,buf.height).data;
 window.__crowd=ids=>{for(let i=0;i<70;i++){const a=i*2.399,r=7+Math.sqrt(i)*8.5;__put(ids[i%ids.length],Math.cos(a)*r,Math.sin(a)*r*.78);}};}"""
# 1. 저마다: [이름, 보이는 칸, 칠한 칸, 둘레, 장면끼리 다른 칸]
EACH = r"""(st)=>{const ids=__field(st),w=buf.width,k=w/W,z=Math.round(k),med=L=>L.sort((x,y)=>x-y)[L.length>>1],lum=(D,i)=>.2126*D[i*4]+.7152*D[i*4+1]+.0722*D[i*4+2],P=G.P,res=[],spots=[[0,-70],[62,-34],[-62,-34],[62,40],[-62,40],[0,78]];
 const off=(A,B,i,m=12)=>Math.abs(A[i*4]-B[i*4])+Math.abs(A[i*4+1]-B[i*4+1])+Math.abs(A[i*4+2]-B[i*4+2])>m;
 for(const id of ids){G.enemies.length=0;const E=spots.map(([x,y])=>__put(id,x,y)),f0=eliteFrame,d0=drawSpr,box=e=>[Math.round((e.x-RCX-22)*k),Math.round((e.x-RCX+22)*k),Math.round((e.y-RCY-32)*k),Math.round((e.y-RCY+8)*k)];
  const at=f=>{eliteFrame=()=>f;render();const D=__grab();eliteFrame=f0;return D;},n=ESPR2[id].length,F=[];for(let f=0;f<n;f++)F.push(at(f));drawSpr=()=>{};const B=at(0);drawSpr=d0;
  const see=[],rim=[];for(const e of E){const [x0,x1,y0,y1]=box(e),A=F[0];let c=0,s=0,q=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*w+x;if(!off(A,B,i))continue;c++;for(const g of [-1,1,-w,w]){if(off(A,B,i+g*z))continue;const o=lum(A,i+g*2*z);let d=0;for(let t=0;t<3;t++)if(off(A,B,i-g*t*z))d=Math.max(d,Math.abs(lum(A,i-g*t*z)-o));s+=d;q++;}}see.push(c/k/k);rim.push(q?s/q:0);}
  const s=ESPR2[id][0].n,I=s.getContext('2d').getImageData(0,0,s.width,s.height).data;let full=0;for(let i=3;i<I.length;i+=4)if(I[i]>200)full++;
  let least=1e9;const e=E[0],[x0,x1,y0,y1]=box(e);for(let i=0;i<n;i++)for(let j=0;j<i;j++){let c=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(off(F[i],F[j],y*w+x,30))c++;least=Math.min(least,c/k/k);}
  res.push([id,Math.round(med(see)),full,Math.round(med(rim)),Math.round(least)]);}
 return res;}"""
# 2. 떼 속: [퇴마사 둘레(빈 땅, 떼), 떼 위의 탄 열넷의 가장자리(평균, 가장 낮은 것)]
CROWD = r"""(st)=>{const ids=__field(st),w=buf.width,h=buf.height,k=w/W,z=Math.round(k),P=G.P,H=[],S=[];
 for(const on of [0,1]){G.enemies.length=G.ebul.length=0;if(on)__crowd(ids);render();const A=__grab(),d0=drawHeroBody,d1=drawHero;drawHeroBody=drawHero=()=>{};render();const B=__grab();drawHeroBody=d0;drawHero=d1;
  const M=new Uint8Array(w*h);for(let i=0;i<w*h;i++){const j=i*4;M[i]=Math.abs(A[j]-B[j])+Math.abs(A[j+1]-B[j+1])+Math.abs(A[j+2]-B[j+2])>10?1:0;}let n=0,s=0;for(let y=z;y<h-z;y++)for(let x=z;x<w-z;x++){const i=y*w+x;if(M[i])for(const g of [-z,z,-z*w,z*w])if(!M[i+g]){const a=i*4,c=(i+g)*4;s+=Math.hypot(A[a]-A[c],A[a+1]-A[c+1],A[a+2]-A[c+2]);n++;}}H.push(s/n);
  if(!on)continue;for(let i=0;i<14;i++){const a=i*.4488+.2,r=i%2?40:58;G.ebul.push({x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r*.78,vx:0,vy:0,r:2,dmg:0,life:99,col:'#ff5a8a'});}render();const C=__grab();
  /* 탄의 칠한 칸(열둘)과 바로 바깥 칸의 빛깔 차이 */
  for(const q of G.ebul){const x0=Math.round(q.x),y0=Math.round(q.y),K=new Set();for(let x=-2;x<2;x++)for(let y=-2;y<2;y++)if((x>-2&&x<1)||(y>-2&&y<1))K.add(x+','+y);const at=(x,y)=>{const i=(Math.floor((y0+y-RCY+.5)*k)*w+Math.floor((x0+x-RCX+.5)*k))*4;return [C[i],C[i+1],C[i+2]];};let t=0,m=0;
   for(const c of K){const [x,y]=c.split(',').map(Number);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!K.has((x+dx)+','+(y+dy))){const a=at(x,y),o=at(x+dx,y+dy);t+=Math.hypot(a[0]-o[0],a[1]-o[1],a[2]-o[2]);m++;}}S.push(Math.round(t/m));}}
 S.sort((x,y)=>x-y);return [H.map(Math.round),[Math.round(S.reduce((x,y)=>x+y)/S.length),S[0]]];}"""
# 3. 도감: 졸개를 모두 만났을 때와 하나도 못 만났을 때
CODEX = r"""async(met)=>{meta.seen={};if(met)for(const id of DOGAM_IDS)if(newMob(id))meta.seen[id]={k:3};openCodex('title');codexTab='dogam';renderCodex();while(document.querySelector('#codexBody img[data-form]'))fillForms();const bad=[],N=DOGAM_IDS.filter(newMob).length;
 await Promise.all([...document.querySelectorAll('.dgrid img')].map(i=>i.decode()));if(document.querySelectorAll('[data-form]').length)bad.push('안 채운 그림');const L=[...document.querySelectorAll(met?'.dgrid .sm':'.dgrid .unk')];
 for(const d of L){const q=d.getBoundingClientRect(),i=d.querySelector('img'),r=i.getBoundingClientRect(),f=met?d.querySelector('.forms').getBoundingClientRect():q,t=d.querySelector('p').getBoundingClientRect(),who=d.querySelector('b').textContent;
  if(r.left<f.left-1||r.right>f.right+1||r.top<f.top-1||r.bottom>f.bottom+1)bad.push(who+' 그림이 칸 밖');if(met?r.width<i.naturalWidth-1||r.width<20:r.width<30)bad.push(who+' 그림이 작음 '+Math.round(r.width));if(t.right>q.right+1||t.bottom>q.bottom+1||(met&&t.top<f.bottom-1)||[...d.querySelectorAll('p,p *')].some(x=>x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).display!=='inline'))bad.push(who+' 글이 칸 밖');
  if(met!==(getComputedStyle(i).filter==='none'))bad.push(who+' 그림자');}
 if(met){L[0].closest('.dgrid').previousElementSibling.scrollIntoView();}return [L.length,met?N:DOGAM_IDS.length,bad.slice(0,6),document.documentElement.scrollWidth<=innerWidth+1];}"""
# 4. 실제로 싸우기: 열여섯 초쯤 싸우며 가까운 요괴를 잡는다
FIGHT = r"""(o)=>{__field(o.st,o.set);G.st=G.time=38;G.midDone=G.swarmDone=false;const P=G.P;let kill=0,most=0;for(let i=0;i<960;i++){P.hp=P.maxHp;P.xp=0;G.queue.length=0;G.eliteT=1e9;if(modal)show(null);P.x+=Math.cos(i/90)*.8;P.y+=Math.sin(i/90)*.8;update(1/60);if(i%6===0)render();
  if(i%7===0){let c=null,bd=1e9;for(const e of G.enemies){const d=(e.x-P.x)**2+(e.y-P.y)**2;if(!e.elite&&!e.boss&&!e.prop&&d<bd){bd=d;c=e;}}if(c&&bd<150*150){c.inv=0;hurt(c,c.hp+1);kill++;}}most=Math.max(most,G.enemies.length);}hud();render();return [kill,most];}"""
TIMES = r"""()=>{const out=[];for(const st of [0,6,9,13]){const ids=__field(st),T=()=>{const L=[];for(let i=0;i<40;i++){G.time+=1/60;for(const e of G.enemies)e.bob+=.12;const t=__pn();render();b.getImageData(0,0,1,1);L.push(__pn()-t);}return L.sort((x,y)=>x-y)[20];},quiet=T();for(let i=0;i<300;i++){const a=i*2.399,r=12+Math.sqrt(i)*9;__put(ids[i%ids.length],Math.cos(a)*r,Math.sin(a)*r*.7);}for(let i=0;i<10;i++)render();out.push([st+1,G.enemies.length,+quiet.toFixed(2),+T().toFixed(2)]);}return out;}"""
WARM = r"""()=>{let long=0,many=0,late=0,all=0;for(let st=0;st<15;st++){for(const k in MOB_PICS)delete MOB_PICS[k];newGame('seonbi',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=st;const N=()=>Object.keys(MOB_PICS).length;for(let i=0;i<30;i++){const n=N(),t=__pn();mobWarm();b.getImageData(0,0,1,1);long=Math.max(long,__pn()-t);many=Math.max(many,N()-n);}all+=N();const n=N();for(const id of [...curStg().early,...curStg().late])for(let f=0;f<ESPR2[id].length;f++)ESPR2[id][f].n;late+=N()-n;}return [+long.toFixed(1),many,late,all];}"""
with sync_playwright() as p:
    br = p.chromium.launch()
    def page(view, lang='ko-KR'):
        ctx = br.new_context(locale=lang, **VIEW[view]); ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file://' + str(game)); pg.wait_for_timeout(300); pg.add_style_tag(content='#ach{display:none!important}')
        return ctx, pg, errs
    ctx, pg, errs = page('phone')
    if not pg.evaluate("()=>typeof MOB_ART!=='undefined'"): print('FAIL | 졸개의 새 그림이 없음'); sys.exit(1)
    ctx.close()
    for view in VIEW:
        ctx, pg, errs = page(view); pg.evaluate(SETUP); low = [1e9, '']; shot = [1e9, 0]; n = 0
        for st in range(15):
            for id, see, full, rim, move in pg.evaluate(EACH, st):
                n += 1; low = min(low, [rim, id])
                ok(see >= full * 0.9, f'{view} {st+1}막 {id} 화면에 보이는 칸 {see}/{full}'); ok(rim >= 30, f'{view} {st+1}막 {id} 둘레가 땅에 묻힘 {rim}'); ok(move >= 8, f'{view} {st+1}막 {id} 장면이 서로 비슷함 {move}')
            H, S = pg.evaluate(CROWD, st)
            ok(H[1] >= H[0] * 0.85, f'{view} {st+1}막 떼 속의 퇴마사 {H}'); ok(S[0] >= 180 and S[1] >= 110, f'{view} {st+1}막 떼 위의 탄 {S}'); shot = min(shot, S)
        ok(n == 47, f'{view} 잰 졸개 {n}'); print(f'{view}: 졸개 {n}(막마다 따로) · 땅과 가장 비슷한 둘레 {low[1]} {low[0]} · 떼 위에서 가장 흐린 탄 {shot}')
        ok(not errs, f'{view} 화면 오류 {errs[:3]}'); ctx.close()
    for tag, view, lang in (('phone', 'phone', 'ko-KR'), ('pc', 'pc', 'ko-KR'), ('phone-zh', 'phone', 'zh-CN')):
        ctx, pg, errs = page(view, lang)
        for met in (False, True):
            c = pg.evaluate(CODEX, met); ok(c[0] == c[1] and c[0] > 30 and not c[2] and c[3], f'{tag} 도감({"만남" if met else "못 만남"}) {c}')
        if out: out.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(out / f'{tag}_codex.png'))
        ok(not errs, f'{tag} 도감 화면 오류 {errs[:3]}'); ctx.close()
    for view in VIEW:
        ctx, pg, errs = page(view); pg.evaluate(SETUP); i = 0
        for gore in ('off', 'on', 'max'):
            for ent, perf, vfx in ((1, 'high', 'on'), (2, 'high', 'on'), (2, 'low', 'on'), (1, 'low', 'off')):
                st = (i * 4 + (view == 'pc') * 7) % 15; i += 1; kill, most = pg.evaluate(FIGHT, dict(st=st, set=dict(gore=gore, ent=ent, perf=perf, vfx=vfx)))
                ok(kill > 20 and most > 30, f'{view} {st+1}막 싸움이 서지 않음 {kill} {most}'); ok(not errs, f'{view} {st+1}막 {gore}·{ent}배·{perf}·{vfx} 화면 오류 {errs[:2]}'); errs.clear()
                if out and gore == 'on': pg.evaluate("()=>{last=window.__t=1e5;frame(window.__t+=16);}"); pg.screenshot(path=str(out / f'{view}_{st+1:02d}_{ent}x_{perf}.png'))
        ctx.close()
    ctx, pg, errs = page('phone'); pg.evaluate(SETUP); T = pg.evaluate(TIMES); T2 = pg.evaluate(TIMES)
    for a, c in zip(T, T2):
        t, q = min(a[3], c[3]), max(a[2], c[2]); ok(a[1] >= 300 and t <= max(8, q * 4), f'{a[0]}막 요괴 {a[1]}마리 한 장면 {t}ms(요괴 없이 {q}ms)')
    w = min(pg.evaluate(WARM), pg.evaluate(WARM)); ok(w[0] <= 15 and w[1] == 1 and w[2] == 0, f'미리 만들기: 가장 긴 장면 {w[0]}ms, 한 장면에 {w[1]}장, 떼가 나온 뒤 {w[2]}장')
    print('요괴 300마리 한 장면(ms): ' + ', '.join(f'{a[0]}막 {min(a[3], c[3])}(없을 때 {min(a[2], c[2])})' for a, c in zip(T, T2)) + f' · 미리 만들기 가장 긴 장면 {w[0]}ms'); ok(not errs, f'화면 오류 {errs[:3]}'); ctx.close()
    br.close()
print('FAIL | ' + ' | '.join(fails) if fails else 'PASS mobs')
sys.exit(1 if fails else 0)
