// 같은 퇴마사·같은 씨앗으로 막 보스와 한 판씩 붙어, 보스전 길이와 받은 피해를 앞 판과 짝지어 본다 (v23.2)
//   OUT=/tmp/old.json node tests/harness.js <앞 판.html> tests/sim/boss_pair.js
//   BASE=/tmp/old.json node tests/harness.js index.html tests/sim/boss_pair.js
// 환경: MID=1 (막 보스 대신 중간 보스, v23.5) · DIFF=hard (난이도) · ACTS=0,1,2,3,4 (0부터. 5~9는 제6~10막 v23.6, 10~14는 제11~15막 v23.7) · N=28 (막마다 판 수. 직업 일곱 × 갈래 둘 × 두 번) · REACT=0.4 (경고를 그만큼 늦게 알아채고 0.2초마다만 마음을 바꾸는 서툰 조종. 없으면 바로 알아챔)
// 퇴마사는 막마다 그때쯤의 레벨로 만들고, 25초 동안 졸개를 잡아 보스 체력이 화력에 맞춰지게 한 뒤 보스를 부른다. 맞을 때마다 체력을 채우고 받은 피해만 센다. 한 판은 10분까지
// @include tests/lib/tale_helpers.js
// @include tests/lib/boss_helpers.js
{
innerWidth=1280;innerHeight=720;resize();toast=toastBig=toastUlt=()=>{};document.hidden=true;
const fs=require('fs'),ACTS=(process.env.ACTS||'0,1,2,3,4').split(',').map(Number),N=+(process.env.N||28),SLOW=+(process.env.REACT||0),MID=!!+(process.env.MID||0),LV=MID?[8,17,27,36,46,54,60,65,71,76,82,86,91,95,99]:[12,21,31,41,50,57,63,68,74,79,84,89,93,97,101],JOBS=['seonbi','uiwon','mudang','jangsu','gisaeng','sangin','baekjeong'],
 mid=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]||0;},calm=()=>{G.anom=G.trace=G.dk=G.shrine=null;G.skyAt=G.tmAt=undefined;G.eliteT=1e9;G.queue.length=0;G.P.xp=0;G.P.hp=G.P.maxHp;};
dodgeReact=SLOW;
const base=process.env.BASE?JSON.parse(fs.readFileSync(process.env.BASE,'utf8')):null,out={};
for(const s of ACTS){const id=MID?STAGES[s].mid:STAGES[s].boss,R=out[s]=[];
 for(let k=0;k<N;k++){newGame(JOBS[k%7],null,0,process.env.DIFF||'normal','normal',500+k);show(null);G.stage=s;const P=G.P;
  for(let l=2;l<=LV[s];l++){P.lvl=l;if(l%10===0&&P.tier<5)grantTier((k/7|0)%2);else{curOpts=genOptions();if(curOpts[0])applyOpt(curOpts[0]);}G.queue.length=0;show(null);}
  G.pet=null;G.ap=null;G.midDone=G.swarmDone=true;G.shrineN=9;G.dpsBuf=null;
  for(let i=0;i<60*25;i++){G.st=100;calm();if(i%6===0)steer2(Math.cos(i/200),Math.sin(i/200));update(1/60);if(modal)show(null);}
  spawnBoss(id,MID);const e=MID?G.mid:G.boss,t0=G.time;let dmg=0,hits=0;
  for(let i=0;i<60*600&&!e.dead&&!G.over;i++){G.st=121;calm();if(i%(SLOW?12:6)===0)dodge(e,90,true);const h=P.hp;for(const z of G.ezones){z._x=z.x;z._y=z.y;}update(1/60);for(const z of G.ezones)if(z._x!==undefined){z._vx=(z.x-z._x)*60;z._vy=(z.y-z._y)*60;}if(modal)show(null);if(P.hp<h-0.01){dmg+=h-P.hp;hits++;}}
  R.push({T:+(G.time-t0).toFixed(1),D:Math.round(dmg),H:hits,done:!!e.dead});G.boss=G.mid=null;}
 const T=mid(R.map(r=>r.T)),D=mid(R.map(r=>r.D));let t=`${s+1}막 ${EN[id].n}: 길이 ${T.toFixed(0)}초 · 받은 피해 ${D} · 못 끝낸 판 ${R.filter(r=>!r.done).length}/${N}`;
 if(base&&base[s]){const B=base[s],b0=mid(B.map(r=>r.T));t+=` | 앞 판 ${b0.toFixed(0)}초 · ${mid(B.map(r=>r.D))} | 길이 ${(T/b0).toFixed(2)}배, 짝 차이 ${mid(R.map((r,i)=>r.T-B[i].T)).toFixed(1)}초 · 피해 ${mid(R.map((r,i)=>r.D-B[i].D))}`;}
 console.log(t);}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(out));
}
