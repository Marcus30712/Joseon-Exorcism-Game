// v22.4 퇴마사 움직임: 걷기 4장(다리 번갈아·팔 흔들기) · 숨쉬기 · 기울기(방향 바꿈·맞음) · 깡충(레벨업) · 잔상(빠를 때)
// 그림은 돌리지 않고(도트가 깨짐, v17.2) 격자를 한 칸씩 옮긴 그림으로 만든다.
// v23.0: 새 퇴마사(이름표 look.b)는 걸을 때 옷자락이 흔들려 칸 수가 10%까지 달라질 수 있다. 예전 틀의 차림은 처음 조건(2칸·0칸) 그대로 본다.
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
{
ok(typeof heroGrids==='function'&&typeof heroFrames==='function','heroGrids·heroFrames 있음');
if(typeof heroGrids==='function'){
  // 모든 퇴마사·모든 전직 차림
  const looks=[];for(const id in CHARS){looks.push([id,CHARS[id].look]);for(const br of CHARS[id].branches)for(const t of br.tiers)looks.push([id+':'+t.n,t.look]);}
  ok(looks.length>=91,'차림 91가지 이상 (지금 '+looks.length+')');
  looks.push(['예전 틀',lk('gat','#4a5a7a',{T:'#e0b048',L:'#c23b2a',C:'#efe6d2',item:'fan'})]); // v23.12 화면에서 쓰는 이는 없지만, 이름표(b)가 없는 차림도 그려지는지
  let bad=[];
  for(const [n,L] of looks){
    const g=charGrid(L),F=heroGrids(L);
    const W=F.stand[0].length,H=F.stand.length;
    const all=[F.stand,...F.walk,F.breathe,F.leanF,F.leanB];
    if(F.walk.length!==4)bad.push(n+' 걷기 4장 아님');
    if(!all.every(f=>f.length===H&&f.every(r=>r.length===W)))bad.push(n+' 크기 다름');
    // 서 있는 그림은 원래 그림 그대로(옆으로만 한 칸씩 여유)
    if(F.stand.map(r=>r.slice(1,-1)).join('|')!==g.join('|'))bad.push(n+' 서 있는 그림이 바뀜');
    // 걷기 1·3장은 한쪽 발을 듦: 맨 아래 줄의 발(k) 수가 줄어듦
    const feet=f=>(f[H-1].match(/k/g)||[]).length;
    if(!(feet(F.walk[1])<feet(F.stand)&&feet(F.walk[3])<feet(F.stand)))bad.push(n+' 발을 들지 않음');
    if(F.walk[1].join('|')===F.walk[3].join('|'))bad.push(n+' 왼발·오른발이 같음');
    // 그림에 쓰인 칸(색) 수는 걷기에서도 거의 그대로(지워지는 칸 없음)
    const ink=f=>f.join('').replace(/\./g,'').length;
    if(Math.abs(ink(F.walk[1])-ink(F.stand))>(L.b?ink(F.stand)*0.1:2))bad.push(n+' 걷기에서 칸이 사라짐');
    if(F.breathe.join('|')===F.stand.join('|'))bad.push(n+' 숨쉬기가 그대로');
    if(F.leanF.join('|')===F.stand.join('|')||F.leanB.join('|')===F.leanF.join('|'))bad.push(n+' 기울기 그림 없음');
    if(Math.abs(ink(F.leanF)-ink(F.stand))>(L.b?ink(F.stand)*0.1:0))bad.push(n+' 기울 때 칸이 잘림');
  }
  ok(bad.length===0,'차림 그림: '+bad.slice(0,6).join(' · ')+(bad.length>6?' 외 '+(bad.length-6):''));
  const Fr=heroFrames(CHARS.seonbi.look);ok(Fr.walk.length===4&&Fr.stand.n&&Fr.leanB.f,'heroFrames 그림(뒤집기 포함)');
  ok(heroFrames(CHARS.seonbi.look)===Fr,'같은 차림은 한 번만 만듦(저장)');
  // 상태: 방향 바꿈·맞음·레벨업·빠름
  newGame('seonbi','gilil',0,'normal','normal');show(null);const P=G.P;
  meta.set.shake=true;
  keys.KeyD=true;update(STEP);keys.KeyD=false;keys.KeyA=true;update(STEP);keys.KeyA=false;
  ok(P.face<0&&P.turnT>0,'방향 바꾸면 turnT (지금 '+P.turnT+')');
  for(let i=0;i<30;i++)update(STEP);ok(P.turnT<=0,'turnT 줄어듦');
  G.enemies.length=0;P.iframe=0;damagePlayer(5);ok(P.hitT>0,'맞으면 hitT');
  const lv=P.lvl;gainXp(P.next-P.xp+0.01);ok(P.lvl===lv+1&&P.hopT>0,'레벨업이면 hopT');
  show(null);G.queue.length=0;
  P.spd=2;keys.KeyD=true;for(let i=0;i<10;i++){update(STEP);G.enemies.length=0;}keys.KeyD=false;
  ok(P.fast===true&&P.trail&&P.trail.length>=2,'빠르면 잔상 자리 기록 (fast '+P.fast+', '+(P.trail||[]).length+')');
  P.spd=1;keys.KeyD=true;for(let i=0;i<10;i++){update(STEP);G.enemies.length=0;}keys.KeyD=false;ok(P.fast===false,'보통 빠르기면 잔상 없음');
  // 화면 흔들림을 끄면 기울기·잔상 없음
  meta.set.shake=false;keys.KeyA=true;update(STEP);keys.KeyA=false;keys.KeyD=true;update(STEP);keys.KeyD=false;
  ok(!(P.turnT>0),'흔들림 끄면 방향 기울기 없음');
  P.spd=2;keys.KeyD=true;for(let i=0;i<10;i++){update(STEP);G.enemies.length=0;}keys.KeyD=false;ok(P.fast===false,'흔들림 끄면 잔상 없음');
  meta.set.shake=true;P.spd=1;
  // 그리기가 오류 없이(걷기·숨쉬기·기울기·깡충·잔상)
  let err=null;try{P.moving=true;G.time=1.0;drawHeroBody();P.moving=false;G.time=1.3;drawHeroBody();P.turnT=0.1;drawHeroBody();P.hitT=0.1;drawHeroBody();P.hopT=0.2;drawHeroBody();P.fast=true;P.trail=[[P.x-5,P.y],[P.x-10,P.y]];drawHeroBody();}catch(e){err=e.message;}
  ok(!err,'그리기 오류 없음 '+(err||''));
}
}
console.log(fails.length?'FAIL | '+fails.join(' | '):'PASS hero_motion');
if(fails.length)process.exitCode=1;
