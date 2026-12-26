"""막마다의 장면(v23.8, Playwright): 땅에 놓인 장면과 토막, 새와 짐승이 보이기만 하고 싸움을 가리지 않는지, 휴대폰이 멈칫하지 않는지
사용: python3 tests/browser/scenes.py [게임.html] [그림 폴더]
0. 그림의 점: 뒤집힌 장면은 거울처럼 같다 · 짐승이 온 장면은 뜯긴 자리만 다르다 · 토막에 튄 피와 손자국은 토막 안에만 묻고(스님의 무덤과 탑에는 튀지 않음) · 싸우다 흘린 피는 장면 위에 스민다
1. 열다섯 막 × 여섯 장면 × PC·휴대폰: 장면이 가운데 오게 서서, 장면만 뺀 같은 순간과 견준다
   - 페이지 오류 0 · 장면이 정말 그려짐(장면 네모의 12% 이상이 달라짐)
   - 장면 위에 놓은 요괴 탄이 둘레보다 밝은 정도가 장면이 없을 때의 80% 이상, 경고 원의 붉은 테 85% 이상, 혼구슬 80% 이상. 토막 위의 탄도 80% 이상
   - 장면 때문에 경고와 비슷한 붉은색이 된 자리가 화면의 0.1% 이하
2. 열다섯 막 × PC·휴대폰: 한자리에서 300마리를 쓰러뜨린 뒤, 「시체와 핏자국」을 끈 화면과 견주어 달라진 자리가 PC 13% 이상(설계서 §6. PC 화면에서 잰 값이다), 세 배 넓은 땅이 보이는 휴대폰은 6% 이상
3. 휴대폰 흉내(CPU 4배 느림): 장면 그림 한 장 만들기 40ms 이하 · 장면이 가장 많이 걸린 땅 조각 하나 굽기 15ms 이하 · 새와 짐승, 파리 1ms 이하 ·
   막이 시작한 뒤 60프레임과, 처음 가는 곳으로 달리는 60프레임에서 땅에 드는 시간이 한 프레임에 60ms · 35ms 이하
4. 설정 창에서 끄면 그 자리에서 장면이 사라지고 켜면 나타난다. 다가가면 새가 날고 짐승이 달아난다(화면의 점으로)"""
import sys, pathlib, statistics
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from vfx_scene import INIT
ROOT = pathlib.Path(__file__).resolve().parents[2]
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').resolve()
out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
VIEW = {'pc': dict(viewport={'width': 1280, 'height': 720}), 'phone': dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)}
START = """(o)=>{show(null);meta.set.vfx='on';meta.set.perf='high';meta.set.gore=o.gore||'on';meta.set.story=false;fullOn=()=>true;applyPerf();newGame('seonbi',null,0,'normal','normal',7+o.st);G.queue.length=0;show(null);G.stage=o.st;G.shrineN=9;G.midDone=G.swarmDone=true;G.P.hp=G.P.maxHp=1e9;G.weapons.length=0;G.enemies.length=0;window.__t=100000;last=window.__t;
 window.__run=(n,x,y)=>{for(let i=0;i<n;i++){G.P.hp=1e9;G.P.xp=0;G.P.iframe=G.P.hitT=0;G.enemies.length=0;G.queue.length=0;G.spawnT=G.eliteT=G.potT=1e9;if(modal)show(null);G.P.x=x;G.P.y=y;frame(window.__t+=16);}};
 /* 장면을 뺀 화면: 새기지 않고, 토막 대신 옛 물건을 그리고, 새와 짐승이 없다 */
 window.__bare=v=>{if(!window.__k)window.__k=[scBake,scRuinAt,scLive];[scBake,scRuinAt,scLive]=v?[()=>{},()=>null,()=>{}]:window.__k;trReset();};}"""
