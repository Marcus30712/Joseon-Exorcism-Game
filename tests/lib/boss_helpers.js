// v23.2 막 보스의 새 기술을 하나씩 떼어 돌리는 도우미 (tale_helpers.js 뒤에 붙인다)
const B5={dokchief:0,gumiho:1,gangcheol:2,imugi:3,eoduk:4};
/* v23.5 제1~5막 중간 보스와 저마다의 새 기술 */
const MIDS={yagwang:[0,'sieveCount'],jangsan:[1,'voiceCall'],geumdwaeji:[2,'goldBurrow'],geodaeha:[3,'snapClaw'],yeommae:[4,'dollHex']};
/* v23.6 제6~10막. 앞의 다섯만 보는 시험이 그대로이도록 표를 따로 둔다 */
const B10={bulgasari:5,jiha:6,samdu:7,saja:8,geuseunde:9},BST={...B5,...B10};
const MIDS2={yeoksin:[5,'horseLap'],baekdusan:[6,'snowRoll'],bulgae:[7,'spitOrbs'],jigwi:[8,'footFire'],jangjamari:[9,'yardSweep']},MST={...MIDS,...MIDS2};
const DIR17=[[0,0]];for(let i=0;i<16;i++)DIR17.push([Math.cos(i/16*TAU),Math.sin(i/16*TAU)]);
/* 그 막의 보스와 퇴마사만 남긴 싸움터. 졸개·무기가 없고 보스는 쓰러지지 않는다. pn = 지금 모습(0·1·2). 첫 모습은 게임에서처럼 e.pn이 아예 없다 */
function bossStage(id,pn=1,seed=1,o={}){newGame('seonbi',null,0,o.diff||'normal','normal',seed);show(null);G.stage=BST[id];G.queue.length=0;G.st=70;G.shrineN=9;G.midDone=G.swarmDone=true;G.weapons.length=0;G.enemies.length=0;G.ap=null;joy=null;
 const P=G.P;P.maxHp=P.hp=1e9;P.regen=0;if(o.at)[P.x,P.y]=o.at;spawnBoss(id,false);const e=G.boss;e.hp=e.maxHp=1e12;e.x=P.x+(o.dx===undefined?90:o.dx);e.y=P.y+(o.dy===undefined?-10:o.dy);if(pn)e.pn=pn;e.ults=[];e.cd=1e9;return e;}
/* 중간 보스와 퇴마사만 남긴 싸움터. o.main = 원정처럼 막 보스 자리에 */
function midStage(id,pn=1,seed=1,o={}){newGame('seonbi',null,0,o.diff||'normal','normal',seed);show(null);G.stage=o.st===undefined?MST[id][0]:o.st;G.queue.length=0;G.st=70;G.shrineN=9;G.midDone=G.swarmDone=true;G.weapons.length=0;G.enemies.length=0;G.ap=null;joy=null;
 const P=G.P;P.maxHp=P.hp=1e9;P.regen=0;if(o.at)[P.x,P.y]=o.at;spawnBoss(id,!o.main);G.enemies=G.enemies.filter(q=>q.boss);const e=o.main?G.boss:G.mid;e.hp=e.maxHp=1e12;e.x=P.x+(o.dx===undefined?90:o.dx);e.y=P.y+(o.dy===undefined?-10:o.dy);if(pn)e.pn=pn;e.ults=[];e.cd=1e9;return e;}
/* 한 걸음. 졸개·괴이·창 같은 곁가지는 막는다. 돌려주는 값 = 이 걸음에 맞은 피해 */
function bossStep(e){G.spawnT=G.eliteT=G.potT=1e9;G.anom=G.trace=G.shrine=G.dk=null;G.skyAt=G.tmAt=undefined;G.queue.length=0;const P=G.P;P.hp=P.maxHp;const h=P.hp;
 for(const z of G.ezones){z._x=z.x;z._y=z.y;}update(1/60);for(const z of G.ezones)if(z._x!==undefined){z._vx=(z.x-z._x)*60;z._vy=(z.y-z._y)*60;}
 if(modal)show(null);G.enemies=G.enemies.filter(q=>q===e||q.clone);return P.hp<h-0.01?h-P.hp:0;}
