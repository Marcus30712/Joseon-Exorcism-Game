// 본부 샛길 주인(v17.5): 이름 「패랭이 도깨비」, 그림은 샛길 길잡이 도깨비(GNPC.dokkaebi, 뿔 없음)와 같다
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
ok(NPCS.dokkaebi.n==='패랭이 도깨비','이름 ('+NPCS.dokkaebi.n+')');
ok(npcArt('dokkaebi',0)===GNPC.dokkaebi&&npcArt('dokkaebi',1)===allyPic('dokkaebiG',1),'본부 그림이 길잡이 도깨비 도트');
for(const id in NPCS)ok(npcPic(id).includes('class="npcpic"')&&npcPic(id).includes('width:'+npcArt(id,0).n.width*2+'px'),'본부 카드 그림(v23.12 두 장면) '+id);
const all=JSON.stringify(NPCS,(k,v)=>typeof v==='function'?String(v):v);ok(!all.includes('외뿔'),'식구 글에 「외뿔」이 남지 않음');
if(fails.length){console.log('FAIL hub_dokkaebi\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS hub_dokkaebi');