# 막 st의 장면 i 하나를 찾아 그 아래에 선다. 장면의 칠해진 자리에 탄 열둘, 가장자리에 걸치는 경고 원 둘, 혼구슬 여섯. 가까운 토막 넷에도 탄
SPOT = """(o)=>{const st=o.st,s=SC_SCENE[st][o.i];let q=null;for(let r=2;r<60&&!q;r++)for(let y=-r;y<=r&&!q;y++)for(let x=-r;x<=r&&!q;x++){if(Math.max(Math.abs(x),Math.abs(y))!==r)continue;const a=scAt(st,x,y);if(a&&a.s===s)q=a;}
 if(!q)return null;const X=Math.round(q.x+s.w/2),Y=Math.round(q.y+s.h+32),c=scImg(s,q.flip,q.fed),d=c.getContext('2d').getImageData(0,0,s.w,s.h).data,F=[];
 for(let y=4;y<s.h-4;y+=2)for(let x=4;x<s.w-4;x+=2)if(d[(y*s.w+x)*4+3]>200&&Math.hypot(q.x+x-X,q.y+y-Y+8)>18)F.push([q.x+x,q.y+y]);
 const P=[];for(let k=0;k<12;k++)P.push(['ebul',...F[Math.floor((k+0.5)*F.length/12)]]);for(let k=0;k<6;k++)P.push(['gem',...F[Math.floor((k+0.2)*F.length/6)]]);
 const R=[];for(let ty=Math.floor((Y-H/2)/OT);ty<=Math.floor((Y+H/2)/OT);ty++)for(let tx=Math.floor((X-W/2)/OT);tx<=Math.floor((X+W/2)/OT);tx++){const b1=obstAt(tx,ty);if(b1&&scRuinAt(st,tx,ty,b1)&&Math.abs(b1.x-X)<W/2-24&&Math.abs(b1.y-Y)<H/2-40&&Math.hypot(b1.x-X,b1.y-Y)>30)R.push([b1.x,b1.y-6]);}
 for(let k=0;k<Math.min(4,R.length);k++)P.push(['ruin',...R[k*Math.max(1,Math.floor(R.length/4))%R.length]]);
 return {X,Y,P,w:[[q.x+s.w*0.28,q.y+s.h*0.5],[q.x+s.w*0.74,q.y+s.h*0.6]],box:[q.x,q.y,s.w,s.h],id:s.id};}"""
# 탄과 구슬은 서로 24칸 넘게 떨어진 것끼리 나누어 재고, 경고 원은 따로 잰다(곁의 탄에서 번진 빛이나 경고의 붉은 테가 섞이면 그 자리의 또렷함이 아니다)
DRAW = """(o)=>{const P=G.P;window.__bare(o.bare);G.warns.length=G.ebul.length=G.gems.length=G.items.length=0;G.fx.length=0;G.flown={};G.fled={};window.__t=100000;P.x=o.X;P.y=o.Y;P.iframe=P.hitT=0;P.hp=1e9;G.time=200;for(let i=0;i<60;i++)render();
 const c=document.getElementById('game'),x=c.getContext('2d'),k=c.width/W,w=c.width,L=p=>0.2126*p[0]+0.7152*p[1]+0.0722*p[2];let I;
 const pass=pts=>{render();I=x.getImageData(0,0,c.width,c.height).data;const at=(X,Y)=>{const i=(Math.max(0,Math.min(c.height-1,Y))*w+Math.max(0,Math.min(w-1,X)))*4;return [I[i],I[i+1],I[i+2]];};
  return pts.map(([kind,wx,wy])=>{const sx=Math.round((wx-RCX)*k),sy=Math.round((wy-RCY)*k);let hi=0,red=0;const ring=[],r=Math.round((kind==='warn'?3:2.5)*k),r2=Math.round(9*k);
   for(let y=-r2;y<=r2;y++)for(let X=-r2;X<=r2;X++){const p=at(sx+X,sy+y),d=Math.hypot(X,y);if(d<=r){hi=Math.max(hi,L(p));red=Math.max(red,p[0]-Math.max(p[1],p[2]));}else if(d>5.5*k)ring.push(L(p));}
   ring.sort((a,b)=>a-b);return [kind,hi-ring[ring.length>>1],red];});};
 if(!o.probe){pass([]);const N=w*c.height,small=new Uint8Array(Math.ceil(N/4)*3);let n=0;for(let i=0;i<N;i+=4){const j=i*4;small[n++]=I[j];small[n++]=I[j+1];small[n++]=I[j+2];}window[o.bare?'__off':'__on']=small;return [];}
 const sets=[],rim=[];let res=[];for(const q of o.P){let g=sets.find(g=>g.every(p=>Math.hypot(p[1]-q[1],p[2]-q[2])>24));if(!g)sets.push((g=[]));g.push(q);}
 for(const g of sets){for(const [k,x,y] of g)if(k==='gem')G.gems.push({x,y,v:1,mag:false});else G.ebul.push({x,y,vx:0,vy:0,r:2,dmg:0,life:99,col:'#ff5a8a'});res=res.concat(pass(g));G.ebul.length=G.gems.length=0;}
 for(const [x,y] of o.w){warn({x,y,r:20,t:1,dmg:5,col:'#ff3a2a'});const r=zHitR(G.warns[G.warns.length-1]);for(let j=0;j<8;j++)rim.push(['warn',x+Math.cos(j*0.785)*r,y+Math.sin(j*0.785)*r]);}
 return res.concat(pass(rim));}"""
