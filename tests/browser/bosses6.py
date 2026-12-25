"""제6~10막의 막 보스 다섯(세 모습)·중간 보스 다섯(두 모습)·엘리트 열(v23.6, 실제 브라우저)
사용: python3 tests/browser/bosses6.py [게임.html] [캡처 폴더]
 - 스물다섯 모습과 엘리트 열(두 머리가 된 삼두구미까지)이 화면에 보이고 저마다 다름
 - 진짜로 돌려서 막 보스는 70%·40%에서 두 번(1.5초씩), 중간 보스는 절반에서 한 번(1.1초) 변함. 이름·말풍선·알림이 화면 안, 화면 오류 0
 - 새 기술 서른다섯: 한 장면을 그리는 데 평균 8ms 이하(시험하는 컴퓨터가 느려진 때에는 기술 없는 장면의 2.8배 이하)
 - 그림을 미리 만드는 장면은 40ms 이하(두 번 재어 나은 쪽), 한 장면에 한 장씩
 - 피하는 데 꼭 필요한 것이 화면 안: 저승말의 불 고리, 이름을 부르는 차사와 그 말, 어둠 속의 눈, 비석, 품계석의 틈, 달
   (휴대폰 세로·눕힘과 PC, 저마다 「크게」까지). 부르는 말은 위쪽의 이름·체력 막대·시계에 가리지 않음
 - 비석의 그늘은 몇 겹으로 겹쳐도 어둡고 그늘 밖만 밝음
 - 꼭 봐야 하는 것(오라의 고리와 줄, 이름 고리, 그늘의 가, 달빛, 패의 번호, 끄는 쪽의 화살, 가는 점선, 안개 고리, 짝)은 분위기 효과를 꺼도 보임
 - 체력 막대 이름 한 줄, 보스의 말풍선이 위쪽 표시와 퇴마사를 가리지 않음, 필살기와 변신의 안내 한 줄이 화면 안, 도감·도움말이 칸을 넘지 않음
 - 쓰러진 자리에 남는 몸이 새 그림
휴대폰(390×844, 눕혀서 844×390)·PC(1280×720), 한국어·간체
설계: docs/superpowers/specs/2026-12-25-6to10-design.md
"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / 'lib'))
from playwright.sync_api import sync_playwright
from boss_kit import PC, PHONE, SETUP, looks, opener, sizes, words
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'index.html').resolve()
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/bosses6'); out.mkdir(parents=True, exist_ok=True)
fails = []
def ok(c, m):
    if not c: fails.append(m)
K = dict(BB=dict(bulgasari=5, jiha=6, samdu=7, saja=8, geuseunde=9), MM=dict(yeoksin=5, baekdusan=6, bulgae=7, jigwi=8, jangjamari=9), EE=['sadu', 'yeongno', 'yeogwi', 'heukryong', 'daein', 'keunmegi', 'cheongu', 'samdugumi', 'hwama', 'taejagwi'], E2=['samdugumi2'],
         long=420, card=6, fall=[['bulgasari', 2], ['jiha', 2], ['samdu', 1], ['saja', 2], ['geuseunde', 2], ['yeoksin', 1], ['baekdusan', 1], ['bulgae', 1], ['jangjamari', 1]], few=['yeongno', 'yeogwi', 'hwama', 'taejagwi'])
MUST = r"""(vfx)=>{meta.set.vfx=vfx;const R={},go=(id,pn,sk,n,o={})=>{const e=__foe(id,pn);if(o.x)e.x=G.P.x+o.x;if(o.y)e.y=G.P.y+o.y;e.act=sk;BSK[sk].start(e);for(let i=0;i<n;i++){__calm();e.cd=1e9;update(1/60);}render();return e;},
  gone=f=>{const a=__grab(),back=f();render();const c=__grab();back();return __diff(a,c,60);},swap=(o,k,v)=>gone(()=>{const q=o[k];o[k]=v;return ()=>{o[k]=q;};});
 go('saja',1,'redRope',4);G.tie={x:G.P.x+14,y:G.P.y+4,r:30,t:3,max:3};render();R.tie=swap(G,'tie',null);
 go('saja',1,'callName',90);R.call=swap(G,'nameCall',null);
 go('saja',2,'mirrorLight',60);R.shade=swap(G,'lamp',null);
 go('saja',2,'redTags',30);R.tag=gone(()=>{const L=G.bits.filter(f=>f.m==='tag').map(f=>[f,f.num]);L.forEach(([f])=>f.num='');return ()=>L.forEach(([f,n])=>f.num=n);});
 go('geuseunde',2,'sunMoon',60);R.moon=swap(G,'lamp',null);
 go('bulgasari',1,'lodestone',90);R.tug=gone(()=>{const f=tugArrow;tugArrow=()=>0;return ()=>{tugArrow=f;};});
 go('baekdusan',1,'snowRoll',24);R.thin=gone(()=>{const L=G.warns.slice();G.warns=G.warns.filter(w=>!w.thin);return ()=>{G.warns=L;};});
 go('yeoksin',1,'horseLap',80);R.ring=gone(()=>{const L=G.ezones.slice();G.ezones.length=0;return ()=>G.ezones.push(...L);});
 go('jangjamari',1,'yardSweep',180);R.twin=gone(()=>{const L=G.bits.slice();G.bits=G.bits.filter(f=>f.spr!=='jang');return ()=>{G.bits=L;};});meta.set.vfx='on';return R;}"""
# 꼭 봐야 하는 것이 화면 안에 있는가. 여러 씨앗으로, 뜨는 그 순간에
VIEW = r"""()=>{const bad=[],n={};document.querySelector('#hud').hidden=false;const inX=(x,m=0)=>x-RCX>=m&&x-RCX<=W-m,inY=(y,m=0)=>y-RCY>=m&&y-RCY<=H-m,see=(k,x,y,mx=0,my=0)=>{n[k]=(n[k]||0)+1;if(!inX(x,mx)||!inY(y,my))bad.push(k+' '+Math.round(x-RCX)+','+Math.round(y-RCY)+' / '+Math.round(W)+'×'+Math.round(H));};
 const run=(id,pn,sk,sd,f,sec=9)=>{const e=__foe(id,pn);G.seed=sd*911+5;for(let i=0;i<sd;i++)rand();e.x=G.P.x+Math.cos(sd)*70;e.y=G.P.y+Math.sin(sd)*60;for(let i=0;i<4;i++)render();e.act=sk;BSK[sk].start(e);const S=new Set();for(let i=0;i<sec*60&&e.act;i++){__calm();e.cd=1e9;update(1/60);if(modal)show(null);if(i%3===0)render();f(e,S,i);}};
 for(let s=1;s<=8;s++){
  run('saja',1,'ghostRide',s,(e,S,i)=>{if(i===2){const L=G.ebul.filter(q=>q.hold);if(L.length!==30)bad.push('불 고리 '+L.length);see('불 고리 왼쪽',Math.min(...L.map(q=>q.x)),G.P.y);see('불 고리 오른쪽',Math.max(...L.map(q=>q.x)),G.P.y);see('불 고리 위',G.P.x,Math.min(...L.map(q=>q.y)));see('불 고리 아래',G.P.x,Math.max(...L.map(q=>q.y)));}},1);
  run('saja',1,'callName',s,(e,S)=>{for(const f of G.bits)if(f.spr==='reaper'&&!S.has(f)){S.add(f);see('차사',f.x,f.y);}});
  run('saja',2,'mirrorLight',s,(e,S)=>{for(const f of G.bits)if(f.spr==='stele'&&!S.has(f)){S.add(f);see('비석',f.x,f.y);}});
  run('geuseunde',1,'darkEyes',s,(e,S)=>{for(const f of G.bits)if(f.spr==='eye'&&!S.has(f)){S.add(f);see('눈',f.x,f.y);}});
  run('geuseunde',2,'rankStones',s,(e,S,i)=>{if(i!==2)return;const R={};for(const q of G.ebul)(R[Math.round(q.y0)]=R[Math.round(q.y0)]||[]).push(q.x);for(const y in R){const L=R[y].sort((a,c)=>a-c);let g=null,k=0;for(let j=1;j<L.length;j++)if(L[j]-L[j-1]>40){k++;g=(L[j]+L[j-1])/2;}if(k!==1)bad.push('품계석의 틈 '+k+'개');else see('품계석의 틈',g,G.P.y);}},1);
  run('geuseunde',2,'sunMoon',s,(e,S,i)=>{const m=e.moon;if(m&&i%24===0){const d=Math.hypot(m.x-G.P.x,m.y-G.P.y);joy=d>8?{id:1,active:true,ox:0,oy:0,x:(m.x-G.P.x)/d*40,y:(m.y-G.P.y)/d*40}:null;}if(G.lamp&&i%20===0)for(const l of G.lamp.L)see('달빛',l.x,l.y,l.r*.5,l.r*.5);});joy=null;}
 return [n,bad];}"""
# 비석의 그늘은 몇 겹으로 겹쳐도 어둡고, 그늘 밖만 거울의 빛으로 밝다. 거울 쪽에서 본 거리와 옆으로 벗어난 칸마다 밝아진 양
SHADE = r"""()=>{const e=__foe('saja',2),P=G.P;e.x=P.x+Math.min(150,W/2-10);e.y=P.y;const D=e.x-P.x;for(let i=0;i<8;i++)render();G.enemies=[];const k=buf.width/W,lum=(x,y)=>{const d=b.getImageData(Math.round((x-RCX-4)*k),Math.round((y-RCY-4)*k),Math.round(9*k),Math.round(9*k)).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s/(d.length/4)/3;},
 S1=y=>({x:P.x+D*.45,y:P.y+y,r:14}),out={};for(const [name,L] of [['하나',[S1(0)]],['둘 겹침',[S1(0),S1(5)]],['셋 겹침',[S1(0),S1(5),S1(-5)]]]){const X=P.x-Math.min(70,W*.22),at=y=>[X,P.y+y];G.lamp=null;render();const A=[0,70].map(y=>lum(...at(y)));G.lamp={t:.2,max:2.4,L,shade:e};render();out[name]=[0,70].map((y,i)=>Math.round(lum(...at(y))-A[i]));}G.lamp=null;return out;}"""
# 이름을 부르는 말: 화면 안이고 위쪽 표시에 가리지 않음
CALLED = r"""()=>{document.querySelector('#hud').hidden=false;const bad=[],T={};let n=0,most=0;for(let s=1;s<=8;s++){const e=__foe('saja',1);G.seed=s*77;for(let i=0;i<s;i++)rand();e.x=G.P.x+Math.cos(s)*70;e.y=G.P.y+Math.sin(s)*60;e.act='callName';BSK.callName.start(e);
  for(let i=0;i<480&&e.act;i++){__calm();e.cd=1e9;update(1/60);if(modal)show(null);if(i%20!==10||!G.nameCall)continue;hud();render();const L=GUIR.filter(z=>z.t==='b');T[G.nameCall.txt]=1;if(L.length!==1){bad.push('말 '+L.length+'개');continue;}const z=L[0],cr=cvs.getBoundingClientRect();n++;if(z.x<0||z.y<0||z.x+z.w>cvs.width||z.y+z.h>cvs.height)bad.push('화면 밖');let c=0;for(const q of ['#bossbar','.hudrow .center']){const r=document.querySelector(q).getBoundingClientRect(),l=z.x/DPR+cr.left,t=z.y/DPR+cr.top,a=Math.min(l+z.w/DPR,r.right)-Math.max(l,r.left),h=Math.min(t+z.h/DPR,r.bottom)-Math.max(t,r.top);if(a>0&&h>0)c+=a*h;}c/=z.w*z.h/DPR/DPR;most=Math.max(most,c);if(c>.2)bad.push('가림 '+c.toFixed(2));}}return [n,bad.slice(0,4),+most.toFixed(2),Object.keys(T)];}"""
with sync_playwright() as p:
    br = p.chromium.launch(); page = opener(br, game)
    for tag, lang, opt in (('phone', 'ko-KR', PHONE), ('pc', 'ko-KR', PC), ('phone-zh', 'zh-CN', PHONE)):
        ctx, pg, errs = page(lang, opt)
        if not pg.evaluate("()=>!!(BOSS.bulgasari.p2&&BOSS.yeoksin.m2&&ELITE_ART.hwama)"): br.close(); print('FAIL | 제6~10막의 새 모습이 없음'); sys.exit(1)
        pg.evaluate(SETUP, K)
        if tag != 'phone-zh':
            looks(pg, tag, K, ok)
            for v in ('on', 'off'):
                r = pg.evaluate(MUST, v); ok(all(x > 60 for x in r.values()), f'{tag} 분위기 {v}: 꼭 봐야 하는 것 {r}')
            r = pg.evaluate(SHADE); ok(all(abs(q[0]) < 8 and q[1] > 25 for q in r.values()), f'{tag} 그늘 안은 어둡고 밖은 밝아야 함 [그늘 안, 그늘 밖] {r}')
        words(pg, tag, K, ok, out)
        v = pg.evaluate(CALLED); ok(v[0] > 40 and not v[1], f'{tag} 이름을 부르는 말 {v}'); ok(len(v[3]) == 1 and (v[3][0] == '선비 아무개!' if tag != 'phone-zh' else v[3][0] == '书生 某某！'), f'{tag} 부르는 말의 글 {v[3]}')
        ok(not errs, f'{tag} 화면 오류 {errs[:3]}'); ctx.close()
    def each(pg, tag):
        n, bad = pg.evaluate(VIEW); ok(len(n) == 9 and not bad, f'{tag} 화면 밖 {len(bad)}/{sum(n.values())}: {sorted(set(bad))[:4]}'); print(f'{tag} {pg.evaluate("()=>[Math.round(W),Math.round(H)]")}: 화면 안에 있어야 하는 것 {n}')
        v = pg.evaluate(CALLED); ok(v[0] > 40 and not v[1], f'{tag} 이름을 부르는 말 {v}')
    sizes(page, K, ok, each)
    br.close()
print('FAIL | ' + ' | '.join(fails) if fails else 'PASS bosses6')
sys.exit(1 if fails else 0)
