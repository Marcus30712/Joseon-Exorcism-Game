"""막 보스의 세 모습과 변신(v23.2, 실제 브라우저)
사용: python3 tests/browser/boss_phase.py [게임.html] [캡처 폴더]
 - 다섯 보스의 세 모습이 화면에 보이고 저마다 다름(그림이 있을 때와 없을 때의 차이로 잼)
 - 진짜로 돌려서 70%·40%에서 두 번 변신함: 멈춘 시간 1.5초, 이름·눈금·알림·말풍선, 화면 오류 0
 - 새 기술 서른 가지: 한 장면을 그리는 데 평균 8ms 이하(시험하는 컴퓨터가 느려진 때에는 기술 없는 장면의 2.8배 이하), 예고와 물건이 화면에 보임
 - 보스 그림을 미리 만드는 장면은 40ms 이하(두 번 재어 나은 쪽), 한 장면에 한 장씩
 - 체력 막대 이름 한 줄, 말풍선·도감·원정 고르기·과업 배지가 칸을 넘지 않음
 - 보스가 화면 위쪽이나 구석에 있어도 말풍선이 위쪽의 막대·칸·시계·수치·체력 막대·큰 알림에 가리지 않고 퇴마사를 덮지 않음(창 크기 여섯 가지)
휴대폰(390×844)·PC(1280×720), 한국어·간체
설계: docs/superpowers/specs/2026-12-24-act-bosses-design.md
"""
import sys, pathlib
from playwright.sync_api import sync_playwright
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'index.html').resolve()
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/boss_phase'); out.mkdir(parents=True, exist_ok=True)
fails = []
def ok(c, m):
    if not c: fails.append(m)
INIT = "window.requestAnimationFrame=()=>0;window.__pn=performance.now.bind(performance);"
SETUP = r"""()=>{meta.set.story=false;meta.set.vfx='on';window.ST={dokchief:0,gumiho:1,gangcheol:2,imugi:3,eoduk:4};
 window.__calm=()=>{G.queue.length=0;G.spawnT=G.eliteT=G.potT=1e9;G.anom=G.trace=G.shrine=G.dk=null;G.skyAt=G.tmAt=undefined;G.P.hp=G.P.maxHp=1e6;G.P.iframe=9;};
 window.__stage=(id,pn,mode='normal')=>{document.querySelectorAll('.screen,.modal').forEach(x=>x.hidden=true);newGame('seonbi',null,0,'normal',mode,7);show(null);G.stage=ST[id];G.st=121;G.midDone=G.swarmDone=true;G.shrineN=9;G.enemies.length=0;G.weapons.length=0;G.ap=null;__calm();spawnBoss(id,false);const e=G.boss;e.x=G.P.x+(W>300?70:46);e.y=G.P.y-6;if(pn)e.pn=pn;e.ults=[];e.cd=1e9;e.hp=e.maxHp=1e9;if(e.segs)e.segs.forEach((s,i)=>{s.x=e.x+10+i*6;s.y=e.y+4;});return e;};
 window.__grab=()=>b.getImageData(0,0,buf.width,buf.height).data;}"""