# 달라진 자리의 몫(장면 네모 안 · 화면 전체)과 경고처럼 붉어진 자리
DIFF = """(o)=>{const A=window.__on,B=window.__off,c=document.getElementById('game'),k=c.width/W,w=c.width;let ch=0,all=0,red=0,n=0;const D=(q,i)=>Math.hypot(q[i]-255,q[i+1]-58,q[i+2]-42),[bx,by,bw,bh]=o.box||[0,0,0,0];
 for(let i=0;i<A.length;i+=3){const p=i/3*4,x=(p%w)/k+RCX,y=Math.floor(p/w)/k+RCY,d=Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>14,inn=x>=bx&&x<bx+bw&&y>=by&&y<by+bh;if(inn){n++;if(d)ch++;}if(d)all++;if(D(A,i)<100&&D(B,i)>=100)red++;}return [n?ch/n:0,all/(A.length/3),red/(A.length/3)];}"""
# 0. 점으로 보는 그림. 돌려주는 것은 어긋난 것의 이름
PIX = """()=>{const px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data,bad=[],diff=(a,b,i)=>Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]))>3;
 for(const L of SC_SCENE)for(const s of L){const a=px(scImg(s,false,false)),f=px(scImg(s,true,false));let d=0,e=0;for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const i=(y*s.w+x)*4,j=(y*s.w+s.w-1-x)*4;if(diff(a,[f[j],f[j+1],f[j+2],f[j+3]].reduce((o,v,k)=>(o[i+k]=v,o),{}),i))d++;if(diff(a,f,i))e++;}if(d)bad.push(s.id+' 뒤집힌 그림이 거울이 아님 '+d);if(e<s.w)bad.push(s.id+' 뒤집혀도 같은 그림');
  const F=SC_FEED[s.id];if(F){const w=px(scImg(s,false,true));let n=0,out=0;for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(diff(a,w,(y*s.w+x)*4)){n++;if(!F.gash.some(([X,Y,A,Z])=>Math.abs(x-X)<=A*2.4+2&&y-Y>=-Z-4&&y-Y<=Z+A*1.5+2))out++;}if(F.gash.length?n<12||out:n)bad.push(s.id+' 뜯긴 자리 '+n+' · 밖 '+out);}}
 for(const L of SC_RUIN)for(const s of L){const a=px(scRuinImg(s,false,false,null)),see=(b,lo,nm)=>{let n=0,out=0;for(let i=0;i<a.length;i+=4)if(diff(a,b,i)){n++;if(a[i+3]<40)out++;}if(n<lo||out)bad.push(s.id+' '+nm+' '+n+' · 토막 밖 '+out);};see(px(scRuinImg(s,false,false,{n:3,bl:TRB})),20,'튄 피');if(s.hand)see(px(scRuinImg(s,false,true,null)),12,'손자국');}
 /* 싸우다 흘린 피는 장면 위에 스민다: 조각을 다시 구워도 */
 let n=0;for(const st of [0,3,9]){G.stage=st;trReset();let q=null;for(let r=2;r<30&&!q;r++)for(let y=-r;y<=r&&!q;y++)for(let x=-r;x<=r&&!q;x++){const a=scAt(st,x,y);if(a&&a.s===SC_SCENE[st][0])q=a;}const X=Math.floor((q.x+q.s.w/2)/VFX_CH)*VFX_CH+64,Y=Math.floor((q.y+q.s.h/2)/VFX_CH)*VFX_CH+64,ix=Math.floor(X/VFX_CH),iy=Math.floor(Y/VFX_CH),d=px(scImg(q.s,q.flip,q.fed));
  let at=null;for(let y=6;y<q.s.h-6&&!at;y++)for(let x=6;x<q.s.w-6&&!at;x++){const wx=q.x+x,wy=q.y+y;if(d[(y*q.s.w+x)*4+3]>200&&wx>ix*VFX_CH+16&&wx<(ix+1)*VFX_CH-16&&wy>iy*VFX_CH+10&&wy<(iy+1)*VFX_CH-10)at=[wx,wy];}
  const read=()=>[...vfxChunk(st,ix,iy).getContext('2d').getImageData(at[0]-ix*VFX_CH,at[1]-iy*VFX_CH,1,1).data];VFXS.chunkSi=st;VFXS.chunks.clear();const was=read();blStamp(blPool(1,0,2,TRB),at[0],at[1]);VFXS.chunks.clear();const now=read();if(!(now[0]>now[1]*2.2&&diff(was,now,0)))bad.push(st+1+'막 피가 장면 밑에 깔림 '+was+' → '+now);n++;trReset();}
 const holy=['budo','pagoda'].every(id=>SC_RUIN[4].find(s=>s.id===id).pure);if(!holy)bad.push('스님의 무덤과 탑');return [bad,n];}"""
