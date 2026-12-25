"""중간 보스의 두 모습과 새 엘리트(v23.5, 실제 브라우저)
사용: python3 tests/browser/mids.py [게임.html] [캡처 폴더]
 - 다섯 중간 보스의 두 모습과 엘리트 열이 화면에 보이고 저마다 다름(그림이 있을 때와 없을 때의 차이로 잼)
 - 진짜로 돌려서 체력 절반에서 한 번 변함: 멈춘 시간 1.1초, 이름·말풍선·알림과 피하는 법 한 줄이 화면 안, 화면 오류 0
 - 새 기술 다섯: 한 장면을 그리는 데 평균 8ms 이하(시험하는 컴퓨터가 느려진 때에는 기술 없는 장면의 2.8배 이하)
 - 엘리트와 보스의 그림을 미리 만드는 장면은 40ms 이하(두 번 재어 나은 쪽), 한 장면에 한 장씩
 - 피하는 데 꼭 필요한 것(구멍의 숫자, 명주실과 흙, 인형과 실)은 분위기 효과를 꺼도 보임
 - 부르는 말 셋이 화면 안에 있고 서로 겹치지 않음. 휴대폰을 눕히거나 창이 낮아도 위쪽의 이름·체력 막대·시계에 가리지 않음
 - 체력 막대 이름 한 줄, 도감·도움말이 칸을 넘지 않음
 - 쓰러진 자리에 남는 몸이 새 그림
휴대폰(390×844, 눕혀서 844×390)·PC(1280×720), 한국어·간체
설계: docs/superpowers/specs/2026-12-25-mids-and-elites-design.md
"""
import sys, pathlib
from playwright.sync_api import sync_playwright
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'index.html').resolve()
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/mids'); out.mkdir(parents=True, exist_ok=True)
fails = []
def ok(c, m):
    if not c: fails.append(m)
INIT = "window.requestAnimationFrame=()=>0;window.__pn=performance.now.bind(performance);"
SETUP = r"""()=>{meta.set.story=false;meta.set.vfx='on';window.ST={yagwang:0,jangsan:1,geumdwaeji:2,geodaeha:3,yeommae:4};window.ACT5=Object.keys(ELITE_ART).filter(id=>EN[id]&&EN[id].st<=5);/* v23.6: 제6~10막은 bosses6.py가 본다 */
 window.__calm=()=>{G.queue.length=0;G.spawnT=G.eliteT=G.potT=1e9;G.anom=G.trace=G.shrine=G.dk=null;G.skyAt=G.tmAt=undefined;G.P.hp=G.P.maxHp=1e6;G.P.iframe=9;};
 window.__field=(st)=>{document.querySelectorAll('.screen,.modal').forEach(x=>x.hidden=true);newGame('seonbi',null,0,'normal','normal',7);show(null);G.stage=st;G.st=70;G.midDone=G.swarmDone=true;G.shrineN=9;G.enemies.length=0;G.weapons.length=0;G.ap=null;__calm();};
 window.__mid=(id,pn)=>{__field(ST[id]);spawnBoss(id,true);G.enemies=G.enemies.filter(q=>q.boss);const e=G.mid;e.x=G.P.x+(W>300?70:46);e.y=G.P.y-6;if(pn)e.pn=pn;e.ults=[];e.cd=1e9;e.hp=e.maxHp=1e9;return e;};
 window.__grab=()=>b.getImageData(0,0,buf.width,buf.height).data;
 window.__diff=(a,c,m=40)=>{let k=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-c[i])+Math.abs(a[i+1]-c[i+1])+Math.abs(a[i+2]-c[i+2])>m)k++;return Math.round(k/(buf.width/W)**2);};}"""
FORMS = r"""()=>{const res={},same=[];for(const id in ST){const P=[];for(let n=0;n<2;n++){__mid(id,n);for(let i=0;i<8;i++)render();const a=__grab();P.push(a);const d0=drawBigBoss;drawBigBoss=()=>0;render();res[id+(n+1)]=__diff(a,__grab());drawBigBoss=d0;}const d=__diff(P[0],P[1]);if(d<300)same.push(id+' '+d);}return [res,same];}"""
ELITES = r"""()=>{const res={},same=[];for(const id of ACT5){__field(EN[id].st-1);const e=spawnEnemy(id,G.P.x+44,G.P.y);G.enemies=[e];e.elite=true;e.hp=e.maxHp=1e6;for(let i=0;i<4;i++)render();const a=__grab();G.enemies=[];render();res[id]=__diff(a,__grab());
  const F=[0,2].map(f=>{const c=elitePic(id,f).n,x=document.createElement('canvas');x.width=x.height=80;x.getContext('2d').drawImage(c,0,0);return x.getContext('2d').getImageData(0,0,80,80).data;});let k=0;for(let i=0;i<F[0].length;i+=4)if(Math.abs(F[0][i]-F[1][i])+Math.abs(F[0][i+3]-F[1][i+3])>40)k++;if(k<120)same.push(id+' '+k);}return [res,same];}"""
