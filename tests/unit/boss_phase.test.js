// v23.2 막 보스의 변신 규칙: 체력 70%·40%에서 1.5초 멈추고 모습·기술·필살기가 바뀐다. 표(BOSS[id].p2/p3)가 없는 보스는 예전 그대로
// 설계: docs/superpowers/specs/2026-12-24-act-bosses-design.md §4.1·4.5·4.7
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
// @include tests/lib/tale_helpers.js
{
const near1=(a,b,d)=>Math.abs(a-b)<=d,D6=BOSS.bulgasari,BASE=D6.skills.slice();
// 시험용 표: 이미 있는 기술 이름만 쓴다
const put=()=>{D6.p2={n:'시험 둘',col:'#ffd24a',drop:['spikes','eat'],add:['foxOrbs','tailFan'],ult:{n:'둘째 필살',sk:'ring2'},say:'둘이다'};D6.p3={n:'시험 셋',col:'#7fc8ff',add:['dash3','hail'],ult:{n:'셋째 필살',sk:'hailStorm'},say:'셋이다'};};
const cut=()=>{delete D6.p2;delete D6.p3;};
function fresh(id='bulgasari',o={}){newGame(o.cid||'jangsu',null,0,o.diff||'normal',o.mode||'normal',77);show(null);G.queue.length=0;Object.assign(G.mods,o.mods||{});G.stage=5;G.st=STAGE_T+1;G.midDone=G.swarmDone=true;G.enemies.length=0;G.weapons=[];god();
 spawnBoss(id,!!o.mid);const e=o.mid?G.mid:G.boss;e.x=G.P.x+80;e.y=G.P.y;return e;}
const quiet=()=>{G.queue.length=0;G.spawnT=G.eliteT=G.potT=1e9;G.anom=G.trace=G.shrine=G.dk=null;G.skyAt=G.tmAt=undefined;G.P.hp=G.P.maxHp;};
const run=(sec,f)=>{for(let i=0,n=Math.round(sec*60);i<n;i++){quiet();if(f&&f(i)===false)return i/60;update(1/60);if(modal)show(null);}return sec;};
const rest=e=>{e.act=null;e.ulting=false;e.cd=1e9;};
const has=typeof hasPhase==='function';ok(has,'hasPhase 없음');
if(has){
/* ① 표가 없는 보스는 예전 그대로 */
cut();
{let e=fresh();ok(e.ults.join()==='0.6,0.25'&&!hasPhase(e),'① 표 없음: 필살기 눈금 '+e.ults);e=fresh('bulgasari',{mods:{extraUlt:true}});ok(e.ults.join()==='0.85,0.6,0.25','① 표 없음 + 한 번 더 '+e.ults);
 e=fresh();e.hp=e.maxHp=1e6;hurt(e,1e9,0,0,0,true);ok(near1(1e6-e.hp,1e6*BOSS_CAP,1),'① 1초에 6%까지 ('+(1e6-e.hp)+')');run(3,()=>{rest(e);});const h=e.hp;hurt(e,1e9,0,0,0,true);ok(near1(h-e.hp,1e6*BOSS_CAP,1),'① 쉬었다 때려도 6%까지 ('+(h-e.hp)+')');
 e.ults=[];e.hp=e.maxHp*0.1;run(3,()=>{rest(e);});ok(!G.morph&&!e.pn,'① 표 없으면 변하지 않음');
 e=fresh('bulgasari',{mid:true});ok(e.mid&&!hasPhase(e),'① 중간 보스로 나오면 변하지 않음');}
put();
{const e=fresh('bulgasari',{mid:true});ok(!hasPhase(e)&&!e.ults.length,'① 표가 있어도 중간 보스로 나오면 그대로');e.hp=e.maxHp*0.3;run(1,()=>{rest(e);});ok(!G.morph&&!e.pn,'① 중간 보스는 변하지 않음');}
/* ② 필살기 눈금 */
{let e=fresh();ok(hasPhase(e)&&e.ults.join()==='0.85,0.6,0.25','② 눈금 '+e.ults);e=fresh('bulgasari',{mods:{extraUlt:true}});ok(e.ults.join()==='0.95,0.85,0.6,0.25','② 한 번 더 '+e.ults);
 e=fresh();bossMoreUlt(e);ok(e.ults.join()==='0.95,0.85,0.6,0.25','② 원정 상급 '+e.ults);bossMoreUlt(e);ok(e.ults.join()==='0.95,0.95,0.85,0.6,0.25'||e.ults.join()==='0.95,0.85,0.6,0.25','② 두 번 겹쳐도 차례가 맞음 '+e.ults);
 cut();e=fresh();bossMoreUlt(e);ok(e.ults.join()==='0.85,0.6,0.25','② 표 없는 보스의 원정 상급 '+e.ults);put();}
/* ③ 70%에서 멈추고 치움: 승천·천년 환영·홀림·흙먼지 바람 속에서 */
for(const sk of ['ascend','clones','charm','hailStorm','blackout']){const e=fresh();e.ults=[];rest(e);e.act=sk;e.ulting=true;BSK[sk].start(e);BSK[sk].tick(e,1/60);const minion=spawnEnemy('dokkaebi',G.P.x-60,G.P.y);minion.hp=minion.maxHp=1e6;
 ebul(e.x,e.y,0,50);warn({x:0,y:0,r:9,t:9,dmg:1});warn({x:0,y:0,r:9,t:9,dmg:1,friendly:true});G.ezones.push({x:e.x,y:e.y,r:9,life:9,max:9,dmg:1,col:'#ff6a3a'});G.weapons=[{id:'meok',lv:1,t:5,pos:[]}];
 e.hp=e.maxHp*0.7;quiet();update(1/60);const M=G.morph;ok(M&&M.e===e&&M.n===1&&M.to===D6.p2,'③ '+sk+': 70%에서 변신 시작');if(!M)continue;
 ok(!e.act&&!e.ulting&&!e.inv&&!e.hidden&&!G.pull&&!G.wind&&!G.dark,'③ '+sk+': 하던 기술·숨김·끌어당김·바람·어둠이 걷힘');
 ok(!G.ebul.length&&!G.ezones.length&&G.warns.length===1&&G.warns[0].friendly,'③ '+sk+': 요괴의 탄·장판·경고만 지움 ('+[G.ebul.length,G.ezones.length,G.warns.length]+')');
 ok(!G.enemies.some(q=>q.clone&&!q.dead)&&G.enemies.includes(minion),'③ '+sk+': 분신은 사라지고 졸개는 남음');
 const s=JSON.stringify([G.P.x,G.P.y,minion.x,minion.y,e.x,e.y,G.weapons[0].t,G.st]),t0=G.time;keys.KeyD=true;let n=0;while(G.morph&&n<200){quiet();update(1/60);n++;}keys.KeyD=false;
 ok(near1(n/60,MORPH_T,0.03),'③ '+sk+': 1.5초 ('+(n/60).toFixed(2)+')');ok(s===JSON.stringify([G.P.x,G.P.y,minion.x,minion.y,e.x,e.y,G.weapons[0].t,G.st]),'③ '+sk+': 그동안 아무것도 움직이지 않음');ok(near1(G.time-t0,MORPH_T,0.05),'③ 시계만 흐름');}
/* ④ 바뀐 기술과 첫 기술 */
for(let k=0;k<6;k++){const e=fresh('bulgasari',{mods:{borrow:2}});e.ults=[];rest(e);const lent=e.skills.filter(s=>!BASE.includes(s));ok(lent.length===2,'④ 빌린 기술 둘');for(let i=0;i<k;i++)rand();
 e.hp=e.maxHp*0.69;run(1.6);ok(e.pn===1&&phaseDef(e)===D6.p2,'④ 2단계');const uniq=a=>[...new Set(a)].sort().join(),w=uniq([...D6.p2.add,'charge','slam',...lent]);ok(e.skills.slice().sort().join()===w,'④ 2단계 기술 '+e.skills+' · 기대 '+w);
 let t=0;while(!e.act&&t<3){run(1/60);t+=1/60;}ok(D6.p2.add.includes(e.act)&&near1(t,0.9,0.15),'④ 0.9초 뒤 새 기술부터 ('+e.act+' '+t.toFixed(2)+'초)');
 rest(e);e.hp=e.maxHp*0.39;run(1.6);const w3=uniq([...D6.p2.add,...D6.p3.add,...lent]);ok(e.pn===2&&phaseDef(e)===D6.p3&&e.skills.slice().sort().join()===w3,'④ 3단계 기술 '+e.skills+' · 기대 '+w3);
 t=0;while(!e.act&&t<3){run(1/60);t+=1/60;}ok(D6.p3.add.includes(e.act),'④ 3단계도 새 기술부터 ('+e.act+')');}
/* ⑤ 필살기는 단계의 것 */
{const e=fresh(),A=[];const tu=toastUlt;toastUlt=(w,n)=>A.push(n);const at=(h,sec)=>{rest(e);e.first=null;e.hp=e.maxHp*h;run(sec);};
 at(0.84,0.1);ok(e.act==='ironFeast'&&e.ulting,'⑤ 85% 첫째 필살기 ('+e.act+')');at(0.65,0.05);ok(G.morph,'⑤ 필살기 뒤 65%면 변신');run(1.6);at(0.59,0.05);ok(e.act==='ring2'&&e.ulting,'⑤ 60% 둘째 ('+e.act+')');
 e.hp=e.maxHp*0.38;run(0.05);ok(G.morph&&!e.act,'⑤ 필살기 중에도 끊고 변신');run(1.6);at(0.24,0.05);ok(e.act==='hailStorm','⑤ 25% 셋째 ('+e.act+')');toastUlt=tu;ok(A.join()==='쇠 삼키기,둘째 필살,셋째 필살','⑤ 이름 '+A);
 const q=fresh();q.hp=q.maxHp*0.65;run(1.7);ok(q.pn===1&&q.ults.join()==='0.6,0.25'&&!q.ulting&&!q.act,'⑤ 못 쓴 85% 눈금은 버리고, 변신하자마자 필살기를 쓰지 않음 ('+q.ults+', '+q.act+')');}
/* ⑥ 건너뛰지 않음 */
{const e=fresh();rest(e);e.hp=e.maxHp*0.1;const S=[];const ms=morphStart;morphStart=q=>{ms(q);S.push(G.morph.n);};run(6);morphStart=ms;ok(S.join()==='1,2'&&e.pn===2&&e.ults.join()!=='0.85,0.6,0.25','⑥ 10%로 떨어져도 두 번 차례로 ('+S+')');}
/* ⑦ 상한 */
{const e=fresh();e.hp=e.maxHp=1e7;const T=[0,0,0];let n=0;run(80,()=>{rest(e);e.ults=[];e.first=null;if(e.dead)return false;if(!G.morph){T[e.pn||0]+=1/60;hurt(e,1e9,0,0,0,true);}n++;});
 ok(near1(T[0],4,0.2)&&near1(T[1],6.5,0.2)&&near1(T[2],12.33,0.25),'⑦ 매 장면 때려도 4 · 6.5 · 12.3초 ('+T.map(v=>v.toFixed(2)).join(' · ')+')');}
for(const [pn,gap,p] of [[1,2,.07],[2,3,.08]]){const e=fresh();e.hp=e.maxHp=1e7;e.ults=[];rest(e);e.pn=pn;e.capT=G.time;e.capD=0;let bad=0,k=0;run(gap*4+0.1,i=>{rest(e);e.hp=1e7*(pn===1?0.6:0.35);if(i&&i%(gap*60)===0){const h=e.hp;hurt(e,1e7*p,0,0,0,true);if(h-e.hp<1e7*p*0.9-1)bad++;k++;}});ok(k>=4&&!bad,`⑦ ${pn+1}단계에서 ${gap}초마다 ${p*100}%: 넘쳐 사라진 것 ${bad}/${k}`);}
{const e=fresh();e.hp=e.maxHp=1e7;e.pn=1;e.ults=[];rest(e);e.capT=G.time;e.capD=0;run(20,()=>{rest(e);e.hp=6e6;});const h=e.hp;hurt(e,1e9,0,0,0,true);ok(near1(h-e.hp,1e7*0.04*CAP_SAVE,1e4),'⑦ 모아 두는 것은 3초 몫까지 ('+((h-e.hp)/1e5).toFixed(2)+'%)');}
/* ⑧ 견습의 몫 */
{const e=fresh('bulgasari');apStart('girl');e.hp=e.maxHp=1e7;e.pn=1;e.ults=[];rest(e);e.capT=e.capApT=G.time;e.capD=e.capApD=0;hurt(e,1e9,0,0,0,true);const h=e.hp;HSRC='ap:saechong';hurt(e,1e9,0,0,0,true);HSRC=null;ok(near1(h-e.hp,1e7*0.04*apBossCapF(),2),'⑧ 견습 몫 = 단계 비율 × 견습 비율 ('+(h-e.hp)+')');}
/* ⑨ 창이 열려도 이어짐 */
{const e=fresh();rest(e);e.hp=e.maxHp*0.69;let cnt=0;const ms=morphStart;morphStart=q=>{ms(q);cnt++;};run(0.5);const t=G.morph&&G.morph.t;openPause();ok(modal,'⑨ 창 열림');for(let i=0;i<60;i++){__t+=1000/60;frame(__t);}ok(G.morph&&G.morph.t===t,'⑨ 창이 열린 동안 멈춤');show(null);let err='';for(let i=0;i<200;i++){quiet();__t+=1000/60;try{frame(__t);render();}catch(x){err=x.message;}if(modal)show(null);}morphStart=ms;ok(!err&&cnt===1&&e.pn===1&&!G.morph,'⑨ 닫으면 이어서 한 번만 변함 ('+cnt+', '+e.pn+' '+err+')');}
/* ⑩ 남지 않음 */
{const start=()=>{const e=fresh();rest(e);e.hp=e.maxHp*0.69;run(0.3);return e;};let e=start();ok(G.morph,'⑩ 준비');newGame('seonbi',null,0,'normal','normal');show(null);ok(!G.morph,'⑩ 새 출정');e=start();nextStage();ok(!G.morph,'⑩ 다음 막');e=start();bossDown(e);ok(!G.morph,'⑩ 쓰러지면');
 meta.tale.frag={woochi:3,jiha:3,bari:3};taleStart('woochi');show(null);G.morph={e:{},t:1,to:{},n:1};taleAct(1);ok(!G.morph,'⑩ 설화 막 넘김');}
/* ⑪ 쉬움: 차례대로 */
{const e=fresh('bulgasari',{diff:'easy'});ok(G.mods.bossOrder,'⑪ 쉬움은 차례대로');e.ults=[];rest(e);e.hp=e.maxHp*0.69;run(1.6);const O=[];const all=e.skills.slice();ok(D6.p2.add.includes(all[0])&&D6.p2.add.includes(all[1]),'⑪ 목록 앞이 새 기술 ('+all+')');for(let k=0;k<all.length;k++){let t=0;while(!e.act&&t<9){run(1/60);t+=1/60;}O.push(e.act);e.act=null;e.cd=0;}ok(O.join()===all.join(),'⑪ 목록 처음부터 차례로 ('+O+' / '+all+')');}
/* ⑫ 엘리트가 하던 예고는 변신해도 남는다(엘리트는 제 시간표대로 움직이므로 예고만 지우면 말없이 덤빈다) */
for(const [id,go] of [['gaekgwi',q=>{q.cd=0;}],['juktong',q=>{q.sT=0;}],['gildal',q=>{q.bT=0;}],['beomnam',q=>{q.pT=0;}]]){const e=fresh();e.ults=[];rest(e);e.x=G.P.x+200;const q=spawnEnemy(id,G.P.x+30,G.P.y);q.elite=true;q.hp=q.maxHp=1e6;q.et=2;go(q);let n=0;const w0=()=>G.warns.filter(w=>!w.friendly).length;while(!w0()&&n++<240){rest(e);G.P.iframe=0;run(1/60);}ok(w0(),'⑫ '+id+' 준비: 예고 '+w0()+'개');rest(e);e.hp=e.maxHp*0.69;quiet();update(1/60);ok(G.morph&&w0()===1,'⑫ '+id+'의 예고가 변신 뒤에도 남음 ('+w0()+')');}
/* ⑬ 변신하며 거둔 분신은 쓰러진 것으로 쳐서, 쫓던 무기가 빈자리를 때리지 않는다 */
{const e=fresh();e.ults=[];rest(e);BSK.clones.start(e);BSK.clones.tick(e,1/60);const C=G.enemies.filter(q=>q.clone);ok(C.length>3,'⑬ 준비: 분신 '+C.length);e.act=null;e.hp=e.maxHp*0.69;quiet();update(1/60);ok(G.morph&&C.every(q=>q.dead),'⑬ 거둔 분신은 dead');}
/* ⑭ 모두 멈춘 동안에는 신내림도 나가지 않고 게이지가 남는다 */
{const e=fresh();e.ults=[];rest(e);e.hp=e.maxHp*0.69;run(0.3);G.call=100;const h=e.hp;castCall();ok(G.morph&&G.call===100&&e.hp===h,'⑭ 변신 중 신내림은 기다림 (게이지 '+G.call+')');run(1.5);castCall();ok(!G.morph&&G.call===0,'⑭ 끝나면 나감');}
/* 이름 */
{const e=fresh();ok(bossName(e)===EN.bulgasari.n,'이름: 1단계는 원래 이름');e.pn=1;ok(bossName(e)==='시험 둘','이름: 2단계');e.pn=2;ok(bossName(e)==='시험 셋','이름: 3단계');e.taleN='천서를 찾는 여우';ok(bossName(e)==='천서를 찾는 여우','이름: 설화 보스는 설화 이름');}
}
cut();
}
console.log(fails.length?'FAIL | '+fails.join(' | '):'PASS boss_phase');
if(fails.length)process.exitCode=1;