KILL = """(o)=>{const P=G.P;let s=7;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};P.x=o.x;P.y=o.y;const K=[...curStg().early,...curStg().late];
 for(let k=0;k<300;k++){const i=(k*7)%300,a=i*2.399,d=34+Math.sqrt(i/300)*130;const e=spawnEnemy(K[i%K.length],P.x+Math.cos(a)*d*o.ax,P.y+Math.sin(a)*d*o.ay);e.elite=false;e.vx=Math.cos(i);kill(e);if(k%30===29)window.__run(20,o.x,o.y);}
 G.gems.length=G.items.length=G.ebul.length=0;window.__run(26,o.x,o.y);G.fx.length=G.warns.length=G.ezones.length=0;P.iframe=P.hitT=0;return G.fallen.length;}"""
SHOT = """(o)=>{meta.set.gore=o.gore;trReset();for(let i=0;i<60;i++)render();const c=document.getElementById('game'),I=c.getContext('2d').getImageData(0,0,c.width,c.height).data,N=c.width*c.height,small=new Uint8Array(Math.ceil(N/4)*3);let n=0;for(let i=0;i<N;i+=4){const j=i*4;small[n++]=I[j];small[n++]=I[j+1];small[n++]=I[j+2];}window[o.key]=small;}"""
fails, note = [], []
def page(br, view, **kw):
    ctx = br.new_context(locale='ko-KR', **{**VIEW[view], **kw}); ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort())
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + str(game)); pg.wait_for_timeout(300)
    return ctx, pg, errs