MORPH = r"""(id)=>{const e=__mid(id,0),R={};e.hp=e.maxHp=1e6;e.hp=e.maxHp*.49;e.act=null;update(1/60);let t=0;while(G.morph&&t<4){__calm();e.cd=1e9;update(1/60);t+=1/60;}for(let i=0;i<12;i++){__calm();e.cd=1e9;update(1/60);}render();render();hud();
 R.pn=e.pn;R.stop=t;R.name=[$('#bossname').textContent,BOSS[id].m2.n];const q=GUIR.filter(z=>z.t==='b');R.bub=q.length;R.out=q.filter(z=>z.x<0||z.y<0||z.x+z.w>cvs.width||z.y+z.h>cvs.height).length;
 for(const a of document.getAnimations()){a.pause();a.currentTime=900;}const T=$('#toast').lastElementChild,r=T&&T.getBoundingClientRect(),h=T&&T.querySelector('em'),B=$('#bossbar').getBoundingClientRect();R.toast=r?[Math.round(r.left),Math.round(r.right),Math.round(r.top),Math.round(r.bottom),Math.round(B.bottom)]:null;R.fit=!!r&&r.left>=0&&r.right<=innerWidth&&r.top>=B.bottom-1&&!!h&&h.textContent===BOSS[id].m2.hint&&[T,h].every(x=>x.scrollWidth<=x.clientWidth+1);
 const n0=e.pn;e.hp=e.maxHp*.1;for(let i=0;i<30;i++){__calm();e.cd=1e9;update(1/60);}R.again=e.pn!==n0||!!G.morph;return R;}"""
QUIET = r"""()=>{const T=[];for(const id in ST){const e=__mid(id,1);for(let i=0;i<8;i++)render();for(let i=0;i<60;i++){__calm();e.cd=1e9;update(1/60);const t=__pn();render();b.getImageData(0,0,1,1);T.push(__pn()-t);}}return T.reduce((x,y)=>x+y)/T.length;}"""
SKILLS = r"""()=>{const out=[];for(const id in ST){const sk=BOSS[id].m2.add[0],e=__mid(id,1);for(let i=0;i<8;i++)render();e.act=sk;BSK[sk].start(e);const T=[];let a=0,see=0,done=0;
  for(let i=0;i<420;i++){__calm();e.cd=1e9;if(!e.act)done++;if(done>20)break;a+=.02;joy={id:1,active:true,ox:0,oy:0,x:Math.cos(a)*40,y:Math.sin(a)*40};update(1/60);if(modal)show(null);const t=__pn();render();b.getImageData(0,0,1,1);T.push(__pn()-t);see=Math.max(see,G.warns.length+G.ebul.length+G.ezones.length+(G.doll?1:0));}
  joy=null;T.sort((x,y)=>x-y);out.push([sk,+(T.reduce((x,y)=>x+y)/T.length).toFixed(1),+T[Math.floor(T.length*.95)].toFixed(1),see]);}return out;}"""
