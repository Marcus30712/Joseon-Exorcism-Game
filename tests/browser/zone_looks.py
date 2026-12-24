"""장판과 경고의 새 그림(v23.1, 실제 브라우저)
사용: python3 tests/browser/zone_looks.py [게임.html] [캡처 폴더]
 - 내 장판 17 · 요괴 장판 8 · 둥근 경고 14 · 줄 4 · 떨어지는 물건 12 · 터진 자리가 실제 화면에 그려지고, 같은 갈래 안에서 서로 다름(분위기 효과를 끄고, 켜고)
 - 가장 밝은 땅과 가장 어두운 땅의 막에서, 밤 효과를 켠 채 붉은 테가 둘레와 뚜렷이 다름(경고, 요괴 장판)
 - 밤에 큰 경고 안에 서 있어도 퇴마사가 보임
 - 게임에서 나올 수 있는 가장 큰 장판(천독지 311 등)이 처음 깔리는 1초 동안, 장판을 그리는 데 드는 시간이 어느 장면에서도 8ms 이하
 - 휴대폰·PC, 절약 모드, 「크기 2배」에서 화면 오류 0
설계: docs/superpowers/specs/2026-12-24-zone-visuals-design.md
"""
import sys, pathlib
from playwright.sync_api import sync_playwright
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'index.html').resolve()
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/zone_looks'); out.mkdir(parents=True, exist_ok=True)
fails = []
def ok(c, m):
    if not c: fails.append(m)
# 시계를 멈추고 한 장면씩 그린다
INIT = "window.requestAnimationFrame=()=>0;window.__pn=performance.now.bind(performance);"
SETUP = r"""(o)=>{meta.set.vfx=o.v||'on';meta.set.story=false;meta.set.fxA=1;meta.set.perf='high';applyPerf();newGame('seonbi','gilil',0,'normal','normal',7);G.queue.length=0;show(null);G.stage=o.st;G.time=20.3;
 const P=G.P;P.hp=P.maxHp=1e6;G.weapons.length=0;G.enemies.length=0;G.gems.length=0;G.items.length=0;performance.now=()=>5000;
 window.__clear=()=>{G.zones=[];G.ezones=[];G.warns=[];G.scars=[];G.fx.length=0;G.ebul.length=0;};__clear();
 window.__px=()=>{render();const k=buf.width/W,d=b.getImageData(0,0,buf.width,buf.height).data;return {at:(x,y)=>{const i=(Math.round((y-RCY)*k)*buf.width+Math.round((x-RCX)*k))*4;return [d[i],d[i+1],d[i+2]];}};};
 window.__df=(p,q)=>Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]),Math.abs(p[2]-q[2]));}"""
