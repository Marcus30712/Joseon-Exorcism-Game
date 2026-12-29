// 설화 시험 공용 도우미 (시험 파일 앞에 붙여 실행). 창이 뜨면 첫 선택지를 고르고 장면은 넘긴다.
meta.set.feel='off'; // v23.18 실제 장면 수로 판의 시간을 세는 시험이라, 순간 멈춤이 없는 「끔」에서 규칙을 잰다. 켠 때의 판이 같은 것은 hit_feel이 본다
let __t=performance.now();last=__t;URL_SEED=20261104;   // v20.2.2 시험 시계를 게임 시계와 맞추고(첫 장면이 불러온 뒤 흐른 실제 시간을 따라잡지 않게) 씨앗을 고정 — CI에서 판이 달라 가끔 실패하던 것
function autoPick(){armUntil=0;
  if(modal==='scene')sceneNext();else if(modal==='story')bookNext(); /* v23.13 막 이야기도 넘긴다 */ else if(modal==='levelup')pickOpt(0);else if(modal==='adv'&&advPick.length)advPick[0]();
  else if(modal==='bless'&&blessPick.length)blessPick[0]();else if(modal==='petpick'&&petPick.length)petPick[0]();else if(modal==='pick'&&pickFns.length)pickFns[0]();
  else if(modal==='chest')$('#chestOk').onclick();else return false;return true;}
function step(sec,{pick=true,until=null}={}){const n=Math.round(sec*60);for(let i=0;i<n;i++){if(until&&until())return true;if(G.over)return false;if(modal){if(pick&&autoPick())continue;if(modal)return false;}__t+=1000/60;frame(__t);}return false;}
function god(){G.P.hp=G.P.maxHp=1e7;G.P.iframe=1e9;}
function killBoss(){if(G.boss)kill(G.boss);}
