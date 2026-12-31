"""조력자의 새 그림(v23.12, 실제 브라우저)
사용: python3 tests/browser/allies.py [게임.html] [캡처 폴더]
1. 창 셋(펫 고르는 창 · 본부 · 상태 창) × 휴대폰 390 · 320 · 눕힘 844 · PC 1440 · 간체 휴대폰: 옆으로 넘치지 않고, 그림이 제 칸 안에 있고, 글이 칸을 넘지 않는다
   · PC에서는 고르는 창의 짐승 셋이 한 화면에 든다(1366×768 · 1440×900)
   · 본부의 두 장면이 0.6초마다 바뀌고, 「움직임 줄이기」 기기에서는 가만히 있다
2. 열다섯 막의 땅: 부르는 사람 다섯 · 수레 · 펫 · 신령 · 안내인이 저마다 칠한 칸의 80% 이상 보이고(짙은 테두리는 캄캄한 제9막 땅에 묻히기도 한다), 둘레의 밝기가 땅과 24 이상 다르다
3. 스물넷이 한 보스에게 몰린 화면: 퇴마사 둘레의 또렷함이 빈 땅의 80% 이상, 한 장면 8ms 이하(시험하는 컴퓨터가 느려진 때에는 아무도 없는 장면의 3배 이하)
4. 실제로 싸우기: 부르는 기술 다섯과 장돌림 · 펫 셋 · 신령 셋 · 안내인 셋을 「2배」 × 절약 모드 × 다듬기 끔에서 돌려도, 설화 『전우치전』 3막을 보스까지 돌려도 화면 오류 0
설계: docs/superpowers/specs/2026-12-27-helpers-design.md"""
import sys, pathlib
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from vfx_scene import INIT
ROOT = pathlib.Path(__file__).resolve().parents[2]
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').resolve()
out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
P = lambda w, h: dict(viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True, device_scale_factor=2)
VIEW = {'phone': P(390, 844), 'small': P(320, 568), 'side': P(844, 390), 'pc': dict(viewport={'width': 1440, 'height': 900})}
fails = []
def ok(c, m):
    if not c: fails.append(m)
START = r"""()=>{window.requestAnimationFrame=()=>0;window.__pn=window.__pn||performance.now.bind(performance);fullOn=()=>true;meta.set.story=false;
 window.__go=(st=0,o={})=>{show(null);Object.assign(meta.set,{vfx:'on',perf:'high',refine:'on',gore:'off',ent:1},o);applyPerf();resize();newGame('seonbi',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=st;G.st=G.time=38;G.shrineN=9;G.midDone=G.swarmDone=true;const P=G.P;P.x=P.y=900;P.hp=P.maxHp=1e9;P.iframe=0;G.weapons.length=G.fx.length=G.enemies.length=0;for(let i=0;i<40;i++)render();return P;};
 window.__man=(look,x,y,o={})=>G.spirits.push(Object.assign({own:'temp',look,x:G.P.x+x,y:G.P.y+y,ph:0,id:G.spirits.length/50,fx:1,sp:1,dmg:0},o));}"""