const steer2=(x,y)=>{joy=x||y?{id:1,active:true,ox:0,oy:0,x:x*40,y:y*40}:null;};
/* 기술 하나를 처음부터 끝까지 돌리며 생긴 경고(w)·탄(b)·장판(z)·등불(lamp)을 때와 함께 적는다. 퇴마사는 다치지 않는다. drive(t) = 조종 */
function skillLog(e,sk,o={}){const L={w:[],b:[],z:[],lamp:[],bits:0,end:null,nan:0},seen=new Set(),t0=G.time,w0=warn;let lamp=null;
 warn=q=>{w0(q);const w=G.warns[G.warns.length-1];L.w.push({...w,at:G.time-t0,ref:w});};
 e.act=sk;BSK[sk].start(e);const max=o.max||14,after=o.after===undefined?5.2:o.after;
 try{for(let i=0;;i++){const T=G.time-t0;if(o.drive)o.drive(T,e);G.P.iframe=1e9;e.cd=1e9;bossStep(e);const t=G.time-t0;
  for(const q of G.ebul)if(!seen.has(q)){seen.add(q);L.b.push({q,at:t,x:q.x,y:q.y,v:Math.hypot(q.vx,q.vy),dmg:q.dmg,r:q.r,spr:q.spr});}
  for(const z of G.ezones)if(!seen.has(z)){seen.add(z);L.z.push({q:z,at:t,x:z.x,y:z.y,r:z.r,life:z.life,dmg:z.dmg});}
  if(G.lamp&&G.lamp!==lamp){lamp=G.lamp;L.lamp.push({at:t,max:lamp.max,L:lamp.L.map(l=>({...l})),px:G.P.x,py:G.P.y});}
  L.bits=Math.max(L.bits,(G.bits||[]).length);if(![G.P.x,G.P.y,e.x,e.y].every(Number.isFinite)||G.ebul.some(q=>!Number.isFinite(q.x+q.y)))L.nan++;
  if(o.see)o.see(t,e,L);if(L.end===null&&!e.act)L.end=t;if(L.end!==null&&t>=L.end+after)break;if(t>max+after)break;}}finally{warn=w0;joy=null;}
 L.left=[G.ebul.length,G.warns.filter(w=>!w.friendly).length,G.ezones.length,G.lamp?1:0,(G.bits||[]).length];return L;}
