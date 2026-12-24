// v23.1 장판·경고의 그림은 보이기만 한다: 매 장면 그린 판과 한 번도 그리지 않은 판이 똑같다(같은 씨앗·같은 조작)
{
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};meta.set.story=false;const META0=JSON.stringify(meta);
const pick=()=>{if(modal==='levelup')return pickOpt(0),1;for(const [m,f] of [['adv',()=>advPick[0]],['bless',()=>blessPick[0]],['petpick',()=>petPick[0]],['pick',()=>pickFns[0]],['chest',()=>$('#chestOk').onclick],['tavern',()=>$('#tavGo').onclick],['scene',()=>sceneNext]])if(modal===m&&f())return f()(),1;return 0;};
let drew=0,zones=0,warns=0;
const run=(c,st,draw)=>{meta=JSON.parse(META0);const pn=performance.now;let wall=0;performance.now=()=>(wall+=.4);try{
 newGame(c,null,0,'normal','normal',777+st);show(null);const P=G.P;for(let t=0;t<5;t++){P.branch=st%2;P.lvl=(t+1)*10;grantTier(st%2);}G.queue.length=0;show(null);for(const id of ['yaktang','tuho'])if(!G.weapons.some(w=>w.id===id))addWeapon(id);G.stage=st;const S=STAGES[st];spawnBoss(S.boss,false);
 const e2=spawnEnemy(S.elite2,P.x+60,P.y+20);if(e2)e2.elite=true;
 for(let i=0;i<20*60;i++){if(modal){if(!pick())break;continue;}keys.KeyD=Math.sin(i/40)>.3;keys.KeyA=Math.sin(i/40)<-.3;keys.KeyS=Math.cos(i/55)>.3;keys.KeyW=Math.cos(i/55)<-.3;P.hp=P.maxHp;for(const e of G.enemies)if(e.boss||e.elite)e.hp=Math.max(e.hp,e.maxHp*.45);
  update(1/60);if(draw&&i%2){render();drew++;zones+=G.zones.length+G.ezones.length;warns+=G.warns.length;}}
 return JSON.stringify([G.time.toFixed(5),G.kills,G.coins,P.hp,P.x,P.y,P.lvl,P.xp,G.weapons.map(w=>[w.id,w.lv,w.t]),G.enemies.map(e=>[e.kind,e.x,e.y,e.hp]),G.projs.length,G.zones.map(z=>[z.x,z.y,z.r,z.life]),G.ezones.length,G.warns.map(w=>[w.x,w.y,w.t]),rand(),rand()]);}finally{performance.now=pn;for(const k of ['KeyD','KeyA','KeyS','KeyW'])keys[k]=false;}};
Object.keys(CHARS).forEach((c,i)=>{for(const st of [i,i+7]){const a=run(c,st,true),d=run(c,st,false);ok(a===d,`${c} ${st+1}막: 그린 판과 안 그린 판이 다름`);}});
ok(drew>5000&&zones>drew&&warns>drew*.3,`그린 장면 ${drew} · 장판 ${zones} · 경고 ${warns}`);
for(const f of ['13d_zone_looks.js','13e_zone_foes.js']){const s=fs.readFileSync('src/js/'+f,'utf8'),m=s.match(/\bv?(rand|rnd)\(|Math\.random|performance\.now|Date\.now/g);ok(!m,f+'에 난수나 시계: '+m);}
if(fails.length){console.log('FAIL zone_same\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS zone_same');
}