FORMS = r"""()=>{const res={};for(const id in ST)for(let n=0;n<3;n++){const e=__stage(id,n);for(let i=0;i<8;i++)render();const a=__grab();const d0=drawBigBoss;drawBigBoss=()=>0;render();const c=__grab();drawBigBoss=d0;let k=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-c[i])+Math.abs(a[i+1]-c[i+1])+Math.abs(a[i+2]-c[i+2])>40)k++;res[id+(n+1)]=Math.round(k/(buf.width/W)**2);}return res;}"""
SAME = r"""()=>{const same=[];for(const id in ST){const P=[];for(let n=0;n<3;n++){__stage(id,n);for(let i=0;i<8;i++)render();P.push(__grab());}for(const [i,j] of [[0,1],[1,2],[0,2]]){let k=0;for(let q=0;q<P[i].length;q+=4)if(Math.abs(P[i][q]-P[j][q])+Math.abs(P[i][q+1]-P[j][q+1])>40)k++;if(k<400)same.push(id+(i+1)+'='+(j+1)+' '+k);}}return same;}"""
MORPH = r"""(id)=>{const e=__stage(id,0),R={pn:[],stop:[],names:[],bub:[],out:0};e.hp=e.maxHp=1e6;e.def=BOSS[id];for(const at of [.69,.39]){e.hp=e.maxHp*at;e.cd=1e9;__calm();e.act=null;update(1/60);let t=0,seen=0;while(G.morph&&t<4){__calm();update(1/60);t+=1/60;}render();render();hud();R.pn.push(e.pn);R.stop.push(t);R.names.push([$('#bossname').textContent,phaseDef(e).n]);const q=GUIR.filter(z=>z.t==='b');R.bub.push(q.length);for(const z of q)if(z.x<0||z.y<0||z.x+z.w>cvs.width||z.y+z.h>cvs.height)R.out++;R.ults=e.ults.length;}return R;}"""
QUIET = r"""()=>{const T=[];for(const id in ST){const e=__stage(id,1);for(let i=0;i<8;i++)render();for(let i=0;i<60;i++){__calm();e.cd=1e9;update(1/60);const t=__pn();render();b.getImageData(0,0,1,1);T.push(__pn()-t);}}return T.reduce((x,y)=>x+y)/T.length;}"""
SKILLS = r"""()=>{const out=[];for(const id in ST)for(const pn of [1,2]){const D=pn===1?BOSS[id].p2:BOSS[id].p3;for(const sk of [...D.add,D.ult.sk]){const e=__stage(id,pn);for(let i=0;i<8;i++)render();e.act=sk;BSK[sk].start(e);const T=[];let a=0,see=0,bits=0;
  for(let i=0;i<240;i++){__calm();e.cd=1e9;a+=.02;joy={id:1,active:true,ox:0,oy:0,x:Math.cos(a)*40,y:Math.sin(a)*40};update(1/60);if(modal)show(null);const t=__pn();render();b.getImageData(0,0,1,1);T.push(__pn()-t);see=Math.max(see,G.warns.length+G.ebul.length+G.ezones.length+(G.lamp?1:0));bits=Math.max(bits,G.bits.length);}
  joy=null;T.sort((x,y)=>x-y);out.push([sk,+(T.reduce((x,y)=>x+y)/T.length).toFixed(1),+T[Math.floor(T.length*.95)].toFixed(1),see,bits]);}}return out;}"""
