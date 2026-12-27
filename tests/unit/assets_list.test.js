// v20.8 에셋 도감 목록(tools/assets_list.js): 게임 표의 모든 그림이 빠짐없이 한 번씩, 이름이 있고, 그릴 수 있음
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
let src='';try{src=require('fs').readFileSync(require('path').join(process.cwd(),'tools/assets_list.js'),'utf8');}catch(e){}
ok(src,'tools/assets_list.js 있음');
if(src)eval(src);
{
const L=typeof assetList==='function'?assetList():[];
const cnt=k=>L.filter(a=>a.kind===k).length;
const tiers=Object.values(CHARS).reduce((n,C)=>n+1+C.branches.reduce((m,B)=>m+B.tiers.length,0),0);
const forms=Object.values(BOSS).reduce((n,D)=>n+(D.p2?1:0)+(D.p3?1:0)+(D.m2?1:0),0); // v23.2 막 보스의 두 번째·세 번째 모습, v23.5 중간 보스의 두 번째 모습
const want={char:tiers,enemy:Object.keys(EN).length,form:forms,npc:Object.keys(NPCS).length+1,wander:Object.keys(GNPC).length,sky:Object.keys(SKY).length,
 pet:Object.keys(PSPR).length*4,ally:6, // v23.12 본부 사람에 판의금부사, 펫은 레벨 1·4·6·8의 네 모습, 부르는 사람 다섯과 장돌림 수레
 skill:Object.values(WD).filter(d=>d.type==='c').length,passive:Object.keys(PD).length,task:TASKS.length,seal:Object.keys(SEALS).length,
 temper:Object.keys(TEMPER).length,variant:Object.keys(VARIANTS).length,bless:Object.keys(BLESS).length,call:Object.keys(CALL).length,
 duo:Object.keys(DUO).length,path:Object.keys(PATHS).length,gift:Object.keys(GIFTS).length,dkb:Object.keys(DKB).length,ks:Object.keys(KS).length,
 ult:Object.keys(ULT).length,anom:ANOM.length,grade:GRADES.length,ground:STAGES.length,shield:6,prop:Object.keys(PROP).length,
 scene:SC_SCENE.flat().length,ruin:SC_RUIN.flat().length, // v23.8 막마다의 장면 90 · 무너진 토막 45
 title:4+Object.keys(MENU_ART).length, // v23.9 시작 화면: 한양의 밤 둘 · 달 · 초롱과 그림 단추의 도트
 prep:Object.keys(PREP_ART).length, // v23.10 출정 준비의 칸 그림
 story:Object.keys(STORY_PIC).length}; // v23.13 막 앞뒤의 이야기 삽화
for(const k in want)ok(cnt(k)===want[k],`종류 ${k}: ${cnt(k)}장 = 표 ${want[k]}`);
ok(cnt('weapon')===Object.keys(WD).filter(id=>WD[id].type!=='c').length,'무기: 직업 기술이 아닌 무기 전부 '+cnt('weapon'));
const keys=L.map(a=>a.kind+':'+a.id),dup=keys.filter((k,i)=>keys.indexOf(k)!==i);ok(dup.length===0,'종류+id 겹침 없음 '+dup.slice(0,5));
const rd=L.filter(a=>a.readme).map(a=>a.readme),rdup=rd.filter((k,i)=>rd.indexOf(k)!==i);ok(rdup.length===0,'README 이름 겹침 없음 '+rdup.slice(0,5));
const noname=L.filter(a=>!a.name||a.name==='undefined'||/undefined/.test(a.name));ok(noname.length===0,'이름 빈 것 없음 '+noname.slice(0,5).map(a=>a.kind+':'+a.id));
for(const k of ['scene','ruin']){const N=L.filter(a=>a.kind===k).map(a=>a.name),S=k==='scene'?SC_SCENE:SC_RUIN;ok(new Set(N).size>=N.length-2&&N.every(n=>/^[가-힣 『』·]+$/.test(n)),k+' 이름이 겹치거나 한글이 아님 '+N.filter((n,i)=>N.indexOf(n)!==i||!/^[가-힣 『』·]+$/.test(n)).slice(0,6));ok(S.every((A,i)=>A.every(s=>L.some(a=>a.kind===k&&a.id===s.id&&a.used==='제'+(i+1)+'막'))),k+' 막마다 모두');}
// v23.12 스물둘의 그림이 모두 도감에 있음(전우치의 분신과 도술 그림자는 요괴 쪽)
{const N=new Set(['cart','jumo','daejang','halmeom','seonghwang','jeonwoochi','pangeumbu',...Object.keys(ALLY_ART)]),got=new Set(L.filter(a=>a.draw.ally).map(a=>a.draw.ally));ok([...N].every(k=>got.has(k)),'도감에 없는 조력자 '+[...N].filter(k=>!got.has(k)));ok(L.filter(a=>a.draw.ally).every(a=>assetCanvas(a,false)===allyPic(a.draw.ally,0).raw.n),'조력자 그림이 게임과 다름');}
// v23.13 이야기의 삽화: 서른두 장 모두 막의 이름이 붙고 160×176칸
{const S=L.filter(a=>a.kind==='story');ok(S.length===32&&new Set(S.map(a=>a.name)).size===32&&S.every(a=>{const c=assetCanvas(a,false);return c&&c.width===160&&c.height===176;}),'이야기 삽화 '+S.length);ok(S.some(a=>a.id==='1s'&&a.used==='제1막 한양 저잣거리')&&S.some(a=>a.id==='north'),'삽화의 막');}
// 그리기: 도트는 캔버스, 아이콘·휘장은 그림 주소, 도장은 글자와 색
let bad=[];for(const a of L){const d=a.draw;
 if(d.t==='seal'){const c=assetCanvas(a,false);if(!d.g||!d.bg||!c||c.width!==32)bad.push(a.kind+':'+a.id+' 도장');}
 else if(d.t==='url'){if(!assetURL(a))bad.push(a.kind+':'+a.id+' 주소');}
 else if(d.t==='spr'||d.t==='ground'||d.t==='scene'||d.t==='title'||d.t==='prep'||d.t==='story'){for(const r of a.refine?[false,true]:[false]){const c=assetCanvas(a,r);if(!c||!(c.width>0&&c.height>0))bad.push(a.kind+':'+a.id+(r?' 다듬기':''));}}}
ok(bad.length===0,'그릴 수 없는 것 '+bad.length+': '+bad.slice(0,8).join(', '));
ok(L.length>400,'전체 '+L.length+'장(400 넘음)');
}
if(fails.length){console.log('FAIL assets_list\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS assets_list');