worst = {k: [9, ''] for k in ('ebul', 'warn', 'gem', 'ruin')}; seen = dict.fromkeys(worst, 0); most = [0, '']; least = [9, '']; cover = {'pc': [], 'phone': []}
NAME = {'ebul': '요괴 탄', 'warn': '경고 테', 'gem': '혼구슬', 'ruin': '토막 위의 탄'}
with sync_playwright() as p:
    br = p.chromium.launch()
    for view in ('pc', 'phone'):
        ctx, pg, errs = page(br, view)
        if view == 'pc':
            pg.evaluate(START, {'st': 0}); bad, n = pg.evaluate(PIX); fails += bad
            if n != 3: fails.append(f'피가 스민 자리를 재지 못함 {n}')
        for st in range(15):
            pg.evaluate(START, {'st': st}); pg.evaluate("()=>window.__run(20,900,900)")
            for i in range(6):
                q = pg.evaluate(SPOT, {'st': st, 'i': i})
                if not q: fails.append(f'{st+1}막 장면 {i+1}을 찾지 못함'); continue
                nm = f'{view} {st+1}막 {q["id"]}'
                for bare in (True, False): pg.evaluate(DRAW, {**q, 'bare': bare, 'probe': False})
                ch, _, red = pg.evaluate(DIFF, q)
                if ch < 0.12: fails.append(f'{nm}: 장면 네모의 {ch:.0%}만 달라짐')
                if red > 0.001: fails.append(f'{nm}: 경고처럼 붉어진 자리 {red:.3%} > 0.1%')
                least = min(least, [ch, nm]); most = max(most, [red, nm])
                res = {bare: pg.evaluate(DRAW, {**q, 'bare': bare, 'probe': True}) for bare in (True, False)}
                for (kind, a, ra), (_, c, rc) in zip(res[True], res[False]):
                    base, now, low, lim = (ra, rc, 20, 0.85) if kind == 'warn' else (a, c, 8, 0.8)
                    if base <= low: continue # 화면 밖이거나 막대에 가린 자리
                    seen[kind] += 1; worst[kind] = min(worst[kind], [now / base, nm])
                    if now / base < lim: fails.append(f'{nm} {NAME[kind]}: 장면이 없을 때의 {now / base:.0%}')
                if out and i == 0: out.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(out / f'scenes_{view}_{st+1:02d}.png'))
            # 2. 300마리를 쓰러뜨린 뒤
            pg.evaluate("()=>window.__bare(false)"); geo = dict(ax=1.25, ay=0.6) if view == 'pc' else dict(ax=1, ay=1.35)
            o = {'x': 300 + st * 40, 'y': 200, **geo}; pg.evaluate("(o)=>window.__run(30,o.x,o.y)", o); n = pg.evaluate(KILL, o)
            if n != 90: fails.append(f'{view} {st+1}막: 남은 몸 {n}구')
            for key, gore in (('__off', 'off'), ('__on', 'on')): pg.evaluate(SHOT, {'key': key, 'gore': gore})
            c = pg.evaluate(DIFF, {})[1]; cover[view].append(c)
            lim = 0.13 if view == 'pc' else 0.06
            if c < lim: fails.append(f'{view} {st+1}막: 싸운 뒤 달라진 자리 {c:.1%} < {lim:.0%}')
        if errs: fails.append(f'{view} 페이지 오류: {errs[:2]}')
        ctx.close()
    # 4. 설정 창에서 끄고 켜기, 새와 짐승
    ctx, pg, errs = page(br, 'phone'); pg.evaluate(START, {'st': 1}); q = pg.evaluate(SPOT, {'st': 1, 'i': 2})
    mean = """(o)=>{render();const c=document.getElementById('game'),k=c.width/W,[x,y,w,h]=o.box,d=c.getContext('2d').getImageData(Math.round((x-RCX)*k),Math.round((y-RCY)*k),Math.round(w*k),Math.round(h*k)).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>d[i+1]+12)n++;return n/(d.length/4);}"""
    pg.evaluate("(q)=>window.__run(60,q.X,q.Y)", q); a = pg.evaluate(mean, q)
    pick = lambda v: pg.evaluate("([v,q])=>{openSettings('title');document.getElementById('setGore').value=v;document.getElementById('setGore').dispatchEvent(new Event('change'));show(null);window.__run(20,q.X,q.Y);}", [v, q])
    pick('off'); c = pg.evaluate(mean, q); pick('on'); d = pg.evaluate(mean, q)
    if not (a > 0.12 and c < a * 0.25 and d > a * 0.8): fails.append(f'설정에서 끄고 켜기: 붉은 자리 켬 {a:.0%} → 끔 {c:.0%} → 켬 {d:.0%}')
    r = pg.evaluate("""()=>{const at=(f)=>{for(let y=3;y<60;y++)for(let x=3;x<60;x++){const q=scAt(1,x,y);if(q&&f(q))return q;}};const q=at(q=>q.fed&&q.s.crow.length),X=q.x+q.s.w/2,Y=q.y+q.s.h/2,n=()=>[Object.keys(G.flown).length,Object.keys(G.fled).length];G.flown={};G.fled={};
      window.__run(3,X+150,Y);const far=n();window.__run(60,X+20,Y+10);return [far,n()];}""")
    if r[0] != [0, 0] or r[1][0] < 1 or r[1][1] < 1: fails.append(f'다가가도 새와 짐승이 달아나지 않음: {r}')
    if errs: fails.append(f'페이지 오류: {errs[:2]}')
    ctx.close(); br.close()
