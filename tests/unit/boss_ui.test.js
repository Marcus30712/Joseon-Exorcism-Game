// v23.2 막 보스의 변신이 화면 글에 제대로 나오는지: 체력 막대, 알림과 말풍선, 도감, 도움말, 원정 고르기, 과업 배지
// 설계: docs/superpowers/specs/2026-12-24-act-bosses-design.md §4.3·4.6·4.8
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
const IDS=Object.keys(BST),bar=()=>{hud();return $('#bossbb').innerHTML;},marks=(h,m)=>[...h.matchAll(m?/<s class="m" style="left:(\d+)%"/g:/<s style="left:(\d+)%"/g)].map(a=>+a[1]).join();
/* ① 체력 막대: 금색 눈금은 필살기, 흰 눈금은 변신, 이름은 지금 모습 */
for(const id of IDS){const e=bossStage(id,0,2);e.ults=bossUlts(BOSS[id],false);let h=bar();ok(marks(h)==='85,60,25'&&marks(h,1)==='70,40','① '+id+' 처음 눈금 금 '+marks(h)+' 흰 '+marks(h,1));ok($('#bossname').textContent===EN[id].n,'① '+id+' 처음 이름 '+$('#bossname').textContent);
 e.pn=1;e.ults=[.6,.25];h=bar();ok(marks(h)==='60,25'&&marks(h,1)==='40'&&$('#bossname').textContent===BOSS[id].p2.n,'① '+id+' 2단계 '+marks(h)+' / '+marks(h,1)+' '+$('#bossname').textContent);e.act=BOSS[id].p2.add[0];hud();ok($('#bossname').textContent===BOSS[id].p2.n+' · '+BSK[e.act].label,'① '+id+' 쓰는 기술 이름');e.act=null;
 e.pn=2;e.ults=[.25];h=bar();ok(marks(h)==='25'&&marks(h,1)===''&&$('#bossname').textContent===BOSS[id].p3.n,'① '+id+' 3단계');e.taleN='천서를 찾는 여우';hud();ok($('#bossname').textContent==='천서를 찾는 여우','① 설화 보스는 설화 이름');}
{newGame('seonbi',null,0,'normal','normal');show(null);G.stage=10;G.enemies.length=0;spawnBoss('sangryu',false);const h=bar();ok(marks(h)==='60,25'&&marks(h,1)===''&&$('#bossname').textContent===EN.sangryu.n,'① 제11막 보스는 예전 그대로');}
/* ② 알림과 말풍선 */
{const e=bossStage('dokchief',0,2);let box=null;const T=$('#toast'),ap=T.appendChild;T.appendChild=d=>{box=d;};G.P.iframe=1e9;e.hp=e.maxHp*.69;bossStep(e);T.appendChild=ap;ok(box&&box.innerHTML==='<small>대장 도깨비, 모습을 바꾸다</small>금에 눈먼 대장'&&box.className==='ult','② 알림 '+(box&&box.innerHTML));
 let first=null,last=null,n=0;const t0=G.time;for(let i=0;i<330;i++){bossStep(e);if(i%3)continue;render();const q=BUBQ.find(z=>z.txt===BOSS.dokchief.p2.say);if(q){n++;if(first===null)first=G.time-t0;last=G.time-t0;ok(q.col===BOSS.dokchief.p2.col&&q.y<e.y-RCY-60,'② 말풍선은 머리 위 '+q.y);}}ok(first!==null&&first>.8&&first<1.05&&Math.abs(last-first-2.6)<.12,'② 말풍선 '+(first||0).toFixed(2)+'초부터 '+((last||0)-(first||0)).toFixed(2)+'초 동안');}