# 1. 창: [넘친 것, 칸 밖의 그림, 그림 수]
WIN = r"""async(w)=>{__go();if(w==='pick')openPet();else if(w==='hub'){meta.stats.dkIn=3;meta.hub.aff={jumo:3,jeonwoochi:1,daejang:5};meta.hub.mak=4;openHub('title');}else{pickPet('bear');G.pet.lv=8;refreshSlots();openPause();openStatus();}
 const R={pick:'#petpick',hub:'#hub',stat:'#status'}[w],root=document.querySelector(R),box=e=>e.getBoundingClientRect(),bad=[],vis=e=>{const r=box(e);return r.width>0&&r.height>0;};await new Promise(r=>setTimeout(r,350));
 for(const e of root.querySelectorAll('*'))if(vis(e)&&!e.closest('.npcpic')&&(box(e).right>innerWidth+1||box(e).left<-1))bad.push('넘침 '+e.tagName+'.'+e.className);
 const S={pick:['.grow','.adv .top'],hub:['.npc .pic'],stat:['.strow .ic']}[w];let n=0;
 for(const q of S)for(const c of root.querySelectorAll(q)){const f=box(c);for(const i of c.querySelectorAll(w==='hub'?'.npcpic':'img')){const r=box(i);n++;if(r.width<10||r.left<f.left-1||r.right>f.right+1||r.top<f.top-1||r.bottom>f.bottom+1)bad.push('칸 밖 '+q+' '+[r.left-f.left,r.right-f.right,r.top-f.top,r.bottom-f.bottom].map(Math.round));if(w!=='hub'&&Math.abs(i.naturalWidth/i.naturalHeight-r.width/r.height)>.03&&getComputedStyle(i).objectFit!=='contain'&&!i.closest('.top'))bad.push('비뚤어짐 '+q);}}
 for(const c of root.querySelectorAll('.npc .cm,.adv,.grow span'))if(c.scrollWidth>c.clientWidth+1)bad.push('글이 칸 밖 '+c.className);
 return [bad.slice(0,6),n,document.documentElement.scrollWidth<=innerWidth+1];}"""
MOVE = r"""async()=>{const i=document.querySelector('.npcpic img'),L=[];for(let k=0;k<14;k++){L.push(Math.round(new DOMMatrix(getComputedStyle(i).transform).e));await new Promise(r=>setTimeout(r,110));}return [...new Set(L)];}"""
# 2. 땅 위에서: [이름, 보이는 칸, 칠한 칸, 둘레]
SEE = r"""(st)=>{const P=__go(st),w=buf.width,k=w/W,z=Math.round(k),lum=(D,i)=>.2126*D[i*4]+.7152*D[i*4+1]+.0722*D[i*4+2],grab=()=>b.getImageData(0,0,buf.width,buf.height).data,res=[];
 const off=(A,B,i,m=12)=>Math.abs(A[i*4]-B[i*4])+Math.abs(A[i*4+1]-B[i*4+1])+Math.abs(A[i*4+2]-B[i*4+2])>m;
 const put={};for(const l of ['yeokjol','navy','uibyeong','porter','peddler'])put[l]=(x,y)=>__man(l,x,y-4);
 put.cart=(x,y)=>G.movers.push({kind:'cart',x:P.x+x,y:P.y+y-5,dir:1,r:16});for(const [t,l] of [['tiger',1],['tiger',8],['bear',4],['bear',8],['falcon',1],['falcon',8]])put[t+l]=(x,y)=>{G.pet={type:t,lv:l,x:P.x+x,y:P.y+y,vx:1,ph:0,white:0};};
 for(const g of ['pung','usa','unsa'])put[g]=(x,y)=>{G.skyGod={k:g,x:P.x+x,y:P.y+y-3,t:2};};for(const g of ['shrine','anom','dk'])put[g]=(x,y)=>{G.__g=[g,P.x+x-GUIDE[g].at[0],P.y+y-GUIDE[g].at[1]];};
 const d0=drawSpirits;drawSpirits=()=>{d0();if(G.__g)drawGuideNpc(...G.__g,null);};const e0=drawSky;/* 신령 뒤의 은은한 빛은 빼고 몸만 잰다 */drawSky=()=>{const l=b.ellipse;b.ellipse=()=>{};e0();b.ellipse=l;};
 for(const id in put){const see=[],rim=[];for(const [x,y] of [[-60,-30],[58,-34],[-58,48],[60,52],[0,66]]){const clear=()=>{G.spirits.length=G.movers.length=0;G.pet=G.skyGod=G.__g=null;};clear();render();const B=grab();put[id](x,y);let got=null;const s0=drawSpr;drawSpr=(...a)=>{if(!got&&a[0]!==heroFrames(playerLook()).stand)got=a;return s0(...a);};render();drawSpr=s0;const A=grab();clear();
   const [s,gx,gy]=got,x0=Math.round((gx-RCX-s.w/2-2)*k),x1=Math.round((gx-RCX+s.w/2+2)*k),y0=Math.round((gy-RCY-s.hgt-2)*k),y1=Math.round((gy-RCY+1)*k);let c=0,q=0,t=0;
   for(let yy=y0;yy<y1;yy++)for(let xx=x0;xx<x1;xx++){const i=yy*w+xx;if(!off(A,B,i))continue;c++;for(const g of [-1,1,-w,w]){if(off(A,B,i+g*z))continue;const o=lum(A,i+g*2*z);let d=0;for(let j=0;j<3;j++)if(off(A,B,i-g*j*z))d=Math.max(d,Math.abs(lum(A,i-g*j*z)-o));t+=d;q++;}}
   const I=s.n.getContext('2d').getImageData(0,0,s.n.width,s.n.height).data;let full=0;for(let i=3;i<I.length;i+=4)if(I[i]>200)full++;see.push(c/k/k/full);rim.push(q?t/q:0);}
  const med=L=>L.sort((x,y)=>x-y)[L.length>>1];res.push([id,+med(see).toFixed(2),Math.round(med(rim))]);}
 drawSpirits=d0;drawSky=e0;return res;}"""
