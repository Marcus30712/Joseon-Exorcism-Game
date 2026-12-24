// v23.1 장판과 경고의 새 그림(설계 docs/superpowers/specs/2026-12-24-zone-visuals-design.md)
// @include tests/lib/zone_helpers.js
{
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};meta.set.story=false;
const zJobs0=typeof Z_JOBS==='undefined'?[]:Z_JOBS.slice(); // 게임을 막 켰을 때 기다리는 칠하기
const need=['drawZones','zoneMat','zFloor','zRims','zPaint','zPlus','drawEZones','drawEZoneRims','ezoneMat','warnMat','wLineMat','zFallOf','zDanger','zHalfW'].filter(n=>{try{return typeof eval(n)!=='function';}catch(e){return true;}});
if(need.length)fails.push(need.join('·')+' 없음');
else{
 const step=(n,f)=>{for(let i=0;i<n;i++){G.P.hp=G.P.maxHp;G.P.xp=0;G.queue.length=0;if(modal)show(null);update(1/60);f&&f();}};
 const foes=()=>{for(let i=0;i<8;i++){const e=spawnEnemy('dokkaebi',G.P.x+34+i*7,G.P.y+i*8-28);if(e)e.hp=e.maxHp=1e9;}};
 // ① 실제로 쓰는 모든 기술의 장판이 정해진 그림으로 간다
 const FALLS={};
 {const w0=warn;warn=o=>{w0(o);const w=G.warns[G.warns.length-1];if(w.friendly)FALLS[w.src==='ult'?'ult:'+G.cid:w.src]=zFallOf(w);};
  const seen={};const take=()=>{for(const z of G.zones){const m=zoneMat(z);(seen[m]=seen[m]||new Set()).add(z.src+(z.heal?'+':''));}};
  for(const id in WD)for(const evo of WD[id].evoName?[false,true]:[false]){zStage(WD[id].job||skillOwner(id));foes();addWeapon(id);const w=G.weapons[0];w.lv=5;w.evo=evo;step(id==='tojeong'?1200:150,take);}
  function skillOwner(id){for(const c in CHARS)for(const b of CHARS[c].branches)if(b.tiers.some(t=>t.skill===id))return c;return 'seonbi';}
  for(const f of FUSE){zStage(f.job||'seonbi');foes();for(const id of [f.a,f.b]){addWeapon(id);const w=G.weapons[G.weapons.length-1];w.lv=5;w.evo=true;}doFusion(f);step(400,take);}
  zStage('mudang');foes();G.bless={seonghwang:3};G.blessOrder=['seonghwang'];G.call=100;castCall();take();
  zStage('seonbi');foes();{const cs=CUR_SRC;CUR_SRC='pet:falcon';PETSK.falcon.h({type:'falcon',lv:6,x:G.P.x,y:G.P.y});CUR_SRC=cs;take();}
  for(const c of ['seonbi','sangin','baekjeong']){zStage(c);foes();castUlt();}
  zStage('mudang');foes();G.bless={jujak:3};G.blessOrder=['jujak'];G.call=100;castCall();warn=w0;
  ok(!seen.plain,'정해진 그림이 없는 장판: '+(seen.plain?[...seen.plain].join():''));
  const got=Object.keys(seen).sort().join();ok(got==='arrowf,bigtonic,ember,geumjul,gori,gust,herbal,hyeong,ink,inkring,meadow,obang,petals,poison,rice,smoke,whirl','나온 재질: '+got);}
 // ② 설계서 §4.1의 짝
 for(const [n,z,m] of [['약탕',{src:'yaktang',col:'#5fbf6a',heal:0},'herbal'],['십전대보탕',{src:'yaktang',col:'#e0b048',heal:1.5},'bigtonic'],['약방울(합공)',{src:'f_yakbang',col:'#e0b048',heal:1.5},'bigtonic'],['천독지',{src:'cheondok',kind:'pool',col:'#7a3aa0'},'poison'],['약초밭',{src:'yakcho',kind:'herb',col:'#7fd07f',heal:1},'meadow'],['비상 연기',{src:'bisang',col:'#a070d0'},'smoke'],['쑥뜸',{src:'tteum',kind:'fire',col:'#ff9a4a'},'ember'],['묵향 결계',{src:'mukhyang',col:'#6a5a8a',follow:1},'inkring'],['대일필',{src:'ilpil',col:'#2a2228'},'ink'],['울돌목 회오리',{src:'uldolmok',col:'#3a6fd0',vtx:1},'whirl'],['화살비',{src:'hwasalbi',kind:'arrows',col:'#c9a06a'},'arrowf'],['오방신장기',{src:'obang',kind:'flag',col:'#d04030'},'obang'],['성황 결계',{src:'call',col:'#c8402c',follow:1},'geumjul'],['꽃비',{src:'kkotbi',kind:'petal',col:'#ff9ac0'},'petals'],['됫박',{src:'doe',kind:'rice',col:'#efe6d2'},'rice'],['버들고리 덫',{src:'gorideot',col:'#b08a4a'},'gori'],['고리 던지기',{src:'gorideonji',col:'#c0a060'},'gori'],['형평의 깃발',{src:'gitbal',col:'#c23b2a',heal:.6},'hyeong'],['매 돌풍',{src:'pet:falcon',kind:'gust',col:'#bfe0ff'},'gust'],['표에 없는 것',{src:'x',col:'#8fd3ff'},'plain']])
  ok(zoneMat(z)===m,`${n} → ${m} (지금 ${zoneMat(z)})`);
 // ③ 칠하는 식: 원 안을 칠하고 원 밖은 비우며 재질끼리 다르다
 {zCanvasOn();const sig={};try{for(const k in ZM){if(k.startsWith('e_'))continue;const c=zFloor(k,'#8fd3ff',30,3,0),im=c.im;ok(im,k+' 칠한 그림');if(!im)continue;let inn=0,tot=0,out=0,h=0;
   for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){const i=(y*im.width+x)*4,on=im.data[i+3]>0,d=Math.hypot(x+.5-im.width/2,y+.5-im.height/2);if(d<=30){tot++;if(on){inn++;h=(h*31+im.data[i]*7+im.data[i+1]*3+im.data[i+2]+im.data[i+3])|0;}}else if(on&&d>30.8)out++;}
   ok(inn/tot>(k==='inkring'?0.05:0.2),`${k} 칠한 칸 ${(inn/tot*100).toFixed(0)}%`);ok(!out,`${k} 원 밖에 칠한 칸 ${out}`);ok(!sig[h],`${k}와 ${sig[h]}의 그림이 같음`);sig[h]=k;}}finally{zCanvasOff();}
  ok(Object.keys(sig).length===18,'내 장판 재질 18가지(기본 포함) 지금 '+Object.keys(sig).length);ZB.clear();}
 // ④ 기술 아이콘은 깔리는 순간 1초만. 깃발 둘은 아래쪽 테에
 {const P=zStage('mudang');const at=(age,src,kind)=>{const z={x:P.x,y:P.y,r:30,life:5-age,max:5,tt:0,tick:1,dmg:0,heal:0,col:'#d04030',src,kind};G.zones=[z];const L=zLog(()=>emblem,f=>{emblem=f;},()=>drawZones());return L.filter(a=>a[0]===src);};
  ok(at(0.5,'cheondok','pool').length===1,'깔린 지 0.5초: 아이콘 하나');ok(at(1.05,'cheondok','pool').length===0,'1초 뒤 아이콘 없음');
  ok(at(0.5,'cheondok','pool')[0][2]<P.y-20,'아이콘은 위쪽 테에');ok(at(0.5,'obang','flag')[0][2]>P.y+20,'오방신장기 아이콘은 아래쪽 테에');ok(at(0.5,'gitbal')[0][2]>P.y+20,'형평의 깃발 아이콘은 아래쪽 테에');}
 // ⑤ 십자 반짝임은 회복되는 장판에서만
 {const P=zStage('uiwon');const n=z=>{G.zones=[Object.assign({x:P.x,y:P.y,r:26,life:3,max:5,tt:9,tick:9,dmg:0},z)];return zLog(()=>zPlus,f=>{zPlus=f;},()=>drawZones()).length;};
  for(const z of [{src:'yaktang',heal:1.5,col:'#e0b048'},{src:'yakcho',kind:'herb',heal:1,col:'#7fd07f'},{src:'gitbal',heal:.6,col:'#c23b2a'}])ok(n(z)===1,z.src+' 회복 반짝임');
  for(const z of [{src:'yaktang',heal:0,col:'#5fbf6a'},{src:'cheondok',kind:'pool',heal:0,col:'#7a3aa0'},{src:'obang',kind:'flag',col:'#d04030'}])ok(n(z)===0,z.src+'에는 회복 반짝임 없음');}
 // ⑥ 절약 모드 · 그리는 순서 · 많으면 장식 절반
 {const P=zStage('uiwon');const mk=(r,dx=0)=>({x:P.x+dx,y:P.y,r,life:3,max:5,tt:9,tick:9,dmg:0,heal:0,col:'#5fbf6a',src:'yaktang'});let calls=[];const keep={...ZD};for(const k in ZD)ZD[k]=(z,q)=>{calls.push([z.r,q.n]);};
  try{G.zones=[mk(20),mk(80,90),mk(40,200)];const before=G.zones.slice();const L0=LOW;LOW=true;drawZones();ok(calls.length===0,'절약 모드에서 움직이는 장식 0 (지금 '+calls.length+')');LOW=false;drawZones();
   ok(calls.map(c=>c[0]).join()==='80,40,20','넓은 것부터 그림: '+calls.map(c=>c[0]).join());ok(G.zones.every((z,i)=>z===before[i]),'G.zones의 순서는 그대로');ok(calls.every(c=>c[1]===1),'셋이면 장식 그대로');
   calls=[];G.zones=[];for(let i=0;i<7;i++)G.zones.push(mk(20,i*50));drawZones();ok(calls.length===7&&calls.every(c=>c[1]===.5),'일곱이면 장식 절반');{const wv=n=>zLog(()=>pxRing,f=>{pxRing=f;},()=>zWave({x:0,y:0},{r:30,f:1,sd:1,n},'#fff',4,1)).length;ok(wv(1)===4&&wv(.5)===2,'많이 겹치면 물결도 절반 '+[wv(1),wv(.5)]);}LOW=L0;}finally{Object.assign(ZD,keep);LOW=false;}}
 // ⑦ 따라다니는 장판은 걸어도 새로 칠하지 않는다 · 칠해 둔 그림은 400장까지
 {const P=zStage('seonbi');for(const [src,r] of [['mukhyang',48],['call',80]]){ZB.clear();const z={x:P.x,y:P.y,r,life:1e9,max:1e9,tt:9,tick:9,dmg:0,heal:0,col:'#6a5a8a',src,follow:1};G.zones=[z];drawZones();const n0=ZB.size;for(let i=0;i<300;i++){z.x+=1;z.y+=.7;G.time+=1/60;drawZones();}ok(ZB.size===n0,`${src} 300칸을 걷는 동안 새로 칠한 그림 ${ZB.size-n0}`);}
  ZB.clear();let mx=0;for(let i=0;i<2000;i++){G.zones=[{x:i*3.7,y:i*1.3,r:12+(i%70),life:3,max:5,tt:9,tick:9,dmg:0,heal:0,col:'#5fbf6a',src:['yaktang','ilpil','bisang'][i%3]}];drawZones();mx=Math.max(mx,ZB.size);}ok(mx<=400,'칠해 둔 그림 '+mx+'장 ≤ 400');ZB.clear();
  // 가득 차면 오래 안 쓴 것부터 비운다: 깔려 있는 큰 바닥이 비워지면 가운데부터 다시 칠하느라 깜빡인다
  const z={x:P.x,y:P.y,r:180,life:1e9,max:1e9,tt:9,tick:9,dmg:0,heal:0,col:'#7a3aa0',src:'cheondok',kind:'pool'},key=zoneMat(z),pic=()=>zPic({key,col:z.col,M:ZM[key],z,sd:zSeed(z)}),c0=pic();for(let i=0;i<1200;i++){zMemo('시험|'+i,()=>({}));if(i%20===0)drawZones([z]);}ok(pic()===c0,'깔려 있는 바닥 그림이 비워짐');ZB.clear();}
 // ⑧ 겹친 테는 하나로
 {const P=zStage('uiwon');const mk=(dx,dy)=>({x:P.x+dx,y:P.y+dy,r:24,life:3,max:5,tt:9,tick:9,dmg:0,heal:0,col:'#5fbf6a',src:'yaktang'});
  const O={same:()=>true,col:()=>'#fff',al:()=>1},pts=Z=>{zCanvasOn();try{return zDraw(()=>zRims(Z,O)).rects;}finally{zCanvasOff();}};
  const Z=[mk(0,0),mk(20,8)],L=pts(Z);ok(L.length>60,'겹친 둘의 테 점 '+L.length);ok(L.every(([x,y])=>Z.filter(z=>Math.hypot(x+.5-z.x,y+.5-z.y)<z.r-1.8).length===0),'다른 장판 안에 찍힌 테의 점 0');
  for(const [n,Z2] of [['똑같은 자리 둘',[mk(0,0),mk(0,0)]],['한 칸 어긋난 셋',[mk(0,0),mk(1,0),mk(0,1)]]]){const L2=pts(Z2);let gap=0;for(let a=0;a<360;a+=2){const q=[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)],R1=Math.max(...Z2.map(z=>{const dx=z.x-P.x,dy=z.y-P.y,m=dx*q[0]+dy*q[1];return m+Math.sqrt(Math.max(0,z.r*z.r-dx*dx-dy*dy+m*m));}));if(!L2.some(([x,y])=>Math.hypot(x+.5-P.x-q[0]*R1,y+.5-P.y-q[1]*R1)<1.9))gap++;}ok(!gap,n+': 테가 끊긴 곳 '+gap);}
  // 합친 테는 한 번만 셈해 그림으로 붙이고, 이웃이 움직이거나 사라지면 다시 셈한다
  {const Z3=[mk(0,0),mk(20,8),mk(-18,12)],n=()=>zLog(()=>zRimDots,f=>{zRimDots=f;},()=>zRims(Z3,O)).length,a=n(),b1=n(),c1=(Z3[1].x+=3,n()),d1=n(),e1=(Z3.pop(),n());ok(a>0&&b1===0&&c1>0&&d1===0&&e1>0,'합친 테를 다시 셈한 횟수 '+[a,b1,c1,d1,e1]);const L4=pts([mk(0,0),mk(23,8)]),q=mk(20,8),Z4=[mk(0,0),q];zRims(Z4,O);q.x+=3;const L5=pts(Z4);ok(JSON.stringify(L4)===JSON.stringify(L5),'움직인 뒤의 합친 테가 처음부터 그 자리였던 것과 같음');}
  const far=zLog(()=>zRing,f=>{zRing=f;},()=>zRims([mk(0,0),mk(90,0)],{same:()=>true,col:()=>'#fff',al:()=>1}));ok(far.length===2&&far.every(a=>a[0]===24),'떨어진 둘은 온전한 원 둘');
  const R0=zRingPts(24);let miss=0;for(let a=0;a<360;a+=3){const x=Math.cos(a*Math.PI/180)*24,y=Math.sin(a*Math.PI/180)*24;let near=false;for(let i=0;i<R0.length;i+=2)if(Math.hypot(R0[i]+.5-x,R0[i+1]+.5-y)<1.5){near=true;break;}if(!near)miss++;}ok(!miss,'원 둘레에 빈 곳 '+miss);}
 // ⑨ 하늘에서 떨어지는 내 기술 16가지가 제 물건으로
 {const want={'ult:seonbi':'letter','ult:sangin':'ingot','ult:baekjeong':'cleaver',call:'bfeather',mangeum:'ingot',paldo:'bundle',tuho:'tuho',chilseong:'star',yuseong:'farrow',geojung:'stone',tojeong:'coinb',cheongi:'bstar',jeoulchu:'weight',pojeong:'cleaver',f_gorichu:'weight',f_singihwa:'farrow'};
  for(const k of new Set([...Object.keys(want),...Object.keys(FALLS)]))ok(FALLS[k]===want[k],`떨어지는 것 ${k} → ${want[k]} (지금 ${FALLS[k]})`);}
 // ⑨ 15막의 막 보스·중간 보스·새 엘리트가 까는 것이 설계서 §4.2~4.4의 표와 같다
 const KIND=new Map();
 {const E={},C={},L={},w0=warn;let who='';const add=(o,k)=>(o[k]=o[k]||new Set()).add(who);
  const keep=(t,o)=>{const s=[t,o.kind||'',o.col||'',o.own||'',o.fx||'',!!o.dmg,!!o.slow,!!o.leap,!!o.by].join();if(!KIND.has(s))KIND.set(s,{t,o:{...o},who});};
  const look=()=>{for(const z of G.ezones)if(!z.__s){z.__s=1;add(E,ezoneMat(z));keep('z',z);}};
  warn=o=>{w0(o);const w=G.warns[G.warns.length-1];if(w.friendly)return;w.kind==='line'?add(L,wLineMat(w)):add(C,warnMat(w));keep('w',w);};
  try{for(let st=0;st<STAGES.length;st++){const S=STAGES[st];
    for(const [id,mid] of [[S.boss,false],[S.mid,true]]){if(!id)continue;const D=BOSS[id];who=id;
     for(const k of new Set([...D.skills,...(D.ults?D.ults.map(u=>u.sk):[D.ult])])){const P=zStage('jangsu',st,5+st);spawnBoss(id,mid);const e=mid?G.mid:G.boss;e.ults=[];e.hp=e.maxHp=1e12;e.x=P.x+80;e.y=P.y;e.act=k;BSK[k].start(e);zRun(60*12,()=>{look();e.cd=9;e.hp=e.maxHp;if(!e.act&&!G.warns.length)return false;});}}
    if(S.elite2){const P=zStage('jangsu',st,9+st);who=S.elite2;const e=spawnEnemy(S.elite2,P.x+70,P.y);e.elite=true;e.maxHp=1e9;for(const hp of [1e9,4e8])zRun(60*9,()=>{e.hp=hp;look();});}}
   zStage('jangsu',4);who='venom';{const e=spawnEnemy('dokkaebi',G.P.x+60,G.P.y);e.vr='venom';e.elite=true;kill(e);look();}
   zStage('jangsu',4);who='sangmun';G.mods.sangmun=1;kill(spawnEnemy('dokkaebi',G.P.x+60,G.P.y));
  }finally{warn=w0;}
  const table=(n,got,want)=>{const g=o=>Object.keys(o).sort().map(k=>k+': '+[...o[k]].sort().join(' ')).join(' / ');const w={};for(const k in want)w[k]=new Set(want[k].split(' '));ok(g(got)===g(w),`${n}\n      지금 ${g(got)}\n      설계 ${g(w)}`);};
  table('요괴 장판',E,{poison:'imugi yeommae chokeum venom',plague:'yeoksin yeogwi',ember:'bulgae jigwi hwama biyu',spark:'gangcheol',wither:'bi',water:'hwasa yeongeo'});
  table('둥근 경고',C,{crack:'dokchief gomnaru bulgasari jiha baekdusan sangryu gunggi hyeongcheon imugi',gold:'dokchief',hail:'gangcheol baekdusan',spark:'imugi',water:'imugi geodaeha hwasa myeongsa',poison:'sangryu yeogwi',rock:'hyo',coil:'go',smoke:'sangmun',hand:'gaekgwi',claw:'beomnam',ember:'hwama gildal',wither:'bi',mark:'gaekgwi juktong heukryong keunmegi juyeom'});
  table('줄 경고',L,{dash:'dokchief gumiho jangsan gangcheol geumdwaeji bulgasari samdu bulgae mabok jegeon gunggi hyeongcheon',spark:'gangcheol',blade:'heukryong',shade:'saja geuseunde'});}
 const RED='#ff5040',BLUE='#6ac8ff',GOLD='#ffd070',cols=f=>{zCanvasOn();try{return new Set(zDraw(f).rects.map(q=>q[4]));}finally{zCanvasOff();}};
 // ⑩ 색이나 이름표가 없거나 이상해도 오류 없이, 다치는 것이면 붉은 테로
 {const P=zStage();for(const o of [{},{col:'#fff'},{col:'red'},{col:''},{kind:'없는 것',own:'없는 것',fx:'없는 것',src:'없는 것'}])for(const [n,f] of [['장판',()=>drawEZones([{x:P.x,y:P.y,r:20,life:2,max:3,dmg:5,...o}])],['경고',()=>drawWarn({x:P.x,y:P.y,r:24,t:.7,max:1,dmg:5,...o})],['줄',()=>drawWarn({x:P.x,y:P.y,a:.4,len:90,w:14,t:.7,max:1,dmg:5,...o,kind:'line'})]]){let e='',c=new Set();try{c=cols(f);}catch(x){e=x.message;}ok(!e&&c.has(RED),`${n} ${JSON.stringify(o)}: ${e||'붉은 테 없음'}`);}
  for(const o of [{},{col:'#fff'}])ok(zDanger({r:20,dmg:5,...o})==='hurt','모르는 것은 다치는 것으로');
  for(const col of [undefined,'','#fff','red'])for(const kind of ['',...Object.keys(ZKIND)]){let e='';try{drawZones([{x:P.x,y:P.y,r:20,life:2,max:5,dmg:1,src:'x',kind,col}]);}catch(x){e=x.message;}ok(!e,`내 장판 ${kind} 색 ${col}: ${e}`);}}
 // ⑪ 어떤 화면에서도 경고의 테는 한 번만, 빠지지 않고
 {const v0=meta.set.vfx;for(const [n,f] of [['분위기 효과 켬',()=>{meta.set.vfx='on';}],['끔',()=>{meta.set.vfx='off';}],['흑룡의 어둠',()=>{meta.set.vfx='off';G.eclipse=3;}],['귀문관살',()=>{meta.set.vfx='off';G.mods.gwimun=1;}],['절약 모드',()=>{meta.set.vfx='on';LOW=true;}]]){const P=zStage('jangsu',8);f();G.warns=[{x:P.x+30,y:P.y,r:30,t:.7,max:1,dmg:5,col:'#ff3a2a',src:'boss'},{kind:'line',x:P.x-60,y:P.y+30,a:0,len:100,w:16,t:.7,max:1,dmg:5,col:'#ff3a2a',src:'boss'}];zCanvasOn();try{const D=zDraw(render),ring=D.imgs.filter(i=>i[0].dots&&i[0].dots.some(d=>d[4]===RED)).length,line=D.rects.filter(q=>q[4]===RED&&q[2]===100).length,fl=D.imgs.filter(i=>i[0].im&&i[0].width===64).length,band=D.rects.filter(q=>q[4]==='#ff3a2a'&&q[2]===100&&q[3]===16).length;ok(ring===1,`${n}: 둥근 테 ${ring}번`);ok(fl===1&&band===1,`${n}: 경고의 바닥 ${fl}번, 띠의 바닥 ${band}번`);ok(line===2,`${n}: 줄의 양옆 선 ${line}개`);
   G.warns=[];G.ezones=[{x:P.x+30,y:P.y,r:20,life:3,max:5,dmg:5,col:'#7a3aa0'}];const E=zDraw(render),er=E.imgs.map((i,k)=>[i,k]).filter(([i])=>i[0].dots&&i[0].dots.some(d=>d[4]===RED));ok(E.imgs.filter(i=>i[0].im&&i[0].width===44).length===1,`${n}: 요괴 장판의 바닥 ${E.imgs.filter(i=>i[0].im&&i[0].width===44).length}번`);ok(er.length===1&&er[0][0][3]>=.9,`${n}: 요괴 장판의 테 ${er.length}번, 진하기 ${er.map(e=>e[0][3])}`);}finally{zCanvasOff();LOW=false;meta.set.vfx=v0;}}}
 // ⑫ 테의 색이 실제와 같다: 게임에 나오는 것 하나하나에 퇴마사를 세워 규칙을 돌린다
 {let n=0;for(const {t,o,who} of KIND.values()){const nm=`${who} ${t==='w'?'경고':'장판'} ${o.kind||''} ${o.col||''}`;
   if(o.kind==='line'&&!o.dmg)ok(o.by&&o.by.r>0,nm+': 몸으로 들이받는 줄에 들이받는 요괴 표시');
   const who0=o.by;if(who0)o.by={r:who0.r}; // 잡아 둔 요괴는 이미 쓰러졌을 수 있다
   const c=cols(()=>t==='w'?drawWarn({...o,t:o.max*.7}):drawEZones([{...o,life:o.max*.6}]));let real='hurt'; // 몸으로 치는 것(by·leap)은 zone_range가 진짜로 치이는지 본다
   if(!o.by&&!o.leap){const P=zStage('jangsu',8),line=o.kind==='line',q={...o,x:P.x-(line?50:0),y:P.y-(line?3:0),a:0,len:100,owner:null,on:null,on2:null};if(t==='w')G.warns=[Object.assign(q,{t:.03})];else G.ezones=[Object.assign(q,{life:.2})];
    P.iframe=P.slowT=0;let hit=false,slow=false;for(let i=0;i<6;i++){G.spawnT=G.eliteT=G.potT=999;update(1/60);hit=hit||P.hp<P.maxHp-1e-6;slow=slow||P.slowT>0;}real=hit?'hurt':slow?'slow':'sign';}
   ok(zDanger(o)===real,`${nm}: 규칙은 ${real}, 그림은 ${zDanger(o)}`);ok(c.has(RED)===(real==='hurt'),`${nm}: 붉은 테 ${c.has(RED)} (실제 ${real})`);ok(c.has(BLUE)===(real==='slow'),`${nm}: 푸른 테 ${c.has(BLUE)} (실제 ${real})`);n++;}
  ok(n>=30,'견준 것 '+n+'가지');
  const m=cols(()=>drawWarn({x:0,y:0,r:26,t:.5,max:1,dmg:9,friendly:1,src:'chilseong',col:'#ff3a2a'}));ok(!m.has(RED)&&!m.has(BLUE)&&m.has(GOLD)&&zDanger({friendly:1,dmg:9})==='mine','내 기술은 금빛 선, 붉은 선 없음');
  // 뜻이 다른 장판은 겹쳐도 테가 합쳐지지 않는다
  const red=Z=>{zCanvasOn();try{return zDraw(()=>drawEZones(Z)).rects.filter(q=>q[4]===RED).length;}finally{zCanvasOff();}},h={x:0,y:0,r:18,life:2,max:3,dmg:5,col:'#7a3aa0'},s={x:14,y:0,r:18,life:2,max:3,dmg:0,slow:1,col:'#3a7aa0'};ok(red([h])>60&&red([h,s])===red([h])&&red([h,{...h,x:14}])<red([h])*2,'물웅덩이와 겹친 독의 붉은 테는 온전, 독끼리는 하나로');}
 // ⑫' 그린 뒤 붓의 투명도를 되돌린다(안 되돌리면 그다음에 그리는 퇴마사와 요괴가 옅어진다)
 {const bad=[];const chk=(n,f)=>{b.globalAlpha=1;f();if(b.globalAlpha!==1)bad.push(n+' '+b.globalAlpha.toFixed(2));};zStage('jangsu',8);const L0=LOW;for(const low of [false,true]){LOW=low;
  for(const {t,o,who} of KIND.values())if(t==='w')for(const k of [.01,.4,.8])for(const p of [0,1,2])chk(`${who} 경고 ${o.kind||''} ${o.col||''} ${k} pass${p}`,()=>drawWarn({...o,t:o.max*(1-k)},p));else{for(const rims of [true,false])chk(who+' 장판 '+(rims?'낮':'밤'),()=>drawEZones([{...o,life:o.max*.6}],rims));chk(who+' 장판 테',()=>drawEZoneRims([{...o,life:o.max*.6}]));}
  for(const p of [0,1,2])chk('떨어지는 기술 pass'+p,()=>drawWarn({x:0,y:0,r:26,t:.5,max:1,dmg:9,friendly:1,src:'ult',col:'#e0b048'},p));
  for(const src of ['yaktang','cheondok','bisang','mukhyang','ilpil','uldolmok','gorideot','gitbal','call','x'])chk('내 장판 '+src,()=>drawZones([{x:0,y:0,r:30,life:3,max:5,heal:1,col:'#8fd3ff',src}]));for(const kind in ZKIND)chk('내 장판 '+kind,()=>drawZones([{x:0,y:0,r:30,life:3,max:5,col:'#8fd3ff',src:'x',kind}]));
  G.scars.length=0;for(const own of ['hwama','beomnam','bi',''])pushScar({x:0,y:0,r:30,dmg:9,own,col:'#ff4a3a'});for(const col of ['#7fe07f','#bfe0ff'])pushScar({x:0,y:0,r:16,dmg:9,col});pushScar({kind:'line',x:0,y:0,a:0,len:90,w:12,dmg:9,col:'#b070ff'});chk('터진 자리',drawScars);}LOW=L0;ok(!bad.length,`붓의 투명도가 남음 ${bad.length}곳: ${[...new Set(bad)].slice(0,4).join(', ')}`);}
 // ⑫'' 진짜 장면에서 퇴마사를 그리기 시작할 때 붓이 온전하다(장판·경고·자국·떨어지는 기술이 무엇이 깔려 있든)
 {const bad=[],v0=meta.set.vfx,h0=drawHeroBody;let al=-1;drawHeroBody=function(){al=ALPHA_D?ALPHA_D.get.call(b):b.globalAlpha;return h0.apply(this,arguments);};
  try{for(const v of ['on','off'])for(const fx of [1,.4])for(const [n,f] of [['없음',()=>{}],['요괴 장판',P=>{G.ezones=[{x:P.x+30,y:P.y,r:14,life:2,max:3,dmg:5,col:'#ff6a3a'}];}],['물웅덩이',P=>{G.ezones=[{x:P.x+30,y:P.y,r:14,life:.2,max:3,dmg:0,slow:1,col:'#3a7aa0'}];}],['경고',P=>{G.warns=[{x:P.x,y:P.y,r:30,t:.5,max:1,dmg:5,col:'#ff3a2a'}];}],['표시',P=>{G.warns=[{x:P.x,y:P.y,r:30,t:.5,max:1,dmg:0,col:'#ff8a3a'}];}],['떨어지는 기술',P=>{G.warns=[{x:P.x,y:P.y,r:30,t:.5,max:1,dmg:5,friendly:1,src:'tuho',col:'#e0b048'}];}],['줄',P=>{G.warns=[{kind:'line',x:P.x,y:P.y,a:1,len:90,w:12,t:.5,max:1,dmg:5,col:'#b070ff'}];}],['내 장판',P=>{G.zones=[{x:P.x,y:P.y,r:30,life:.2,max:5,dmg:1,heal:1,tt:9,tick:9,src:'yakcho',kind:'herb',col:'#7fd07f'}];}],['자국',P=>{pushScar({x:P.x,y:P.y,r:30,dmg:5,own:'hwama',col:'#ff4a3a'});G.time+=1.5;}]]){
    const P=zStage('jangsu',8);meta.set.vfx=v;meta.set.fxA=fx;P.iframe=0;G.gems=[{x:P.x+50,y:P.y+20,v:1}];f(P);al=-1;const D=zDraw(render),gm=D.rects.find(q=>q[4]==='#6fd3c1'&&q[2]===3);if(Math.abs(al-1)>1e-6)bad.push(`${n}(분위기 ${v}, 진하기 ${fx}) 퇴마사 ${al.toFixed(2)}`);if(!gm||Math.abs(gm[5]-1)>1e-6)bad.push(`${n}(분위기 ${v}, 진하기 ${fx}) 구슬 ${gm&&gm[5].toFixed(2)}`);}}finally{drawHeroBody=h0;meta.set.vfx=v0;meta.set.fxA=1;}ok(!bad.length,'퇴마사나 구슬이 옅게 그려짐: '+bad.join(', '));}
 // ⑬ 느낌표는 큰 공격에만, 위쪽 테에. 떨어지는 기술에는 아이콘이 없고 「내 기술 효과 진하기」가 먹는다
 {const P=zStage('jangsu',8),em=w=>zLog(()=>emblem,f=>{emblem=f;},()=>drawWarn({x:0,y:0,t:.7,max:1,dmg:5,col:'#ff3a2a',src:'boss',...w}));
  ok(em({r:22}).length===1&&em({r:22})[0][2]<=-22,'반지름 22: 느낌표가 위쪽 테에');ok(em({r:21}).length===0,'반지름 21: 느낌표 없음');ok(em({r:22,src:'hwando'})[0][0]==='boss','상문살처럼 내 무기로 쓰러뜨려 생긴 경고도 느낌표(내 아이콘 아님)');ok(em({r:40,friendly:1,src:'chilseong'}).length===0,'떨어지는 기술에 아이콘 없음');ok(em({r:80,dmg:0,col:'#ff8a3a'}).length===0,'피해 없는 표시에 느낌표 없음');
  {const cv=n=>{G.warns=[...Array(n)].map((_,i)=>({x:i*50,y:0,r:16,t:.5,max:1,dmg:5,col:'#3a8aff',src:'boss'}));return zLog(()=>chev,f=>{chev=f;},()=>drawWarn(G.warns[0])).length;};ok(cv(10)===4&&cv(11)===2,'경고가 열을 넘으면 화살표도 절반 '+[cv(10),cv(11)]);G.warns=[];}
  const A0=meta.set.fxA;for(const A of [1,.4]){meta.set.fxA=A;G.warns=[{x:P.x+30,y:P.y,r:26,t:.5,max:1,dmg:9,friendly:1,src:'chilseong',col:'#ffe8a0'},{x:P.x-30,y:P.y,r:26,t:.7,max:1,dmg:9,src:'boss',col:'#ff3a2a'}];zCanvasOn();try{const D=zDraw(render),st=D.imgs.find(i=>i[0]===ZI.star),rd=D.rects.find(q=>q[4]===RED);ok(st&&Math.abs(st[3]-A)<.01,`진하기 ${A}: 떨어지는 별의 진하기 ${st&&st[3]}`);ok(rd&&rd[5]===1,`진하기 ${A}: 요괴 경고의 붉은 테는 그대로 ${rd&&rd[5]}`);}finally{zCanvasOff();}}meta.set.fxA=A0;}

 // ⑭ 도움말이 새 약속을 말한다(설계서 §4.11)
 {const want=['내 장판은 기술마다 바닥 그림이 다르고, 둘레가 <b>점선</b>이다. 깔리는 순간 1초 동안 <b>그 장판을 만든 무기·기술 아이콘</b>이 뜬다. 아이콘은 왼쪽 위 슬롯 아이콘과 같다. 펫이 깐 장판에는 펫 표식(虎·熊·鷹)이 뜬다. 십자 반짝임이 오르는 장판은 안에 서 있으면 체력이 찬다.',
   '<b>붉은 실선</b>을 두른 장판은 밟으면 다친다. <b>푸른 실선</b>은 느려지기만 한다.','<b>붉은 실선 원</b>은 보스나 요괴의 공격 예고다. 가운데 밝은 속이 붉은 테두리까지 차오르면 터지고, 직전에는 테두리가 깜빡인다. 몸이 선에 닿아도 맞는다. 큰 공격에는 위쪽에 ! 표식이 붙는다.',
   '<b>주황 점선 원</b>은 요괴가 무언가 하려는 표시다. 이 원에는 다치지 않는다.','<b>가는 금빛 원</b>은 내 기술이 하늘에서 떨어질 자리다.','띠 모양 경고는 돌진·광선 경로다. 화살표(>)가 가리키는 방향으로 온다.'];
  for(const inRun of [false,true]){for(const k in HELPIMG)delete HELPIMG[k];if(inRun)zStage();else G=null;const g=G,nz=inRun&&[G.zones.length,G.ezones.length,G.warns.length].join();const errs=[],use={};const keep=[drawZones,drawEZones,drawWarn];
   drawZones=L=>{use.zone=1;try{keep[0](L);}catch(e){errs.push('내 장판 '+e.message);}};drawEZones=L=>{use.ezone=1;try{keep[1](L);}catch(e){errs.push('요괴 장판 '+e.message);}};drawWarn=(w,p)=>{use[w.kind==='line'?'line':zDanger(w)]=1;try{keep[2](w,p);}catch(e){errs.push('경고 '+e.message);}};
   try{helpTab='basic';openHelp('title');}finally{[drawZones,drawEZones,drawWarn]=keep;}
   const html=$('#helpBody').innerHTML,card=html.slice(html.indexOf('장판과 경고 표식 읽기'),html.indexOf('<h3>',html.indexOf('장판과 경고 표식 읽기'))),rows=card.split('class="hrow').slice(1);
   ok(rows.length===want.length,'도움말 줄 '+rows.length);want.forEach((w,i)=>{ok(rows[i]&&rows[i].includes('<p>'+w+'</p>'),'도움말 글 '+(i+1));ok(rows[i]&&/<img src="data:/.test(rows[i]),'도움말 그림 '+(i+1));});
   ok(!errs.length,'도움말 그림 오류 '+errs.join(' / '));ok(['zone','ezone','hurt','sign','mine','line'].every(k=>use[k]),'그림을 진짜 그리기 함수로: '+Object.keys(use));ok(G===g&&(!inRun||[G.zones.length,G.ezones.length,G.warns.length].join()===nz),'뽑은 뒤 G가 그대로');show(null);}
  zStage();const src=fs.readdirSync('src/js').map(f=>fs.readFileSync('src/js/'+f,'utf8')).join('');for(const s of ['점무늬로 채운','붉은 점선 원과 가운데','function pxArea','function rune('])ok(!src.includes(s),'옛 것이 남음: '+s);}

 // ⑮ 큰 바닥은 가운데부터 여러 장면에 나누어 칠한다: 어떤 크기에서도 한 장면에 칠하는 도트가 정해진 만큼을 넘지 않고, 다 칠하면 한 번에 칠한 것과 같다
 {const need=['zWork','zPic'].filter(n=>{try{return typeof eval(n)!=='function';}catch(e){return true;}});ok(!need.length,need.join('·')+' 없음');
  if(!need.length){zCanvasOn();const P=zStage('uiwon'),src={bigtonic:['yaktang',,1],herbal:['yaktang'],smoke:['bisang'],ink:['ilpil'],inkring:['mukhyang'],whirl:['uldolmok'],gori:['gorideot'],hyeong:['gitbal'],geumjul:['call'],plain:['x']};for(const k in ZKIND)src[ZKIND[k]]=['x',k];
   try{for(const m in src){const M=ZM[m],p0=M.px,f0=M.flat,k0=M.bake;let n=0,nb=0;if(k0)M.bake=(...a)=>{nb++;return k0(...a);};M.flat=M.flat||!M.px;const base=M.px||zStainPx(M);M.px=(q,c)=>{const f=base(q,c);return (...a)=>{n++;return f(...a);};};
     try{ZB.clear();Z_JOBS.length=0;const z={x:P.x,y:P.y,r:300,life:5,max:5,dmg:1,tt:9,tick:9,src:src[m][0],kind:src[m][1],heal:src[m][2]||0,col:'#5fbf6a'};let mx=0,done=-1,blank=0;for(let i=0;i<150;i++){n=0;drawZones([z]);mx=Math.max(mx,n);const c=zPic({key:m,col:z.col,M,z,sd:zSeed(z)});if(done<0&&!c.todo)done=i;if(done>=0&&c.todo)blank++;G.time+=1/60;z.life-=1/60;}
      ok(mx<=9000,`${m} r300: 한 장면에 칠한 도트 ${mx}`);ok(done>=0&&done<=40,`${m} r300: 다 칠하기까지 ${done}장면`);ok(!blank,`${m}: 다 칠한 뒤 덜 칠한 장이 보인 장면 ${blank}`);
      // 나누어 칠한 것 = 한 번에 칠한 것
      nb=0;const slow=()=>{ZB.clear();Z_JOBS.length=0;Z_LEFT=Z_STEP;const c=zFloor(m,'#5fbf6a',90,1,0);let k=0;while(c.todo&&k++<99)zWork();return c;},a=slow();ZB.clear();Z_JOBS.length=0;Z_LEFT=1e9;const w=zFloor(m,'#5fbf6a',90,1,0);let df=0;for(let i=0;i<w.im.data.length;i++)if(a.im.data[i]!==w.im.data[i])df++;ok(!w.todo&&!a.todo&&!df,`${m}: 나누어 칠한 그림과 한 번에 칠한 그림의 다른 값 ${df}`);ok(!k0||nb===2,`${m}: 다 칠한 뒤 물건을 새긴 횟수 ${nb} (두 장)`);
     }finally{if(k0)M.bake=k0;if(p0)M.px=p0;else delete M.px;if(f0)M.flat=f0;else delete M.flat;}}
    // 연기 덩이는 크기 여섯 × 모양 셋만 다시 쓴다
    ZB.clear();for(const r of [36,54,80,110,162,250])for(let i=0;i<4;i++){drawZones([{x:P.x,y:P.y,r,life:3,max:5,dmg:1,src:'bisang',col:'#a070d0'}]);G.time+=.3;}const pf=[...ZB.keys()].filter(k=>k.startsWith('U|')),big=Math.max(...pf.map(k=>+k.split('|')[1]));ok(pf.length<=18&&big<=16,`비상 연기의 덩이 ${pf.length}가지, 가장 큰 것 ${big}`);
    // 켜고 나서 첫 장면에 한 번 미리 칠해, 싸우다가 첫 연기가 깔리는 순간에는 덩이를 새로 칠하지 않는다
    ok(zJobs0.length===1,'켜자마자 기다리는 칠하기 '+zJobs0.length);ZB.clear();Z_JOBS.length=0;Z_JOBS.push(...zJobs0);drawZones([]);const U=()=>[...ZB.keys()].filter(k=>k.startsWith('U|')).length,u0=U();for(const r of [36,65,110,186])for(let i=0;i<9;i++){drawZones([{x:P.x,y:P.y,r,life:3,max:5,dmg:1,src:'bisang',col:'#a070d0'}]);G.time+=.3;}ok(u0===18&&U()===18,`미리 칠한 덩이 ${u0}, 연기를 깐 뒤 ${U()}`);
   }finally{zCanvasOff();Z_JOBS.length=0;}
   // 작은 바닥은 남은 몫과 상관없이 그 자리에서 다 칠한다(도움말 그림 등)
   Z_LEFT=0;zCanvasOn();ok(!zFloor('herbal','#5fbf6a',30,1,0).todo,'작은 바닥은 곧바로');zCanvasOff();}}
 // ⑯ 들이받을 요괴가 쓰러지면 띠를 그리지 않는다 · 얼어서 늦어진 덮치기는 내려앉을 때까지 붉은 테가 남는다
 {const P=zStage('jangsu',0,9);spawnBoss('geumdwaeji',true);const e=G.mid;e.ults=[];e.x=P.x-70;e.y=P.y;e.act='charge';BSK.charge.start(e);zRun(15);const w=G.warns.find(w=>w.kind==='line'),n=()=>{zCanvasOn();try{const D=zDraw(()=>{drawWarn(w,1);drawWarn(w,2);});return D.rects.length+D.imgs.length;}finally{zCanvasOff();}};ok(w&&n()>0,'돌진 띠가 보임');e.hp=0;kill(e);ok(n()===0,'쓰러진 요괴의 돌진 띠는 그리지 않음 '+n());
  for(const frz of [0,.6,3]){const P=zStage('jangsu',2,9),e=spawnEnemy('beomnam',P.x-80,P.y);e.elite=true;e.hp=e.maxHp=1e9;let on=false,gone=0,shown=0,fr=frz>0;zRun(60*12,()=>{if(e.eact){on=true;zCanvasOn();const D=zDraw(render),ring=D.imgs.some(i=>i[0].dots&&Math.abs(i[1]+i[0].width/2-(e.tx-RCX))<1.5&&Math.abs(i[2]+i[0].width/2-(e.ty-RCY))<1.5&&i[0].dots.some(d=>d[4]===RED||d[4]==='#fff6d0'));zCanvasOff();if(ring)shown++;else gone++;if(fr&&e.eact==='crouch'&&e.aT<.5){e.frz=frz;fr=false;}}else if(on)return false;});ok(on&&!gone&&shown>60,`덮치기를 ${frz}초 얼림: 표시가 없는 장면 ${gone} / ${shown+gone}`);}}
}
if(fails.length){console.log('FAIL zone_looks\n  '+fails.slice(0,40).join('\n  '));process.exitCode=1;}else console.log('PASS zone_looks');
}
