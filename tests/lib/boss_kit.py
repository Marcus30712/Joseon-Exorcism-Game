"""막 보스·중간 보스·엘리트의 실제 화면 시험이 함께 쓰는 것 (bosses6.py · bosses7.py)
K = {BB: {막 보스: 막 번호(0부터)}, MM: {중간 보스: …}, EE: [엘리트], E2: [따로 보는 엘리트의 둘째 그림], long: 기술 하나를 돌려 볼 장면 수,
     card: 도움말에서 찍을 칸, fall: [[쓰러뜨려 볼 보스, 모습]], few: 남는 것이 작은 것들}
설계: docs/superpowers/specs/2026-12-25-6to10-design.md · 2026-12-25-11to15-design.md
"""
INIT = "window.requestAnimationFrame=()=>0;window.__pn=performance.now.bind(performance);"
PHONE = dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
PC = dict(viewport={'width': 1280, 'height': 720})
SETUP = r"""(K)=>{window.K=K;meta.set.story=false;meta.set.vfx='on';window.BB=K.BB;window.MM=K.MM;window.EE=K.EE;
 window.__calm=()=>{G.queue.length=0;G.spawnT=G.eliteT=G.potT=1e9;G.anom=G.trace=G.shrine=G.dk=null;G.skyAt=G.tmAt=undefined;G.P.hp=G.P.maxHp=1e6;G.P.iframe=9;};
 window.__field=(st,mode='normal')=>{document.querySelectorAll('.screen,.modal').forEach(x=>x.hidden=true);newGame('seonbi',null,0,'normal',mode,7);show(null);G.stage=st;G.st=70;G.midDone=G.swarmDone=true;G.shrineN=9;G.enemies.length=0;G.weapons.length=0;G.ap=null;joy=null;__calm();};
 window.__foe=(id,pn=0)=>{const mid=id in MM;__field(mid?MM[id]:BB[id]);spawnBoss(id,mid);G.enemies=G.enemies.filter(q=>q.boss);const e=mid?G.mid:G.boss;e.x=G.P.x+(W>300?70:46);e.y=G.P.y-6;if(pn)e.pn=pn;e.ults=[];e.cd=1e9;e.hp=e.maxHp=1e9;return e;};
 window.__skills=()=>[...Object.keys(BB).flatMap(id=>[1,2].flatMap(pn=>{const D=pn===1?BOSS[id].p2:BOSS[id].p3;return [...D.add,D.ult.sk].map(k=>[id,pn,k]);})),...Object.keys(MM).map(id=>[id,1,BOSS[id].m2.add[0]])];
 window.__grab=()=>b.getImageData(0,0,buf.width,buf.height).data;
 window.__diff=(a,c,m=40)=>{let k=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-c[i])+Math.abs(a[i+1]-c[i+1])+Math.abs(a[i+2]-c[i+2])>m)k++;return Math.round(k/(buf.width/W)**2);};}"""
FORMS = r"""()=>{const res={},same=[];for(const [M,n] of [[BB,3],[MM,2]])for(const id in M){const P=[];for(let k=0;k<n;k++){__foe(id,k);for(let i=0;i<8;i++)render();const a=__grab();P.push(a);const d0=drawBigBoss;drawBigBoss=()=>0;render();res[id+(k+1)]=__diff(a,__grab());drawBigBoss=d0;}for(let i=0;i<n;i++)for(let j=0;j<i;j++){const d=__diff(P[i],P[j]);if(d<300)same.push(id+(j+1)+'='+(i+1)+' '+d);}}return [res,same];}"""
ELITES = r"""()=>{const res={},same=[];for(const id of [...EE,...K.E2]){const kind=id.replace(/2$/,'');__field(EN[kind].st-1);const e=spawnEnemy(kind,G.P.x+44,G.P.y);G.enemies=[e];e.elite=true;e.hp=e.maxHp=1e6;if(id!==kind)e.spr2=id;for(let i=0;i<4;i++)render();const a=__grab();G.enemies=[];render();res[id]=__diff(a,__grab());
  const F=[0,2].map(f=>{const c=elitePic(id,f).n,x=document.createElement('canvas');x.width=x.height=90;x.getContext('2d').drawImage(c,0,0);return x.getContext('2d').getImageData(0,0,90,90).data;});let k=0;for(let i=0;i<F[0].length;i+=4)if(Math.abs(F[0][i]-F[1][i])+Math.abs(F[0][i+3]-F[1][i+3])>40)k++;if(k<120)same.push(id+' '+k);}return [res,same];}"""
