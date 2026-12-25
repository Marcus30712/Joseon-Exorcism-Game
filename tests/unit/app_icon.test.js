// v23.2.1 홈 화면 앱 아이콘: 그림 네 장이 도구가 그린 것 그대로이고, 아이폰·안드로이드가 제 크기의 새 그림을 받는다
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
{
const {spawnSync}=require('child_process');
/* PNG 머리글: 크기와 색 방식(2 = 투명 없음). 아이폰은 투명한 자리를 검게 칠한다 */
const png=f=>{const b=fs.readFileSync(f);return {ok:b.toString('latin1',1,4)==='PNG',w:b.readUInt32BE(16),h:b.readUInt32BE(20),mode:b[25]};};
const file=u=>u.split('?')[0].replace('./',''),ver=u=>(u.split('?v=')[1]||'');
const M=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8')),sw=fs.readFileSync('sw.js','utf8');
const apple=[...html.matchAll(/<link rel="apple-touch-icon"(?: sizes="(\d+)x\d+")? href="([^"]+)">/g)].map(m=>({size:+m[1]||180,src:m[2]}));
const all=[...apple,...M.icons.map(i=>({size:+i.sizes.split('x')[0],src:i.src,purpose:i.purpose}))];
// 아이폰: 60pt 화면은 180, 64pt 화면(요즘 큰 아이폰)은 192를 쓴다. 180만 있으면 늘려서 흐려진다
ok(apple.map(a=>a.size).join()==='180,192','아이폰용 아이콘 180·192 두 크기: '+JSON.stringify(apple));
ok(M.icons.map(i=>i.sizes+' '+i.purpose).join()==='192x192 any,512x512 any,512x512 maskable','manifest의 아이콘 세 가지');
for(const a of all){const p=png(file(a.src));ok(p.ok&&p.w===a.size&&p.h===a.size&&p.mode===2,`${a.src}: ${a.size}칸, 투명한 자리 없음 (${JSON.stringify(p)})`);
 ok(sw.includes(`'./${a.src}'`),`${a.src} 오프라인 저장 목록에 같은 주소로`);}
// 그림이 바뀌면 주소도 바뀌어야 안드로이드가 새 그림을 받아 간다
ok(new Set(all.map(a=>ver(a.src))).size===1&&ver(all[0].src),'아이콘 주소의 v 번호가 모두 같음: '+all.map(a=>a.src).join(' '));
const r=['python3','python'].map(p=>spawnSync(p,['tools/app_icon.py','--check'],{encoding:'utf8'})).find(q=>!q.error&&q.status!==9009);
ok(r&&r.status===0,'그림 네 장이 tools/app_icon.py가 그린 것과 같음: '+(r?(r.stdout+r.stderr).trim().slice(-200):'파이썬 없음'));
}
if(fails.length){console.log('FAIL app_icon\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS app_icon');