if seen['ebul'] < 1500 or seen['warn'] < 1500 or seen['gem'] < 500 or seen['ruin'] < 200: fails.append(f'잰 자리가 적음: {seen}')
# 3. 빠르기: 그림을 만들거나 그린 뒤 점 하나를 읽어 정말 칠해질 때까지 잰다
MAKE = """()=>{const R=[];for(let si=0;si<15;si++)for(const s of SC_SCENE[si]){let best=1e9;for(let k=0;k<3;k++){SC_IMG.clear();const t=performance.now();scImg(s,false,!!SC_FEED[s.id]).getContext('2d').getImageData(0,0,1,1);best=Math.min(best,performance.now()-t);}R.push([best,(si+1)+'막 '+s.id]);}return R.sort((a,b)=>b[0]-a[0]).slice(0,3);}"""
BAKE = """()=>{let top=[0];for(let si=0;si<15;si++)for(let iy=-20;iy<20;iy++)for(let ix=-20;ix<20;ix++){let a=0;for(const q of scIn(si,ix*VFX_CH,iy*VFX_CH,VFX_CH,VFX_CH))a+=(Math.min(q.x+q.s.w,(ix+1)*VFX_CH)-Math.max(q.x,ix*VFX_CH))*(Math.min(q.y+q.s.h,(iy+1)*VFX_CH)-Math.max(q.y,iy*VFX_CH));if(a>top[0])top=[a,si,ix,iy];}
 const [a,si,ix,iy]=top,k=si+':'+ix+':'+iy,T=[];G.stage=si;for(const q of scIn(si,ix*VFX_CH,iy*VFX_CH,VFX_CH,VFX_CH))scImg(q.s,q.flip,q.fed);for(let i=0;i<9;i++){VFXS.chunks.delete(k);const t=performance.now();vfxChunk(si,ix,iy).getContext('2d').getImageData(0,0,1,1);T.push(performance.now()-t);}return [T.sort((p,q)=>p-q)[4],Math.round(a/VFX_CH/VFX_CH*100)];}"""
LIVE = """()=>{let best=[0];for(let st=0;st<15;st++){G.stage=st;for(let y=-8;y<8;y++)for(let x=-8;x<8;x++){const cx=x*190,cy=y*190,N=scNear(cx,cy),n=N.birds.length+N.beasts.length*2;if(n>best[0])best=[n,st,cx,cy];}}
 G.stage=best[1];const cx=best[2],cy=best[3];G.P.x=1e6;G.fallen=[];for(let i=0;i<12;i++)G.fallen.push({e:{kind:'sikingyeon',spr:'sikingyeon',sc:1,pn:0},x:cx+40+i*20,y:cy+100+i*30,t:G.time-9,life:1e9,flip:false});VFXS.chunks.has=()=>true;b.getImageData(0,0,1,1);const T=[],d0=b.drawImage;let im=0;b.drawImage=function(...a){im++;return d0.apply(this,a);};scLive(cx,cy);b.drawImage=d0;
 for(let r=0;r<9;r++){const t=performance.now();for(let i=0;i<40;i++)scLive(cx,cy);b.getImageData(0,0,1,1);T.push((performance.now()-t)/40);}delete VFXS.chunks.has;const N=scNear(cx,cy);return [T.sort((p,q)=>p-q)[4],N.birds.length,N.beasts.length,im];}"""