WARM = r"""()=>{for(const k in BOSS_PICS)delete BOSS_PICS[k];for(const k in BIT_PICS)delete BIT_PICS[k];const T=[];for(const st of [0,1,2,3,4]){newGame('seonbi',null,0,'normal','normal',7);show(null);G.stage=st;__calm();/* v23.5: 엘리트와 중간 보스의 그림이 먼저라 한 막에 열여섯 장 */for(let i=0;i<18;i++){const n=Object.keys(BOSS_PICS).length,t=__pn();bossWarm();b.getImageData(0,0,1,1);T.push([+(__pn()-t).toFixed(1),Object.keys(BOSS_PICS).length-n]);}}return [Math.max(...T.map(q=>q[0])),Math.max(...T.map(q=>q[1])),Object.keys(BOSS_PICS).filter(k=>Object.keys(ST).some(id=>k.startsWith(id))).length];}"""
NAMES = r"""()=>{const o=[];document.querySelector('#hud').hidden=false;for(const id in ST)for(let n=0;n<3;n++){const e=__stage(id,n);e.pn=n;const D=n===1?e.def.p2:e.def.p3;for(const k of n?[...D.add,D.ult.sk]:e.def.skills){e.act=k;hud();const r=$('#bossname').getBoundingClientRect(),q=$('#bossbar').getBoundingClientRect();if(r.height>30||r.width>q.width||!r.width)o.push($('#bossname').textContent+' '+Math.round(r.width)+'×'+Math.round(r.height));}}return o;}"""
BUBBLE = r"""(slots)=>{const bad=[];let n=0;document.querySelector('#hud').hidden=false;const put=()=>{if(typeof bubMove!=='undefined')bubMove.txt='';render();},HUDS=['.xpbar','#slots','.hudrow .center','#stats','#bossbar','#toast'];
 const look=tag=>{n++;const cr=cvs.getBoundingClientRect(),L=GUIR.filter(q=>q.t==='b'),z=L[0];if(L.length!==1){bad.push(tag+' 말풍선 '+L.length+'개');return;}const k=S*DPR,B={l:z.x/DPR,t:z.y/DPR,r:(z.x+z.w)/DPR,b:(z.y+z.h)/DPR},hit=(r,m)=>r.r-r.l>0&&r.b-r.t>0&&Math.min(B.r,r.r)-Math.max(B.l,r.l)>m&&Math.min(B.b,r.b)-Math.max(B.t,r.t)>m;
  if(B.l<0||B.t<0||B.r>innerWidth||B.b>innerHeight)bad.push(tag+' 화면 밖');for(const s of HUDS){const r=document.querySelector(s).getBoundingClientRect(),q={l:r.left-cr.left,t:r.top-cr.top,r:r.right-cr.left,b:r.bottom-cr.top};if(hit(q,3))bad.push(tag+' '+s+'에 가림 '+Math.round(B.t)+'~'+Math.round(B.b)+' / '+Math.round(q.t)+'~'+Math.round(q.b));}
  const h=G.P,x=(h.x-RCX)*S,y=(h.y-RCY)*S;if(hit({l:x-12*heroK()*S,r:x+12*heroK()*S,t:y-30*heroK()*S,b:y},1))bad.push(tag+' 퇴마사를 덮음');const e=G.boss,near=Math.abs((B.l+B.r)/2-x)<(B.r-B.l)/2+12*heroK()*S;if(near&&(e.y<h.y-30*heroK()?B.t>y-30*heroK()*S:e.y-bossNow(e).hgt>h.y&&B.b<y))bad.push(tag+' 퇴마사 건너편에 뜸 '+Math.round(B.t));if(!$('#toast').firstChild&&B.t>Math.max(BUBQ[0].y*S,document.querySelector('#bossbar').getBoundingClientRect().bottom+10,e.y>h.y?y+10:0))bad.push(tag+' 머리에서 너무 멂 '+Math.round(B.t)+' / 머리 '+Math.round(BUBQ[0].y*S));};
 for(const id in ST)for(const pn of [1,2])for(const [at,dx,dy] of [['위',0,-.3],['왼쪽 위',-.4,-.42],['오른쪽 위',.4,-.42],['곁',.12,-.08],['아래',0,.46]]){const e=__stage(id,pn-1);e.x=G.P.x+dx*W;e.y=G.P.y+dy*H;if(e.segs)e.segs.forEach((s,i)=>{s.x=e.x+i*4;s.y=e.y+4;});$('#slots').innerHTML='<div class="slot"></div>'.repeat(slots);
  e.hp=e.maxHp*(pn===1?.69:.39);for(let t=0;t<200&&!(e.sayT>G.time);t++){__calm();update(1/60);}hud();for(const a of document.getAnimations()){a.pause();a.currentTime=900;}put();const tag=id+(pn+1)+' '+at;look(tag+'(알림 있음)');$('#toast').innerHTML='';put();look(tag+'(알림 뒤)');}
 return [n,bad];}"""
CODEX = r"""async()=>{meta.seen=meta.seen||{};for(const id in ST)meta.seen[id]={k:1};openCodex('title');codexTab='dogam';renderCodex();while(document.querySelector('#codexBody img[data-form]'))fillForms();await Promise.all([...document.querySelectorAll('.forms img')].map(i=>i.decode()));const bad=[];const L=[...document.querySelectorAll('.dgrid .big')];
 for(const d of L){const r=d.querySelector('.forms').getBoundingClientRect(),I=[...d.querySelectorAll('.forms img')].map(i=>i.getBoundingClientRect());if(I.length!==3)bad.push('그림 '+I.length);for(let i=0;i<I.length;i++){if(I[i].left<r.left-1||I[i].right>r.right+1||I[i].width<40)bad.push('칸 밖 '+i+' '+Math.round(I[i].left-r.left)+'~'+Math.round(I[i].right-r.left)+'/'+Math.round(r.width));if(i&&I[i].left<I[i-1].right-1)bad.push('겹침 '+i);}}if(L.length)L[0].scrollIntoView();return [L.length,bad,document.documentElement.scrollWidth<=innerWidth+1];}"""