# 3. 몰린 화면: [퇴마사 둘레(빈 땅, 몰림), 한 장면 시간(없을 때, 몰림)]
CROWD = r"""()=>{const out=[];for(const st of [0,6,12]){const P=__go(st),w=buf.width,h=buf.height,z=Math.round(w/W),grab=()=>b.getImageData(0,0,w,h).data,H=[],T=[];
  for(const on of [0,1]){if(on){G.boss=null;spawnBoss(curStg().boss,false);const e=G.boss;Object.assign(e,{x:P.x+54,y:P.y-4,hp:1e9,maxHp:1e9,inv:0});pickPet('bear');G.pet.lv=8;show(null);['porter','navy','peddler'].forEach((l,j)=>{for(let i=0;i<8;i++)__man(l,-10+i*3,j*5,{sp:120,own:'temp'});});buildGrid();G.time+=1;for(let i=0;i<120;i++){G.time+=1/60;updSpirits(1/60);}e.x=P.x+54;if(typeof feFree==='function')feFree();/* v23.18 두 번 그려 견주므로 흔들림만 거둔다(불똥과 눌림은 그대로) */const eb=drawBigBoss;drawBigBoss=()=>0;/* 보스 그림은 빼고 사람들만 */}
   const d0=drawHeroBody,d1=drawHero;render();const A=grab();drawHeroBody=drawHero=()=>{};render();const B=grab();drawHeroBody=d0;drawHero=d1;const M=new Uint8Array(w*h);for(let i=0;i<w*h;i++){const j=i*4;M[i]=Math.abs(A[j]-B[j])+Math.abs(A[j+1]-B[j+1])+Math.abs(A[j+2]-B[j+2])>10?1:0;}
   let n=0,s=0;for(let y=z;y<h-z;y++)for(let x=z;x<w-z;x++){const i=y*w+x;if(M[i])for(const g of [-z,z,-z*w,z*w])if(!M[i+g]){const a=i*4,c=(i+g)*4;s+=Math.hypot(A[a]-A[c],A[a+1]-A[c+1],A[a+2]-A[c+2]);n++;}}H.push(Math.round(s/n));
   const L=[];for(let i=0;i<40;i++){G.time+=1/60;const t=__pn();render();b.getImageData(0,0,1,1);L.push(__pn()-t);}T.push(+L.sort((x,y)=>x-y)[20].toFixed(2));}
  out.push([st+1,G.spirits.length,H,T]);location.hash='';}return out;}"""
