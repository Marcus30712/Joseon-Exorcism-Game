"""제11~15막의 막 보스 다섯(세 모습)·중간 보스 다섯(두 모습)·엘리트 아홉(v23.7, 실제 브라우저)
사용: python3 tests/browser/bosses7.py [게임.html] [캡처 폴더]
 - 그림·빠르기·변신·화면 글은 앞의 다섯 막과 같은 시험(tests/lib/boss_kit.py)
 - 다치는 자리는 모두 그려져 있음: 움직이는 모양 열(목·똬리·벽돌 벽·대와 뱀·밀물·몸의 벽·눈빛·두 몸·바퀴·얼음 벽)과 굽은 띠
 - 판의 규칙 아홉(얼음·추위와 더위·밀림·물길·소용돌이·나룻배·구덩이·곧은 걸음·춤사위)은 분위기 효과를 끄거나, 절약 모드이거나, 화면 번쩍임을 꺼도 보임
 - 피하는 데 꼭 필요한 것이 화면 안: 똬리의 나가는 길, 네모난 대, 나룻배, 구덩이, 춤사위의 차례표(위쪽 표시에 가리지 않음), 날개 밑, 기둥의 그늘과 등불, 수풀, 경돌
   (휴대폰 세로·눕힘과 PC, 저마다 「크게」까지)
휴대폰(390×844, 눕혀서 844×390)·PC(1280×720), 한국어·간체
설계: docs/superpowers/specs/2026-12-25-11to15-design.md
"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / 'lib'))
from playwright.sync_api import sync_playwright
from boss_kit import PC, PHONE, SETUP, looks, opener, sizes, words
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'index.html').resolve()
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/bosses7'); out.mkdir(parents=True, exist_ok=True)
fails = []
def ok(c, m):
    if not c: fails.append(m)
K = dict(BB=dict(sangryu=10, hwasa=11, jegang=12, gunggi=13, chokeum=14), MM=dict(mabok=10, myeongsa=11, jegeon=12, biyu=13, hyeongcheon=14), EE=['jangu', 'hyo', 'buje', 'yeongeo', 'che', 'bi', 'onghwa', 'juyeom', 'go'], E2=[],
         long=840, card=11, fall=[['sangryu', 2], ['hwasa', 1], ['jegang', 2], ['gunggi', 2], ['chokeum', 2], ['mabok', 1], ['myeongsa', 1], ['jegeon', 1], ['biyu', 1], ['hyeongcheon', 1]], few=[])
# 기술을 sec초 돌린 뒤의 한 장면. walk = 조종(초 → [x, y])
RUN = r"""()=>{window.__run=(id,pn,sk,sec,walk,seed=3)=>{const e=__foe(id,pn);G.seed=seed*911+5;for(let i=0;i<seed;i++)rand();for(let i=0;i<6;i++)render();e.act=sk;BSK[sk].start(e);for(let i=0;i<sec*60;i++){__calm();e.cd=1e9;const w=walk&&walk(i/60,e);joy=w?{id:1,active:true,ox:0,oy:0,x:w[0]*40,y:w[1]*40}:null;update(1/60);if(modal)show(null);}joy=null;G.shake=0;render();return e;};
 window.__shot=()=>{const m=buf.width/W,d=__grab();return {m,d,at:(x,y)=>(Math.round(y*m)*buf.width+Math.round(x*m))*4};};}"""
# 다치는데 그려지지 않은 자리가 있는가: 모양을 지우고 그린 장면과 견주어, 닿는 칸마다 둘레 6칸 안에 달라진 점이 있는지.
# 보스의 큰 몸에 가린 자리는 보이지 않는 자리로 친다(own = 구르는 몸이 곧 다치는 모양이거나, 화면을 덮는 물과 늪이라 둘레로 아는 것, pre = 아직 예고인 때)
AREA = r"""()=>{const out={};for(const [k,id,pn,sk,sec,own,pre] of [['neck','sangryu',1,'neckWeb',2.2],['coil','sangryu',1,'coilMaze',2.4],['coil','sangryu',1,'coilMaze',4.6],['square','sangryu',2,'terraceFall',1.1],['square','sangryu',2,'terraceFall',1.5],['square','sangryu',2,'terraceFall',2.8],['dais','sangryu',2,'cornerSnakes',3,1],['tide','hwasa',2,'tideLine',2.4,1],['icewall','gunggi',2,'northWind',2.5,1],['gaze','chokeum',2,'straightGaze',.8,0,1],['gaze','chokeum',2,'straightGaze',2],['gaze','chokeum',2,'straightGaze',4.6],['wall','chokeum',2,'thousandLi',3.4],['wheel','jegeon',1,'tailWheel',1.5,1],['twin','biyu',1,'twinSweep',2.6]]){
   __run(id,pn,sk,sec);const L=G.haz.filter(h=>h.k===k&&(pre||h.t>=h.on)),A=__shot(),h0=G.haz,b0=drawBigBoss;G.haz=[];if(own)drawBigBoss=()=>0;render();const B=__shot();G.haz=h0;drawBigBoss=b0;let n=0,hid=0;const bad=[];
   const diff=(x,y)=>{const i=A.at(x,y);return Math.abs(A.d[i]-B.d[i])+Math.abs(A.d[i+1]-B.d[i+1])+Math.abs(A.d[i+2]-B.d[i+2])>9;};/* 밤의 어두운 귀퉁이에서는 차이가 작다 */
   for(let sx=9;sx<W-9;sx+=4)for(let sy=9;sy<H-9;sy+=4){const x=sx+RCX,y=sy+RCY;if(!L.some(h=>HAZ[k](h,x,y,0,h.t)))continue;n++;let see=false;for(let dx=-6;dx<=6&&!see;dx+=3)for(let dy=-7;dy<=6&&!see;dy+=2)see=diff(sx+dx,sy+dy);/* 한 칸 걸러 찍은 무늬도 놓치지 않게 홀수와 짝수를 섞는다 */if(!see){hid++;if(bad.length<3)bad.push([Math.round(sx),Math.round(sy)]);}}
   out[k+' '+sec]=[L.length,n,hid,bad];}
  /* 굽은 띠 */
  {__run('hwasa',1,'serpentRun',.7);const L=G.warns.filter(w=>w.rib),A=__shot(),w0=G.warns;G.warns=[];render();const B=__shot();G.warns=w0;let n=0,hid=0;for(const w of L)for(let d=0;d<w.len;d+=4)for(const o of [-12,0,12]){const sx=w.x+Math.cos(w.a)*d-Math.sin(w.a)*o-RCX,sy=w.y+Math.sin(w.a)*d+Math.cos(w.a)*o-RCY;if(sx<4||sy<4||sx>W-4||sy>H-4)continue;n++;let see=false;for(let dx=-3;dx<=3&&!see;dx++)for(let dy=-3;dy<=3&&!see;dy++){const i=A.at(sx+dx,sy+dy);see=Math.abs(A.d[i]-B.d[i])+Math.abs(A.d[i+1]-B.d[i+1])+Math.abs(A.d[i+2]-B.d[i+2])>30;}if(!see)hid++;}out['굽은 띠']=[L.length,n,hid,[]];}
  return out;}"""
# 규칙이 걸리면 눈에 보인다: 규칙을 지우고 그린 장면과 달라진 점의 수
RULES = r"""(mode)=>{meta.set.vfx=mode==='분위기 끔'?'off':'on';meta.set.flash=mode!=='번쩍임 끔';meta.set.perf=mode==='절약'?'low':'auto';applyPerf();const out={},right=()=>[1,0];
  for(const [k,id,pn,sk,sec,walk] of [['ice','chokeum',1,'winterBreath',2.5,right],['heat','chokeum',1,'seasons',3],['shout','hwasa',1,'scoldPush',1],['flow','hwasa',1,'townFlood',2.5],['swirl','hwasa',2,'whirlpool',2.5],['ferry','hwasa',2,'ferry',2.6],['pits','sangryu',2,'fillThree',1.2],['straight','gunggi',1,'eatStraight',1.5,t=>t>1?[1,0]:t%.5<.25?[0,1]:[0,-1]],['score','jegang',1,'danceScore',1]]){
   __run(id,pn,sk,sec,walk);const R=G.rule;if(!R||R.k!==k){out[k]=-1;continue;}const a=__grab();G.rule=null;render();out[k]=__diff(a,__grab(),60);
   if(k==='heat'){/* 머리 위의 눈금 */G.rule=R;R.v=.5;render();const m=buf.width/W,g=()=>b.getImageData(Math.round((G.P.x-RCX-22)*m),Math.round((G.P.y-RCY-49)*m),Math.round(44*m),Math.round(14*m)).data,p=g();G.rule=null;render();const q=g();let n=0;for(let i=0;i<p.length;i+=4)if(Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2])>60)n++;out['눈금']=Math.round(n/m/m);}}
  meta.set.vfx='on';meta.set.flash=true;meta.set.perf='auto';applyPerf();return out;}"""
# 그 밖에 꼭 봐야 하는 것: 지우고 그리면 달라진다
MUST = r"""(vfx)=>{meta.set.vfx=vfx;const R={},gone=f=>{const a=__grab(),back=f();render();const c=__grab();back();return __diff(a,c,60);},swap=(o,k,v)=>gone(()=>{const q=o[k];o[k]=v;return ()=>{o[k]=q;};}),bits=f=>gone(()=>{const L=G.bits.slice();G.bits=G.bits.filter(q=>!f(q));return ()=>{G.bits=L;};}),warns=f=>gone(()=>{const L=G.warns.slice();G.warns=G.warns.filter(q=>!f(q));return ()=>{G.warns=L;};});
 __run('sangryu',2,'terraceFall',.45);R['문이 날 자리']=swap(G,'haz',[]);
 __run('jegang',2,'insideOut',2);R['원 안만 안전']=swap(G,'lamp',null);
 __run('gunggi',2,'underWing',1.4);R['날개 밑']=swap(G,'lamp',null);
 __run('chokeum',2,'dayNight',2);R['낮의 그늘']=swap(G,'lamp',null);
 __run('chokeum',2,'dayNight',5.2);R['밤의 등불']=G.lamp&&G.lamp.night?swap(G,'lamp',null):-1;
 __run('jegang',1,'latticeDance',1.8);R['함께 갈 쪽']=bits(q=>q.m==='dance');
 __run('chokeum',1,'blinkStep',.8);R['나아갈 자리']=bits(q=>q.m==='lids');
 __run('jegeon',1,'tailWheel',.6);R['구를 길']=warns(w=>w.wide);
 __run('hyeongcheon',1,'shieldAxe',.9);R['방패']=bits(q=>q.m==='guard');
 __run('mabok',1,'reedCry',.4);R['흔들리는 수풀']=gone(()=>{const L=G.mid.tuft.map(l=>[l,l.shake]);L.forEach(([l])=>l.shake=0);return ()=>L.forEach(([l,s])=>l.shake=s);});
 __run('myeongsa',1,'stoneChime',.8);R['경돌']=bits(q=>q.m==='chime');
 __run('gunggi',1,'quillField',1.2);R['꽂힌 가시']=gone(()=>{const L=G.ebul.slice();G.ebul.length=0;return ()=>G.ebul.push(...L);});meta.set.vfx='on';return R;}"""
# 꼭 봐야 하는 것이 화면 안에 있는가. 여러 씨앗으로, 뜨는 그 순간에
VIEW = r"""()=>{const bad=[],n={};document.querySelector('#hud').hidden=false;const see=(k,x,y,mx=0,my=mx)=>{n[k]=(n[k]||0)+1;const X=x-RCX,Y=y-RCY;if(X<mx||X>W-mx||Y<my||Y>H-my)bad.push(k+' '+Math.round(X)+','+Math.round(Y)+' / '+Math.round(W)+'×'+Math.round(H));};
 const run=(id,pn,sk,sd,f,sec=12,walk)=>{const e=__foe(id,pn);G.seed=sd*911+5;for(let i=0;i<sd;i++)rand();e.x=G.P.x+Math.cos(sd)*70;e.y=G.P.y+Math.sin(sd)*60;for(let i=0;i<4;i++)render();e.act=sk;BSK[sk].start(e);const S=new Set();for(let i=0;i<sec*60&&e.act;i++){__calm();e.cd=1e9;joy=null;if(walk){const w=walk(e);if(w)joy={id:1,active:true,ox:0,oy:0,x:w[0]*40,y:w[1]*40};}update(1/60);if(modal)show(null);if(i%3===0)render();f(e,S,i);}joy=null;};
 const once=(S,q,f)=>{if(!S.has(q)){S.add(q);f(q);}},HUD=['#bossbar','.hudrow .center'],icon=danceIcon;let cards=[];
 for(let s=1;s<=8;s++){
  run('sangryu',1,'coilMaze',s,(e,S)=>{for(const h of G.haz)if(h.k==='coil')once(S,h,()=>{for(let i=0;i<7;i++){const u=i*.05,a=h.a+h.dir*u*TAU,r=h.r0+h.pitch*(u+.5);see('똬리의 나가는 길',h.x+Math.cos(a)*r,h.y+Math.sin(a)*r,4);}});},1);
  run('sangryu',2,'cornerSnakes',s,(e,S)=>{for(const h of G.haz)if(h.k==='dais')once(S,h,()=>{for(const [a,c] of [[-1,-1],[1,-1],[1,1],[-1,1]])see('네모난 대의 귀퉁이',h.x+a*h.w,h.y+c*h.h);});},1);
  run('sangryu',2,'fillThree',s,(e,S)=>{if(G.rule)for(const l of G.rule.L)once(S,l,()=>see('구덩이',l.x,l.y,10));});
  run('hwasa',2,'ferry',s,(e,S)=>{const R=G.rule;if(!R)return;for(const l of R.L)if(R.t>=l.a-.4)once(S,l,()=>{const [x,y]=boatAt(R,l,Math.max(R.t,l.a));see('나룻배',x,y,12,8);});},12,e=>{const R=G.rule;if(!R)return null;const l=R.L.filter(q=>R.t>=q.a).pop();if(!l)return null;const [x,y]=boatAt(R,l,R.t),d=Math.hypot(x-G.P.x,y-G.P.y);return d>5?[(x-G.P.x)/d,(y-G.P.y)/d]:null;});
  /* 춤사위의 차례표: 화면 안이고, 위쪽의 체력 막대와 시계에 가리지 않는다 */
  danceIcon=(m,x,y,z)=>{cards.push([x,y,z]);icon(m,x,y,z);};
  run('jegang',1,'danceScore',s,(e,S,i)=>{if(i%15)return;hud();cards=[];render();if(!cards.length)return;const m=buf.width/W,cr=cvs.getBoundingClientRect(),X=cards.map(q=>q[0]),Y=cards.map(q=>q[1]),z=cards[0][2],q={l:(Math.min(...X)-RCX)*S0+cr.left,r:(Math.max(...X)+z-RCX)*S0+cr.left,t:(Math.min(...Y)-RCY)*S0+cr.top,b:(Math.max(...Y)+z-RCY)*S0+cr.top};n['차례표']=(n['차례표']||0)+1;if(q.l<0||q.t<0||q.r>innerWidth||q.b>innerHeight)bad.push('차례표가 화면 밖 '+[q.l,q.t,q.r,q.b].map(Math.round));for(const h of HUD){const r=document.querySelector(h).getBoundingClientRect();if(r.width&&Math.min(q.r,r.right)-Math.max(q.l,r.left)>2&&Math.min(q.b,r.bottom)-Math.max(q.t,r.top)>2)bad.push('차례표가 '+h+'에 가림 '+[q.t,r.bottom].map(Math.round));}});danceIcon=icon;
  run('gunggi',2,'underWing',s,(e,S)=>{if(G.lamp)once(S,G.lamp,J=>see('날개 밑',J.L[0].x,J.L[0].y,14));});
  run('chokeum',2,'dayNight',s,(e,S)=>{if(!G.lamp)return;const J=G.lamp;once(S,J,()=>{const L=J.L.map(l=>{if(!J.shade)return [l.x,l.y];const a=Math.atan2(l.y-e.y,l.x-e.x);return [l.x+Math.cos(a)*20,l.y+Math.sin(a)*20];});for(const q of L)see(J.shade?'기둥의 그늘':'등불',...q,4);});});
  run('mabok',1,'reedCry',s,(e,S)=>{for(const l of e.tuft||[])once(S,l,()=>see('수풀',l.x,l.y-14,8));},1);
  run('myeongsa',1,'stoneChime',s,(e,S)=>{for(const l of e.ston||[])once(S,l,()=>see('경돌',l.x,l.y,6));});
  run('hwasa',2,'whirlpool',s,(e,S)=>{if(G.rule)once(S,G.rule,R=>see('소용돌이의 눈',R.x,R.y,6));},1);
  run('chokeum',1,'seasons',s,(e,S)=>{if(G.rule)once(S,G.rule,R=>see('가운데 줄',R.x,R.y,6));},1);}
 return [n,bad];}"""
with sync_playwright() as p:
    br = p.chromium.launch(); page = opener(br, game)
    for tag, lang, opt in (('phone', 'ko-KR', PHONE), ('pc', 'ko-KR', PC), ('phone-zh', 'zh-CN', PHONE)):
        ctx, pg, errs = page(lang, opt)
        if not pg.evaluate("()=>!!(BOSS.sangryu.p2&&BOSS.mabok.m2&&ELITE_ART.jangu)"): br.close(); print('FAIL | 제11~15막의 새 모습이 없음'); sys.exit(1)
        pg.evaluate(SETUP, K); pg.evaluate(RUN)
        if tag != 'phone-zh':
            looks(pg, tag, K, ok)
            r = pg.evaluate(AREA); ok(all(q[0] >= 1 and q[1] > 5 and q[2] <= q[1] * 0.02 for q in r.values()), f'{tag} 다치는데 보이지 않는 자리 [모양 수, 닿는 칸, 안 보이는 칸, 예] { {k: q for k, q in r.items() if not (q[0] >= 1 and q[1] > 5 and q[2] <= q[1] * 0.02)} }'); print(f'{tag}: 닿는 칸 가운데 안 보이는 칸 { {k: f"{q[2]}/{q[1]}" for k, q in r.items()} }')
            for mode in ('보통', '분위기 끔', '번쩍임 끔', '절약'):
                r = pg.evaluate(RULES, mode); ok(len(r) == 10 and all(x > (90 if k in ('straight', '눈금', 'shout') else 250) for k, x in r.items()), f'{tag} {mode}: 규칙이 보이는 칸 {r}')
            for v in ('on', 'off'):
                r = pg.evaluate(MUST, v); ok(all(x > 60 for x in r.values()), f'{tag} 분위기 {v}: 꼭 봐야 하는 것 {r}')
        words(pg, tag, K, ok, out); ok(not errs, f'{tag} 화면 오류 {errs[:3]}'); ctx.close()
    def each(pg, tag):
        pg.evaluate(RUN); pg.evaluate("()=>{window.S0=S;}"); n, bad = pg.evaluate(VIEW); ok(len(n) == 12 and not bad, f'{tag} 화면 밖 {len(bad)}/{sum(n.values())} ({len(n)}가지): {sorted(set(bad))[:5]}'); print(f'{tag} {pg.evaluate("()=>[Math.round(W),Math.round(H)]")}: 화면 안에 있어야 하는 것 {n}')
    sizes(page, K, ok, each)
    br.close()
print('FAIL | ' + ' | '.join(fails) if fails else 'PASS bosses7')
sys.exit(1 if fails else 0)