# 막이 시작한 뒤와, 처음 가는 곳으로 달릴 때 땅에 드는 시간(한 프레임마다). 프레임 사이에는 실제처럼 숨을 돌린다(브라우저가 쓰고 버린 것을 치우는 일이 재는 사이에 몰리지 않게)
WALK = """async()=>{const R=[],rest=()=>new Promise(r=>setTimeout(r,4));for(const st of [0,6,10,14]){SC_IMG.clear();scNow=-1;VFXS.chunks.clear();VFXS.chunkSi=-1;G.stage=st;let hi=0,run=0;const one=(x,y)=>{const t=performance.now();vfxGroundChunks(x,y);b.getImageData(0,0,1,1);return performance.now()-t;};
 for(let i=0;i<60;i++){hi=Math.max(hi,one(400,300));await rest();}for(let i=0;i<60;i++){run=Math.max(run,one(400+i*7,300+i*7));await rest();}R.push([hi,run]);}return R;}"""
def slow(js, st=0):
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx, pg, errs = page(br, 'phone', device_scale_factor=3)
        ctx.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': 4})
        pg.evaluate(START, {'st': st}); pg.evaluate("()=>window.__run(12,300,200)"); r = pg.evaluate(js); br.close()
    if errs: fails.append(f'느린 휴대폰 흉내에서 페이지 오류: {errs[:2]}')
    return r
make = min((slow(MAKE) for _ in range(2)), key=lambda r: r[0][0])
if make[0][0] > 40: fails.append(f'장면 그림 만들기 {[f"{n} {v:.0f}ms" for v, n in make]} > 40ms')
bake = min(slow(BAKE) for _ in range(2))
if bake[0] > 15: fails.append(f'장면이 걸린 땅 조각 굽기 {bake[0]:.0f}ms > 15ms')
live = min(slow(LIVE) for _ in range(2))
if live[3] < live[1]: fails.append(f'새와 짐승을 그리지 않고 잼 {live}')
if live[0] > 1: fails.append(f'새 {live[1]}마리와 짐승 {live[2]}마리, 파리 {live[0]:.2f}ms > 1ms')
walks = [slow(WALK) for _ in range(2)]; hi, run = (max(min(w[i][j] for w in walks) for i in range(4)) for j in (0, 1))
if hi > 60: fails.append(f'막이 시작한 뒤 땅에 드는 시간 {hi:.0f}ms > 60ms')
if run > 35: fails.append(f'처음 가는 곳으로 달릴 때 땅에 드는 시간 {run:.0f}ms > 35ms')
if fails: print(f'FAIL scenes ({len(fails)})\n  ' + '\n  '.join(fails[:40])); sys.exit(1)
sp = lambda v: f'{min(cover[v]):.0%}~{max(cover[v]):.0%}'
print(f"PASS scenes (아흔 장면 × 2화면 · 요괴 탄 {worst['ebul'][0]:.0%}({worst['ebul'][1]}) · 경고 테 {worst['warn'][0]:.0%} · 혼구슬 {worst['gem'][0]:.0%} · 토막 위의 탄 {worst['ruin'][0]:.0%} · 붉어진 자리 {most[0]:.3%} · 장면 네모의 {least[0]:.0%} 이상 달라짐({least[1]}) · 300마리 뒤 달라진 자리 PC {sp('pc')}, 휴대폰 {sp('phone')} · 느린 휴대폰: 그림 한 장 {make[0][0]:.0f}ms({make[0][1]}) · 장면이 {bake[1]}% 걸린 조각 {bake[0]:.1f}ms · 새 {live[1]}·짐승 {live[2]} {live[0]:.2f}ms · 막 시작 {hi:.0f}ms · 달리기 {run:.0f}ms · 잰 자리 {sum(seen.values())})")
