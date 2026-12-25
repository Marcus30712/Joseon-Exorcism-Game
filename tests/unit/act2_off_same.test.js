// v22.0 회귀: 2부를 넣어도 같은 씨앗·같은 조작의 1부 판은 바뀌지 않는다(제1~3막 자동 진행 지문).
// 기대값은 v21.2.3(2부 넣기 전) 빌드에서 이 파일을 FP=1로 돌려 얻은 값.
// v23.2부터 제1~5막 보스가 변신하므로, 변신 표(p2·p3)를 뺀 판이 그대로인지 잰다. 표가 있으면 달라지는 것도 함께 본다(표가 정말 쓰이는지).
// v23.5부터 중간 보스의 표(m2)도 뺀다. 엘리트와 중간 보스의 새 그림이 있는 채로 재므로, 그림이 규칙에 닿지 않는다는 것도 함께 지킨다.
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
// @include tests/lib/tale_helpers.js
{
const play=()=>{newGame('seonbi','gilil',0,'normal','normal');show(null);god();
for(let k=0;k<3*(STAGE_T+40)&&G.stage<3;k++){step(1);if(G.st>=STAGE_T&&!G.boss&&!G.bossDone){}if(G.boss&&G.st>STAGE_T+20)killBoss();if(modal==='tavern'){show(null);nextStage();}}
return [G.stage,G.kills,G.P.lvl,Math.round(G.coins),Math.round(G.time)].join(',');};
const WANT='3,8311,39,268,428',forms=Object.keys(BOSS).filter(id=>BOSS[id].p2||BOSS[id].m2).map(id=>[BOSS[id],BOSS[id].p2,BOSS[id].p3,BOSS[id].m2]);
for(const [D] of forms){delete D.p2;delete D.p3;delete D.m2;}
const fp=play();if(process.env.FP)console.log('FP '+fp);
ok(fp===WANT,'변신 표를 뺀 1부 지문 같음: 지금 '+fp+' · 기대 '+WANT);
const back=mids=>{for(const [D,a,c,m] of forms){if(a){D.p2=a;D.p3=c;}if(m&&mids)D.m2=m;}};back(false);const bossOnly=play();back(true);
ok(forms.length>=10&&bossOnly!==WANT&&play()!==bossOnly,'변신 표가 있으면 판이 달라짐(표 '+forms.length+'개)');
}
console.log(fails.length?'FAIL | '+fails.join(' | '):'PASS act2_off_same');
if(fails.length)process.exitCode=1;