WARM = r"""()=>{const T=[];let all=0;for(const st of [0,1,2,3,4]){for(const k in BOSS_PICS)delete BOSS_PICS[k];for(const k in BIT_PICS)delete BIT_PICS[k];for(const k in ELITE_PICS)delete ELITE_PICS[k];newGame('seonbi',null,0,'normal','normal',7);show(null);G.stage=st;__calm();const N=()=>Object.keys(BOSS_PICS).length+Object.keys(ELITE_PICS).length;const n0=N();for(let i=0;i<18;i++){const n=N(),t=__pn();bossWarm();b.getImageData(0,0,1,1);T.push([+(__pn()-t).toFixed(1),N()-n]);}all+=N();}return [Math.max(...T.map(q=>q[0])),Math.max(...T.map(q=>q[1])),all];}"""
MUST = r"""(vfx)=>{meta.set.vfx=vfx;const R={},hide=(o,f)=>{const a=__grab();const k=f();render();const c=__grab();k();return __diff(a,c,60);};
 let e=__mid('yagwang',1);e.act='sieveCount';BSK.sieveCount.start(e);for(let i=0;i<60;i++){__calm();e.cd=1e9;update(1/60);}render();R.num=hide(0,()=>{const L=G.warns.map(w=>w.num);G.warns.forEach(w=>w.num=0);return ()=>G.warns.forEach((w,i)=>w.num=L[i]);});
 e=__mid('geumdwaeji',1);e.act='goldBurrow';BSK.goldBurrow.start(e);for(let i=0;i<70;i++){__calm();e.cd=1e9;G.P.x+=1.2;update(1/60);}render();R.silk=hide(0,()=>{const a=e.act;e.act=null;return ()=>{e.act=a;};});
 e=__mid('yeommae',1);e.act='dollHex';BSK.dollHex.start(e);for(let i=0;i<30;i++){__calm();e.cd=1e9;update(1/60);}render();R.doll=hide(0,()=>{const d=G.doll;G.doll=null;return ()=>{G.doll=d;};});meta.set.vfx='on';return R;}"""
CALLS = r"""()=>{const bad=[];let n=0;const seen={};for(let s=0;s<8;s++){const e=__mid('jangsan',1);G.P.x+=s*37;G.P.y+=s*23;e.x=G.P.x+40;e.y=G.P.y;e.act='voiceCall';BSK.voiceCall.start(e);for(let i=0;i<230;i++){__calm();e.cd=1e9;update(1/60);if(i%10)continue;render();const L=GUIR.filter(z=>z.t==='b');for(const q of BUBQ)seen[q.txt]=1;if(L.length<3)continue;n++;for(const z of L)if(z.x<0||z.y<0||z.x+z.w>cvs.width||z.y+z.h>cvs.height)bad.push('화면 밖 '+[z.x,z.y,z.w,z.h].map(Math.round));for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],c=L[j];if(Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x)>2&&Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y)>2)bad.push('겹침');}}}return [n,bad.slice(0,3),Object.keys(seen)];}"""
COVER = r"""()=>{document.querySelector('#hud').hidden=false;let n=0,half=0,part=0,most=0,far=0;for(let s=0;s<10;s++){const e=__mid('jangsan',1);G.seed=s;for(let i=0;i<s;i++)rand();e.x=G.P.x+40;e.y=G.P.y;e.act='voiceCall';BSK.voiceCall.start(e);
 for(let i=0;i<330;i++){__calm();e.cd=1e9;update(1/60);if(modal)show(null);if(i%30!==20)continue;hud();render();const cr=cvs.getBoundingClientRect(),H=['#bossbar','.hudrow .center'].map(q=>document.querySelector(q).getBoundingClientRect()),k=S*DPR,py=(G.P.y-RCY)*k;
  for(const z of GUIR.filter(z=>z.t==='b')){const l=z.x/DPR+cr.left,t=z.y/DPR+cr.top,w=z.w/DPR,h=z.h/DPR;let c=0;for(const r of H){const a=Math.min(l+w,r.right)-Math.max(l,r.left),q=Math.min(t+h,r.bottom)-Math.max(t,r.top);if(a>0&&q>0)c+=a*q;}c/=w*h;n++;most=Math.max(most,c);if(c>.5)half++;if(c>.2)part++;}
  for(const q of BUBQ.filter(q=>!q.boss)){const c=GUIR.filter(z=>z.t==='b').some(z=>Math.abs(z.x+z.w/2-q.x*k)<z.w/2+4&&(z.y+z.h/2-py)*(q.y*k-py)>-1);if(!c)far++;}}}return [n,half,part,+most.toFixed(2),far];}"""