MORPH = r"""(id)=>{const e=__foe(id,0),mid=id in MM,R={pn:[],stop:[],name:[],bub:[],out:0,fit:[]};e.hp=e.maxHp=1e6;for(const at of mid?[.49]:[.69,.39]){e.hp=e.maxHp*at;e.act=null;update(1/60);let t=0;while(G.morph&&t<4){__calm();e.cd=1e9;update(1/60);t+=1/60;}for(let i=0;i<12;i++){__calm();e.cd=1e9;update(1/60);}render();render();hud();
  R.pn.push(e.pn);R.stop.push(+t.toFixed(2));R.name.push($('#bossname').textContent===phaseDef(e).n);const q=GUIR.filter(z=>z.t==='b');R.bub.push(q.length);R.out+=q.filter(z=>z.x<0||z.y<0||z.x+z.w>cvs.width||z.y+z.h>cvs.height).length;
  for(const a of document.getAnimations()){a.pause();a.currentTime=900;}const T=$('#toast').lastElementChild,r=T&&T.getBoundingClientRect(),B=$('#bossbar').getBoundingClientRect();R.fit.push(!!r&&r.left>=0&&r.right<=innerWidth&&r.top>=B.bottom-1&&T.innerHTML.includes(phaseDef(e).n)&&(!mid||T.innerHTML.includes(BOSS[id].m2.hint))&&[T,...T.children].every(x=>x.scrollWidth<=x.clientWidth+1));}
 const n0=e.pn;e.hp=e.maxHp*.05;for(let i=0;i<30;i++){__calm();e.cd=1e9;update(1/60);}R.again=e.pn!==n0||!!G.morph;return R;}"""
QUIET = r"""()=>{const T=[];for(const id of [...Object.keys(BB),...Object.keys(MM)]){const e=__foe(id,1);for(let i=0;i<8;i++)render();for(let i=0;i<40;i++){__calm();e.cd=1e9;update(1/60);const t=__pn();render();b.getImageData(0,0,1,1);T.push(__pn()-t);}}return T.reduce((x,y)=>x+y)/T.length;}"""
SKILLS = r"""()=>{const out=[];for(const [id,pn,sk] of __skills()){const e=__foe(id,pn);for(let i=0;i<8;i++)render();e.act=sk;BSK[sk].start(e);const T=[];let a=0,see=0,done=0;
  for(let i=0;i<K.long;i++){__calm();e.cd=1e9;if(!e.act)done++;if(done>20)break;a+=.02;joy={id:1,active:true,ox:0,oy:0,x:Math.cos(a)*40,y:Math.sin(a)*40};update(1/60);if(modal)show(null);const t=__pn();render();b.getImageData(0,0,1,1);T.push(__pn()-t);see=Math.max(see,G.warns.length+G.ebul.length+G.ezones.length+(G.lamp?1:0)+G.haz.length+(G.rule?1:0));}
  joy=null;T.sort((x,y)=>x-y);out.push([sk,+(T.reduce((x,y)=>x+y)/T.length).toFixed(1),+T[Math.floor(T.length*.95)].toFixed(1),see]);}return out;}"""
