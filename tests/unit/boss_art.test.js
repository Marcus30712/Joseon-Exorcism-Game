// v23.2 막 보스의 새 그림: 크기, 두 장면, 미리 만들기, 보는 쪽, 변신 중 모습, 크기 2배, 피해 숫자와 느낌표, 기술의 물건들
// 설계: docs/superpowers/specs/2026-12-24-act-bosses-design.md §4.2·4.6·4.9
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
const has=typeof bossPic==='function';ok(has,'bossPic 없음');
if(has){
const IDS=Object.keys(B5);
/* ② 켤 때는 한 장도 만들지 않고, 막이 시작되면 한 장면에 한 장씩. v23.5부터 엘리트 셋 → 중간 보스 넷 → 엘리트 셋 → 막 보스 여섯, 모두 열여섯 장(차례는 mid_art) */
{const have=()=>Object.keys(BOSS_PICS).length;ok(!have(),'② 켤 때 만든 그림 '+have()+'장');newGame('seonbi',null,0,'normal','normal',3);show(null);const N=[];for(let i=0;i<18;i++){const m=have();render();N.push(have()-m);}
 ok(N.every(n=>n<=1),'② 한 장면에 한 장까지 ('+N+')');ok(Object.keys(BOSS_PICS).filter(k=>k.startsWith('dokchief')).length===6&&N[17]===0,'② 열여섯 장면 뒤 제1막 보스 여섯 장 ('+Object.keys(BOSS_PICS)+')');
 G.stage=4;for(let i=0;i<17;i++)render();ok(Object.keys(BOSS_PICS).filter(k=>k.startsWith('eoduk')).length===6,'② 제5막이 되면 어둑시니');G.stage=11;const n0=have();render();render();ok(have()===n0,'② 새 그림이 없는 막은 만들지 않음');}
/* ① 크기 · 두 장면 · 세 모습 · 잘린 곳 없음 */
{const RANGE=[[48,72,58,70],[69,92,75,104],[103,117,86,119]],all={};let last=null;const pc=pxCanvas;pxCanvas=(m,w,h)=>{last={m,w,h};return pc(m,w,h);};
 for(const id of IDS)for(let n=0;n<3;n++)for(let f=0;f<2;f++){const s=BOSS_ART[id][n](f),{m,w,h}=last,[a,c,d,e]=RANGE[n],k=id+(n+1)+'-'+(f+1);const X=[],Y=[];m.forEach((q,i)=>{if(q){X.push(i%w);Y.push(i/w|0);}});const sw=Math.max(...X)-Math.min(...X)+3,sh=Math.max(...Y)-Math.min(...Y)+3;ok(sw>=a&&sw<=c&&sh>=d&&sh<=e,`① ${k} 칠한 크기 ${sw}×${sh} (설계 ${a}~${c}×${d}~${e})`);
  const cnt={};for(const q of m)if(q)cnt[q]=(cnt[q]||0)+1;const edge=[];for(let x=0;x<w;x++)edge.push(m[x],m[(h-1)*w+x]);for(let y=0;y<h;y++)edge.push(m[y*w],m[y*w+w-1]);const line=[...new Set(edge.filter(Boolean))];ok(line.length<=1,`① ${k} 가장자리에서 잘림 (${line})`);
  const key=m.join();ok(!all[key],`① ${k} = ${all[key]} 같은 그림`);all[key]=k;}
 /* ⑥ 물건 스물일곱(막 보스) + 아홉(v23.5 중간 보스) + 마흔하나(v23.6 제6~10막, 자세한 것은 boss_art_b · mid_art_b) */
 const names=Object.keys(BIT_ART),seen={};ok(names.length===121,'⑥ 물건 '+names.length+'가지');for(const n of names){const L=[].concat(BIT_ART[n]);L.forEach((fn,i)=>{fn();const key=last.m.join();ok(last.m.some(Boolean)&&!seen[key],'⑥ '+n+' 그림이 비었거나 '+seen[key]+'와 같음');seen[key]=n+i;if(n==='coin')ok(last.m.some(q=>q&&/^#(e0301c|[c-f][0-9a-f][0-5][0-9a-f][0-4][0-9a-f])$/i.test(q)),'⑥ 보스의 엽전 '+(i+1)+'에 붉은 테');});ok(bitPic(n)&&bitPic(n)===bitPic(n)||L.length>1,'⑥ '+n+' 기억함');}
 pxCanvas=pc;}
/* 그림을 그리는 동안 판의 난수를 쓰지 않음 */
{let n=0;const r0=RNG,m0=Math.random;const e=bossStage('dokchief',2,5);e.act='household';BSK.household.start(e);for(let i=0;i<70;i++)bossStep(e);bBul(e.x,e.y,0,10,{spr:'coin'});lampStart([{x:0,y:0,r:25}],2);RNG=()=>{n++;return r0();};Math.random=()=>{n++;return m0();};for(const id of IDS)for(let k=0;k<3;k++)BOSS_ART[id][k](0);for(let i=0;i<5;i++)render();RNG=r0;Math.random=m0;ok(!n,'⑥ 그리면서 판 난수를 '+n+'번 씀');}
/* ③ 보는 쪽 · 변신 중 모습 · 발밑 표시 */
const calls=[];const d0=drawSpr;const shot=()=>{calls.length=0;drawSpr=(...a)=>{calls.push(a);return d0(...a);};render();drawSpr=d0;return calls;};
const of=(id,n)=>shot().filter(a=>a[0]===bossPic(id,n,0)||a[0]===bossPic(id,n,1));
for(const id of ['dokchief','gumiho','gangcheol','eoduk'])for(let n=0;n<3;n++){const e=bossStage(id,n,2,{dx:80,dy:0});let a=of(id,n);ok(a.length===1&&a[0][3]===true&&(a[0][5]===undefined||a[0][5]===1),'③ '+id+(n+1)+': 오른쪽에 있으면 왼쪽을 봄, 1배 ('+a.length+' '+(a[0]&&a[0].slice(3,6))+')');e.x=G.P.x-80;a=of(id,n);ok(a.length===1&&!a[0][3],'③ '+id+(n+1)+': 왼쪽에 있으면 오른쪽을 봄');}
{const e=bossStage('imugi',1,2,{dx:80,dy:0}),a=of('imugi',1);ok(a.length===1&&a[0][3]===true,'③ 이무기 머리');const seg=calls.filter(q=>IMUGI_SEG[1].some((_,k)=>q[0]===segPic(1,k)));ok(seg.length===13,'③ 이무기 몸마디 ('+seg.length+')');e.dash={a:0,x:e.x,y:e.y,len:99,sp:1,d:0,n:0};ok(!of('imugi',1)[0][3],'③ 달리는 동안에는 가는 쪽을 봄');}
{const e=bossStage('dokchief',0,2,{dx:80,dy:0});G.P.iframe=1e9;e.hp=e.maxHp*.6;bossStep(e);ok(G.morph,'③ 변신 시작');for(let i=0;i<40;i++)bossStep(e);ok(of('dokchief',0).length===1&&!of('dokchief',1).length,'③ 변신 중 앞쪽은 앞 모습');for(let i=0;i<20;i++)bossStep(e);ok(G.morph&&G.morph.t<MORPH_T*.4&&of('dokchief',1).length===1,'③ 40% 남으면 새 모습');}
{const e=bossStage('gumiho',1,2,{dx:80,dy:0}),E=[];const el=b.ellipse;e.act='nineTails';BSK.nineTails.start(e);const want=bossPic('gumiho',1,0).w*.36;b.ellipse=(...a)=>E.push(a);let red=0;for(let i=0;i<14;i++){E.length=0;G.time+=.05;render();const same=E.filter(a=>Math.abs(a[0]-e.x)<1&&a[2]>=want-1&&a[2]<want+9);if(same.length>=2)red++;}b.ellipse=el;ok(red>=5&&red<=9,'③ 큰 기술을 준비하면 발밑이 그림자만 한 크기로 붉게 깜빡임 ('+red+'/14)');}
/* ③ 맞아서 하얘지는 것은 0.4초에 한 번, 0.07초까지: 쉴 새 없이 맞아도 그림이 보인다 */
for(const id of ['eoduk','imugi']){const e=bossStage(id,2,2,{dx:80,dy:0});let on=0,turn=0,was=false,first=null;for(let i=0;i<120;i++){G.time+=1/60;e.flash=.08;const w=of(id,2)[0][4];if(!i)first=w;if(w)on++;if(w&&!was)turn++;was=w;}ok(first,'③ '+id+' 맞자마자 하얘짐');ok(on<=26&&turn>=4&&turn<=6,'③ '+id+' 2초 내내 맞아도 하얀 장면 26까지, 네댓 번 ('+on+'장면, '+turn+'번)');
 e.flash=0;for(let i=0;i<10;i++){G.time+=1/60;was=of(id,2)[0][4];}ok(!was,'③ '+id+' 안 맞으면 제 그림');}
/* ③ 변신할 때는 빠르게 번쩍임. 설정 「화면 번쩍임」을 끄면 하얀 채로 있다가 바뀐다 */
for(const on of [true,false]){meta.set.flash=on;const e=bossStage('gumiho',0,2,{dx:80,dy:0});G.P.iframe=1e9;e.hp=e.maxHp*.6;bossStep(e);let turn=0,was=null,wh=0;while(G.morph){const n=e.pn||0,a=of('gumiho',n)[0];if(a){if(was!==null&&a[4]!==was)turn++;was=a[4];if(a[4]&&!n)wh++;}bossStep(e);}ok(on?turn>=10:turn===1&&wh>40,'③ 변신: 번쩍임 '+(on?'켬':'끔')+' → 바뀜 '+turn+'번');}meta.set.flash=true;
/* ③ 변신하는 동안 퇴마사도 그 자세로 멈춘다: 걷다가, 막 맞고 화면이 흔들리던 순간이어도 제자리걸음·깜빡임·계속되는 떨림이 없다 */
for(const walk of [true,false]){const e=bossStage('gumiho',0,2,{dx:80,dy:0});if(walk)steer2(1,0);for(let i=0;i<20;i++){G.P.iframe=1e9;bossStep(e);}G.P.iframe=.6;G.shake=3;e.hp=e.maxHp*.6;bossStep(e);const F=heroFrames(playerLook()),own=[F.stand,F.breathe,F.leanF,F.leanB,...F.walk],S=[];let shk=0,n=0;
 while(G.morph&&n<200){const a=shot().filter(q=>own.includes(q[0]));S.push(a.length?own.indexOf(a[0][0])+(a[0][4]?'하양':''):'없음');if(n>12&&G.shake>0)shk++;bossStep(e);n++;}joy=null;const u=[...new Set(S)];ok(n>80&&u.length===1&&!/없음|하양/.test(u[0])&&(!walk||+u[0]>=4),'③ 변신 중 퇴마사가 멈춤('+(walk?'걷다가':'서 있다가')+'): '+u);ok(!shk,'③ 변신 중 흔들림이 잦아듦 ('+shk+'장면)');}
/* ④ 크기 2배에서도 1배 · 분신은 작은 그림 */
{const setEnt=v=>{meta.set.ent=v;entOff=false;resize();};for(const k of [1,2]){setEnt(k);const e=bossStage('gumiho',0,2,{dx:80,dy:0}),a=of('gumiho',0);ok(a.length===1&&(a[0][5]===undefined||a[0][5]===1),'④ 크기 '+k+'에서 보스 1배');ok(entK(e)===1,'④ entK 1');BSK.clones.start(e);BSK.clones.tick(e,.01);const c=G.enemies.filter(q=>q.clone);ok(c.length===8&&c.every(q=>q.r===7&&entK(q)===1),'④ 분신 여덟, 맞는 자리 7 그대로, 1배');const s=shot().filter(q=>q[0]===ESPR.gumiho_s);ok(s.length===8&&s.every(q=>q[5]===1),'④ 분신은 작은 그림 ('+s.length+')');ok(ESPR.gumiho_s.hgt<bossPic('gumiho',0,0).hgt*.8&&ESPR.gumiho_s.hgt>bossPic('gumiho',0,0).hgt*.55,'④ 분신 크기는 보스의 3분의 2쯤 ('+ESPR.gumiho_s.hgt+')');}setEnt(1);
 const e=bossStage('imugi',0,2);newGame('seonbi',null,0,'normal','normal');show(null);G.stage=10;G.enemies.length=0;spawnBoss('jwclone',false);setEnt(2);ok(entK(G.boss)===1,'④ 설화의 전우치 분신도 v23.12부터 새 그림이라 1배');setEnt(1);}
/* 「분위기 효과」를 꺼도 경고와 장판의 붉은 테는 큰 보스 그림 위에(그림 뒤에 선 퇴마사의 발밑 경고가 가려지지 않게). v23.11 큰 보스가 없어도: 커진 졸개의 떼에 묻히지 않게 */
{const vf=meta.set.vfx,S=[],dw=drawWarn,db=drawBigBoss,dz=drawEZoneRims;const go=(o=G.boss)=>{warn({x:o.x,y:o.y-40,r:23,t:1,dmg:1});G.ezones.push({x:o.x,y:o.y-30,r:14,life:2,max:2,dmg:1,col:'#ff6a3a'});S.length=0;drawWarn=(w,k)=>S.push('w'+k);drawBigBoss=()=>{S.push('B');return 0;};drawEZoneRims=()=>S.push('z');render();drawWarn=dw;drawBigBoss=db;drawEZoneRims=dz;return S.join(' ');};
 for(const v of ['off','soft','on']){meta.set.vfx=v;bossStage('dokchief',2,2);const s=go(),B=s.indexOf('B');ok(B>=0&&s.indexOf('w1')>=0&&s.indexOf('w1')<B&&s.lastIndexOf('w2')>B&&s.lastIndexOf('z')>B,'테는 보스 위에: 분위기 '+v+' ('+s+')');}
 meta.set.vfx='off';newGame('seonbi',null,0,'normal','normal');show(null);G.enemies.length=0;const s=go(G.P);ok(!G.boss&&s==='w1 z w2','큰 보스가 없어도 바닥은 밑에, 테는 위에 ('+s+')');meta.set.vfx=vf;}
/* 제 물건이 떨어지는 경고에는 경고마다의 떨어지는 그림(작은 돌 등)을 겹쳐 그리지 않는다 */
{const go=f=>{bossStage('dokchief',2,4);G.warns.length=0;f({max:1,col:'#b0905a',fx:'slam'});let n=0;const sv={...WT};for(const k in WT)WT[k]=()=>{n++;};render();Object.assign(WT,sv);return n;},x=30,plain=go(o=>warn({x:G.P.x+x,y:G.P.y,r:23,t:.3,dmg:9,...o})),own=go(o=>bFall('pestle',G.P.x+x,G.P.y,23,.3,o));ok(plain>0&&!own,'절굿공이와 작은 돌이 함께 떨어지지 않음 (보통 경고 '+plain+', 물건이 있는 경고 '+own+')');}
/* 옛 표를 쓰던 곳은 1단계 그림을 받음 */
for(const id of IDS){ok(ESPR[id]===bossPic(id,0,0),'ESPR.'+id+' = 1단계 첫 장');ok(bigBoss(id),'bigBoss '+id);}ok(bigBoss('jwclone')&&!bigBoss('dokkaebi'),'졸개는 bigBoss 아님');{const old=Object.keys(ESPR).filter(k=>!Object.getOwnPropertyDescriptor(ESPR,k).get);ok(!old.length,'옛 그림으로 남은 요괴: '+old);} // v23.12 마지막 둘(전우치의 분신·도술 그림자)까지 새 그림
/* ⑤ 피해 숫자는 가슴 높이 · 겹친 느낌표는 하나 */
for(const id of IDS)for(let n=0;n<3;n++){const e=bossStage(id,n,2);meta.set.nums=true;const h=bossPic(id,n,0).hgt;let bad=0;for(let i=0;i<30;i++){G.fx.length=0;e.capT=G.time;e.capD=e.capApD=-1e12;hurt(e,1000,0,0,0,true);const f=G.fx.find(q=>q.t==='num');if(!f||e.y-f.y<h*.3||e.y-f.y>h*.75)bad++;}ok(!bad,'⑤ '+id+(n+1)+' 피해 숫자가 그림 높이의 30~75% 밖 '+bad+'/30');}
{const e=bossStage('dokchief',1,2);EMQ.length=0;emblem('boss',100,100,.9);emblem('boss',108,95,.9);emblem('boss',100,120,.9);emblem('anom:x',101,101,.9);const n=EMQ.length/4;ok(n===3,'⑤ 가까이 겹친 느낌표는 하나 ('+n+')');EMQ.length=0;}
/* 기술이 쓰는 물건 그림이 모두 있음 · 저마다 그려짐 */
{const used=new Set();const b0=bBit;bBit=o=>{used.add(o.spr);b0(o);};for(const id of IDS)for(const pn of [1,2]){const D=pn===1?BOSS[id].p2:BOSS[id].p3;for(const k of [...D.add,D.ult.sk]){const L=skillLog(bossStage(id,pn,4),k,{after:.1,see:t=>{if(Math.round(t*60)%20===0)render();}});for(const q of L.b)if(q.spr)used.add(q.spr);}}bBit=b0;const miss=[...used].filter(n=>!BIT_ART[n]);ok(used.size>=24&&!miss.length,'물건 '+used.size+'가지, 그림 없는 것 '+miss);
 bossStage('dokchief',1,4);let n=0;const di=b.drawImage;for(const o of [{m:'drop',at:1},{m:'fly',x1:50,y1:0,life:1},{m:'stand',life:1},{m:'swing',a:0,len:70,at:1}]){G.bits.length=0;bBit({spr:o.m==='swing'?'club':'coin',x:0,y:0,...o});G.time+=.8;n=0;b.drawImage=(i,...a)=>{const p=bitPic(o.m==='swing'?'club':'coin');if([].concat(BIT_ART.coin).some((_,k)=>bitPic('coin',k).n===i)||i===p.n)n++;};drawBits();b.drawImage=di;ok(n===1,'물건 '+o.m+' 그려짐 ('+n+')');}}
}
}
console.log(fails.length?'FAIL | '+fails.slice(0,14).join(' | ')+(fails.length>14?' | … '+fails.length+'개':''):'PASS boss_art');
if(fails.length)process.exitCode=1;