NAMES = r"""()=>{const o=[];document.querySelector('#hud').hidden=false;for(const id in ST)for(let n=0;n<2;n++){const e=__mid(id,n);for(const k of n?[...e.def.skills,...e.def.m2.add]:e.def.skills){e.act=k;hud();const r=$('#bossname').getBoundingClientRect(),q=$('#bossbar').getBoundingClientRect();if(r.height>30||r.width>q.width||!r.width)o.push($('#bossname').textContent+' '+Math.round(r.width)+'×'+Math.round(r.height));}}return o;}"""
CODEX = r"""async()=>{meta.seen={};for(const id in ST)meta.seen[id]={k:1};for(const id of ACT5)if(id!=='gildal')meta.seen[id]={k:2};openCodex('title');codexTab='dogam';renderCodex();while(document.querySelector('#codexBody img[data-form]'))fillForms();await Promise.all([...document.querySelectorAll('.dgrid img')].map(i=>i.decode()));const bad=[];const L=[...document.querySelectorAll('.dgrid .big')],E=[...document.querySelectorAll('.dgrid .mon')];
 for(const [A,n,min] of [[L,2,40],[E,1,50]])for(const d of A){const r=d.querySelector('.forms').getBoundingClientRect(),I=[...d.querySelectorAll('.forms img')].map(i=>i.getBoundingClientRect());if(I.length!==n)bad.push('그림 '+I.length);for(let i=0;i<I.length;i++){if(I[i].left<r.left-1||I[i].right>r.right+1||I[i].top<r.top-1||I[i].bottom>r.bottom+1||I[i].width<min)bad.push('칸 밖 '+i+' '+Math.round(I[i].left-r.left)+'~'+Math.round(I[i].right-r.left)+'/'+Math.round(r.width)+' '+Math.round(I[i].height)+'/'+Math.round(r.height));if(i&&I[i].left<I[i-1].right-1)bad.push('겹침 '+i);}const q=d.getBoundingClientRect(),t=d.querySelector('p').getBoundingClientRect();if(t.bottom>q.bottom+1||t.right>q.right+1||t.top<r.bottom-1)bad.push('글이 칸 밖');}
 if(document.querySelectorAll('[data-form]').length)bad.push('안 채운 그림');L[0].scrollIntoView();return [L.length,E.length,bad,document.documentElement.scrollWidth<=innerWidth+1];}"""
