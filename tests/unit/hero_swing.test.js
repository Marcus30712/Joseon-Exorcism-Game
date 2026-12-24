// v23.0 퇴마사 공격 모션: 무기·합공·기술 136가지마다 정해진 동작 · 한 번에 하나 · 보이기만 함(판의 난수·피해·재사용 대기는 그대로)
// 설계 docs/superpowers/specs/2026-12-24-exorcist-redesign-design.md §4.3·4.4
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
if(typeof hmOf!=='function')ok(false,'hmOf 없음');else{
 meta.set.story=false;
 const KIND=['swing','thrust','shoot','throw','spin','up','push','draw','play','kick'],AIM=['throw','shoot','thrust','draw'];
 // ① 표: 136가지가 「동작 있음」 116이나 「없음」 20 가운데 하나에만 있고, 물건 그림이 다 있음
 const NOPE=['myeongdu','yeon','mukhyang','gyeongguk','yeokjol','hoesaeng','godok','gut','jakduchum','jinogwi','gil','ilwol','sugun','pansori','ssanggeom','geomseon','gaekju','tongmun','insamgyo','jigehaeng'];
 const ids=Object.keys(WD);ok(ids.length===136,'무기·기술 136 ('+ids.length+')');
 for(const id of ids){const m=hmOf(id);if(NOPE.includes(id)){ok(!m&&HM_NONE.has(id)&&!HM_TAB[id],id+'는 동작이 없어야 함');continue;}
  ok(m&&KIND.includes(m[0])&&!HM_NONE.has(id),id+' 동작 '+(m&&m[0]));if(m&&m[0]!=='push')ok(HM_ART[m[1]],id+' 물건 그림 없음 '+m[1]);}
 ok(Object.keys(HM_TAB).length===116&&Object.keys(HM_TAB).every(id=>WD[id]),'동작 표 116 ('+Object.keys(HM_TAB).length+')');ok(HM_NONE.size===20,'없음 표 20 ('+HM_NONE.size+')');
 ok(KIND.every(k=>HM_T[k]>0&&HM_HIT[k]>0&&HM_HIT[k]<1),'동작 열 가지의 길이와 나가는 때');
 // ② 설계서 표의 대표
 const WANT={meok:'swing',galgori:'thrust',singijeon:'shoot',chim:'throw',pyeongon:'spin',bangul:'up',deungpae:'push',hwasal:'draw',gayageum:'play',jegi:'kick',mangung:'draw',byeokgye:'play',gajukchae:'swing',mulmi:'spin',daechim:'thrust',hwangso:'push'};
 for(const id in WANT)ok(hmOf(id)&&hmOf(id)[0]===WANT[id],`${WD[id].name} ${hmOf(id)&&hmOf(id)[0]} (약속 ${WANT[id]})`);
 // 도우미: 고른 무기만 든 판
 const go=(cid,list,at=40)=>{newGame(cid,null,0,'normal','normal',9);G.queue.length=0;show(null);G.P.hp=G.P.maxHp=1e7;G.enemies.length=0;G.weapons.length=0;
  for(const id of list)G.weapons.push({id,lv:Math.min(5,WD[id].max||5),evo:false,t:.2,on:false,pos:[]});if(at)foe(at,0);};
 const foe=(dx,dy)=>{spawnEnemy('dokkaebi',G.P.x+dx,G.P.y+dy,{});const e=G.enemies[G.enemies.length-1];e.hp=e.maxHp=1e9;e.spd=0;return e;};
 const run=(n,f)=>{for(let i=0;i<n;i++){G.P.iframe=1e9;G.spawnT=9;update(1/60);if(modal){G.queue.length=0;show(null);}if(f)f(i);}};
 const draw=()=>{try{drawHero();return '';}catch(e){return e.message;}};
 // ③ 직업마다 두 가지씩: 쓸 때 그 동작이 나오고 저절로 끝남
 for(const [c,id] of [['seonbi','meok'],['seonbi','byeoru'],['uiwon','chim'],['uiwon','jakdu'],['mudang','bujeok'],['mudang','bara'],['jangsu','hwando'],['jangsu','deungpae'],['gisaeng','gayageum'],['gisaeng','geommu'],['sangin','jupan'],['sangin','jige'],['baekjeong','galgori'],['baekjeong','neokal']]){
  go(c,[id],id==='deungpae'?18:40);let seen=0,rest=0,first=null,er='';run(420,()=>{if(G.hm){seen++;first=first||{m:G.hm.m,id:G.hm.id};}else rest++;er=er||draw();});
  ok(first&&first.m===hmOf(id)[0]&&first.id===id,`${id} 쓸 때 동작이 나옴 (${first&&first.m})`);ok(rest>20||id==='deungpae',`${id} 끝나면 멈춤 (쉼 ${rest}장면)`);ok(!er,id+' 그리기 '+er);}
 {go('jangsu',['hwando'],0);let early=0,n=0,was=null;run(420,()=>{G.enemies.length=0;if(G.hm&&G.hm!==was){n++;if(1-G.hm.t/G.hm.max<HM_HIT.swing-.05)early++;}was=G.hm;});ok(n>0&&early===0,`가까이에 요괴가 없으면 미리 치켜들지 않음 (동작 ${n}번 중 ${early}번)`);}
 {go('jangsu',['hwando'],40);let gap=[],pt=null;run(420,()=>{const w=G.weapons[0];if(pt!==null&&w.t>pt+.05&&G.hm)gap.push(1-G.hm.t/G.hm.max);pt=w.t;});ok(gap.length>1&&gap.every(p=>Math.abs(p-HM_HIT.swing)<.08),'칼이 나가는 순간에 휘두름 '+gap.map(p=>p.toFixed(2)));}
 // ④ 여럿이면 돌아가며, 한 번에 하나
 {go('jangsu',['bangul','hwasal','tuho','yaktang']);const cnt={};let was=null;run(1800,()=>{if(G.hm&&G.hm!==was){cnt[G.hm.id]=(cnt[G.hm.id]||0)+1;}was=G.hm;});ok(['bangul','hwasal','tuho','yaktang'].every(k=>cnt[k]>=5),'네 무기가 고루 보임 '+JSON.stringify(cnt));}
 for(const [c,x,y] of [['sangin','doe','jige'],['uiwon','buhang','jakdu']]){go(c,[x,y]);for(const w of G.weapons)w.evo=true;const cnt={[x]:0,[y]:0};let was=null;run(1800,()=>{if(G.hm&&G.hm!==was)cnt[G.hm.id]++;was=G.hm;});ok(Math.min(cnt[x],cnt[y])>=4,'늘 함께 나가는 두 무기도 번갈아 보임 '+JSON.stringify(cnt));}
 {go('jangsu',[]);G.time=10;G.hmLast={hwando:9,hwasal:2,tuho:5};const seen=[];for(let i=0;i<3;i++){hmPick(['hwando','hwasal','tuho'],[]);seen.push(G.hm&&G.hm.id);G.hm=null;}ok(seen.join()==='hwasal,tuho,hwando','가장 오래 못 보인 것부터 '+seen);}
 // ⑤ 필살기: 직업의 물건을 0.8초 치켜들고, 그동안 다른 동작이 끼어들지 않음
 const ULTI={seonbi:'bigbrush',uiwon:'potm',mudang:'bells',jangsu:'cmdflag',gisaeng:'fan',sangin:'coins',baekjeong:'scalem'};
 for(const c in ULTI){go(c,['bangul']);castUlt();const M=G.hm;ok(M&&M.m==='up'&&M.art===ULTI[c]&&Math.abs(M.max-.8)<1e-9,`${c} 필살기 ${M&&M.m} ${M&&M.art}`);run(44);ok(G.hm===M,c+' 필살기 동작이 끊김');run(10);ok(G.hm!==M,c+' 필살기 동작이 끝나지 않음');}
 // ⑥ 보이기만 함: 모션을 켠 판과 끈 판이 15초 뒤 똑같음
 for(const [c,list] of [['jangsu',['hwando','pyeongon','deungpae','hwasal']],['gisaeng',['gayageum','geommu','buchaechum','jegi']],['sangin',['jupan','yeopjeon','jige','singijeon']]]){
  const play=on=>{HM_ON=on;go(c,list,30);foe(-60,20);foe(10,-90);let shown=0;run(900,()=>{draw();if(G.hm)shown++;});const h=[G.P.x,G.P.y,G.kills,G.enemies.map(e=>[e.hp.toFixed(3),e.x.toFixed(3),e.y.toFixed(3)].join(':')).join(),G.weapons.map(w=>w.t.toFixed(4)).join(),rand()].join('|');HM_ON=true;return [h,shown];};
  const a=play(true),z=play(false);ok(a[1]>60&&z[1]===0,`${c} 모션이 보인 장면 ${a[1]}·${z[1]}`);ok(a[0]===z[0],c+' 모션을 켜고 끈 판이 다름');}
 // ⑦ 판의 난수를 쓰지 않음 · 새 막과 새 출정에서 지워짐
 for(const f of [heroMotion,hmPick,hmSee,hmTick,hmPose,hmFrames,hmSpr,drawHeroMotion])ok(!/(^|[^v])(rand|rnd)\(|Math\.random/.test(f.toString()),f.name+' 판의 난수를 씀');
 go('jangsu',[]);heroMotion('hwando',...hmOf('hwando'));ok(G.hm,'모션 시작');nextStage();ok(!G.hm,'막이 바뀌면 지움');show(null);G.queue.length=0;
 heroMotion('hwando',...hmOf('hwando'));newGame('jangsu',null,0,'normal','normal',9);ok(!G.hm&&!Object.keys(G.hmLast).length,'새 출정이면 지움');show(null);
 // ⑧ 동작 열 가지 × 왼쪽·오른쪽
 const REP={swing:'cleaver',thrust:'hookm',shoot:'singi',throw:'bomb',spin:'pyeongon',up:'cmdflag',push:undefined,draw:'bow1',play:'gayageum',kick:'jegim'};
 const pic=()=>{const out=[],d0=b.drawImage;b.drawImage=function(...a){out.push(a);};const er=draw();b.drawImage=d0;return [out,er];};
 const itemOf=out=>{for(const a of out)for(const k in HM_SPR){const s=HM_SPR[k];if(a[0]===s.n||a[0]===s.f)return {x:a[1]+a[3]/2,y:a[2]+a[4]/2,flip:s.n!==s.f&&a[0]===s.f,key:k};}return null;};
 for(const m of KIND)for(const s of [1,-1]){
  const at=`${m} ${s>0?'오른쪽':'왼쪽'}`;go('jangsu',[],0);const P=G.P;P.face=AIM.includes(m)?-s:s;foe(s*70,-12);G.hm=null;heroMotion('x',m,REP[m]);const M=G.hm;
  ok(M&&hmPose(M).s===s,`${at}: ${AIM.includes(m)?'가까운 요괴 쪽':'보던 쪽'}을 봄 (${M&&hmPose(M).s})`);
  for(const p of [.02,.15,.3,HM_HIT[m],.45,.6,.8,.98]){M.t=M.max*(1-p);const [out,er]=pic();ok(!er,`${at} ${p} 그리기 ${er}`);
   if(p!==HM_HIT[m]||m==='push')continue;const it=itemOf(out);ok(it&&it.key.startsWith(REP[m]==='bow1'?'bow':REP[m]),`${at} 물건이 그려짐 ${it&&it.key}`);
   if(it&&m!=='spin'&&m!=='up')ok((it.x-P.x)*s>1,`${at} 물건이 보는 쪽에 있음 (${(it.x-P.x).toFixed(1)})`);if(it)ok(it.flip===(s<0),`${at} 왼쪽은 거울처럼 뒤집은 그림`);}}
 // 왼쪽 그림은 오른쪽 그림의 거울: 물건 자리가 퇴마사를 축으로 맞은편
 for(const m of ['swing','spin','up','throw','play','kick']){const X=[1,-1].map(s=>{go('jangsu',[],0);G.P.face=s;foe(s*70,0);G.hm=null;heroMotion('x',m,REP[m]);G.hm.t=G.hm.max*(1-HM_HIT[m]);const it=itemOf(pic()[0]);return it?[(it.x-G.P.x)*s,it.y-G.P.y]:[99,99];});
  ok(Math.abs(X[0][0]-X[1][0])<=1.5&&Math.abs(X[0][1]-X[1][1])<=1.5,`${m} 좌우가 거울 (${X.map(q=>q.map(v=>v.toFixed(1)))})`);}
 // 모션 중의 몸 = 평소 몸에서 앞팔과 그 손에 든 물건만 뺀 것. 등에 진 것은 그것을 꺼내 쓸 때만 사라짐
 {const T=(c,b,t)=>t<0?CHARS[c].look:CHARS[c].branches[b].tiers[t].look,want=(L,noback)=>exFrames({...L,noarm:1,noback},true).stand.join('|');
  const body=(L,M)=>{let g='';const e0=exFrames;exFrames=(l,sm)=>{const r=e0(l,sm);g=r.stand.join('|');return r;};for(const k in heroCache)delete heroCache[k];hmFrames(L,M);exFrames=e0;return g;};
  for(const [n,L,art,gone] of [['장수 활',T('jangsu',0,-1),'bow1',1],['기생 가야금',T('gisaeng',0,-1),'gayageum',1],['보부상 지게',T('sangin',1,2),'jigel',1],['상인 봇짐',T('sangin',0,-1),'bundle',1],['장수 칼',T('jangsu',0,-1),'hwando',0],['상인 활',T('sangin',0,-1),'bow1',0],['의원 침',T('uiwon',0,-1),'needles3',0]]){
   ok(want(L,1)!==want(L,0),n+' 등에 진 것이 있음');ok(body(L,{m:'swing',art})===want(L,gone),`${n}: 등의 것이 ${gone?'남아 있음':'사라짐'}`);}
  const looks=[];for(const cid in CHARS){const C=CHARS[cid];looks.push([C.name+' 처음',C.look]);C.branches.forEach(B=>B.tiers.forEach(t=>looks.push([C.name+'·'+t.name,t.look])));}
  ok(looks.length===91,'차림 91가지');for(const [n,L] of looks)ok(body(L,{m:'swing',art:'hwando'})===want(L,0),n+' 모션 중에 등이나 뒷손의 것이 바뀜');}
 // ⑨ 모션 중에 설정·창·쓰러짐이 끼어도 오류 없이 끝남
 {const setEnt=v=>{meta.set.ent=v;entOff=false;resize();};let er='';
  for(const m of KIND){go('jangsu',[],40);setEnt(2);heroMotion('x',m,REP[m]);run(6);er=er||draw();setEnt(1);er=er||draw();meta.set.perf='low';applyPerf();er=er||draw();run(3);er=er||draw();meta.set.perf='auto';applyPerf();show('pause');er=er||draw();show(null);
   G.P.iframe=0;G.P.revive=1;G.P.hp=1;damagePlayer(1e9);er=er||draw();if(modal){G.queue.length=0;show(null);}run(60);ok(!G.hm,m+' 1초가 지나도 남음');}
  setEnt(1);ok(!er,'모션 중 설정을 바꿔도 그려짐 '+er);}
 {const fills=low=>{go('jangsu',[],40);heroMotion('x','swing','hwando');G.hm.t=G.hm.max*.48;draw();LOW=low;let n=0;const f0=b.fill;b.fill=function(){n++;};draw();b.fill=f0;LOW=false;return n;};ok(fills(false)>0&&fills(true)===0,`절약 모드에는 휘두른 자국이 없음 (${fills(false)}·${fills(true)})`);}
 // ⑩ 여러 판을 이어도 물건 그림이 끝없이 늘지 않음
 {for(const k in HM_SPR)delete HM_SPR[k];const arts=new Set();for(let g=0;g<3;g++){go('jangsu',['hwando','pyeongon','hwasal','singijeon']);run(600,()=>{if(G.hm)arts.add(G.hm.art);draw();});}
  const n=Object.keys(HM_SPR).length,cap=(arts.size+2)*48;ok(n>0&&n<=cap,`물건 그림 ${n}장 (한도 ${cap})`);const was=n;go('jangsu',['hwando','pyeongon','hwasal','singijeon']);run(600,draw);ok(Object.keys(HM_SPR).length-was<20,'네 번째 판에서도 늘어남 '+was+'→'+Object.keys(HM_SPR).length);}
 // ⑪ 보는 쪽. 퇴마사는 오른쪽으로 걷고 요괴는 왼쪽에 있음 [직업, 무기, 퇴마사가 볼 쪽, 공격이 나가는 쪽]
 //   요괴를 겨누는 던지기·내지르기는 요괴 쪽, 걷는 쪽으로 나가는 은침은 던지기라도 걷는 쪽.
 //   휘두르기·밀치기는 요괴에게 나가는 것도 걷는 쪽 그대로(2026-12-24 사용자 결정: 먹탄마다 좌우로 돌지 않게)
 {const s0=slash,h0=shoot;let dir=0;slash=function(x,y,a,...r){dir=dir||Math.sign(Math.cos(a));return s0(x,y,a,...r);};shoot=function(x,y,a,...r){dir=dir||Math.sign(Math.cos(a));return h0(x,y,a,...r);};
  const WAY=[['uiwon','chim',1,1],['seonbi','buchae',1,1],['jangsu','hwando',1,1],['baekjeong','neokal',-1,-1],['sangin','jupan',-1,-1],['seonbi','meok',1,-1],['baekjeong','gyeol',1,-1],['baekjeong','gajukchae',1,-1],['baekjeong','hwangso',1,-1]];
  for(const [c,id,want,to] of WAY){go(c,[id],0);G.weapons[0].lv=1;foe(-30,0);keys.ArrowRight=true;let n=0,bad=0,off=0,pt=G.weapons[0].t;
   for(let i=0;i<170;i++){dir=0;run(1);const w=G.weapons[0],fired=w.t>pt+.05;pt=w.t;if(!fired||!G.hm||G.hm.id!==id)continue;n++;if(hmPose(G.hm).s!==want)bad++;if(dir&&dir!==to)off++;}
   keys.ArrowRight=false;ok(n>0&&!off,`${WD[id].name} 나간 때 ${n} · 시험의 전제와 다름 ${off}`);ok(!bad,`${WD[id].name}: ${want>0?'걷는':'요괴'} 쪽을 봐야 하는데 반대쪽을 봄 (${bad}/${n})`);}
  slash=s0;shoot=h0;}
 // 걷는 쪽을 보는 동작은 도중에 돌아서면 함께 돌아서고(뒷걸음치지 않음), 겨누는 동작은 요괴 쪽을 지킴
 for(const [m,follow] of [['swing',1],['spin',1],['up',1],['play',1],['kick',1],['throw',0],['draw',0]]){go('jangsu',[],0);foe(60,0);G.P.face=1;G.hm=null;heroMotion('x',m,REP[m]);G.hm.t=G.hm.max*.6;const a=itemOf(pic()[0]);G.P.face=-1;const it=itemOf(pic()[0]);
  ok(a&&it&&it.flip===!!follow&&hmPose(G.hm).s===(follow?-1:1),`${m}: 도중에 돌아서면 ${follow?'함께 돌아섬':'겨눈 쪽 그대로'} (${it&&it.flip})`);}
 // ⑫ 합공: 그 안에서 도는 두 무기가 나갈 때도 저마다의 동작이 보임
 for(const f of FUSE){const c=f.job||'jangsu';go(c,[f.a,f.b]);for(const w of G.weapons)w.evo=true;doFusion(f);const F=G.weapons[0],pt=F.kids.map(k=>k.t),fire=[0,0],shown={};let was=null;
  run(1200,()=>{F.kids.forEach((k,i)=>{if(k.t>pt[i]+.05)fire[i]++;pt[i]=k.t;});if(G.hm&&G.hm!==was)shown[G.hm.id]=(shown[G.hm.id]||0)+1;was=G.hm;});
  ok(shown[f.id]>0,f.n+' 합공 자신의 동작이 안 보임 '+JSON.stringify(shown));F.kids.forEach((k,i)=>{if(HM_TAB[k.id]&&fire[i]>=5)ok(shown[k.id]>=3,`${f.n} 안의 ${WD[k.id].evoName}: 20초에 ${fire[i]}번 나갔는데 동작 ${shown[k.id]||0}번`);});}
 // ⑬ 부적은 나타날 때만 치켜듦(사라질 때는 아님)
 {go('mudang',['bujeok'],40);const w=G.weapons[0];let was=null,pon=w.on,up=0,down=0,on=[];run(1500,i=>{if(w.on&&!pon)up++;pon=w.on;if(G.hm&&G.hm!==was)on.push(i);was=G.hm;for(const s of on)if(i===s+20&&!w.on)down++;});ok(up>=3&&on.length===up&&!down,`부적: 나타남 ${up}번 · 치켜듦 ${on.length}번 · 사라질 때 치켜듦 ${down}번`);}
 // ⑭ 설화에서 다음 막으로 넘어갈 때도 하던 동작을 지움
 {const id=TALE_IDS[0];meta.tale.frag[id]=3;taleStart(id);show(null);G.queue.length=0;heroMotion('hwando',...hmOf('hwando'));ok(G.hm,'설화에서 모션 시작');taleAct(1);ok(!G.hm,'설화의 막이 바뀌면 지움');show(null);G.queue.length=0;G.tale=null;}
}
if(fails.length){console.log('FAIL hero_swing ('+fails.length+')\n  '+[...new Set(fails)].slice(0,25).join('\n  '));process.exitCode=1;}else console.log('PASS hero_swing');
