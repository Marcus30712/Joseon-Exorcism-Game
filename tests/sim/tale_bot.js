// 설화 출정 자동 플레이 봇 (보통 수준). harness 위에서 실행:
//   TALE=woochi RUNS=12 SEED=1 node tests/harness.js index.html tests/sim/tale_bot.js
// 판마다 완주 여부·시간·막별 보스 시간·받은 피해·멈춤·오류를 JSON 한 줄로 낸다(마지막 줄 SUMMARY).
// v19.0 본편(TALE=main:직업): BR=0|1 1차 전직에서 고를 갈래 · MAXST=막 번호(0부터, 기본 6 = 제7막에 들어서면 멈춤, 10 = 1부 끝까지 · v22.0: 10막 뒤 첫 선택지 「북으로」라 MAXST=15면 2부 15막까지 첫 바퀴)
// 봇: 0.1초마다 방향을 정한다. 요괴·탄·붉은 장판에서 멀어지고, 규칙 목표(우물·꽃)·곡식·상자·구슬 쪽으로 간다.
// 창이 뜨면 첫 선택지를 고른다(레벨업 선택지는 섞여 나오므로 사실상 무작위).
const TALE=process.env.TALE||'woochi',RUNS=+(process.env.RUNS||12),BR=+(process.env.BR||0),MAXST=+(process.env.MAXST||6);let seed=+(process.env.SEED||1);
const FPS=+(process.env.FPS||30);   // v20.3: 봇의 장면 빠르기(기본 30)
const DIFF=process.env.DIFF||'normal',CARD=(process.env.CARD||'').split(',').filter(Boolean);   // 난이도·점괘 패(쉼표로 여러 개)
const UP=JSON.parse(process.env.UP||'{"hp":3,"might":3,"spd":2,"xp":3}');
Math.random=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
document.hidden=true;let errs=0;const cw=console.warn;console.warn=(...a)=>{errs++;if(errs<4)cw(...a);};
meta.up=UP;meta.tale.frag[TALE]=3;meta.set.nums=false;meta.set.feel='off';
// v21.1 주막 기록: 막마다 [막, 옛 보따리 헛삼(Lv 5 전 무기·보패 없음), 새 보따리 못 삼, 인장 못 삼, 정화수 못 삼]
// TAVBUY=1이면 주막마다 보부상 보따리를 엽전이 닿는 대로 삼(가장 센 경우)
const TAVBUY=(typeof process!=='undefined'&&process.env.TAVBUY)==='1';let tavBuys=0;let tavRec=[];function tavNote(){const old=!G.weapons.some(w=>w.lv<WD[w.id].max)&&!Object.keys(G.passives).some(id=>G.passives[id]<PD[id].max);
 const T=id=>TAVERN.find(t=>t.id===id),no=id=>typeof tavWhy==='function'&&tavWhy(T(id))?1:0;tavRec.push([G.stage+1,old?1:0,typeof bottariOpts==='function'?(bottariOpts().length?0:1):(old?1:0),no('injang'),no('jeonghwa')]);}
function pick(){armUntil=0;
  if(modal==='scene')return sceneNext(),1;if(modal==='story')return bookNext(),1; /* v23.13 막 이야기 */if(modal==='levelup'){const ai=typeof curOpts!=='undefined'?curOpts.findIndex(o=>/^ap/.test(o.k)):-1;return pickOpt(ai>=0&&Math.random()<0.5?ai:0),1;}/* v22.1 견습 카드는 반쯤 고름 */if(modal==='adv'&&advPick.length)return advPick[G.P.tier===0?Math.min(BR,advPick.length-1):0](),1;
  if(modal==='bless'&&blessPick.length)return blessPick[0](),1;if(modal==='petpick'&&petPick.length)return petPick[0](),1;
  if(modal==='pick'&&pickFns.length){const ey=$('#pickEye').textContent;return pickFns[ey==='APPRENTICE'?Math.min(+(process.env.APKID||0),pickFns.length-1):ey==='APPRENTICE WEAPON'?Math.min(+(process.env.APW||0),pickFns.length-1):0](),1;}/* v22.2 APW 견습 무기 */if(modal==='chest')return $('#chestOk').onclick(),1;if(modal==='tavern'){tavNote();/* v22.6 SWAP=1: 8막부터 엽전이 되면 피해가 가장 적은 무기를 대장장이로 바꿈 */if(process.env.SWAP==='1'&&G.stage>=7&&typeof swapOutW==='function'){const it=TAVERN.find(t=>t.id==='smith');const o=swapOutW().sort((a,b)=>((G.rs.dmg||{})[a.id]||0)-((G.rs.dmg||{})[b.id]||0));if(o.length&&G.coins>=tavPrice(it)){const ins=swapInW(o[0]);if(ins.length&&tavBuy(it)){doSwapW(o[0],ins[0]);G.__swaps=(G.__swaps||0)+1;}}}if(typeof TAVBUY!=='undefined'&&TAVBUY){const it=TAVERN.find(t=>t.id==='bottari');let k=0;while(k++<30&&tavBuy(it))tavBuys++;}if(process.env.TAVBUY==='2'){/* v23.19 진열된 힘의 물건을 싼 것부터, 엽전이 닿는 대로 */const it=TAVERN.filter(t=>['bottari','jeonghwa','injang','makgeolli'].includes(t.id)&&(!G.tavShow||G.tavShow.includes(t.id))&&!tavWhy(t)&&!(t.id==='makgeolli'&&G.tavBuy.makgeolli)).sort((x,y)=>tavPrice(x)-tavPrice(y))[0];
    if(it&&tavBuy(it)){tavBuys++;const back=()=>show('tavern');if(G.tavBless){G.tavBless=false;G.afterBless=back;openBless('');}else if(G.tavSeal){G.tavSeal=false;G.afterSeal=back;openSeal();}return 1;}}return $('#tavGo').onclick(),1;}if(modal==='over')return 0;return 0;}
