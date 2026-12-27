// v23.3 무료 플레이(제1~5막)와 완전판(제6막~): 코드 확인 · 5막에서 멈춤 · 이어 가기 · 원정 · 설화 · 기록 · 과업 안내 · 배경음
{
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
if(typeof fullOn!=='function'){console.log('FAIL trial | fullOn 없음(완전판 코드 기능이 아직 없음)');process.exitCode=1;}
else{
meta.set.story=false;meta.ending={seen:true,epi:Object.keys(CHARS)};
const pTitle=()=>$('#pickTitle').textContent,WRONG='코드가 맞지 않습니다. 다시 확인해 주세요.',STOP='무료 플레이는 여기까지입니다';
// 1. 코드
ok(fullOn(),'시험 틀은 완전판으로 시작(다른 시험이 6막부터도 보게)');
fullLock();ok(!fullOn(),'처음에는 무료 플레이');
ok(/^[0-9a-f]{14}$/.test(FULL_HASH),'코드는 읽을 수 없는 꼴로만 들어 있음');
for(const w of ['','   ','1234','JOSEON','조선퇴마록','조선 진혼록',FULL_HASH,null,undefined])ok(!tryCode(w)&&!fullOn(),'틀린 코드가 통과: '+w);
ok(FULL_HASH!=='a6a76a2d3554ae','어둠 퇴마록의 값이 아님');
const real=FULL_HASH;FULL_HASH=codeHash('TEST-ab12');
ok(!tryCode('TEST-AB13'),'한 글자 다른 코드');
ok(tryCode('  test ab12 ')&&fullOn(),'대소문자·빈칸·줄표는 가리지 않음');
ok(localStorage.getItem(FULL_KEY)===FULL_HASH,'이 기기에 저장');
ok(!JSON.stringify(meta).includes(FULL_HASH),'저장 코드(진행)에는 섞이지 않음');
FULL_LOADED=undefined;ok(fullOn(),'다시 켜도 완전판');
localStorage.setItem(FULL_KEY,'1');FULL_LOADED=undefined;ok(!fullOn(),'저장 칸에 아무 값이나 넣으면 열리지 않음');
if(process.env.FULL_CODE){FULL_HASH=real;fullLock();ok(tryCode(process.env.FULL_CODE),'진짜 코드');FULL_HASH=codeHash('TEST-ab12');}
{fullLock();LAB=true;ok(!fullOn(),'주소에 ?combo(조합 시험장)를 붙여도 코드 없이 열리지 않음');LAB=false;}
ok(TRIAL_END===4,'무료는 제5막까지 '+TRIAL_END);
// 2. 무료 본편: 5막을 깨면 멈춘다
const clear=(st,mode='normal')=>{newGame('seonbi',null,0,'normal',mode,7);G.queue.length=0;show(null);G.stage=st;G.bossDone=true;G.clearT=undefined;G.kills=321;G.coins=77;G.P.lvl=33;if(mode==='rush')rushNext();else openTavern();};
fullLock();
for(let s=0;s<TRIAL_END;s++){clear(s);ok(modal==='tavern',(s+1)+'막 뒤는 주막 (지금 '+modal+')');}
clear(TRIAL_END);ok(modal==='pick'&&pTitle()===STOP,'5막 뒤 무료 끝 창 ('+modal+' '+pTitle()+')');
ok(pickFns.length===2,'고를 것 둘');ok(/제6막/.test($('#pickLede').textContent),'이어질 막 안내 '+$('#pickLede').textContent);
// 2-1. 코드를 넣고 이어 간다
pickFns[0]();ok(modal==='code','코드 창');
$('#codeIn2').value='nope';$('#codeGo2').onclick();ok(modal==='code'&&!fullOn()&&$('#codeMsg2').textContent===WRONG,'틀리면 그 창에 남음');
$('#codeBack').onclick();ok(modal==='pick'&&pTitle()===STOP,'돌아가기');
pickFns[0]();ok($('#codeMsg2').textContent==='','다시 열면 앞의 「틀림」 안내가 없음');$('#codeIn2').value='test-ab12';$('#codeGo2').onclick();
ok(fullOn()&&modal==='tavern','맞으면 주막으로 (지금 '+modal+')');ok(G.stage===TRIAL_END&&G.P.lvl===33&&G.kills===321&&G.coins===77&&!G.over,'하던 출정 그대로');
nextStage();ok(G.stage===5&&G.P.lvl===33,'제6막으로');
clear(TRIAL_END);ok(modal==='tavern','완전판은 5막 뒤에도 주막');
clear(ACT1_END);ok(modal!=='tavern'&&!(modal==='pick'&&pTitle()===STOP),'완전판은 10막 뒤 북으로·끝없는 밤 ('+modal+' '+pTitle()+')');
// 2-2. 여기서 마친다
fullLock();clear(TRIAL_END);const c0=meta.coins,cl=meta.stats.clears||0,cm0=meta.curseMax,runs0=meta.hub.runs;pickFns[1]();
ok(G.over&&modal==='over','마치면 결과 창');ok(meta.coins>c0+77,'엽전을 받음 '+c0+' → '+meta.coins);ok(meta.hub.runs===runs0+1,'출정 한 번으로 셈');
ok((meta.stats.clears||0)===cl&&meta.curseMax===cm0,'10막 평정으로 세지 않음');
ok($('#overTitle').textContent==='다섯 막을 끝까지 버텼다','결과 제목 '+$('#overTitle').textContent);
ok(meta.arch.runs[0].tr===1&&runLine(meta.arch.runs[0]).res==='무료 완주 · 제5막','기록관 '+runLine(meta.arch.runs[0]).res);
ok(!/실려 왔/.test(npcReact('jumo')||'실려 왔'),'주모가 실려 왔다고 하지 않음 '+npcReact('jumo'));
ok(!!npcReact('jeonwoochi')&&!/나쁘지 않아/.test(npcReact('jeonwoochi')),'전우치도 쓰러졌다고 하지 않음 '+npcReact('jeonwoochi'));
ok(meta.best&&!meta.best.win,'최고 기록은 완주가 아님');
// 2-3. 5막에서 그냥 쓰러지면 예전 그대로
{newGame('seonbi',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=4;G.kills=50;endGame(false);
 ok(/에서 쓰러졌다$/.test($('#overTitle').textContent)&&!meta.arch.runs[0].tr,'쓰러진 판은 무료 완주가 아님 '+$('#overTitle').textContent);}
// 3. 원정: 다섯 번째까지
clear(3,'rush');ok(G.stage===4&&modal==='pick'&&pTitle()!==STOP,'네 번째 뒤 다섯 번째 '+pTitle());
ok(/5 \/ 5/.test($('#pickEye').textContent),'무료 원정은 5번 '+$('#pickEye').textContent);
{let far=0;const real2=openPick;let got=[];openPick=(a,b,c,d)=>{got=d;return real2(a,b,c,d);};
 for(let i=0;i<40;i++){newGame('seonbi',null,0,'normal','rush',100+i);G.queue.length=0;show(null);G.stage=TRIAL_END;rushRound();const late=new Set(STAGES.slice(TRIAL_END+1).flatMap(S=>[EN[S.boss].n,EN[S.mid].n]));for(const s of STAGES.slice(0,TRIAL_END+1)){late.delete(EN[s.boss].n);late.delete(EN[s.mid].n);}if(got.some(o=>late.has(o.name)))far++;}
 openPick=real2;ok(got.length===3&&far===0,'다섯 번째 원정에 6막 뒤의 보스가 나오지 않음 ('+far+'/40, 고를 것 '+got.length+')');}
{newGame('seonbi',null,0,'normal','rush',7);G.queue.length=0;show(null);G.stage=1;ok(/2 \/ 5/.test(statHTML()),'상태창 원정 수');hud();ok(/2\/5/.test($('#clock').textContent),'상단 원정 수 '+$('#clock').textContent);}
clear(TRIAL_END,'rush');ok(modal==='pick'&&pTitle()===STOP,'다섯 번째 뒤 무료 끝 창');ok(/여섯 번째/.test($('#pickLede').textContent),'이어질 원정 안내 '+$('#pickLede').textContent);
const rb=meta.stats.rushClear||0,rb2=meta.stats.rushBest||0;pickFns[1]();ok(G.over&&(meta.stats.rushClear||0)===rb&&(meta.stats.rushBest||0)===rb2,'원정 완주로 세지 않음');
ok($('#overTitle').textContent==='무료 원정을 모두 마쳤다'&&runLine(meta.arch.runs[0]).res==='무료 원정 완주','원정 기록 '+$('#overTitle').textContent+' · '+runLine(meta.arch.runs[0]).res);
clear(TRIAL_END,'rush');pickFns[0]();$('#codeIn2').value='test-ab12';$('#codeGo2').onclick();ok(G.stage===5&&modal==='pick'&&/6번째/.test(pTitle())&&/6 \/ 10/.test($('#pickEye').textContent),'코드를 넣으면 여섯 번째로 '+pTitle()+' '+$('#pickEye').textContent);
// 4. 설화 출정: 『전우치전』만 무료, 이미 연 설화도 코드가 필요
{const f0=JSON.stringify(meta.tale);meta.tale.frag={woochi:3,jiha:3,bari:3};meta.tale.done={bari:{best:221,n:1}};
 fullLock();let c=Object.fromEntries(taleCards().map(x=>[x.id,x]));
 ok(c.woochi.state==='open','전우치전은 무료 '+c.woochi.state);
 for(const id of ['jiha','bari'])ok(c[id].state==='lock'&&/완전판 코드/.test(c[id].sub)&&c[id].name===TALES[id].n,id+'는 코드가 필요 '+JSON.stringify(c[id]));
 meta.tale.frag.jiha=1;c=Object.fromEntries(taleCards().map(x=>[x.id,x]));ok(c.jiha.name==='???'&&/완전판/.test(c.jiha.sub),'조각이 모자란 설화도 완전판이라고 알림 '+c.jiha.sub);meta.tale.frag.jiha=3;
 selChar='seonbi';prep.mode='tale';prep.tale='bari';renderPrep();ok(prep.tale==='woochi','잠긴 설화를 골라 둔 것은 전우치전으로 '+prep.tale);
 G=null;prep.tale='bari';begin();ok(!G,'잠긴 설화는 출정하지 않음');
 ok(tryCode('testab12'),'코드');c=Object.fromEntries(taleCards().map(x=>[x.id,x]));ok(c.jiha.state==='open'&&c.bari.state==='done','완전판은 셋 다 '+c.jiha.state+' '+c.bari.state);
 meta.tale=JSON.parse(f0);prep.mode='normal';prep.tale=null;}
// 5. 출정 준비: 무료인 동안만 어디까지인지 한 줄
{selChar='seonbi';for(const [m,w] of [['normal',/제5막까지/],['rush',/다섯 번째까지/],['tale',/전우치전/]]){prep.mode=m;
  const c=()=>prepList('mode').find(x=>x.id==='mode-'+m);fullLock();renderPrep();ok(/무료 플레이/.test(c().note)&&w.test(c().note)&&$('#modeList').innerHTML.includes(c().note),'출정 방식 안내('+m+') '+c().note);
  tryCode('testab12');renderPrep();ok(c().d===MODES[m].d&&c().note===''&&!/무료 플레이/.test($('#modeList').innerHTML),'완전판이면 안내 없음('+m+')');}
 prep.mode='normal';}
// 6. 시작 화면
fullLock();show('title');renderTitle();ok(!$('#codeBox').hidden&&$('#fullBox').hidden,'무료 칸');
$('#codeIn').value='zzz';$('#codeGo').onclick();ok($('#codeMsg').textContent===WRONG&&!fullOn(),'시작 화면에서 틀림');
$('#codeIn').value='TESTAB12';$('#codeGo').onclick();ok($('#codeBox').hidden&&!$('#fullBox').hidden&&$('#codeMsg').textContent==='','완전판 칸');
// 7. 자판: 코드를 치는 동안 게임이 글쇠를 먹지 않음
fullLock();clear(TRIAL_END);armUntil=0;__keydown({key:'2',code:'Digit2',target:{tagName:'INPUT',className:'codein'}});ok(!G.over&&modal==='pick','입력란에서 누른 숫자가 창을 고르지 않음');
{let pd=0;for(const f of __ev.keydown)f({key:' ',code:'Space',repeat:false,target:{tagName:'INPUT',className:'codein'},preventDefault(){pd++;}});ok(pd===0,'입력란의 빈칸을 막지 않음');}
// 8. 가까운 과업: 무료로는 이룰 수 없는 과업을 권하지 않음
{const d0=meta.done,s0=meta.stats;meta.done=TASKS.filter(t=>!['s8','clear','j_c_seonbi','loop1','rush10','b_bul','elite2_all','n_enter','curse5','h_one','t_ending','k100','pot30'].includes(t.id)).map(t=>t.id);meta.stats={...s0,maxStage:5,elite2Kinds:5,kills:3,pots:2};
 const ids=()=>nextGoals(99).map(g=>g.t.id).sort().join();
 fullLock();ok(ids()==='k100,pot30','무료일 때 가까운 과업 '+ids());
 tryCode('testab12');ok(nextGoals(99).length===13,'완전판은 모두 '+ids());meta.done=d0;meta.stats=s0;}
{const need=TASKS.filter(needFull).map(t=>t.id);ok(['s8','clear','curse5','curse10','loop1','loop3','rush10','b_saja','b_bul','elite2_all','dogam58','dogam95','t_ending','h_one','h_three','h_all','n_enter','n_kaesong','n_clear','n_ending','n_loop','n_clear3',...Object.keys(CHARS).map(c=>'j_c_'+c)].every(i=>need.includes(i)),'6막부터 이룰 수 있는 과업 목록 '+need);
 ok(!need.some(i=>/^(k|s2|s3|s5|c_|b_dok|b_fox|b_imugi|dogam30|rush1$|t_tale1|t_frag1|quest|dk|evo|lv30)/.test(i)),'무료로 되는 과업은 빼지 않음 '+need);
 ok(TASKS.filter(t=>t.rw.unlock&&/^char:/.test(t.rw.unlock)).every(t=>!needFull(t)),'퇴마사 일곱은 모두 무료로 열 수 있음');}
// 9. 배경음: 무료일 때 6막 곡을 미리 받지 않음
newGame('seonbi',null,0,'normal','normal',7);
ok(bgmAhead('s05',false)==='b05'&&bgmAhead('b04',false)==='s05','무료 구간의 다음 곡');ok(bgmAhead('b05',false)===null,'5막 보스 뒤 곡은 받지 않음');ok(bgmAhead('b05',true)==='s06'&&bgmAhead('b10',true)==='s01','완전판은 그대로 '+bgmAhead('b10',true));G.north=true;ok(bgmAhead('b10',true)==='s11','북으로 간 판');
FULL_HASH=real;tryCode('x');
console.log(fails.length?'FAIL trial | '+fails.join(' | '):'PASS trial');if(fails.length)process.exitCode=1;
}
}