WARM = r"""()=>{const T=[];let all=0;for(const st of new Set(Object.values(BB))){for(const O of [BOSS_PICS,BIT_PICS,ELITE_PICS])for(const k in O)delete O[k];newGame('seonbi',null,0,'normal','normal',7);show(null);G.stage=st;__calm();const N=()=>Object.keys(BOSS_PICS).length+Object.keys(ELITE_PICS).length;for(let i=0;i<24;i++){const n=N(),t=__pn();bossWarm();b.getImageData(0,0,1,1);T.push([+(__pn()-t).toFixed(1),N()-n]);}all+=N();}return [Math.max(...T.map(q=>q[0])),Math.max(...T.map(q=>q[1])),all];}"""
NAMES = r"""()=>{const o=[];document.querySelector('#hud').hidden=false;for(const id of [...Object.keys(BB),...Object.keys(MM)])for(let n=0;n<(id in BB?3:2);n++){const e=__foe(id,n),D=phaseDef(e);for(const k of [...e.def.skills,...(n?D.add:[]),...(n&&D.ult?[D.ult.sk]:[])]){e.act=k;hud();const r=$('#bossname').getBoundingClientRect(),q=$('#bossbar').getBoundingClientRect();if(r.height>30||r.width>q.width+1||!r.width||parseFloat(getComputedStyle($('#bossname')).fontSize)<11)o.push($('#bossname').textContent+' '+Math.round(r.width)+'×'+Math.round(r.height)+' '+getComputedStyle($('#bossname')).fontSize);}}return o;}"""
# 필살기의 안내 한 줄이 화면 안에서 잘리지 않음
HINTS = r"""()=>{document.querySelector('#hud').hidden=false;const bad=[];let n=0;for(const id in BB)for(const pn of [1,2]){const D=pn===1?BOSS[id].p2:BOSS[id].p3,e=__foe(id,pn);$('#toast').innerHTML='';e.hp=e.maxHp=1e6;e.ults=[pn===1?.6:.25];e.hp=e.maxHp*(pn===1?.59:.24);update(1/60);hud();for(const a of document.getAnimations()){a.pause();a.currentTime=900;}const T=$('#toast').lastElementChild,B=$('#bossbar').getBoundingClientRect();if(!T||!T.textContent.includes(D.ult.n)){bad.push(D.ult.n+' 알림 없음');continue;}n++;const r=T.getBoundingClientRect();if(r.left<0||r.right>innerWidth||r.top<B.bottom-1||[T,...T.children].some(x=>x.scrollWidth>x.clientWidth+1)||!BSK[D.ult.sk].hint||!T.textContent.includes(BSK[D.ult.sk].hint()))bad.push(D.ult.n+' '+[r.left,r.right,r.top].map(Math.round));}return [n,bad];}"""
BUBBLE = r"""(slots)=>{const bad=[];let n=0;document.querySelector('#hud').hidden=false;const put=()=>{bubMove.txt='';render();},HUDS=['.xpbar','#slots','.hudrow .center','#stats','#bossbar','#toast'];
 const look=tag=>{n++;const cr=cvs.getBoundingClientRect(),L=GUIR.filter(q=>q.t==='b'),z=L[0];if(L.length!==1){bad.push(tag+' 말풍선 '+L.length+'개');return;}const B={l:z.x/DPR,t:z.y/DPR,r:(z.x+z.w)/DPR,b:(z.y+z.h)/DPR},hit=(r,m)=>r.r-r.l>0&&r.b-r.t>0&&Math.min(B.r,r.r)-Math.max(B.l,r.l)>m&&Math.min(B.b,r.b)-Math.max(B.t,r.t)>m;
  if(B.l<0||B.t<0||B.r>innerWidth||B.b>innerHeight)bad.push(tag+' 화면 밖');for(const s of HUDS){const r=document.querySelector(s).getBoundingClientRect(),q={l:r.left-cr.left,t:r.top-cr.top,r:r.right-cr.left,b:r.bottom-cr.top};if(hit(q,3))bad.push(tag+' '+s+'에 가림');}const h=G.P,x=(h.x-RCX)*S,y=(h.y-RCY)*S;if(hit({l:x-12*heroK()*S,r:x+12*heroK()*S,t:y-30*heroK()*S,b:y},1))bad.push(tag+' 퇴마사를 덮음');};
 for(const id in BB)for(const pn of [1,2])for(const [at,dx,dy] of [['위',0,-.3],['왼쪽 위',-.4,-.42],['오른쪽 위',.4,-.42],['곁',.12,-.08],['아래',0,.46]]){const e=__foe(id,pn-1);e.x=G.P.x+dx*W;e.y=G.P.y+dy*H;$('#slots').innerHTML='<div class="slot"></div>'.repeat(slots);
  e.hp=e.maxHp*(pn===1?.69:.39);for(let t=0;t<200&&!(e.sayT>G.time);t++){__calm();update(1/60);}hud();for(const a of document.getAnimations()){a.pause();a.currentTime=900;}put();const tag=id+(pn+1)+' '+at;look(tag+'(알림 있음)');$('#toast').innerHTML='';put();look(tag+'(알림 뒤)');}
 return [n,bad];}"""