function steer(){const P=G.P;let vx=0,vy=0;
  for(const e of G.enemies){if(e.dead||e.prop)continue;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;const lim=e.boss?110:70;if(d<lim){const w=(e.boss?3:1)*(lim-d)/lim/d;vx+=dx*w;vy+=dy*w;}}
  for(const u of G.ebul){const dx=P.x-u.x,dy=P.y-u.y,d=Math.hypot(dx,dy)||1;if(d<36){const w=1.5*(36-d)/36/d;vx+=dx*w;vy+=dy*w;}}
  for(const w0 of G.warns){if(w0.friendly)continue;const dx=P.x-w0.x,dy=P.y-w0.y,d=Math.hypot(dx,dy)||1,r=(w0.r||10)+8;if(d<r){vx+=dx/d*4;vy+=dy/d*4;}}
  for(const z of G.ezones){const dx=P.x-z.x,dy=P.y-z.y,d=Math.hypot(dx,dy)||1,r=(z.r||10)+6;if(d<r){vx+=dx/d*3;vy+=dy/d*3;}}
  const dang=Math.hypot(vx,vy);
  if(G.ap&&G.ap.down){const dx=G.ap.x-P.x,dy=G.ap.y-P.y,d=Math.hypot(dx,dy)||1;if(d>10){vx+=dx/d*2.5;vy+=dy/d*2.5;}}   // v22.1 쓰러진 견습 곁으로
  let tg=null;const tr=G.mode==='tale'?taleRule():null;const goal=tr&&tr.goal&&tr.goal(G.tale.R);if(goal)tg=goal;
  if(!tg){let best=1e9;for(const it of G.items){if(it.k==='tteok'&&P.hp>P.maxHp*0.7)continue;const d=Math.hypot(it.x-P.x,it.y-P.y);if(d<best&&d<260){best=d;tg=it;}}}
  if(!tg&&G.shrine)tg=G.shrine;
  if(!tg){let best=1e9;for(const g of G.gems){const d=Math.hypot(g.x-P.x,g.y-P.y);if(d<best&&d<150){best=d;tg=g;}}}
  if(tg){const dx=tg.x-P.x,dy=tg.y-P.y,d=Math.hypot(dx,dy)||1;const pull=goal?(dang>1.2?0.4:1.2):0.6;vx+=dx/d*pull;vy+=dy/d*pull;}
  else{vx+=Math.cos(G.time*0.3)*0.3;vy+=Math.sin(G.time*0.3)*0.3;}
  const l=Math.hypot(vx,vy);if(l<0.05){joy=null;return;}joy={id:1,active:true,ox:0,oy:0,x:vx/l*40,y:vy/l*40};}