/* ② 필살기를 쓰면 이름과 피하는 법이 한 상자에 함께 보인다(따로 띄우면 뒤에 띄운 것이 앞의 것을 지운다) */
{const HOW={goldBolt:'빈 줄로 옮겨 다니',household:'빈칸으로',foxBead:'구슬에서 멀어지',nineFoxes:'여우 사이의 틈',drought:'금과 금 사이',skyFire:'터진 쪽으로',waterspout:'기둥 사이로',lastAscend:'비켜서',lampsOut:'등불 아래로',eaveHands:'가운데에 가만히',lodestone:'원 안으로 버티',spitIron:'사이로 빠지',drunkRage:'반대쪽으로',nineHoles:'솟지 않는 구멍',threeDisasters:'화살표를 보세요',threeYears:'가로질러 나갑니다',callName:'멈춰 서세요',yellowRoad:'길을 따라',oldTales:'그림자로 되살아',sunMoon:'달빛을 따라'},T=$('#toast'),ap=T.appendChild;
 for(const id of IDS)for(const pn of [1,2]){const U=(pn===1?BOSS[id].p2:BOSS[id].p3).ult,e=bossStage(id,pn,2),L=[];T.appendChild=d=>L.push(d);G.P.iframe=1e9;e.ults=[pn===1?.6:.25];e.hp=e.maxHp*(pn===1?.59:.24);bossStep(e);T.appendChild=ap;const h=(L[L.length-1]||{}).innerHTML||'';ok(e.act===U.sk&&h.includes(U.n)&&h.includes(HOW[U.sk]),'② 필살기 「'+U.n+'」 안내가 마지막에 남은 상자에 없음: '+h);}
 const q=(newGame('seonbi',null,0,'normal','normal'),show(null),G.stage=10,G.enemies.length=0,spawnBoss('sangryu',false),G.boss);let d=null;T.appendChild=z=>{d=z;};q.hp=q.maxHp*.59;bossStep(q);T.appendChild=ap;ok(d&&new RegExp('<small>'+EN.sangryu.n+'의 필살기</small>[^<]+$').test(d.innerHTML),'② 안내 글이 없는 필살기는 예전 그대로 ('+(d&&d.innerHTML)+')');}
/* ③ 도감: 만난 보스는 세 모습과 이름 */
{const sv=meta.seen;meta.seen={dokchief:{k:3},eoduk:{k:1},saja:{k:2},geuseunde:{k:1},sangryu:{k:2}};codexTab='dogam';renderCodex();const h=$('#codexBody').innerHTML;for(const id of ['dokchief','eoduk','saja','geuseunde']){ok([0,1,2].every(n=>h.includes(`data-form="${id},${n}"`)),'③ '+id+' 세 모습');ok([EN[id].n,BOSS[id].p2.n,BOSS[id].p3.n].every(t=>h.includes(t)),'③ '+id+' 세 이름');}
 for(const id of ['gumiho','gangcheol','imugi','bulgasari','jiha','samdu'])ok(h.includes(`<div class="unk"><img data-form="${id},0"`)&&!h.includes(`data-form="${id},1"`)&&!h.includes(BOSS[id].p2.n)&&!h.includes(EN[id].d),'③ 못 만난 '+id+'는 ???');ok(!h.includes('data-form="sangryu')&&h.includes(EN.sangryu.d),'③ 제11막 보스는 예전 그대로');meta.seen=sv;}