KINDS = r"""()=>{const P=G.P,x=P.x+(W>300?70:0),y=P.y+(W>300?0:70),R0=24,out={};
 const Z=(src,col,o)=>['zones',{x,y,r:R0,life:3,max:5,dmg:1,heal:0,tt:9,tick:9,src,col,...o}],E=(col,o)=>['ezones',{x,y,r:R0,life:3,max:5,dmg:5,col,...o}],C=(o,k=.62)=>['warns',{x,y,r:R0,t:1-k,max:1,dmg:5,col:'#ff3a2a',src:'boss',...o}],
  F=(src)=>['warns',{x,y,r:R0,t:.3,max:1,dmg:5,friendly:1,src,col:'#e0b048'}],L=(o)=>['warns',{kind:'line',x:x-30,y,a:0,len:60,w:16,t:.4,max:1,dmg:5,col:'#ff3a2a',src:'x',...o}],S=(o)=>{G.scars=[];pushScar({x,y,r:R0,dmg:5,col:'#ff4a3a',...o});const s=G.scars[0];s.t0=G.time-.3;return ['scars',s];};
 const T={mine:{약탕:Z('yaktang','#5fbf6a'),십전대보탕:Z('yaktang','#e0b048',{heal:1.5}),천독지:Z('cheondok','#7a3aa0',{kind:'pool'}),약초밭:Z('yakcho','#7fd07f',{kind:'herb',heal:1}),비상:Z('bisang','#a070d0'),쑥뜸:Z('tteum','#ff9a4a',{kind:'fire'}),묵향:Z('mukhyang','#6a5a8a'),대일필:Z('ilpil','#2a2228'),울돌목:Z('uldolmok','#3a6fd0'),화살비:Z('hwasalbi','#c9a06a',{kind:'arrows'}),오방신장기:Z('obang','#d04030',{kind:'flag'}),'성황 결계':Z('call','#c8402c'),꽃비:Z('kkotbi','#ff9ac0',{kind:'petal'}),됫박:Z('doe','#efe6d2',{kind:'rice'}),버들고리:Z('gorideot','#b08a4a'),형평:Z('gitbal','#c23b2a',{heal:.6}),돌풍:Z('pet:falcon','#bfe0ff',{kind:'gust'})},
  foe:{독안개:E('#7a3aa0'),역병:E('#7fa040'),불길:E('#ff6a3a'),번개:E('#ffe060'),'마른 땅':E('#8a9a3a'),물웅덩이:E('#3a7aa0',{slow:1}),'독 웅덩이':E('#7fe07f'),'여귀의 독기':E('#7fb07a',{kind:'miasma'})},
  warn:{금:C({}),금비:C({col:'#ffd040',fx:'gold'}),우박:C({col:'#bfe0ff'}),벼락:C({col:'#bfe0ff',fx:'bolt'}),물기둥:C({col:'#3a8aff'}),독:C({col:'#7fe07f'}),바위:C({col:'#b0905a'}),용:C({col:'#e0b048'}),연기:C({col:'#9a7cff'}),손:C({col:'#ff4a3a',own:'gaekgwi'}),발톱:C({col:'#ff4a3a',own:'beomnam'}),불씨:C({col:'#ff4a3a',own:'hwama'}),마름:C({col:'#ff4a3a',own:'bi'}),표시:C({dmg:0,col:'#ff8a3a'})},
  line:{돌진:L({dmg:0,by:{r:11}}),번개:L({dmg:0,by:{r:11},col:'#ffe060'}),불칼:L({w:22,col:'#ff4a3a'}),명부:L({w:22,col:'#b070ff'})},
  fall:{별:F('chilseong'),'푸른 별':F('cheongi'),금덩이:F('mangeum'),불깃:F('call'),불화살:F('yuseong'),투호:F('tuho'),돌:F('geojung'),보따리:F('paldo'),추:F('jeoulchu'),칼:F('pojeong'),엽전:F('tojeong'),글자:F('ult')},
  scar:{금:S({}),서리:S({col:'#bfe0ff'}),벼락:S({col:'#bfe0ff',fx:'bolt'}),물:S({col:'#3a8aff'}),독:S({col:'#7fe07f'}),불:S({own:'hwama'}),발톱:S({own:'beomnam'})}};
 G.scars=[];const box=[];for(let j=-70;j<=34;j++)for(let i=-34;i<=34;i++)box.push([x+i,y+j]);__clear();const base=__px(),B=box.map(([i,j])=>base.at(i,j));
 for(const g in T){const names=Object.keys(T[g]),pics=names.map(n=>{const [list,o]=T[g][n];__clear();G[list]=[o];const p=__px();return box.map(([i,j])=>p.at(i,j));});
  out[g]={n:names.length,thin:[],same:[]};pics.forEach((a,i)=>{const c=a.reduce((s,q,k)=>s+(__df(q,B[k])>16),0);if(c<=30)out[g].thin.push(names[i]+' '+c);
   for(let j=0;j<i;j++){const e=a.reduce((s,q,k)=>s+(__df(q,pics[j][k])>16),0);if(e<30)out[g].same.push(names[i]+'='+names[j]+' '+e);}});}
 __clear();return out;}"""