CODEX = r"""async()=>{meta.seen={};for(const id of [...Object.keys(BB),...Object.keys(MM),...EE])meta.seen[id]={k:1};openCodex('title');codexTab='dogam';renderCodex();while(document.querySelector('#codexBody img[data-form]'))fillForms();await Promise.all([...document.querySelectorAll('.dgrid img')].map(i=>i.decode()));const bad=[],L=[...document.querySelectorAll('.dgrid .big')],E=[...document.querySelectorAll('.dgrid .mon')];const N=L.map(d=>d.querySelectorAll('.forms img').length);
 for(const [A,min] of [[L,40],[E,50]])for(const d of A){const r=d.querySelector('.forms').getBoundingClientRect(),I=[...d.querySelectorAll('.forms img')].map(i=>i.getBoundingClientRect());for(let i=0;i<I.length;i++){if(I[i].left<r.left-1||I[i].right>r.right+1||I[i].top<r.top-1||I[i].bottom>r.bottom+1||I[i].width<min)bad.push('칸 밖 '+i+' '+Math.round(I[i].width)+'×'+Math.round(I[i].height)+' / '+Math.round(r.width)+'×'+Math.round(r.height));if(i&&I[i].left<I[i-1].right-1)bad.push('겹침 '+i);}const q=d.getBoundingClientRect(),t=d.querySelector('p').getBoundingClientRect();if(t.bottom>q.bottom+1||t.right>q.right+1||t.top<r.bottom-1)bad.push('글이 칸 밖');}
 if(document.querySelectorAll('[data-form]').length)bad.push('안 채운 그림');(L[0]||document.body).scrollIntoView();return [N.filter(n=>n===3).length,N.filter(n=>n===2).length,E.length,bad,document.documentElement.scrollWidth<=innerWidth+1];}"""
HELP = r"""()=>{meta.seen={};for(const id of [...Object.keys(BB),...Object.keys(MM)])meta.seen[id]={k:1};openHelp('title');helpTab='foe';renderHelp();const B=$('#helpBody'),bad=[...B.querySelectorAll('.hcard')].filter(x=>x.scrollWidth>x.clientWidth+1).length,t=B.textContent;const c=[...B.querySelectorAll('.hcard')][K.card];if(c)c.scrollIntoView();return [bad,document.documentElement.scrollWidth<=innerWidth+1,Object.keys(BB).every(id=>[BOSS[id].p2,BOSS[id].p3].every(F=>t.includes(F.n)&&t.includes(F.ult.n)))&&Object.keys(MM).every(id=>t.includes(BOSS[id].m2.n)&&t.includes(BSK[BOSS[id].m2.add[0]].label))];}"""
FALLEN = r"""()=>{const res={};for(const [id,pn] of [...K.fall,...EE.map(id=>[id,0])]){let e;if(BOSS[id])e=__foe(id,pn);else{__field(EN[id].st-1);e=spawnEnemy(id,G.P.x+40,G.P.y);e.elite=true;if(id==='samdugumi'){e.revived=true;e.spr2='samdugumi2';}}G.enemies=[e];e.x=G.P.x+(W>300?60:44);e.y=G.P.y+6;e.hp=0;G.fallen.length=0;kill(e);for(let i=0;i<150&&!G.fallen.length;i++){__calm();G.enemies=G.enemies.filter(q=>q===e);update(1/60);if(modal)show(null);}for(let i=0;i<60;i++){__calm();update(1/60);if(modal)show(null);}G.enemies=[];G.gems.length=G.items.length=G.fx.length=0;if(typeof feReset==='function')feReset();/* v23.18 갈라지는 몸은 실제 시간으로 사라진 뒤 시체가 보인다. 여기서는 판만 진행하므로 거두고 잰다 */for(let i=0;i<3;i++)render();const a=__grab(),L=G.fallen.slice();G.fallen.length=0;render();res[id]=[L.length,__diff(a,__grab())];}return res;}"""


