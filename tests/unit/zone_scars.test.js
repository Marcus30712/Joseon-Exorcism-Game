// v23.1 요괴 공격이 터진 자리(설계 docs/superpowers/specs/2026-12-24-zone-visuals-design.md §4.6): 2초 남고, 보이기만 한다
// @include tests/lib/zone_helpers.js
{
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};meta.set.story=false;
if(typeof pushScar!=='function'||typeof drawScars!=='function')fails.push('pushScar·drawScars 없음');
else{
 const N=()=>G.scars.length,draw=()=>{zCanvasOn();try{const D=zDraw(drawScars);return D.rects.length+D.imgs.length;}finally{zCanvasOff();}};
 // ① 다치게 하는 것이 터진 자리에만
 {const P=zStage('jangsu',2),at={x:P.x+60,y:P.y,t:.02,max:1};const after=w=>{G.scars.length=0;G.warns=[{...at,...w}];zRun(3);return N();};
  ok(after({r:26,dmg:9,col:'#ff3a2a'})===1,'둥근 공격 → 자국 하나');ok(after({kind:'line',a:0,len:80,w:12,dmg:9,col:'#b070ff'})===1,'줄 공격 → 자국 하나');ok(after({kind:'line',a:0,len:80,w:12,dmg:0,by:{r:14},col:'#ff3a2a'})===1,'돌진 → 자국 하나');
  ok(after({r:26,dmg:0,col:'#ff8a3a'})===0,'피해 없는 표시 → 자국 없음');ok(after({r:26,dmg:9,friendly:1,src:'chilseong',col:'#ffe8a0'})===0,'내 기술 → 자국 없음');
  ok(after({kind:'line',a:0,len:80,w:12,dmg:0,by:{r:14,dead:true},col:'#ff3a2a'})===0,'돌진을 준비하다 쓰러진 요괴 → 자국 없음');
  const Q=zStage('jangsu',2,9),e=spawnEnemy('beomnam',Q.x-90,Q.y);e.elite=true;e.hp=e.maxHp=1e9;let seen=0,early=0;zRun(60*8,()=>{if(e.eact==='leap'&&N())early++;if(N()){seen=N();return false;}});ok(seen===1&&!early&&G.scars[0].mat==='claw'&&G.scars[0].r===40,'덮치기는 내려앉을 때 할퀸 자국 하나 '+JSON.stringify([seen,early,G.scars[0]&&G.scars[0].mat]));}
 // ② 2초 · 24개까지(새 것을 남긴다)
 {const P=zStage();for(let i=0;i<30;i++)pushScar({x:P.x+i,y:P.y,r:20,dmg:9,col:'#ff3a2a'});ok(N()===24&&G.scars[23].x===P.x+29,'24개까지, 새 것을 남김 '+N());const t0=G.time;G.time=t0+1.95;ok(draw()>0&&N()===24,'1.95초에는 보임');G.time=t0+2.01;ok(draw()===0&&N()===0,'2초 뒤 0 (지금 '+N()+')');}
 // ③ 밟아도 아무 일 없음
 {const run=s=>{const P=zStage('jangsu',5,3);P.hp=500;const L=[];for(let i=0;i<300;i++){if(s&&i%60===0)pushScar({x:P.x,y:P.y,r:40,dmg:9,col:'#7fe07f'});G.spawnT=G.eliteT=G.potT=999;P.iframe=0;keys.KeyD=i<150;keys.KeyA=i>=150;G.queue.length=0;if(modal)show(null);update(1/60);L.push(P.hp,P.x,P.y,P.slowT||0);}keys.KeyD=keys.KeyA=false;return L.join();};ok(run(true)===run(false),'자국 위에 5초: 체력·자리·느려짐이 그대로');}
 // ④ 막이 바뀌거나 새 출정이면 비운다
 {const fill=()=>{pushScar({x:G.P.x,y:G.P.y,r:20,dmg:9,col:'#ff3a2a'});};zStage();ok(N()===0,'새 출정은 빈 채로');fill();nextStage();ok(N()===0,'다음 막 '+N());fill();newGame('seonbi',null,0,'normal','normal',3);ok(N()===0,'새 출정 '+N());
  G.queue.length=0;show(null);const id=Object.keys(TALES)[0];taleStart(id);G.queue.length=0;show(null);fill();ok(N()===1,'설화 출정에서도 자국');taleAct(1);ok(N()===0,'설화의 다음 막 '+N());}
 // ⑤ 절약 모드에서는 그리지 않는다 · 재질마다 그려진다
 {const P=zStage();for(const [m,w] of Object.entries({crack:{r:26,col:'#ff3a2a'},rock:{r:18,col:'#b0905a'},hail:{r:12,col:'#bfe0ff'},spark:{r:12,col:'#bfe0ff',fx:'bolt'},water:{r:18,col:'#3a8aff'},poison:{r:16,col:'#7fe07f'},gold:{r:15,col:'#ffd040'},coil:{r:14,col:'#e0b048'},smoke:{r:22,col:'#9a7cff'},hand:{r:30,own:'gaekgwi'},claw:{r:28,own:'beomnam'},ember:{r:26,own:'hwama'},wither:{r:36,own:'bi'},dash:{kind:'line',a:.3,len:120,w:20,dmg:0,by:{r:14}},shade:{kind:'line',a:.3,len:120,w:12,col:'#b070ff'}})){G.scars.length=0;pushScar({x:P.x,y:P.y,dmg:9,col:'#ff4a3a',...w});ok(N()===1&&G.scars[0].mat===m,`${m} 자국의 재질 ${G.scars[0]&&G.scars[0].mat}`);G.time+=.3;const hot=draw();G.time+=1;ok(hot>0&&draw()>0,m+' 자국이 뜨거울 때와 식은 뒤 모두 보임');LOW=true;ok(draw()===0,m+': 절약 모드에서 0');LOW=false;}}
}
if(fails.length){console.log('FAIL zone_scars\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS zone_scars');
}