/* 같은 순간에 생긴 것끼리 묶는다 */
const waves=A=>{const R=[];for(const q of A){const l=R[R.length-1];if(l&&Math.abs(l[0].at-q.at)<0.005)l.push(q);else R.push([q]);}return R;};
/* ---------- 조종 ---------- dodgeReact = 경고를 알아채는 데 걸리는 시간(초). 0이면 뜨자마자 */
let dodgeReact=0;
function bossDanger(e){const P=G.P,pr=P.r+1.5,N=13,S=[];for(let i=0;i<=N;i++)S.push([]);
 for(const w of G.warns){if(w.friendly||!w.dmg||w.max-w.t<dodgeReact)continue;const i=Math.ceil(w.t*10);if(i<=N)S[Math.max(1,i)].push(w.kind==='arc'?(x,y)=>arcHit(w,x,y,pr)?10:0:w.kind==='line'?(x,y)=>segDist(x,y-3,w.x,w.y,w.x+Math.cos(w.a)*w.len,w.y+Math.sin(w.a)*w.len)<w.w/2+pr?10:0:(x,y)=>(x-w.x)**2+(y-w.y)**2<(w.r+pr)**2?10:0);}
 const F=[];for(const q of G.ebul){const c={...q,emit:null},rr=(q.r+pr)**2;for(let i=1;i<=N;i++){for(let k=0;k<3;k++){if(c.path)c.path(c,1/30,P);c.x+=c.vx/30;c.y+=c.vy/30;c.life-=1/30;}if(c.life<=0)break;if(!c.ghost){const X=c.x,Y=c.y+3;S[i].push((x,y)=>(X-x)**2+(Y-y)**2<rr?6:0);}}}
 for(const z of G.ezones){if(z.slow)continue;const rr=(z.r+2)**2;for(let i=1;i<=N&&z.life>i/10;i++){const X=z.x+(z._vx||0)*i/10,Y=z.y+(z._vy||0)*i/10;S[i].push((x,y)=>(X-x)**2+(Y-y)**2<rr?5:0);}}
 if(G.lamp&&G.lamp.max-G.lamp.t>=dodgeReact){const J=G.lamp,i=Math.ceil(J.t*10),A=J.L.map(l=>{const c={...l};if(c.go)c.go(c,J.t);return c;}),K={...J,L:A.map(l=>({...l,r:l.r-(J.shade||J.sky?2.5:2)}))};if(i<=N)S[Math.max(1,i)].push((x,y)=>lampSafe(K,x,y)?0:14);}
 const D=G.doll;if(D)for(const w of G.warns)if(w.hex&&w.max-w.t>=dodgeReact){const i=Math.max(1,Math.ceil(w.t*10));if(i<=N)S[i].push((x,y)=>Math.hypot(D.x+x-P.x-w.x,D.y+y-P.y-w.y)<w.r+3?10:0);}
 const da=e.dash;if(da){let d0=da.d;for(let i=1;i<=N&&d0<da.len;i++){const d1=Math.min(da.len,d0+da.sp/10),c=Math.cos(da.a),s=Math.sin(da.a),X=da.x+c*d0,Y=da.y+s*d0,X1=da.x+c*d1,Y1=da.y+s*d1;S[i].push((x,y)=>segDist(x,y-3,X,Y,X1,Y1)<e.r+pr?10:0);d0=d1;}}
 for(const w of G.warns)if(w.kind==='line'&&w.on2&&w.dmg&&w.max-w.t>=dodgeReact){const i=Math.ceil(w.t*10);for(let k=i+1;k<=Math.min(N,i+3);k++)S[k].push((x,y)=>segDist(x,y-3,w.x,w.y,w.x+Math.cos(w.a)*w.len,w.y+Math.sin(w.a)*w.len)<Math.max(w.w/2,e.r)+pr?6:0);}
 const br=(e.r+pr+2)**2;if(!e.hidden)for(let i=1;i<=N;i++)S[i].push((x,y)=>(x-e.x)**2+(y-e.y)**2<br?5:0);return S;}
