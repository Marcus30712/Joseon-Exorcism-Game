// v23.0 새 퇴마사 옆에 서는 사람들: 도움으로 오는 전우치 · 견습 복돌·연이가 새 키에 맞음. v23.12 설화의 분신과 도술 그림자, 안내인은 새 그림(ally_art · ally_draw가 자세히 본다)
// 설계 docs/superpowers/specs/2026-12-24-exorcist-redesign-design.md §4.6
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
{
 meta.set.story=false;
 const setEnt=v=>{meta.set.ent=v;entOff=false;resize();};
 const pics=f=>{const out=[],d0=b.drawImage;let er='';try{f();/* 다듬은 그림은 처음 쓸 때 만들어지므로 한 번 그린 뒤에 센다 */b.drawImage=function(...a){out.push(a);};f();}catch(e){er=e.message;}b.drawImage=d0;return [out,er];};
 const rects=f=>{const out=[],r0=b.fillRect;b.fillRect=function(...a){out.push(a);};try{f();}finally{b.fillRect=r0;}return out;};
 const has=(out,s)=>out.filter(a=>[s.n,s.f,s.h,s.hf].includes(a[0]));
 const start=()=>{newGame('seonbi',null,0,'normal','normal',9);G.queue.length=0;show(null);G.enemies.length=0;render();};
 // 1. 도움으로 온 전우치: 새 몸(23×23칸), 크기 규칙은 퇴마사와 같음
 ok(typeof JW_BODY!=='undefined'&&JW_BODY.b,'전우치의 새 차림(JW_BODY) 없음');
 if(typeof JW_BODY!=='undefined'){const s=heroFrames(JW_BODY).stand;ok(s.w===23&&s.hgt===23,`전우치 그림 ${s.w}×${s.hgt}`);
  for(const [v,k] of [[1,1],[2,1.5]]){setEnt(v);start();G.helper={x:G.P.x+40,y:G.P.y,t:5,ph:0};const [out,er]=pics(drawJW),me=has(out,s);ok(!er&&me.length===3,`전우치와 잔상 둘 (${me.length}장 ${er})`);ok(me.every(a=>Math.abs(a[3]-(23+2*s.pad)*k)<1e-6),`크기 설정 ${v}: 전우치 폭 ${me.map(a=>a[3])}`);}
  setEnt(1);}
 // 2. 설화의 분신은 보스 그림, 도술 그림자는 졸개 그림(v23.12)
 ok(ESPR.jwclone===bossPic('jwclone',0,0)&&ESPR.jwshade===mobPic('jwshade',0)&&ESPR.jwshade!==ESPR.jwclone,'설화의 분신과 도술 그림자가 새 그림이 아님');
 {const g=charGrid(JW_LOOK);ok(g.length===13&&g[0].length===12,`옛 전우치 ${g[0].length}×${g.length}`);ok(NPCS.jeonwoochi.look()===JW_LOOK,'본부 식구 전우치는 옛 그림');}
 // 3. 견습 둘: 16×18칸, 서로 다름, 퇴마사와 같은 배율
 {const G2=k=>charGrid(AP_KIDS[k].look),a=G2('boy'),c=G2('girl');for(const [n,g] of [['복돌',a],['연이',c]])ok(g.length===18&&g.every(r=>r.length===16),`${n} ${g[0].length}×${g.length}`);ok(a.join()!==c.join(),'복돌과 연이가 같은 그림');}
 for(const kid of ['boy','girl'])for(const [v,k] of [[1,1],[2,1.5]]){setEnt(v);start();apStart(kid,kid==='boy'?'mokgeom':'saechong');const A=G.ap;A.x=G.P.x+30;A.y=G.P.y;A.hidden=false;A.down=false;A.say=null;A.swing=0;A.hp=A.maxHp;const at=`${AP_KIDS[kid].n} 크기 설정 ${v}: `;
  const s=charSpr(AP_KIDS[kid].look),[out,er]=pics(drawAp),me=has(out,s);ok(!er&&me.length===1&&Math.abs(me[0][3]-(16+2*s.pad)*k)<1e-6,`${at}폭 ${me[0]&&me[0][3]} ${er}`);
  // 체력 막대는 머리 위, 말풍선은 막대 위
  const bar=rects(drawAp).filter(a=>a[2]===14&&a[3]===4)[0],top=A.y-18*k;ok(bar&&bar[1]+bar[3]<=top&&bar[1]>top-8,`${at}체력 막대 ${bar&&bar[1]}~${bar&&bar[1]+4}, 머리 ${top}`);
  A.say={text:'시험',t:1,kind:'idle',x:A.x,y:A.y};const bub=rects(drawApSay).filter(a=>a[3]===12);ok(bub.length>0&&bub.every(a=>a[1]+12+3<=(bar?bar[1]:0)+1),`${at}말풍선 바닥 ${bub.map(a=>a[1]+15)}, 막대 ${bar&&bar[1]}`);A.say=null;
  // 쓰러져 누운 모습도 오류 없이
  A.down=true;A.rev=.4;A.ph=1;ok(!pics(drawAp)[1],at+'누운 그림');}
 setEnt(1);
 // 4. 안내인은 새 그림이 제 크기라 따로 키우지 않는다(v23.12, 예전 1.4배)
 for(const k of ['shrine','anom','dk'])ok(GUIDE[k]&&GUIDE[k].sc===undefined&&GNPC[GUIDE[k].npc].hgt>20,`안내인 ${k} 배율 ${GUIDE[k]&&GUIDE[k].sc}`);
}
if(fails.length){console.log('FAIL hero_company ('+fails.length+')\n  '+[...new Set(fails)].slice(0,25).join('\n  '));process.exitCode=1;}else console.log('PASS hero_company');
