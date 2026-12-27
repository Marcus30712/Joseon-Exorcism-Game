// 본편 결말: 제10막을 처음 평정하면 공통 4장 → 그 퇴마사 맺음말 → 끝없는 밤 창. 설정 「막 이야기」가 「처음 한 번」이면 같은 퇴마사는 다시 안 나오고, 다른 퇴마사는 맺음말만. 「늘」이면 평정할 때마다(v23.13).
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
// @include tests/lib/tale_helpers.js
meta.set.story='once';meta.ending={seen:false,epi:[]};meta.north={seen:true,clear:0,ending:false}; // v22.0: 결말 뒤 판의금부사 전갈(이미 본 것으로 두어 장면 수를 그대로 셈)
function clear10(cid,mode='normal'){newGame(cid,'gilil',0,'normal',mode);show(null);G.stage=ACT1_END;G.bossDone=true;G.clearT=undefined;openTavern();}
const pages=()=>{const l=[];for(let i=0;i<8&&modal==='story';i++){l.push($('#storyHead').textContent+'|'+$('#storyText').textContent+'|'+$('#storyFoot').textContent+'|'+$('#storyNext').textContent+'|'+(bookPages[bookI].pic||''));armUntil=0;bookNext();}return l;};   // v23.13 옛 책의 책장으로
clear10('seonbi');ok(modal==='story','처음 평정하면 결말 책장');
let L=pages();ok(L.length===5,'공통 4장 + 맺음말 1쪽 (지금 '+L.length+')');
ok(L[0].includes(ENDING.common[0].t)&&L[3].includes(ENDING.common[3].t),'공통 장면 순서');
ok(L[4].includes(ENDING.epi.seonbi)&&/설화록/.test(L[4]),'선비 맺음말과 다시 읽는 곳');ok(L.every(x=>x.endsWith('|end'))&&/책장을 넘긴다/.test(L[0])&&/책을 덮는다/.test(L[4]),'결말의 그림과 단추');
ok(modal==='pick'&&/판의금부사/.test($('#pickTitle').textContent),'결말 뒤 판의금부사 전갈 창(v22.0) (지금 '+modal+')');
ok(meta.ending.seen===true&&meta.ending.epi.includes('seonbi'),'결말 기록 저장');
show(null);clear10('seonbi');ok(modal==='pick','같은 퇴마사로 다시 평정 → 바로 전갈 창');
show(null);clear10('mudang');L=pages();ok(L.length===1&&L[0].includes(ENDING.epi.mudang),'다른 퇴마사 → 맺음말 한 쪽만');
ok(modal==='pick','맺음말 뒤 전갈 창');
// v23.13 「늘」이면 평정할 때마다 결말 네 쪽과 맺음말. 다시 볼 때는 「다시 읽을 수 있다」는 덧글이 없다
meta.set.story='on';show(null);clear10('seonbi');L=pages();ok(L.length===5&&!/설화록/.test(L[4]),'늘: 다시 평정해도 다섯 쪽 (지금 '+L.length+')');ok(modal==='pick'&&/판의금부사/.test($('#pickTitle').textContent),'늘: 결말 뒤 전갈 창');
ok(meta.story['10e']===1,'읽은 쪽에 제10막 뒤가 적힘');
// 「끔」이어도 처음 한 번은 뜬다(과업과 설화록이 걸려 있다)
meta.set.story='off';meta.ending={seen:false,epi:[]};show(null);clear10('seonbi');ok(pages().length===5,'끔: 처음 한 번은 뜸');show(null);clear10('seonbi');ok(modal==='pick','끔: 두 번째는 안 뜸');
// v23.13 고침: 북으로 가지 않은 끝없는 밤 2바퀴째의 제10막에서 가 본 적 없는 2부 결말이 뜨고 과업까지 이루어졌다(v22.0부터)
for(const v of ['once','on']){meta.set.story=v;meta.north={seen:true,clear:0,ending:false};delete meta.stats.northEnding;newGame('seonbi','gilil',0,'normal');show(null);G.loop=1;G.stage=ACT1_END;G.bossDone=true;openTavern();ok(modal==='pick'&&!meta.north.ending&&!meta.stats.northEnding,v+': 1부의 끝없는 밤에서 2부 결말이 뜸 ('+modal+')');}
meta.set.story='once';
// 퇴마 원정·설화 출정에서는 나오지 않음
meta.ending={seen:false,epi:[]};
newGame('jangsu','gilil',0,'normal','rush');ok(typeof rushReward==='function','원정 모드 있음');
meta.tale.frag.jiha=3;taleStart('jiha');step(3);god();G.tale.force=true;for(let a=0;a<3;a++){step(TALE_T+2);killBoss();for(let i=0;i<300&&modal!=='scene';i++)step(1/60,{pick:false});armUntil=0;sceneNext();step(1);}
ok(G.over&&meta.ending.seen===false,'설화 출정 완주로는 결말이 열리지 않음');
// 본편이 아니면 제10막의 자리에서도 결말이 없다
meta.set.story='on';newGame('jangsu','gilil',0,'normal','rush');show(null);G.stage=ACT1_END;openTavern();ok(modal!=='story'&&meta.ending.seen===false,'원정에서 결말이 뜸 ('+modal+')');
console.log(fails.length?'FAIL | '+fails.join(' | '):'PASS ending');
if(fails.length)process.exitCode=1;