# 막마다 땅의 밝기(어둠을 얹은 뒤)
GROUND = r"""()=>{__clear();const p=__px();let s=0,n=0;for(let y=-60;y<=60;y+=6)for(let x=-90;x<=90;x+=6){const q=p.at(G.P.x+x,G.P.y+y);s+=.2126*q[0]+.7152*q[1]+.0722*q[2];n++;}return s/n;}"""
RIM = r"""()=>{const P=G.P,x=P.x+(W>300?64:0),y=P.y+(W>300?0:64),r=26,res={};
 for(const [n,f] of [['경고',()=>{G.warns=[{x,y,r,t:.7,max:1,dmg:5,col:'#ff3a2a',src:'boss'}];}],['금빛 경고',()=>{G.warns=[{x,y,r,t:.7,max:1,dmg:5,col:'#ffd040',fx:'gold',src:'boss'}];}],['요괴 장판',()=>{G.ezones=[{x,y,r,life:2,max:4,dmg:5,col:'#7a3aa0'}];}]]){__clear();f();const p=__px();const m=[];
  for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,c=Math.cos(a),s=Math.sin(a);let best=0;for(let e=-1.6;e<=.4;e+=.4){const q=p.at(x+c*(r-.5+e)-.5,y+s*(r-.5+e)-.5);best=Math.max(best,Math.min(__df(q,p.at(x+c*(r+4),y+s*(r+4))),q[0]-q[2]));}m.push(best);}res[n]=Math.min(...m);}
 __clear();return res;}"""
HERO = r"""()=>{const P=G.P,hb=heroBox();__clear();const A=__px();const w=()=>{G.warns=[{x:P.x,y:P.y,r:42,t:.45,max:1,dmg:5,col:'#ff3a2a',fx:'slam',src:'boss'}];};w();const B=__px();
 const dh=drawHeroBody;drawHeroBody=()=>{};__clear();const C=__px();drawHeroBody=dh;let n=0,keep=0;for(let y=hb.y0;y<=hb.y1;y++)for(let x=hb.x0;x<=hb.x1;x++){const a=A.at(x,y);if(__df(a,C.at(x,y))<=16)continue;n++;if(__df(a,B.at(x,y))<=40)keep++;}__clear();return [n,keep/n];}"""