// 보스 시간은 등장·퇴치 함수를 감싸 잰다
let bT0=null,bRec=null;{const sb=spawnBoss,bd=bossDown;spawnBoss=(id,mid)=>{const r=sb(id,mid);if(!mid)bT0=G.time;return r;};bossDown=e=>{if(!e.mid&&bT0!==null&&bRec&&G.tale)bRec[G.tale.act]=+(G.time-bT0).toFixed(1);bT0=null;return bd(e);};}
if(TALE.startsWith('main:')){const cid=TALE.slice(5);let t=performance.now();const out=[];
  // v20.6 2단계 포함 다 찬 비율: 무기 칸마다 (lv + ev2)/10(진화 안 해도 10으로 셈), 보패 lv/5, 직업 기술 (lv + mas)/8 · 칸 수는 그 판의 칸(W_SLOTS·P_SLOTS가 없으면 6)
function full2Of(){const WS=typeof W_SLOTS!=='undefined'?W_SLOTS:6,PS=typeof P_SLOTS!=='undefined'?P_SLOTS:6,ws=G.weapons.filter(w=>WD[w.id].type==='w'),cs=G.weapons.filter(w=>WD[w.id].type==='c');
 const e2=typeof EV2_MAX!=='undefined',got=ws.reduce((a,w)=>a+w.lv+(e2?(w.ev2||0):(w.evo?5:0)),0)+Object.values(G.passives).reduce((a,l)=>a+l,0)+cs.reduce((a,w)=>a+w.lv+(e2?(w.mas||0):(w.lv>=5?3:0)),0);
 const cap=WS*10+PS*5+cs.length*8;return Math.round(got/cap*100)+'%/'+(ws.length+cs.length+(G.pet?1:0));}
const SEED0=+(process.env.SEED||1);for(let run=0;run<RUNS;run++){URL_SEED=(SEED0*1000+run)>>>0;newGame(cid,CARD,0,DIFF);last=t;stepAcc=0;   // v22.0 게임 씨앗도 고정(전에는 Math.random만 고정해 같은 SEED여도 판이 달랐음)
tavRec=[];tavBuys=0;let dec=0,lv=[],st=-1,snap=[],full2=[],tierAt=[],surv=[];
   let lv60=null,hp0=G.P.hp,taken={},bt={},bs=null;const sb2=spawnBoss,bd2=bossDown;
   spawnBoss=(id,mid)=>{const r=sb2(id,mid);if(!mid)bs=G.time;return r;};bossDown=e=>{if(!e.mid&&bs!==null)bt[G.stage+1]=+(G.time-bs).toFixed(1);bs=null;return bd2(e);};
   for(let i=0;i<FPS*60*60&&!G.over;i++){if(modal){if(!pick())break;continue;}dec-=1/FPS;if(dec<=0){dec=0.1;steer();}t+=1000/FPS;frame(t);
    if(G.P.hp<hp0)taken[G.stage+1]=(taken[G.stage+1]||0)+(hp0-G.P.hp);hp0=G.P.hp;if(lv60===null&&G.P.lvl>=60)lv60=G.stage+1;
    if(G.stage!==st){st=G.stage;if(G.stage===10&&!G.__dm0)G.__dm0={...(G.rs.dmg||{})};lv.push(G.P.lvl+'@'+Math.round(G.time));full2.push(full2Of());tierAt.push(G.P.tier);surv.push([Math.round(G.P.maxHp),+(G.P.dmgRed||0).toFixed(3),+(G.P.regen||0).toFixed(2),+(G.P.healM||1).toFixed(2),Object.keys(G.passives).join(',')]);snap.push(G.weapons.filter(w=>w.lv>=((WD[w.id]||{}).max||5)).length+'/'+G.weapons.length+'w '+Object.entries(G.passives).filter(([k,l])=>l>=((PD[k]||{}).max||5)).length+'/'+Object.keys(G.passives).length+'p');}if(G.stage>=MAXST||(MAXST>=15&&G.loop>0))break;}
   spawnBoss=sb2;bossDown=bd2;const dm=G.rs.dmg||{},tot=Object.values(dm).reduce((a,v)=>a+v,0)||1,share=Object.entries(dm).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>k+':'+Math.round(v/tot*100));
   const t6=CHARS[cid].branches[G.P.branch||0].tiers[5],t6s=t6&&dm[t6.skill]?Math.round(dm[t6.skill]/tot*100):null;
   out.push({run,swaps:G.__swaps||0,coins:G.coins,tav:tavRec,tavBuys,lbSum:G.weapons.reduce((a,w)=>a+(w.lb||0),0),stage:G.stage+1,lvAtStage:lv,maxAt:snap,full2,tierAt,surv,weapons:G.weapons.length,pass:Object.keys(G.passives).length,over:G.over,br:G.P.branch,tier:G.P.tier,lv60At:lv60,t6share:t6s,share,apShare:(()=>{const d0=G.__dm0||{},t2=Object.entries(dm).reduce((a,[k,v])=>a+v-(d0[k]||0),0)||1;return Math.round(Object.entries(dm).filter(([k])=>k.startsWith('ap:')).reduce((a,[,v])=>a+v,0)/t2*1000)/10;})(),apNB:G.ap&&G.ap.nbTot?Math.round(G.ap.nbAp/G.ap.nbTot*1000)/10:null,ap:G.ap?{kid:G.ap.kid,w:G.ap.w,p:G.ap.p,tr:G.ap.tr||0,downs:G.rs.apDowns||0,hidden:G.ap.hidden}:null,taken:Object.fromEntries(Object.entries(taken).map(([k,v])=>[k,Math.round(v)])),bossT:bt,elites:(G.rs.eliteLog||[]).map(l=>[l.id,l.st+1,l.t1===null?null:+(l.t1-l.t0).toFixed(1)]),eTake:Object.fromEntries(Object.entries(G.rs.eTake||{}).map(([k,v])=>[k,Math.round(v)]))});console.log(JSON.stringify(out[out.length-1]));if(!G.over)endGame(false);}
  throw 'done';}
