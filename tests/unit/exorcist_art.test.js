// v23.0 퇴마사 새 모습: 직업마다 다른 몸, 차림 91가지가 모두 다른 그림, 큰 그림(26×28)과 싸움터 그림(21×23, 양옆 한 칸 여유)
// 설계 docs/superpowers/specs/2026-12-24-exorcist-redesign-design.md
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
if(typeof exGrid!=='function'||typeof exFrames!=='function')ok(false,'exGrid·exFrames 없음');else{
 const ink=r=>r.join('').replace(/\./g,'').length,lay=r=>r.map(s=>s.replace(/[^.]/g,'#')).join('|');
 const looks=[];for(const cid in CHARS){const C=CHARS[cid];looks.push([cid,C.name+' 처음',C.look,-1,0]);C.branches.forEach((B,bi)=>B.tiers.forEach((T,ti)=>looks.push([cid,C.name+'·'+T.name,T.look,bi,ti+1])));}
 ok(looks.length===91,'차림 91가지 ('+looks.length+')');
 // 1. 이름표 · 크기 · 서로 다름
 const seen=new Map(),seenS=new Map();
 for(const [cid,n,L,bi,ti] of looks){
  ok(L.b===cid&&L.br===bi&&L.n===ti,n+' 이름표 '+[L.b,L.br,L.n]);
  const g=charGrid(L),F=heroGrids(L),S=exFrames(L,true);
  ok(g.length===28&&g.every(r=>r.length===26),n+' 큰 그림 '+g[0].length+'×'+g.length);
  ok(S.stand.length===23&&S.stand.every(r=>r.length===23),n+' 싸움터 그림 '+S.stand[0].length+'×'+S.stand.length);
  ok(ink(g)>200,n+' 칠한 칸 '+ink(g));
  for(const [m,k,w] of [[seen,g.join('|'),'큰'],[seenS,S.stand.join('|'),'싸움터']]){ok(!m.has(k),`${n} = ${m.get(k)} (${w} 그림이 같음)`);m.set(k,n);}
  // 2. 걷기·숨쉬기·기울기
  for(const [w,A] of [['큰',F],['싸움터',S]]){
   ok(A.walk.length===4&&new Set(A.walk.map(f=>f.join('|'))).size>=3,`${n} ${w} 걷기 그림이 서로 같음`);
   ok(['breathe','leanF','leanB'].every(q=>A[q].join('|')!==A.stand.join('|')),`${n} ${w} 숨쉬기·기울기`);
   for(const f of [...A.walk,A.leanF,A.leanB,A.breathe])ok(Math.abs(ink(f)-ink(A.stand))<ink(A.stand)*0.1,`${n} ${w} 움직일 때 칸이 사라짐 ${ink(f)}/${ink(A.stand)}`);
  }
 }
 // 기울 때 윗몸이 한 칸 옮겨 가도 모자 끝·물건 끝이 잘리지 않음(양옆 여유 한 칸을 씀). 다리가 없는 윗줄은 기울지 않은 그림을 그대로 한 칸 옮긴 것과 같아야 함
 for(const [,n,L] of looks)for(const [w,sm,rows] of [['큰',false,21],['싸움터',true,16]]){const S=exFrames(L,sm);
  for(const [k,sw,put] of [['leanF',-1,r=>'..'+r],['leanB',1,r=>r+'..']]){const A=exGrid(L,0,sw,0,0,0,sm);let cut=0;for(let y=0;y<rows;y++){const a=put(A[y]),c=S[k][y];for(let x=0;x<a.length;x++)if(a[x]!==(c[x]||'.'))cut++;}ok(cut===0,`${n} ${w} 그림이 ${k==='leanF'?'앞으로':'뒤로'} 기울 때 ${cut}칸이 다름`);}}
 // 3. 처음 차림 일곱의 윤곽이 서로 닮지 않음(겹치는 칸 / 합친 칸)
 {const sil=looks.filter(q=>q[4]===0).map(([,n,L])=>[n,lay(charGrid(L))]);
  for(let a=0;a<sil.length;a++)for(let c=a+1;c<sil.length;c++){let x=0,u=0;for(let i=0;i<sil[a][1].length;i++){const p=sil[a][1][i]==='#',q=sil[c][1][i]==='#';x+=p&&q;u+=p||q;}ok(x/u<0.8,`${sil[a][0]}·${sil[c][0]} 윤곽이 닮음 ${(x/u).toFixed(2)}`);}}
 // 4. 그림 밖으로 나간 붓질이 없음(잘린 모자·칼끝)
 {const d0=PX.prototype.d;let out=0;PX.prototype.d=function(x,y,c){const X=Math.round(x),Y=Math.round(y);if(X<0||Y<0||X>=this.w||Y>=this.h)out++;return d0.call(this,x,y,c);};
  for(const [,n,L] of looks)for(const small of [false,true]){out=0;exGrid(L,0,0,0,0,0,small);ok(out===0,`${n} ${small?'싸움터':'큰'} 그림이 잘림 ${out}칸`);}
  PX.prototype.d=d0;}
 // 5. 차림 표의 모자·물건이 모두 새로 그려져 있고, 표에 없는 이름이 와도 그려짐
 for(const [,n,L] of looks){ok(EX_HAT[L.hat],n+' 모자 그림 없음 '+L.hat);ok(!L.item||EX_ITEM[L.item],n+' 물건 그림 없음 '+L.item);}
 {let er='';try{for(const cid in CHARS)ok(ink(exGrid({b:cid,br:9,n:9,hat:'없는모자',item:'없는물건',A:'#445566'}))>150,cid+' 모르는 차림');}catch(e){er=e.message;}ok(!er,'모르는 차림에서 터짐 '+er);}
 // 6. 설화에서 얻는 옷 빛깔이 새 그림에 나타나고 윤곽은 같음
 for(const id of TALE_IDS){const T=TALES[id],L=CHARS[T.cid].look,N=skinLook(L,T.skin.A),a=charGrid(L),c=charGrid(N);let d=0;a.forEach((r,y)=>[...r].forEach((q,x)=>{if(q!==c[y][x])d++;}));ok(d>30,`${T.skin.n} 빛깔이 안 보임 (${d}칸)`);ok(lay(a)===lay(c),T.skin.n+' 윤곽이 바뀜');}
 // 7. 퇴마사는 「검은 요괴용 밝은 테두리」(v18.6.1)를 쓰지 않음 — 동작에 따라 켜졌다 꺼졌다 하지 않게
 {const src=new Uint8ClampedArray(6*6*4);for(let y=1;y<5;y++)for(let x=1;x<5;x++)src.set([12,10,16,255],(y*6+x)*4);
  const rim=o=>{let n=0;for(let i=0;i<o.data.length;i+=4)if(o.data[i]===REFINE_RIM[0]&&o.data[i+1]===REFINE_RIM[1]&&o.data[i+2]===REFINE_RIM[2]&&o.data[i+3])n++;return n;};
  ok(rim(refinePix(src,6,6))>0,'검은 요괴 테두리는 그대로');ok(rim(refinePix(src,6,6,false))===0,'테두리를 끄면 없음');
  const seenRim=[],r0=refineCanvas;refineCanvas=(c,rim)=>{seenRim.push(rim);return r0(c,rim);};const mk0=k=>{seenRim.length=0;k().n;return seenRim.slice();};
  const D=CHARS.seonbi.branches[1].tiers[2].look;delete charCache[JSON.stringify(D)];delete heroCache[JSON.stringify(D)];
  ok(mk0(()=>charSpr(D)).every(v=>v===false)&&mk0(()=>heroFrames(D).stand).every(v=>v===false),'퇴마사 그림은 테두리를 끈 채 다듬음');refineCanvas=r0;}
 // 8. 예전 틀을 쓰는 사람(본부 식구·전우치 분신·신)은 그대로 12×13
 for(const L of [lk('gat','#4a5a7a',{T:'#e0b048',item:'fan'}),lk('samo','#a8322a',{item:'book'})]){/* v23.12 본부·전갈·신령이 새 그림이 되어 예전 틀을 쓰는 이는 없다. 틀 자체는 그대로 둔다 */const g=charGrid(L);ok(!L.b&&g.length===13&&g[0].length===12,'예전 틀이 바뀜 '+L.hat+' '+g[0].length+'×'+g.length);}
 // 9. 싸움터: 크기 설정 「2배」에서 1.5배까지 · 맞는 범위는 그대로 · 둘레 상자·고리·말풍선이 새 키(23칸)에 맞음
 if(typeof heroK!=='function'||typeof heroU!=='function')ok(false,'heroK·heroU 없음');else{
  const setEnt=v=>{meta.set.ent=v;entOff=false;resize();};
  for(const [v,k] of [[1,1],[2,1.5]]){
   setEnt(v);newGame('seonbi','gilil',0,'normal','normal');G.queue.length=0;show(null);G.enemies.length=0;const P=G.P,at=`크기 설정 ${v}: `;render();
   ok(heroK()===k&&Math.abs(heroU()-k*1.45)<1e-9,at+'heroK '+heroK()+' heroU '+heroU());
   ok(P.r===5,at+'맞는 범위 '+P.r);
   const hb=heroBox();ok(P.y-hb.y0>=23*k&&P.y-hb.y0<=23*k+4&&hb.x1-hb.x0>=23*k&&hb.x1-hb.x0<=23*k+4,at+'둘레 상자 '+(hb.x1-hb.x0)+'×'+(P.y-hb.y0));
   // 보호막·호신·기운 고리는 머리까지 감싸고, 6차 발밑 고리는 몸 폭보다 넓다
   const el=[],e0=b.ellipse;b.ellipse=function(...a){el.push(a);return e0.apply(this,a);};
   const rings=set=>{el.length=0;render();const was=new Set(el.map(a=>a.slice(0,4).map(q=>q.toFixed(1)).join()));set();el.length=0;render();return el.filter(a=>Math.abs(a[0]-P.x)<1&&!was.has(a.slice(0,4).map(q=>q.toFixed(1)).join()));};
   G.time=10;const tall=(n,set)=>{const r=rings(set)[0];ok(r&&r[1]-r[3]<=P.y-23*k&&r[2]>=11.5*k,at+n+' 고리가 몸을 감싸지 못함 '+(r&&r.slice(0,4).map(q=>+q.toFixed(1))));};
   tall('보호막',()=>{P.shieldCd=5;P.shieldT=0;});tall('전우치 기운',()=>{G.jwBuff=3;});tall('차림의 기운',()=>{P.tier=5;P.branch=0;});
   tall('펫 보호',()=>{G.pet={type:Object.keys(PSPR)[0],x:P.x+200,y:P.y,ph:0,lv:1,cdA:9,cdH:9,cdU:9};G.petGuard=3;});
   {const r=rings(()=>{P.tier=6;}).find(a=>a[3]<=6*k);ok(r&&r[2]>=11.5*k,at+'6차 발밑 고리 '+(r&&r[2]));}
   b.ellipse=e0;
   // 말풍선이 어디서 와도 퇴마사 그림을 덮지 않음
   const kk=S*DPR,X=(P.x-RCX)*kk,Y=(P.y-RCY)*kk;let hit=0;
   for(let dx=-60;dx<=60;dx+=3)for(let dy=-4;dy<=44;dy+=2){BUBQ.length=0;EDGEQ.length=0;BUBQ.push({x:P.x-RCX+dx,y:P.y-RCY-dy,txt:'시험',col:'#fff',a:1});drawGuideUI();
    const q=GUIR.find(r=>r.t==='b');if(!q||(q.x<X+11.5*k*kk&&q.x+q.w>X-11.5*k*kk&&q.y<Y&&q.y+q.h>Y-23*k*kk))hit++;}
   BUBQ.length=0;ok(hit===0,at+'말풍선이 퇴마사를 덮음 '+hit+'번');
  }
  setEnt(1);
 }
}
if(fails.length){console.log('FAIL exorcist_art ('+fails.length+')\n  '+[...new Set(fails)].slice(0,25).join('\n  '));process.exitCode=1;}else console.log('PASS exorcist_art');