/* 가장 가까운 안전한 자리 */
function lampAim(J,P){const L=J.L.map(l=>{const c={...l};if(c.go)c.go(c,Math.min(J.t,0.8));if(!J.shade)return c;const e=J.shade,D=Math.hypot(l.x-e.x,l.y-e.y)||1,u=Math.max(D+16,((P.x-e.x)*(l.x-e.x)+(P.y-e.y)*(l.y-e.y))/D);return {x:e.x+(l.x-e.x)/D*u,y:e.y+(l.y-e.y)/D*u};});return L.sort((a,c)=>(a.x-P.x)**2+(a.y-P.y)**2-(c.x-P.x)**2-(c.y-P.y)**2)[0];}
/* 끌림·바람·묶임까지 셈한 t초 뒤의 자리 */
const drift=(x,y,t)=>{const P=G.P;if(G.pull&&G.pull.src){const s=G.pull.src,D=Math.hypot(s.x-x,s.y-y)||1;x+=(s.x-x)/D*G.pull.spd*t;y+=(s.y-y)/D*G.pull.spd*t;}if(G.wind){const u=Math.min(t,G.wind.t);x+=G.wind.x*u;y+=G.wind.y*u;}if(G.tie&&G.tie.t>t){const D=Math.hypot(x-G.tie.x,y-G.tie.y);if(D>G.tie.r){x=G.tie.x+(x-G.tie.x)/D*G.tie.r;y=G.tie.y+(y-G.tie.y)/D*G.tie.r;}}return [x,y];};
let dodgeLast=DIR17[0];
/* 열일곱 방향을 1.3초 앞까지 재어 가장 덜 맞는 쪽으로 간다(0.1초마다 다시 고름). far = 보스와 이만큼까지 떨어져도 됨 · foes = 졸개도 피함 */
function dodge(e,far=130,foes=false){const P=G.P,sp=62*P.spd*playerMoveMul(),S=bossDanger(e),lamp=G.lamp&&lampAim(G.lamp,P);let best=1e9,bi=DIR17[0];if(G.nameCall&&G.nameCall.t<(dodgeReact?0.32:0.13)){dodgeLast=DIR17[0];return steer2(0,0);}
 for(const d of DIR17){let c=0;for(let i=1;i<S.length;i++){const m=sp*i/10;let x=P.x+d[0]*m,y=P.y+d[1]*m;[x,y]=drift(x,y,i/10);for(const f of S[i])c+=f(x,y)/(0.6+i/10);}
  const fx=P.x+d[0]*sp*0.6,fy=P.y+d[1]*sp*0.6,bd=Math.hypot(fx-e.x,fy-e.y);c+=bd<55?(55-bd)*0.02:bd>far?(bd-far)*0.012:0;if(foes)for(const q of G.enemies)if(q!==e&&!q.dead&&!q.prop&&(q.x-fx)**2+(q.y-fy)**2<(q.r+9)**2)c+=2.5;if(lamp)c+=Math.hypot(fx-lamp.x,fy-lamp.y)*0.05;if(d===dodgeLast)c-=0.05;if(!d[0]&&!d[1])c+=0.02;if(c<best){best=c;bi=d;}}
 dodgeLast=bi;steer2(bi[0],bi[1]);}
/* 기술 하나만 0.9초 쉬며 되풀이하는 싸움. 씨앗마다 싸우는 자리(나무·바위)와 보스가 오는 쪽이 다르다. mode 1 = 보고 피함, 2 = 경고를 0.4초 늦게 알아채고 0.2초마다만 마음을 바꾸는 서툰 사람, 0 = 막 걸음. o.slow = 신발을 빼앗겨 내내 느려진 채, o.ghost = 보스의 몸에 부딪힌 것은 빼고(떠 있는 것으로 쳐서). 돌려주는 값: 10초에 받은 피해·맞은 횟수 */
function bossDuel(id,pn,sk,mode,seed,sec,o={}){const e=(MST[id]?midStage:bossStage)(id,pn,seed,{at:[seed*313%700,seed*577%700],dx:Math.cos(seed*2.4)*90,dy:Math.sin(seed*2.4)*70});let gap=0.6,dec=0,dmg=0,hits=0,s=seed*7919+17;const slow=mode===2;dodgeReact=slow?0.4:0;const rr=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};dodgeLast=DIR17[0];
 for(let T=0;T<sec;T+=1/60){e.cd=1e9;if(!e.act){gap-=1/60;if(gap<=0){gap=0.9;e.act=sk;BSK[sk].start(e);}}
  dec-=1/60;if(dec<=0){if(mode){dec=slow?0.2:0.1;dodge(e);}else{dec=0.8;const a=rr()*TAU;if(rr()<0.8)steer2(Math.cos(a),Math.sin(a));else steer2(0,0);}}
  if(o.slow)G.P.slowT=9;if(o.ghost&&!(e.hop>0))e.hop=0.01;const d=bossStep(e);if(d){dmg+=d;hits++;}}
 joy=null;dodgeReact=0;return {dmg:dmg/sec*10,hits:hits/sec*10};}
const duelAvg=(id,pn,sk,mode,n=4,sec=30,o)=>{let d=0,h=0;for(let s=1;s<=n;s++){const r=bossDuel(id,pn,sk,mode,s,sec,o);d+=r.dmg/n;h+=r.hits/n;}return {dmg:d,hits:h};};