/* ③ 도감의 세 모습은 한 장면에 한 장씩 채운다(한꺼번에 그리면 멈칫한다) */
{const B=$('#codexBody'),q0=B.querySelector,r0=requestAnimationFrame;let left=3,next=0;B.querySelector=()=>left?{dataset:{form:'imugi,'+(3-left)},removeAttribute(){left--;}}:null;globalThis.requestAnimationFrame=()=>{next++;};fillForms();ok(left===2&&next===1,'③ 한 번에 한 장 (남은 '+left+', 다음 장면 '+next+')');B.querySelector=q0;globalThis.requestAnimationFrame=r0;}
/* ④ 도움말 */
{const sv=meta.seen;meta.seen={dokchief:{k:3}};helpTab='foe';renderHelp();const h=$('#helpBody').innerHTML,tx=h.replace(/<[^>]+>/g,'');ok(/체력 70%와 40%에서 모습을 바꾼다/.test(tx)&&/1\.5초/.test(tx)&&/맞는 자리와 빠르기는 그대로/.test(tx),'④ 변신 규칙');ok(/불 꺼진 산사/.test(tx)&&/등불 아래가 안전/.test(tx),'④ 등불 안이 안전하다는 말');ok(/모습을 바꾸는 막 보스는 체력 85%·60%·25%에서/.test(tx)&&/그 밖의 막 보스는 60%와 25%/.test(tx)&&!/그슨대는 70%/.test(tx)&&!/칠흑/.test(tx.slice(tx.indexOf('제10막 '+STAGES[9].name),tx.indexOf('제11막 '+STAGES[10].name))),'④ 필살기 눈금');ok(/제1~10막의 막 보스/.test(tx),'④ 제1~10막');
 ok(/멈춰 서 있으면 다치지 않는다/.test(tx)&&/점선 고리 안/.test(tx)&&/비석 뒤로 뻗은 그늘/.test(tx)&&/달빛 안만 안전하다/.test(tx)&&/가는 주황 점선은 다치지 않는다/.test(tx),'④ 묶임·부르기·그늘·달빛·점선을 읽는 법');ok(/4%/.test(tx)&&/3%/.test(tx)&&/3초/.test(tx),'④ 상한');
 const L=[];for(const id of IDS)for(const p of [BOSS[id].p2,BOSS[id].p3])for(const k of [...p.add,p.ult.sk])if(!tx.includes(BSK[k].label))L.push(k);ok(!L.length,'④ 빠진 기술 '+L);ok(tx.includes(BOSS.dokchief.p3.n)&&!tx.includes(BOSS.gumiho.p2.n),'④ 만난 보스만 모습 이름이 보임');meta.seen=sv;
 helpTab='basic';renderHelp();const t=$('#helpBody').innerHTML.replace(/<[^>]+>/g,'');ok(/금색 눈금에서 필살기가 나오고, 흰 눈금에서 모습을 바꾼다/.test(t)&&!/\(60%, 25%\)/.test(t),'④ 팁의 눈금');}
/* ⑤ 원정 고르기 */
{let O=null;const p0=openPick;openPick=(a,c,d,o)=>{O=o;};newGame('seonbi',null,0,'normal','rush',5);show(null);G.stage=0;rushRound();ok(O&&O.length===3,'⑤ 준비');for(const o of O){const id=Object.keys(EN).find(k=>EN[k].n===o.name);ok(/width:48px;height:48px/.test(o.ic),'⑤ 그림 칸 48');ok(/두 번 모습을 바꾼다/.test(o.desc)===!!BOSS[id].p2,'⑤ '+o.name+' 변신 안내 ('+o.desc.slice(-24)+')');}openPick=p0;}
/* ⑥ 작은 칸에는 얼굴만 */
ok(typeof bossFace==='function','bossFace 없음');if(typeof bossFace==='function')for(const id of IDS){const f=bossFace(id);ok(f.width===28&&f.height===28,'⑥ '+id+' 얼굴 28×28');}
{const T=TASKS.filter(t=>{const s=taskSpec(t);return s[0]==='enemy'&&bigBoss(s[1]);});ok(T.length>=5,'⑥ 새 보스 과업 '+T.length);const c=document.createElement('canvas').getContext('2d'),d0=c.drawImage;let bad=0;let n=0;c.drawImage=(...a)=>{if(a.length!==5||a[0].width===36)return;n++;const [,x,y,w,h]=a;if(x<4||y<4||x+w>32||y+h>32)bad++;};for(const t of T){delete badgeCache[t.id];taskBadge(t);}c.drawImage=d0;ok(!bad&&n>=T.length,'⑥ 과업 배지의 그림이 칸을 넘음 '+bad+' / '+n);}
}
console.log(fails.length?'FAIL | '+fails.slice(0,14).join(' | ')+(fails.length>14?' | … '+fails.length+'개':''):'PASS boss_ui');
if(fails.length)process.exitCode=1;