HELP = r"""()=>{meta.seen={};for(const id in ST)meta.seen[id]={k:1};openHelp('title');helpTab='foe';renderHelp();const B=$('#helpBody'),bad=[...B.querySelectorAll('.hcard')].filter(x=>x.scrollWidth>x.clientWidth+1).length,t=B.textContent;const c=[...B.querySelectorAll('.hcard')][1];if(c)c.scrollIntoView();return [bad,document.documentElement.scrollWidth<=innerWidth+1,Object.keys(ST).every(id=>t.includes(BOSS[id].m2.n)&&t.includes(BSK[BOSS[id].m2.add[0]].label))];}"""
FALLEN = r"""()=>{const res={};for(const id of ['jangsan','geumdwaeji','geodaeha','samjokgu','heukho','tanju','gomnaru']){__field(EN[id].st-1);let e;if(BOSS[id]){spawnBoss(id,true);e=G.mid;e.pn=1;}else{e=spawnEnemy(id,G.P.x+40,G.P.y);e.elite=true;}G.enemies=[e];e.x=G.P.x+(W>300?60:44);e.y=G.P.y+6;e.hp=0;G.fallen.length=0;kill(e);for(let i=0;i<120;i++){__calm();G.enemies=G.enemies.filter(q=>q===e);update(1/60);if(modal)show(null);}G.enemies=[];G.gems.length=G.items.length=G.fx.length=0;for(let i=0;i<3;i++)render();const a=__grab(),L=G.fallen.slice();G.fallen.length=0;render();res[id]=[L.length,__diff(a,__grab()),L.map(q=>q.e?q.e.kind:q.k)];}return res;}"""
with sync_playwright() as p:
    br = p.chromium.launch()
    for tag, lang, opt in (('phone', 'ko-KR', dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)), ('pc', 'ko-KR', dict(viewport={'width': 1280, 'height': 720})), ('phone-zh', 'zh-CN', dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2))):
        ctx = br.new_context(locale=lang, **opt); ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort()); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file://' + str(game)); pg.wait_for_timeout(400); pg.add_style_tag(content='#ach{display:none!important}')
        if not pg.evaluate("()=>typeof ELITE_ART!=='undefined'&&!!BOSS.yagwang.m2"): fails.append('새 그림이나 둘째 모습이 없음'); break
        pg.evaluate(SETUP)
        if tag != 'phone-zh':
            F, same = pg.evaluate(FORMS); E, still = pg.evaluate(ELITES)
            for k, v in {**F, **E}.items(): ok(v > (700 if k in F else 250), f'{tag} {k} 화면에 보이는 칸 {v}')
            ok(not same, f'{tag} 두 모습이 비슷함 {same}'); ok(not still, f'{tag} 행동 장면이 비슷함 {still}')
            w = min(pg.evaluate(WARM), pg.evaluate(WARM)); ok(w[0] <= 40 and w[1] <= 1, f'{tag} 미리 만들기 가장 긴 장면 {w[0]}ms, 한 장면에 {w[1]}장, 모두 {w[2]}장')
            q0 = pg.evaluate(QUIET); S = pg.evaluate(SKILLS); quiet = max(q0, pg.evaluate(QUIET)); lim = max(8, quiet * 2.8); slow = [s for s in S if s[1] > lim]; ok(len(S) == 5 and not slow, f'{tag} {lim:.1f}ms 넘는 기술 {slow}'); ok(all(s[3] for s in S), f'{tag} 아무것도 없는 기술 {[s[0] for s in S if not s[3]]}')
            m = max(S, key=lambda s: s[1]); print(f'{tag}: 가장 무거운 기술 {m[0]} 평균 {m[1]}ms(95% {m[2]}ms), 기술 없는 장면 {quiet:.1f}ms · 그림 미리 만들기 최대 {w[0]}ms({w[2]}장) · 보이는 칸 보스 {min(F.values())}~{max(F.values())}, 엘리트 {min(E.values())}~{max(E.values())}')
            for v in ('on', 'off'):
                r = pg.evaluate(MUST, v); ok(r['num'] > 150 and r['silk'] > 60 and r['doll'] > 120, f'{tag} 분위기 {v}: 숫자·실·인형 {r}')
            r = pg.evaluate(FALLEN); ok(all(q[0] >= 1 and q[1] > 200 for q in r.values()), f'{tag} 남는 몸 {r}')
        for id in ('yagwang', 'jangsan', 'geumdwaeji', 'geodaeha', 'yeommae'):
            r = pg.evaluate(MORPH, id); ok(r['pn'] == 1 and 1.0 < r['stop'] < 1.2 and not r['again'], f'{tag} {id} 변신 {r}')
            ok(r['name'][0] == r['name'][1] and r['bub'] == 1 and not r['out'] and r['fit'], f'{tag} {id} 이름·말풍선·알림 {r}')
            pg.screenshot(path=str(out / f'{tag}_{id}.png'))
        v = pg.evaluate(COVER); ok(v[0] > 60 and not v[1] and not v[2] and not v[4], f'{tag} 부르는 말이 위쪽 표시에 가림: {v[0]}개 가운데 절반 넘게 {v[1]}, 5분의 1 넘게 {v[2]} (가장 많이 {v[3]}), 부르는 쪽 건너편으로 넘어감 {v[4]}')
        c = pg.evaluate(CALLS); ok(c[0] >= 8 and not c[1], f'{tag} 부르는 말 {c}'); ok(len([t for t in c[2] if t in (['여기야!', '살려 줘!', '이리 온!'] if tag != 'phone-zh' else ['在这儿！', '救命啊！', '过来呀！'])]) == 3, f'{tag} 부르는 말의 글 {c[2]}')
        n = pg.evaluate(NAMES); ok(not n, f'{tag} 체력 막대 이름이 두 줄이거나 막대보다 넓음 {n[:4]}')
        c = pg.evaluate(CODEX); ok(c[0] == 5 and c[1] == 9 and not c[2] and c[3], f'{tag} 도감 {c}'); pg.screenshot(path=str(out / f'{tag}_codex.png'))
        h = pg.evaluate(HELP); ok(h[0] == 0 and h[1] and h[2], f'{tag} 도움말 {h}'); pg.screenshot(path=str(out / f'{tag}_help.png'))
        ok(not errs, f'{tag} 화면 오류 {errs[:3]}'); ctx.close()
    # 휴대폰을 눕혔을 때: 위쪽 표시가 화면의 많은 자리를 차지한다
    ctx = br.new_context(locale='ko-KR', viewport={'width': 844, 'height': 390}, is_mobile=True, has_touch=True, device_scale_factor=2); ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort()); pg = ctx.new_page()
    pg.goto('file://' + str(game)); pg.wait_for_timeout(400); pg.add_style_tag(content='#ach{display:none!important}'); pg.evaluate(SETUP)
    v = pg.evaluate(COVER); ok(v[0] > 60 and not v[1] and not v[2] and not v[4], f'눕힌 휴대폰 부르는 말이 위쪽 표시에 가림: {v[0]}개 가운데 절반 넘게 {v[1]}, 5분의 1 넘게 {v[2]} (가장 많이 {v[3]}), 부르는 쪽 건너편으로 넘어감 {v[4]}'); pg.screenshot(path=str(out / 'wide_calls.png')); ctx.close()
    br.close()
print('FAIL | ' + ' | '.join(fails) if fails else 'PASS mids')
sys.exit(1 if fails else 0)