# 4. 실제로 싸우기
FIGHT = r"""([st,o,pet,sky])=>{const P=__go(st,o);for(const id of ['gaekju','tongmun','yeokjol','sugun','jangdol'])G.weapons.push({id,lv:5,t:0});const t6=Object.keys(WD).find(k=>k!=='gaekju'&&/uibyeong/.test(String(WD[k].upd)));if(t6)G.weapons.push({id:t6,lv:5,t:0});pickPet(pet);G.pet.lv=1;show(null);
 G.sky={k:sky,fx:SKY[sky].fx[0].id,n:'',t:30,tk:1};G.skyGod={k:sky,x:P.x+40,y:P.y-60,t:4.5};spawnShrine();spawnAnom();spawnDk();let men=0,looks=new Set();
 for(let i=0;i<900;i++){P.hp=P.maxHp;P.xp=0;G.queue.length=0;if(modal)show(null);if(i%100===99&&G.pet)G.pet.lv=Math.min(10,G.pet.lv+1);if(i%60===0)for(let j=0;j<4;j++)spawnEnemy([...curStg().early,...curStg().late][j%3],P.x+60-j*40,P.y+(j%2?40:-40));P.x+=Math.cos(i/80)*.9;P.y+=Math.sin(i/80)*.9;update(1/60);if(i%4===0)render();men=Math.max(men,G.spirits.length);for(const s of G.spirits)looks.add(s.look);}hud();return [men,[...looks].sort().join()];}"""
TALE = r"""()=>{show(null);Object.assign(meta.set,{vfx:'on',perf:'high',ent:1});applyPerf();resize();taleStart('woochi');let shade=0,clone=0,boss=0;const T0=TALE_T;for(let i=0;i<60*400;i++){if(modal){if(modal==='scene'){armUntil=0;sceneNext();}else{G.queue.length=0;show(null);}}if(G.over)break;G.P.hp=G.P.maxHp=1e7;G.P.iframe=9;if(G.tale.act<2){G.tale.force=true;if(G.boss)kill(G.boss);if(G.st<T0-1&&!G.boss)G.st=T0-1;}
  else{if(!boss&&i%2===0&&shade>200&&G.st<T0-1)G.st=T0-1;if(G.boss){boss++;if(boss===200){BSK.clones.start(G.boss);BSK.clones.tick(G.boss,.01);}clone=Math.max(clone,G.enemies.filter(e=>e.clone).length);if(boss>700)break;}if(G.enemies.some(e=>e.kind==='jwshade'))shade++;}
  update(1/60);if(i%5===0)render();}return [G.tale.act,shade>0,clone,boss>0,bigBoss('jwclone')];}"""
