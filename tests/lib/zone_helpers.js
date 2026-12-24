// v23.1 장판·경고 시험 도우미: 점을 실제로 담는 그림판(가짜 화면은 칠한 것을 버리므로), 그린 것을 적는 붓, 빈 싸움터
const zReal=document.createElement;
/* 켜면 새로 만드는 그림이 칠한 점(im)과 네모(dots: [x, y, 폭, 높이, 색, 진하기])를 기억한다 */
function zCanvasOn(){if(typeof ZB!=='undefined')ZB.clear();document.createElement=t=>{if(t!=='canvas')return zReal(t);const x=new CanvasRenderingContext2D(),c={width:0,height:0,style:{},im:null,dots:[]};
  x.createImageData=(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)});x.putImageData=im=>{c.im=im;};x.fillRect=(X,Y,w,h)=>{c.dots.push([X,Y,w,h,x.fillStyle,x.globalAlpha]);};c.getContext=()=>x;return c;};}
function zCanvasOff(){document.createElement=zReal;if(typeof ZB!=='undefined')ZB.clear();}
/* f()가 그린 것: rects = 화면 자리의 네모 [x, y, 폭, 높이, 색, 진짜 진하기](그림 안의 네모도 풀어서), imgs = [그림, x, y, 진짜 진하기] */
function zDraw(f){let m=[1,0,0,1,0,0];const S=[],P=[],rects=[],imgs=[],al=()=>ALPHA_D?ALPHA_D.get.call(b):b.globalAlpha;
  const put=(x,y,w,h,col,a)=>rects.push([m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5],w,h,col,a]);
  const own={save(){S.push(m.slice());},restore(){m=S.pop()||[1,0,0,1,0,0];},setTransform(p,q,r,s,t,u){m=[p,q,r,s,t,u];},translate(x,y){m=[m[0],m[1],m[2],m[3],m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];},
   rotate(a){const c=Math.cos(a),s=Math.sin(a);m=[m[0]*c+m[2]*s,m[1]*c+m[3]*s,m[2]*c-m[0]*s,m[3]*c-m[1]*s,m[4],m[5]];},
   beginPath(){P.length=0;},rect(x,y,w,h){P.push([x,y,w,h]);},fill(){for(const q of P)put(...q,b.fillStyle,al());},fillRect(x,y,w,h){put(x,y,w,h,b.fillStyle,al());},
   drawImage(c,x,y,w){imgs.push([c,m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5],al()]);if(c&&c.dots&&(w===undefined||w===c.width))for(const d of c.dots)put(x+d[0],y+d[1],d[2],d[3],d[4],d[5]*al());}};
  for(const k in own)b[k]=own[k];try{f();}finally{for(const k in own)delete b[k];}return {rects,imgs};}
function zStage(cid='jangsu',st=0,seed=5){newGame(cid,null,0,'normal','normal',seed);G.queue.length=0;show(null);G.stage=st;const P=G.P;P.hp=P.maxHp=1e6;P.shieldCd=0;G.guardT=0;
  G.weapons.length=0;G.enemies.length=0;G.zones.length=0;G.ezones.length=0;G.warns.length=0;G.ebul.length=0;G.fx.length=0;return P;}
/* 다른 것이 끼어들지 않게 하고 n장면 돌린다. each는 앞 장면의 결과(깎인 체력 등)를 본다. false를 돌려주면 멈춘다 */
function zRun(n,each){for(let i=0;i<n;i++){const P=G.P;if(each&&each(i)===false)return i;P.hp=P.maxHp;P.xp=0;P.iframe=0;G.queue.length=0;if(modal)show(null);G.spawnT=G.eliteT=G.potT=999;update(1/60);}return n;}
/* 함수 하나를 잠깐 바꿔 끼워 부른 내용을 적는다 */
const zLog=(get,set,f)=>{const o=get(),L=[];set(function(){L.push([...arguments]);return o.apply(this,arguments);});try{f(L);}finally{set(o);}return L;};
