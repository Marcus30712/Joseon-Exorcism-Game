// v23.1 그린 테 = 진짜 맞는 범위(설계 docs/superpowers/specs/2026-12-24-zone-visuals-design.md §4.7)
// 16방향에서 테 바로 안이면 맞고 바로 밖이면 안 맞는다. 규칙은 v23.0 그대로이고 그림이 규칙에 맞는지를 본다
// @include tests/lib/zone_helpers.js
{
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};meta.set.story=false;
const DIR=[...Array(16)].map((_,i)=>i*TAU/16+0.05),BODY=5,RED='#ff5040',po=pushOut;pushOut=()=>{}; // 옹기·바위에 밀려 자리가 어긋나지 않게
const dots=(f,col)=>{zCanvasOn();try{return zDraw(f).rects.filter(q=>q[4]===col&&q[2]===1&&q[3]===1).map(([x,y])=>[x+.5,y+.5]);}finally{zCanvasOff();}};
/* 둥근 테: 점이 모두 반지름 r의 한 칸 안에 있고, 16방향 어디에도 빈 곳이 없다 */
const round=(n,L,x,y,r)=>{const D=L.map(([X,Y])=>Math.hypot(X-x,Y-y));ok(L.length>r*4,`${n}: 테의 점 ${L.length}개`);if(!L.length)return;ok(Math.min(...D)>r-1.3&&Math.max(...D)<r+0.8,`${n}: 테가 ${Math.min(...D).toFixed(1)}~${Math.max(...D).toFixed(1)}칸 (맞는 범위 ${r})`);
 const miss=DIR.filter(a=>!L.some(([X,Y])=>Math.hypot(X-x-Math.cos(a)*r,Y-y-Math.sin(a)*r)<1.6));ok(!miss.length,`${n}: 테가 빈 방향 ${miss.length}`);};