with sync_playwright() as p:
    br = p.chromium.launch()
    def page(view, lang='ko-KR', **kw):
        ctx = br.new_context(locale=lang, **VIEW[view], **kw); ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file://' + str(game)); pg.wait_for_timeout(300); pg.add_style_tag(content='#ach,#toast{display:none!important}'); pg.evaluate(START)
        return ctx, pg, errs
    ctx, pg, errs = page('phone')
    if not pg.evaluate("()=>typeof ALLY_ART!=='undefined'"): print('FAIL | 조력자의 새 그림이 없음'); sys.exit(1)
    ctx.close()
    if out: out.mkdir(parents=True, exist_ok=True)
    for tag, view, lang in [(v, v, 'ko-KR') for v in VIEW] + [('phone-zh', 'phone', 'zh-CN'), ('small-zh', 'small', 'zh-CN')]:
        ctx, pg, errs = page(view, lang)
        for w, n in (('pick', 15), ('hub', 6), ('stat', 1)):
            r = pg.evaluate(WIN, w); ok(not r[0] and r[1] >= n and r[2], f'{tag} {w}: {r}')
            if out: pg.screenshot(path=str(out / f'{tag}_{w}.png'))
        if tag == 'pc':
            for vw, vh in ((1366, 768), (1440, 900)):
                pg.set_viewport_size({'width': vw, 'height': vh}); pg.evaluate(WIN, 'pick'); lo = pg.evaluate("()=>Math.round(Math.max(...[...document.querySelectorAll('#petCards .adv')].map(e=>e.getBoundingClientRect().bottom)))"); ok(lo <= vh, f'PC {vw}×{vh} 고르는 창이 한 화면을 넘음 {lo}')
        if tag == 'phone': pg.evaluate(WIN, 'hub'); m = pg.evaluate(MOVE); ok(len(m) == 2 and 0 in m, f'본부의 두 장면이 바뀌지 않음 {m}')
        ok(not errs, f'{tag} 창 화면 오류 {errs[:3]}'); ctx.close()
    ctx, pg, errs = page('phone', reduced_motion='reduce'); pg.evaluate(WIN, 'hub'); m = pg.evaluate(MOVE); ok(m == [0], f'「움직임 줄이기」에서도 움직임 {m}'); ctx.close()
    for view in ('phone', 'pc'):
        ctx, pg, errs = page(view); low = [1e9, '']; least = [9, '']
        for st in range(15):
            for id, see, rim in pg.evaluate(SEE, st):
                low = min(low, [rim, f'{st+1}막 {id}']); least = min(least, [see, f'{st+1}막 {id}'])
                ok(see >= 0.8, f'{view} {st+1}막 {id} 보이는 몫 {see}'); ok(rim >= 24, f'{view} {st+1}막 {id} 둘레가 땅에 묻힘 {rim}')
        print(f'{view}: 땅과 가장 비슷한 둘레 {low[0]}({low[1]}) · 가장 적게 보이는 몫 {least[0]}({least[1]})'); ok(not errs, f'{view} 화면 오류 {errs[:3]}'); ctx.close()
    R = []
    for _ in range(2): ctx, pg, errs = page('phone'); R.append(pg.evaluate(CROWD)); ok(not errs, f'몰린 화면 오류 {errs[:3]}'); ctx.close()
    for a, c in zip(*R):
        t, q = min(a[3][1], c[3][1]), max(a[3][0], c[3][0]); ok(a[1] == 24 and a[2][1] >= a[2][0] * 0.8, f'{a[0]}막 몰린 화면의 퇴마사 {a}'); ok(t <= max(8, q * 3), f'{a[0]}막 스물넷 한 장면 {t}ms(없을 때 {q}ms)')
    print('스물넷과 보스 한 장면(ms): ' + ', '.join(f'{a[0]}막 {min(a[3][1], c[3][1])}(없을 때 {min(a[3][0], c[3][0])})' for a, c in zip(*R)))
    i = 0
    for view in ('phone', 'pc'):
        ctx, pg, errs = page(view)
        for o in (dict(), dict(ent=2), dict(ent=2, perf='low'), dict(refine='off', vfx='off')):
            pet, sky, st = ('tiger', 'bear', 'falcon')[i % 3], ('pung', 'usa', 'unsa')[i % 3], (i * 4) % 15; i += 1; men, looks = pg.evaluate(FIGHT, [st, o, pet, sky])
            ok(men >= 20 and all(x in looks for x in ('navy', 'peddler', 'porter', 'uibyeong', 'yeokjol')), f'{view} {st+1}막 부르는 사람이 모자람 {men} {looks}'); ok(not errs, f'{view} {st+1}막 {o} 화면 오류 {errs[:2]}'); errs.clear()
        t = pg.evaluate(TALE); ok(t[0] == 2 and t[1] and t[2] == 8 and t[3] and t[4], f'{view} 설화 3막 {t}'); ok(not errs, f'{view} 설화 화면 오류 {errs[:2]}'); ctx.close()
    br.close()
print('FAIL | ' + ' | '.join(fails) if fails else 'PASS allies')
sys.exit(1 if fails else 0)