def opener(br, game):
    """page(언어, 화면) → (문맥, 쪽, 오류 목록)"""
    def page(lang, opt):
        ctx = br.new_context(locale=lang, **opt); ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort()); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file://' + str(game)); pg.wait_for_timeout(400); pg.add_style_tag(content='#ach{display:none!important}'); return ctx, pg, errs
    return page


def looks(pg, tag, K, ok):
    """그림과 빠르기: 모습이 보이고 저마다 다름 · 미리 만들기 40ms · 기술마다 한 장면 평균 8ms · 쓰러진 자리"""
    nf, ne = 3 * len(K['BB']) + 2 * len(K['MM']), len(K['EE']) + len(K['E2'])
    F, same = pg.evaluate(FORMS); E, still = pg.evaluate(ELITES); ok(len(F) == nf and len(E) == ne, f'{tag} 모습 {len(F)}, 엘리트 {len(E)}')
    for k, v in {**F, **E}.items(): ok(v > (700 if k in F else 250), f'{tag} {k} 화면에 보이는 칸 {v}')
    ok(not same, f'{tag} 두 모습이 비슷함 {same}'); ok(not still, f'{tag} 행동 장면이 비슷함 {still}')
    w = min(pg.evaluate(WARM), pg.evaluate(WARM)); ok(w[0] <= 40 and w[1] <= 1, f'{tag} 미리 만들기 가장 긴 장면 {w[0]}ms, 한 장면에 {w[1]}장, 모두 {w[2]}장')
    q0 = pg.evaluate(QUIET); S = pg.evaluate(SKILLS); quiet = max(q0, pg.evaluate(QUIET)); lim = max(8, quiet * 2.8); slow = [s for s in S if s[1] > lim]
    ok(len(S) == 6 * len(K['BB']) + len(K['MM']) and not slow, f'{tag} {lim:.1f}ms 넘는 기술 {slow} / {len(S)}'); ok(all(s[3] for s in S), f'{tag} 아무것도 없는 기술 {[s[0] for s in S if not s[3]]}')
    m = max(S, key=lambda s: s[1]); print(f'{tag}: 가장 무거운 기술 {m[0]} 평균 {m[1]}ms(95% {m[2]}ms), 기술 없는 장면 {quiet:.1f}ms · 그림 미리 만들기 최대 {w[0]}ms({w[2]}장) · 보이는 칸 보스 {min(F.values())}~{max(F.values())}, 엘리트 {min(E.values())}~{max(E.values())}')
    r = pg.evaluate(FALLEN); low = lambda k: 40 if k in K['few'] else 200; ok(all(q[0] >= 1 and q[1] > low(k) for k, q in r.items()), f'{tag} 남는 것 { {k: q for k, q in r.items() if q[0] < 1 or q[1] <= low(k)} }')