let bdT=0,lastEv='';{const tc=taleCleared,ta=taleAct,os=openScene,sh=show;taleCleared=()=>{lastEv+='|cleared@'+G.time.toFixed(1)+' modal='+modal;return tc();};taleAct=(i,h)=>{lastEv+='|act'+i;return ta(i,h);};openScene=(p,d)=>{lastEv+='|scene';return os(p,d);};show=id=>{if(G&&G.mode==='tale')lastEv+='|show:'+id;return sh(id);};}
const res=[];let t=performance.now();   // 판이 바뀌어도 시각은 앞으로만 간다
for(let run=0;run<RUNS;run++){
  bRec=null;lastEv='';bdT=0;taleStart(TALE);let dec=0,stuck=0,lastT=-1,dmg=[0,0,0],hp0=G.P.hp,actBoss=[null,null,null],maxLv=G.P.lvl;
  bRec=actBoss;bT0=null;const hurtSpy=()=>{if(G.P.hp<hp0)dmg[G.tale.act]+=hp0-G.P.hp;hp0=G.P.hp;};
  for(let i=0;i<60*60*20;i++){
    if(G.over)break;
    if(modal){if(!pick()){stuck++;if(stuck>200)break;}else stuck=0;hp0=G.P.hp;continue;}
    dec-=1/30;if(dec<=0){dec=0.1;steer();}
    t+=1000/30;frame(t);hurtSpy();maxLv=Math.max(maxLv,G.P.lvl);
    if(G.time===lastT&&!modal)stuck++;else stuck=0;lastT=G.time;if(stuck>300)break;
    if(G.bossDone&&G.clearT===undefined&&!modal&&!G.over){bdT=(bdT||0)+1/30;if(bdT>5){console.log('DONE-STUCK act='+G.tale.act+' time='+G.time.toFixed(1)+' boss='+!!G.boss+' q='+G.queue.join()+' scene='+(typeof scenePages)+' last='+lastEv);stuck=999;break;}}else bdT=0;
    if(G.st>600){console.log('ACT-STUCK act='+G.tale.act+' st='+G.st.toFixed(0)+' boss='+(G.boss&&G.boss.bossKind)+' bossDone='+G.bossDone+' clearT='+G.clearT+' R='+JSON.stringify(G.tale.R)+' en='+G.enemies.length+' kills='+G.kills+' items='+G.items.length+' grainItems='+G.items.filter(i=>i.k==='grain').length+' over='+G.over+' modal='+modal+' bossEn='+G.enemies.filter(e=>e.boss).map(e=>e.bossKind+(e.dead?'†':'')+(e.mid?'m':'')).join(','));stuck=999;break;}}
  const win=!!(G.over&&meta.tale.done[TALE]&&G.tale.time);
  if(!G.over)console.log('STUCK modal='+modal+' errN='+errN+' queue='+G.queue.join(','));
  res.push({run,win,time:+(G.time-G.tale.t0).toFixed(1),act:G.tale.act+1,boss:actBoss,dmg:dmg.map(Math.round),maxHp:Math.round(G.P.maxHp),lvl:maxLv,tier:G.P.tier,stuck:!G.over,kills:G.kills});
  console.log(JSON.stringify(res[res.length-1]));
  meta.tale.done={};}
const med=a=>{a=a.filter(x=>x!=null&&x>=0).sort((x,y)=>x-y);return a.length?a[a.length>>1]:null;};
const WINS=res.filter(r=>r.win);
console.log('SUMMARY '+JSON.stringify({tale:TALE,runs:RUNS,winRate:+(WINS.length/RUNS).toFixed(2),medTime:med(WINS.map(r=>r.time)),medBoss:[0,1,2].map(i=>med(res.map(r=>r.boss[i]))),medDmg:[0,1,2].map(i=>med(res.map(r=>r.dmg[i]))),medLvl:med(res.map(r=>r.lvl)),failAct:res.filter(r=>!r.win).map(r=>r.act),stuck:res.filter(r=>r.stuck).length,errs:errs+errN}));