RUSH = r"""()=>{document.querySelectorAll('.screen').forEach(x=>x.hidden=true);newGame('seonbi',null,0,'normal','rush',9);G.queue.length=0;show(null);G.stage=1;rushRound();const I=[...document.querySelectorAll('#pickCards img')].map(i=>{const r=i.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)];});return I;}"""
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, lang, opt in (('phone', 'ko-KR', dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)), ('pc', 'ko-KR', dict(viewport={'width': 1280, 'height': 720})), ('phone-zh', 'zh-CN', dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2))):
        ctx = br.new_context(locale=lang, **opt); ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort()); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file://' + str(game)); pg.wait_for_timeout(400); pg.add_style_tag(content='#ach{display:none!important}')
        if not pg.evaluate("()=>typeof drawBigBoss==='function'"): fails.append('새 그림이 없음(drawBigBoss)'); break
        pg.evaluate(SETUP)
        if tag != 'phone-zh':
            F = pg.evaluate(FORMS)
            for k, v in F.items(): ok(v > 900, f'{tag} {k} 화면에 보이는 칸 {v}')
            ok(not pg.evaluate(SAME), f'{tag} 같은 모습 {pg.evaluate(SAME)}')
            w = min(pg.evaluate(WARM), pg.evaluate(WARM)); ok(w[0] <= 40 and w[1] <= 1 and w[2] == 30, f'{tag} 미리 만들기 가장 긴 장면 {w[0]}ms, 한 장면에 {w[1]}장, 모두 {w[2]}장')
            q0 = pg.evaluate(QUIET); S = pg.evaluate(SKILLS); quiet = max(q0, pg.evaluate(QUIET)); lim = max(8, quiet * 2.8); slow = [s for s in S if s[1] > lim]; ok(len(S) == 30 and not slow, f'{tag} {lim:.1f}ms 넘는 기술 {slow}'); ok(all(s[3] for s in S), f'{tag} 아무것도 없는 기술 {[s[0] for s in S if not s[3]]}')
            m = max(S, key=lambda s: s[1]); print(f'{tag}: 가장 무거운 기술 {m[0]} 평균 {m[1]}ms(95% {m[2]}ms), 기술 없는 장면 {quiet:.1f}ms · 그림 미리 만들기 최대 {w[0]}ms · 보이는 칸 {min(F.values())}~{max(F.values())}')
        for id in ('dokchief', 'gumiho', 'gangcheol', 'imugi', 'eoduk'):
            r = pg.evaluate(MORPH, id); ok(r['pn'] == [1, 2] and all(1.4 < t < 1.6 for t in r['stop']), f'{tag} {id} 변신 {r["pn"]} 멈춘 시간 {r["stop"]}')
            ok(all(a == b for a, b in r['names']) and r['bub'] == [1, 1] and not r['out'], f'{tag} {id} 이름·말풍선 {r["names"]} {r["bub"]} 화면 밖 {r["out"]}')
            pg.screenshot(path=str(out / f'{tag}_{id}.png'))
        n = pg.evaluate(NAMES); ok(not n, f'{tag} 체력 막대 이름이 두 줄이거나 막대보다 넓음 {n[:4]}')
        c = pg.evaluate(CODEX); ok(c[0] == 5 and not c[1] and c[2], f'{tag} 도감 {c}'); pg.screenshot(path=str(out / f'{tag}_codex.png'))
        q = pg.evaluate(RUSH); ok(len(q) == 3 and all(x[0] <= 48 and x[1] <= 48 for x in q), f'{tag} 원정 고르기 그림 {q}'); pg.screenshot(path=str(out / f'{tag}_rush.png'))
        ok(not errs, f'{tag} 화면 오류 {errs[:3]}'); ctx.close()
    for w, h, dpr in ((390, 844, 2), (360, 640, 2), (844, 390, 2), (854, 480, 1), (1280, 720, 1), (1920, 1080, 1)):
        ctx = br.new_context(locale='ko-KR', viewport={'width': w, 'height': h}, device_scale_factor=dpr, is_mobile=dpr > 1, has_touch=dpr > 1); ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort()); pg = ctx.new_page(); pg.goto('file://' + str(game)); pg.wait_for_timeout(300); pg.add_style_tag(content='#ach{display:none!important}'); pg.evaluate(SETUP)
        for slots in (6, 16):
            n, bad = pg.evaluate(BUBBLE, slots); ok(n == 100 and not bad, f'{w}×{h} 칸 {slots}개 말풍선 {len(bad)}/{n}: {bad[:3]}')
        ctx.close()
    br.close()
print('FAIL | ' + ' | '.join(fails) if fails else 'PASS boss_phase')
sys.exit(1 if fails else 0)