try{
if(typeof zHalfW!=='function'||typeof drawEZones!=='function')ok(false,'zHalfW·drawEZones 없음');
/* ① 둥근 경고: 몸이 선에 닿으면 맞는다 */
for(const r of [12,26,60]){const P=zStage(),w={x:P.x,y:P.y,r,t:.7,max:1,dmg:9,col:'#ff3a2a',src:'boss'},X=P.x,Y=P.y;ok(P.r===BODY,'퇴마사 몸 '+P.r);
 for(const a of DIR)for(const [d,hit] of [[r+BODY-1,true],[r+BODY+1,false]]){P.x=X+Math.cos(a)*d;P.y=Y+Math.sin(a)*d;P.hp=P.maxHp;P.iframe=0;resolveWarn({...w});ok(P.hp<P.maxHp===hit,`둥근 경고 r${r} ${(a*57.3)|0}° ${d}칸: ${hit?'맞아야':'안 맞아야'} 함`);}
 round('둥근 경고 r'+r,dots(()=>drawWarn(w),RED),X,Y,r);}
/* ② 요괴 장판: 발이 선 안이면 다친다 */
for(const r of [9,14,24]){const P=zStage(),X=P.x,Y=P.y,z={x:X,y:Y,r,life:3,max:4,dmg:9,col:'#7a3aa0'};
 for(const a of DIR)for(const [d,hit] of [[r-1,true],[r+1,false]]){P.x=X+Math.cos(a)*d;P.y=Y+Math.sin(a)*d;G.ezones=[{...z}];P.hp=P.maxHp;P.iframe=0;G.spawnT=G.eliteT=G.potT=999;update(1/60);ok(P.hp<P.maxHp===hit,`요괴 장판 r${r} ${(a*57.3)|0}° ${d}칸: ${hit?'다쳐야':'안 다쳐야'} 함`);}
 if(typeof drawEZones==='function')round('요괴 장판 r'+r,dots(()=>drawEZones([z]),RED),X,Y,r);}
/* ③ 내 장판: 요괴의 몸이 선에 닿으면 맞는다 */
for(const r of [20,48]){const P=zStage(),X=P.x,Y=P.y;for(const a of DIR)for(const s of [-1,1]){G.enemies.length=0;const e=spawnEnemy('dokkaebi',X,Y);e.hp=e.maxHp=1e6;e.frz=99;const d=r+e.r+s;e.x=X+Math.cos(a)*d;e.y=Y+Math.sin(a)*d;G.zones=[{x:X,y:Y,r,life:3,max:4,dmg:9,tt:0,tick:9,heal:0,col:'#5fbf6a',src:'yaktang'}];zRun(1);ok(e.hp<e.maxHp===s<0,`내 장판 r${r} ${(a*57.3)|0}° ${d}칸: ${s<0?'맞아야':'안 맞아야'} 함`);}
 G.zones=[{x:X,y:Y,r,life:2,max:4,dmg:9,tt:0,tick:9,heal:0,col:'#5fbf6a',src:'yaktang'}];zCanvasOn();let L;try{L=zDraw(()=>drawZones()).rects.filter(q=>q[4]==='#d8ffa8').map(([x,y])=>[x+.5,y+.5]);}finally{zCanvasOff();}const D=L.map(([x,y])=>Math.hypot(x-X,y-Y));ok(L.length>r*1.5&&Math.min(...D)>r-1.3&&Math.max(...D)<r+0.8,`내 장판 r${r}: 점선이 ${Math.min(...D).toFixed(1)}~${Math.max(...D).toFixed(1)}칸`);}
/* 줄의 그린 반폭: 축에서 가장 먼 붉은 선의 바깥 모서리 */
const drawnHalf=w=>{zCanvasOn();try{const L=zDraw(()=>drawWarn(w)).rects.filter(q=>q[4]===RED&&q[2]===w.len);if(L.length!==2)return -1;const s=Math.sin(w.a),c=Math.cos(w.a),y=L.map(([x,Y])=>-(x-w.x)*s+(Y-w.y)*c);return Math.max(Math.abs(Math.min(...y)),Math.abs(Math.max(...y)+1));}finally{zCanvasOff();}};
/* ④ 몸으로 들이받는 돌진 다섯: 그린 띠에 몸이 닿으면 치이고, 벗어나 있으면 안 치인다 */
for(const k of ['charge','dash3','stormTrail','dive','tripleDive'])for(const mid of [false,true]){let half=0,n=0;const run=(side,extra)=>{const P=zStage('jangsu',0,9);spawnBoss(mid?'geumdwaeji':'dokchief',mid);const e=mid?G.mid:G.boss;e.ults=[];e.hp=e.maxHp=1e12;e.x=P.x-70;e.y=P.y;e.act=k;BSK[k].start(e);let last=null,hits=0;
  zRun(60*9,()=>{if(P.hp<P.maxHp)hits++;const w=G.warns.find(w=>w.kind==='line'&&!w.__u);if(w){w.__u=1;last=w;n++;half=drawnHalf({...w,t:w.max*.7});}if(last){const off=side*(half+BODY+extra);P.x=last.x+Math.cos(last.a)*60-Math.sin(last.a)*off;P.y=last.y+Math.sin(last.a)*60+Math.cos(last.a)*off;}G.ebul.length=0;G.ezones.length=0;e.cd=9;if(!e.act)return false;});return hits;};
 const R0=[run(1,-1),run(-1,-1),run(1,2),run(-1,2)];ok(n>=4,k+' 줄 경고 '+n);ok(Math.abs(half-(mid?11:14))<1e-6,`${k}${mid?'(중간 보스)':''}: 그린 반폭 ${half} = 몸 ${mid?11:14}`);ok(R0[0]>0&&R0[1]>0,`${k}${mid?'(중간 보스)':''}: 띠 안쪽 끝에서 치임 ${R0}`);ok(!R0[2]&&!R0[3],`${k}${mid?'(중간 보스)':''}: 띠 밖에서 안 치임 ${R0}`);}
/* ⑤ 범이 된 남편의 덮치기: 표시는 피해 0이지만 내려앉을 때 그 원 안을 때린다 */
{let look=null;for(const a of DIR.filter((_,i)=>i%2===0))for(const [d,hit] of [[40+BODY-1,true],[40+BODY+1,false]]){const P=zStage('jangsu',2,9),e=spawnEnemy('beomnam',P.x-Math.cos(a)*90,P.y-Math.sin(a)*90);e.elite=true;e.hp=e.maxHp=1e9;let w=null,got=false,land=0;
  zRun(60*14,()=>{if(P.hp<P.maxHp&&w)got=true;w=w||G.warns.find(q=>q.leap);if(w){P.x=w.x+Math.cos(a)*d;P.y=w.y+Math.sin(a)*d;if(!e.eact&&!G.warns.includes(w)&&land++)return false;}});look=look||w;ok(w&&got===hit,`덮치기 ${(a*57.3)|0}° ${d}칸: ${hit?'맞아야':'안 맞아야'} 함`);}
 if(look)round('덮치기',dots(()=>drawWarn({...look,t:look.max*.7}),RED),look.x,look.y,40);}
/* ⑥ 줄 피해(명부·불칼): 몸 가운데(발에서 3칸 위)가 띠에서 5칸 안이면 맞는다 */
for(const [wd,a] of [[12,0],[16,.6],[12,2.2]]){const P=zStage(),X=P.x,Y=P.y,w={kind:'line',x:X-100*Math.cos(a),y:Y-100*Math.sin(a),a,len:200,w:wd,t:.7,max:1,dmg:9,col:'#b070ff',src:'boss'},h=drawnHalf(w);ok(Math.abs(h-wd/2)<1e-6,`줄 폭 ${wd}: 그린 반폭 ${h}`);
 for(const s of [1,-1])for(const [d,hit] of [[wd/2+BODY-1,true],[wd/2+BODY+1,false]]){P.x=X-Math.sin(a)*d*s;P.y=Y+Math.cos(a)*d*s+3;P.hp=P.maxHp;P.iframe=0;resolveWarn({...w});ok(P.hp<P.maxHp===hit,`줄 ${wd} ${(a*57.3)|0}° ${d}칸: ${hit?'맞아야':'안 맞아야'} 함`);}}
/* ⑦ 하늘에서 떨어지는 내 기술: 금빛 원에 요괴의 몸이 닿으면 맞는다 */
for(const r of [20,34]){const P=zStage(),X=P.x+60,Y=P.y;for(const a of DIR)for(const s of [-1,1]){G.enemies.length=0;const e=spawnEnemy('dokkaebi',X,Y);e.hp=e.maxHp=1e6;e.frz=99;const d=r+e.r+s;e.x=X+Math.cos(a)*d;e.y=Y+Math.sin(a)*d;G.warns=[{x:X,y:Y,r,t:.01,max:1,dmg:9,friendly:1,src:'chilseong',col:'#ffe8a0'}];zRun(1);ok(e.hp<e.maxHp===s<0,`떨어지는 기술 r${r} ${(a*57.3)|0}° ${d}칸: ${s<0?'맞아야':'안 맞아야'} 함`);}
 round('떨어지는 기술 r'+r,dots(()=>drawWarn({x:X,y:Y,r,t:.5,max:1,dmg:9,friendly:1,src:'chilseong',col:'#ffe8a0'}),'#ffd070'),X,Y,r);}
/* ⑧ 길달: 여우가 내려앉는 자리. 몸이 닿으면 다치므로 붉은 테로, 여우의 몸 크기대로 */
{let look=null,n=0;for(const a of DIR.filter((_,i)=>i%2===0))for(const [s,hit] of [[-1,true],[1,false]]){const P=zStage('jangsu',4,9),e=spawnEnemy('gildal',P.x-60,P.y);e.elite=true;e.hp=e.maxHp=1e9;let w=null,got=false,left=1;zRun(60*14,()=>{G.ebul.length=0;w=w||(e.eact==='fox'&&G.warns.find(q=>q.x===e.dx2&&q.y===e.dy2));if(!w)return;if(P.hp<P.maxHp)got=true;if(!e.eact&&left--<=0)return false;const d=e.r+BODY+s;P.x=w.x+Math.cos(a)*d;P.y=w.y+Math.sin(a)*d;});if(w){n++;look=look||{w,r:e.r};}ok(w&&got===hit,`길달 ${(a*57.3)|0}° 몸에서 ${s}칸: ${hit?'다쳐야':'안 다쳐야'} 함`);}
 ok(n===16,'길달이 뛴 판 '+n);if(look){const x=Math.round(look.w.x),y=Math.round(look.w.y);round('길달의 자리',dots(()=>drawWarn({...look.w,x,y,t:look.w.max*.7}),RED),x,y,look.r);}} // 자리는 도트 한 칸에 맞춰 그려지므로 칸에 맞춘 자리에서 잰다
}finally{pushOut=po;}
if(fails.length){console.log('FAIL zone_range ('+fails.length+')\n  '+fails.slice(0,30).join('\n  '));process.exitCode=1;}else console.log('PASS zone_range');
}