def words(pg, tag, K, ok, out):
    """변신과 화면 글: 진짜로 돌려 변함 · 이름·말풍선·알림·필살기 안내·도감·도움말이 화면 안"""
    for id in [*K['BB'], *K['MM']]:
        r = pg.evaluate(MORPH, id); big = id in K['BB']; ok(r['pn'] == ([1, 2] if big else [1]) and all((1.4 < t < 1.6) if big else (1.0 < t < 1.2) for t in r['stop']) and not r['again'], f'{tag} {id} 변신 {r}')
        ok(all(r['name']) and all(x == 1 for x in r['bub']) and not r['out'] and all(r['fit']), f'{tag} {id} 이름·말풍선·알림 {r}')
        pg.screenshot(path=str(out / f'{tag}_{id}.png'))
    n = pg.evaluate(NAMES); ok(not n, f'{tag} 체력 막대 이름이 두 줄이거나 막대보다 넓음 {n[:4]}')
    n = pg.evaluate(HINTS); ok(n[0] == 2 * len(K['BB']) and not n[1], f'{tag} 필살기 안내 {n}')
    c = pg.evaluate(CODEX); ok(c[:3] == [len(K['BB']), len(K['MM']), len(K['EE'])] and not c[3] and c[4], f'{tag} 도감 {c}'); pg.screenshot(path=str(out / f'{tag}_codex.png'))
    h = pg.evaluate(HELP); ok(h[0] == 0 and h[1] and h[2], f'{tag} 도움말 {h}'); pg.screenshot(path=str(out / f'{tag}_help.png'))


# 꼭 봐야 하는 것이 화면 안에 있는지 볼 화면들
SIZES = (('휴대폰', 390, 844, 1, 'mid'), ('휴대폰 크게', 390, 844, 1, 'big'), ('좁은 휴대폰', 360, 640, 1, 'mid'), ('눕힌 휴대폰', 844, 390, 1, 'mid'), ('눕힌 휴대폰 크게', 844, 390, 1, 'big'), ('PC', 1280, 720, 0, 'mid'), ('PC 크게', 1280, 720, 0, 'big'))


def sizes(page, K, ok, each):
    """화면 크기마다 each(쪽, 이름). 이름과 기술이 체력 막대 위에 한 줄로 들어가는지도 본다"""
    for tag, w, h, mob, scale in SIZES:
        ctx, pg, errs = page('ko-KR', dict(viewport={'width': w, 'height': h}, **(dict(is_mobile=True, has_touch=True, device_scale_factor=2) if mob else {}))); pg.evaluate(SETUP, K); pg.evaluate("k=>{meta.set.scale=k;resize();}", scale)
        each(pg, tag); n = pg.evaluate(NAMES); ok(not n, f'{tag} 체력 막대 이름이 두 줄이거나 막대보다 넓음 {n[:4]}'); ok(not errs, f'{tag} 화면 오류 {errs[:3]}'); ctx.close()
    # 아주 좁은 휴대폰: 이름과 기술이 길면 글자를 줄여 한 줄에. 열한 칸(11px)보다 작아지지는 않는다
    for lang in ('ko-KR', 'zh-CN'):
        ctx, pg, errs = page(lang, dict(viewport={'width': 320, 'height': 568}, is_mobile=True, has_touch=True, device_scale_factor=2)); pg.evaluate(SETUP, K); n = pg.evaluate(NAMES); ok(not n, f'폭 320 {lang} 체력 막대 이름 {n[:4]}'); ctx.close()
    # 보스의 말풍선이 위쪽 표시와 퇴마사를 가리지 않음
    for w, h, dpr in ((390, 844, 2), (360, 640, 2), (844, 390, 2), (1280, 720, 1)):
        ctx, pg, errs = page('ko-KR', dict(viewport={'width': w, 'height': h}, device_scale_factor=dpr, is_mobile=dpr > 1, has_touch=dpr > 1)); pg.evaluate(SETUP, K)
        for slots in (6, 16):
            n, bad = pg.evaluate(BUBBLE, slots); ok(n == 20 * len(K['BB']) and not bad, f'{w}×{h} 칸 {slots}개 말풍선 {len(bad)}/{n}: {bad[:3]}')
        ctx.close()