# 6차 전직, 범위 보패 최대, 성황 축복 3, 각성 「극의」, 한계 돌파 10, 풍백 「질풍」을 다 모았을 때의 반지름. 요괴 장판은 지금 가장 큰 것(24)의 두 배
BIG = dict(poison=311, hyeong=250, geumjul=239, smoke=186, inkring=161, gori=152, bigtonic=135, petals=135, whirl=128, arrowf=112, rice=111, herbal=99, obang=99, gust=98, ink=75, meadow=68, plain=60, ember=47)
SRC = dict(poison='pool', hyeong='gitbal', geumjul='call', smoke='bisang', inkring='mukhyang', gori='gorideot', bigtonic='yaktang', petals='petal', whirl='uldolmok', arrowf='arrows', rice='rice', herbal='yaktang', obang='flag', gust='gust', ink='ilpil', meadow='herb', plain='x', ember='fire')
# 장판이 깔린 뒤 1초 동안 장면마다 재고, 네 번 가운데 가장 빠른 것끼리 모아 그 가운데 가장 느린 장면을 돌려준다
PAINT = r"""([BIG,SRC])=>{const P=G.P,out=[];__clear();render();
 const go=(name,r,make,draw)=>{let best=null;for(let k=0;k<5;k++){ZB.clear();Z_JOBS.length=0;const z=make(r,k),T=[];for(let i=0;i<60;i++){G.time+=1/60;z.life-=1/60;b.getImageData(0,0,1,1);const t0=__pn();draw(z);T.push(__pn()-t0);}if(k)best=best?best.map((v,i)=>Math.min(v,T[i])):T;}ZB.clear();Z_JOBS.length=0;out.push([name,r,Math.max(...best)]);};
 for(const m in BIG)go(m,BIG[m],(r,k)=>({x:P.x+k*3,y:P.y,r,life:5,max:5,dmg:1,heal:m==='bigtonic'?1:0,tt:9,tick:9,col:'#d04030',src:SRC[m],kind:ZKIND[SRC[m]]&&SRC[m]}),z=>{if(zoneMat(z)!==m)throw Error(m+' ≠ '+zoneMat(z));drawZones([z]);});
 for(const col of ['#7a3aa0','#7fa040','#ff6a3a','#ffe060','#8a9a3a','#3a7aa0','#7fe07f'])go('요괴 '+ezoneMat({col}),48,(r,k)=>({x:P.x+k*3,y:P.y,r,life:5,max:5,dmg:5,col}),z=>{zWork();drawEZones([z]);});
 return out.sort((p,q)=>q[2]-p[2]);}"""
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, opt in (('phone', dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)), ('pc', dict(viewport={'width': 1280, 'height': 720}))):
        ctx = br.new_context(**opt); ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort()); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file://' + str(game)); pg.wait_for_timeout(400)
        if not pg.evaluate("()=>typeof drawZones==='function'&&typeof pushScar==='function'"): fails.append('새 그림이 없음(drawZones·pushScar)'); break
        for v in ('off', 'on'):
            pg.evaluate(SETUP, dict(st=0, v=v)); res = pg.evaluate(KINDS)
            for g, want in (('mine', 17), ('foe', 8), ('warn', 14), ('line', 4), ('fall', 12), ('scar', 7)):
                ok(res[g]['n'] == want, f"{tag} 분위기 {v} {g}: {res[g]['n']}가지"); ok(not res[g]['thin'], f"{tag} 분위기 {v} {g}: 거의 안 보임 {res[g]['thin']}"); ok(not res[g]['same'], f"{tag} 분위기 {v} {g}: 서로 같은 그림 {res[g]['same']}")
        lum = []
        for st in range(15): pg.evaluate(SETUP, dict(st=st)); lum.append((pg.evaluate(GROUND), st))
        lo, hi = min(lum), max(lum)
        for name, (l, st) in (('가장 어두운 땅', lo), ('가장 밝은 땅', hi)):
            for v in ('on', 'off'):
                pg.evaluate(SETUP, dict(st=st, v=v)); rim = pg.evaluate(RIM)
                for k, d in rim.items(): ok(d >= 40, f'{tag} {name}({st + 1}막, 밝기 {l:.0f}, 분위기 {v}) {k}: 붉은 테가 둘레와 {d:.0f} 차이')
        for st in (lo[1], 8, 9):
            pg.evaluate(SETUP, dict(st=st)); n, keep = pg.evaluate(HERO); ok(n > 60 and keep > 0.6, f'{tag} {st + 1}막 밤: 큰 경고 안의 퇴마사 {n}칸 가운데 그대로인 칸 {keep:.0%}')
        if tag == 'pc':
            t = pg.evaluate(PAINT, [BIG, SRC]); print('가장 큰 장판이 깔리는 1초 가운데 가장 느린 장면(ms)', ', '.join(f'{k} r{r} {ms:.1f}' for k, r, ms in t[:8]))
            ok(len(t) == 25, f'잰 것 {len(t)}가지')
            for k, r, ms in t: ok(ms <= 8, f'{k} r{r} 깔리는 장면 {ms:.1f}ms')
        # 절약 모드와 「크기 2배」에서도 오류 없이
        for js in ("()=>{LOW=true;}", "()=>{LOW=false;meta.set.ent=2;resize();}"):
            pg.evaluate(SETUP, dict(st=11)); pg.evaluate(js); pg.evaluate(KINDS)
            pg.evaluate("()=>{const P=G.P;G.zones=[{x:P.x-50,y:P.y,r:40,life:3,max:5,dmg:1,heal:1,src:'yakcho',kind:'herb',col:'#7fd07f'}];G.ezones=[{x:P.x+40,y:P.y+20,r:20,life:3,max:5,dmg:5,col:'#7a3aa0'}];G.warns=[{x:P.x,y:P.y-30,r:26,t:.5,max:1,dmg:5,col:'#ff3a2a',src:'boss'}];render();}")
            pg.screenshot(path=str(out / f"{tag}_{'low' if 'true' in js else 'big'}.png"))
        ok(not errs, f'{tag} 화면 오류 {errs[:3]}'); ctx.close()
    br.close()
if fails: print(f'FAIL zone_looks ({len(fails)})\n  ' + '\n  '.join(fails[:30])); sys.exit(1)
print('PASS zone_looks')
