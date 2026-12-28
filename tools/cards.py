"""README 카드뉴스(docs/img/card-01~07-<판>.png, 1620×1000) 만들기 (v22.2, 판 번호 이름 v22.3, 다섯 장 → 일곱 장 v23.17)

1) 빌드된 index.html을 휴대폰 크기(390×844, 2배)로 열어 무적으로 빨리 감으며 실제 게임 화면을 찍고
   (제4막 보스의 세 번째 모습 · 제11막 레벨업 창의 견습 카드 · 이야기 책장 · 수련 도장의 개별 수련), 2) 게임의 그리기 함수로 퇴마사·견습·막 보스 그림을 뽑아
   3) 카드 일곱 장을 HTML로 그려 찍는다. 숫자(퇴마사 7·갈래 14·막 15 등)는 카드 글에 적혀 있으니 게임이 바뀌면 함께 고친다.
  python3 tools/cards.py [글꼴 도우미 realfont.py가 있는 곳]   # 1분 남짓. 도우미를 주면 게임 글꼴 그대로 찍는다. 판이 매번 조금씩 달라 게임 화면은 찍을 때마다 다를 수 있다
글꼴은 이 컴퓨터의 Noto Sans CJK KR, 제목 글씨는 docs/img/banner_title.png.
"""
import pathlib,base64,tempfile,sys
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'tools')); import readme_img as RI
REAL=None
if len(sys.argv)>1: sys.path.insert(0,sys.argv[1]); import realfont; REAL=realfont.real
b64=lambda p:'data:image/png;base64,'+base64.b64encode(pathlib.Path(p).read_bytes()).decode()
RUN="""([cond,maxs])=>{const R=window.__ff;let dec=0;const t0=performance.now();const c=new Function('return ('+cond+')');
  while(performance.now()-t0<maxs*1000){ if(c())return 'ok';
    if(modal){ if(!R.autoPick(0)) return 'stuck '+modal; continue;}
    dec-=STEP; if(dec<=0){dec=0.1;R.steer();} R.god(); update(STEP); R.dispatchQueue(); }
  return 'timeout stage '+G.stage;}"""
def render(pg,n=3):
    pg.evaluate("(n)=>{for(let i=0;i<n;i++){window.__t=(window.__t||performance.now())+16;last=window.__t-16;frame(window.__t);}}",n)
# 맞은 뒤 깜빡이는 순간이면 퇴마사가 안 보이고 보스는 하얗게만 보이므로, 찍기 직전에 끄고 한 번 더 그린다(v23.0 퇴마사, v23.2 보스)
HERO="()=>{G.P.iframe=0;if(G.boss)G.boss.flash=G.boss.wt=-9;window.render();}"
def take_shots(p, D):
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2); ctx.add_init_script('window.requestAnimationFrame=()=>0')
    pg=ctx.new_page(); REAL and REAL(pg); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto((ROOT/'index.html').as_uri()+'?seed=11'); pg.wait_for_timeout(800)
    pg.add_script_tag(content=(ROOT/'tools'/'cards_ff.js').read_text())
    pg.add_style_tag(content='#ach,#toast{display:none!important}*{animation:none!important;transition:none!important}')
    pg.evaluate("()=>{fullOn=()=>true;meta.up={hp:3,might:3,spd:2,xp:3};meta.set.nums=true;show(null);newGame('jangsu',[],0,'normal','normal');show(null);}")
    print('combat',pg.evaluate(RUN,["G.stage===3&&G.boss&&G.boss.pn===2&&!G.morph",120]))
    pg.evaluate("()=>{joy=null;show(null);}"); render(pg,4); pg.evaluate(HERO); pg.screenshot(path=str(D/'shot_combat.png'))
    print('act10',pg.evaluate(RUN,["G.stage===ACT1_END&&G.bossDone&&(modal==='scene'||modal==='pick')",240]))
    for i in range(30):
        st=pg.evaluate("()=>{armUntil=0;return modal+'|'+(document.getElementById('pickEye')||{}).textContent}")
        m,eye=st.split('|',1)
        if m=='scene': pg.evaluate("()=>{armUntil=0;sceneNext();}"); continue
        if m=='story': pg.evaluate("()=>{armUntil=0;bookNext();}"); continue
        if m=='pick' and eye=='APPRENTICE':
            render(pg,2); pg.screenshot(path=str(D/'shot_kid.png')); pg.evaluate("()=>{armUntil=0;pickFns[0]();}"); continue
        if m=='pick' and eye=='APPRENTICE WEAPON':
            render(pg,2); pg.screenshot(path=str(D/'shot_weapon.png')); pg.evaluate("()=>{armUntil=0;pickFns[2]();}"); break
        if m=='pick': pg.evaluate("()=>{armUntil=0;pickFns[0]();}"); continue
        print('unexpected',st); break
    pg.evaluate("()=>{show(null);nextStage();show(null);}")
    print('a11',pg.evaluate(RUN,["G.stage===10&&G.time>0&&G.enemies.length>60",60]))
    pg.evaluate("()=>{joy=null;G.ap.p={id:'daenggi',lv:2};G.queue.length=0;gainXp(G.P.next-G.P.xp+1);for(let i=0;i<5&&!modal;i++){update(STEP);window.__ff.dispatchQueue();}}")
    render(pg,2); pg.wait_for_timeout(1200); pg.screenshot(path=str(D/'shot_levelup.png'))   # 창이 막 열린 동안은 카드가 흐리다
    print('modal',pg.evaluate("()=>modal"))
    pg.reload(); pg.wait_for_timeout(1200); pg.add_style_tag(content='#ach,#toast{display:none!important}')   # 두 창은 출정 밖에서 연다(뒤에 출정 글자가 비치지 않게)
    pg.evaluate("()=>{fullOn=()=>true;meta.sel='seonbi';openBook([storyPage('4e')],null);}"); pg.wait_for_timeout(1500); pg.screenshot(path=str(D/'shot_story.png'))
    pg.evaluate("""()=>{show(null);for(const c in CHARS)if(!meta.unl.includes('char:'+c))meta.unl.push('char:'+c);
      meta.coins=1840;meta.ps={uiwon:{a:3,b:2,c:0}};shopTab='p';psSel='uiwon';renderShop();show('shop');}"""); pg.wait_for_timeout(1500); pg.screenshot(path=str(D/'shot_shop.png'))
    print('errs',errs[:3]); b.close()

CSS="""
*{box-sizing:border-box;margin:0;padding:0}
body{width:1620px;height:1000px;overflow:hidden;font-family:'Noto Sans CJK KR',sans-serif;color:#efe6d2;
 background:radial-gradient(1200px 700px at 78% 60%,#2a2036 0%,#17131c 60%,#120f16 100%)}
.stars{position:absolute;inset:0;background-image:radial-gradient(1.5px 1.5px at 10% 20%,#52738d 50%,transparent 51%),radial-gradient(1.5px 1.5px at 30% 70%,#8e7135 50%,transparent 51%),radial-gradient(1.5px 1.5px at 55% 15%,#52738d 50%,transparent 51%),radial-gradient(1.5px 1.5px at 70% 85%,#8e7135 50%,transparent 51%),radial-gradient(1.5px 1.5px at 90% 30%,#52738d 50%,transparent 51%),radial-gradient(1.5px 1.5px at 42% 45%,#8e7135 50%,transparent 51%);background-size:420px 380px;opacity:.9}
.brand{position:absolute;left:90px;top:52px;height:62px;image-rendering:auto}
.no{position:absolute;right:90px;top:62px;font:500 30px 'Noto Sans Mono CJK KR',monospace;color:#8a7e6a;letter-spacing:.06em}
.left{position:absolute;left:90px;top:170px;width:760px}
.kick{font-weight:700;font-size:34px;color:#e0b048;letter-spacing:.02em}
.h{margin-top:26px;font-weight:900;font-size:92px;line-height:1.12;letter-spacing:-.02em;color:#f6efdf}
.h em{font-style:normal;color:#e05a48}
.sub{margin-top:34px;font-size:33px;line-height:1.6;color:#b8a888}
.badge{position:absolute;left:90px;bottom:70px;background:#c8322a;color:#fff;font-weight:800;font-size:34px;padding:18px 34px;border-radius:44px}
.tiles{position:absolute;left:90px;bottom:120px;display:flex;gap:18px}
.tile{width:270px;background:#241c2c;border:2px solid #3a2e44;border-radius:22px;padding:22px 26px}
.tile b{display:block;font-weight:900;font-size:62px;color:#e0b048;line-height:1.05}
.tile span{font-weight:700;font-size:26px;color:#efe6d2}
.phone{position:absolute;width:400px;height:866px;border-radius:52px;background:#0d0b10;border:10px solid #3a2e44;box-shadow:0 30px 80px rgba(0,0,0,.55);overflow:hidden}
.phone img{width:100%;height:100%;object-fit:cover;display:block}
.px{image-rendering:pixelated;position:absolute}
.cap{position:absolute;font-weight:700;font-size:22px;color:#b8a888;text-align:center}
.qr{position:absolute;background:#efe6d2;border-radius:28px;padding:28px;text-align:center;color:#17131c}
.qr img{width:300px;height:300px;image-rendering:pixelated;display:block}
.qr p{margin-top:14px;font-weight:800;font-size:26px}
.steps{margin-top:40px;display:grid;gap:20px}
.step{display:flex;gap:20px;align-items:flex-start;font-size:31px;line-height:1.45;color:#efe6d2}
.step i{flex:none;width:54px;height:54px;border-radius:50%;background:#e0b048;color:#17131c;font-style:normal;font-weight:900;font-size:30px;display:flex;align-items:center;justify-content:center}
.step small{display:block;font-size:24px;color:#b8a888}
.url{margin-top:30px;font:700 34px 'Noto Sans Mono CJK KR',monospace;color:#e0b048}
"""
def page(n,body):
    return f"<!doctype html><html><head><meta charset=utf-8><style>{CSS}</style></head><body><div class=stars></div><img class=brand src='{TITLE}'><div class=no>0{n} / 07</div>{body}</body></html>"
TITLE=b64(ROOT/'docs/img/banner_title.png')
with sync_playwright() as p:
    D=pathlib.Path(tempfile.mkdtemp())
    take_shots(p, D)
    br=p.chromium.launch()
    g=br.new_page(); g.goto((ROOT/'index.html').as_uri()); g.wait_for_timeout(800)
    S=g.evaluate("""()=>{const o={};const U=l=>big(charSpr(l).n,1);
      for(const id in CHARS){o[id]=U(CHARS[id].look);o[id+'6']=U(CHARS[id].branches[0].tiers[5].look);o[id+'6b']=U(CHARS[id].branches[1].tiers[5].look);}
      o.up=UPG.length;o.ps=Object.keys(PS).length*3;o.boy=U(AP_KIDS.boy.look);o.girl=U(AP_KIDS.girl.look);o.bosses=STAGES.map(s=>[big(ESPR[s.boss].n,4),s.sub,EN[s.boss].n,ESPR[s.boss].n.width,ESPR[s.boss].n.height]);
      o.names=Object.fromEntries(Object.keys(CHARS).map(k=>[k,CHARS[k].name]));return o;}""")
    (HW,HH),(KW,KH)=g.evaluate("()=>[CHARS.seonbi,AP_KIDS.boy].map(o=>{const c=charSpr(o.look).n;return [c.width,c.height];})")   # 그림 크기: 퇴마사 · 견습
    g.close()
    CH=['seonbi','uiwon','mudang','jangsu','gisaeng','sangin','baekjeong']
    def spr(u,x,y,k,w=HW,h=HH): return f"<img class=px src='{u}' style='left:{x}px;top:{y}px;width:{w*k}px;height:{h*k}px'>"
    cards=[]
    # 1 표지
    body=f"""<div class=left><div class=kick>자동 전투 · 레벨업 카드 · 조선 요괴</div>
      <div class=h>요괴가 들끓는<br>조선 팔도를<br><em>퇴마사</em>가 걷는다</div>
      <div class=sub>설치 없이 휴대폰·PC 브라우저에서<br>조선의 직업과 신령으로 요괴를 쓸어요</div></div>
      <div class=badge>제5막까지 무료 · 한국어 / 简体中文</div>
      <div class=phone style='left:1120px;top:120px'><img src='{b64(D/"shot_combat.png")}'></div>
      {spr(S['jangsu6'],850,560,9)}"""
    cards.append(page(1,body))
    # 2 퇴마사와 전직
    grid=''
    for i,k in enumerate(CH):
        x=1000+(i%4)*150 if i<4 else 1075+((i-4)%3)*150; y=150 if i<4 else 560
        grid+=spr(S[k],x-7,y-10,5)+spr(S[k+'6'],x-7,y+193,5)+f"<div class=cap style='left:{x-10}px;top:{y+150}px;width:146px'>{S['names'][k]}</div>"
    body=f"""<div class=left><div class=kick>퇴마사와 전직</div>
      <div class=h>일곱 퇴마사,<br>여섯 번의 전직</div>
      <div class=sub>첫 전직에서 두 갈래 가운데 하나를 고르고<br>전직마다 새 기술과 새 차림을 얻어요</div></div>
      <div class=tiles><div class=tile><b>7</b><span>퇴마사 (백정까지)</span></div><div class=tile><b>14</b><span>전직 갈래</span></div><div class=tile><b>84</b><span>직업 기술</span></div></div>
      {grid}<div class=cap style='left:1000px;top:920px;width:600px'>위 · 처음 차림 &nbsp;&nbsp; 아래 · 6차 전직 차림</div>"""
    cards.append(page(2,body))
    # 3 막과 요괴
    bg=''
    for i,(u,sub,nm,bw,bh) in enumerate(S['bosses']):
        x=960+(i%5)*131; y=150+(i//5)*270   # 왼쪽의 숫자 칸(1354까지)에 닿지 않게
        k=min(2,126/bw)   # 새로 그린 큰 보스는 2배, 옆 보스와 겹치지 않게 칸의 폭까지(v23.7부터 열다섯 모두)
        # v22.3 그림 제 크기(늘이지 않음), 발끝을 맞춤 · 아래에 막과 보스 이름(v22.3~v22.8에는 주석에 딸려 들어가 빠져 있었음)
        pic=spr(u,x+(14*7-bw*k)//2,y+16*7-bh*k-7,k,bw,bh)
        bg+=pic.replace("class=px","class=px data-big").replace("style='","style='image-rendering:auto;")+f"<div class=cap style='left:{x-20}px;top:{y+112}px;width:140px;font-size:20px'>{sub}<br><span style='color:#efe6d2'>{nm}</span></div>"
    body=f"""<div class=left><div class=kick>1부 조선 팔도 · 2부 압록강까지</div>
      <div class=h>한양 저잣거리에서<br>의주 <em>압록강</em>까지</div>
      <div class=sub>1부는 옛이야기 속 요괴와 열 막<br>2부는 『산해경』의 요괴와 다섯 막</div></div>
      <div class=tiles><div class=tile><b>15</b><span>막 · 막 보스</span></div><div class=tile><b>99</b><span>요괴</span></div><div class=tile><b>31</b><span>국악풍 배경음</span></div></div>{bg}"""
    cards.append(page(3,body))
    # 4 성장과 견습
    body=f"""<div class=left><div class=kick>레벨업 카드 · 진화 · 견습</div>
      <div class=h>고르고, 진화하고,<br><em>견습</em>과 함께</div>
      <div class=sub>보패 짝이 맞으면 무기가 진화해요<br>2부에서는 복돌·연이가 따라와 함께 싸워요</div></div>
      <div class=tiles><div class=tile><b>36</b><span>무기 · 진화 36</span></div><div class=tile><b>29</b><span>보패</span></div><div class=tile><b>142</b><span>과업</span></div></div>
      <div class=phone style='left:1120px;top:130px;height:820px'><img src='{b64(D/"shot_levelup.png")}' style='object-position:top'></div>
      {spr(S['boy'],930,510,9,KW,KH)}{spr(S['girl'],950,700,9,KW,KH)}"""
    cards.append(page(4,body))
    # 5 막 이야기(v23.13)와 길가의 장면(v23.8)
    body=f"""<div class=left><div class=kick>옛 책 『진혼록』</div>
      <div class=h>한 막이 다음 막을<br>부르는 <em>까닭</em></div>
      <div class=sub>막을 떠날 때와 평정한 뒤에 책장이 떠요<br>읽은 쪽은 「진혼록」에 쌓여 다시 볼 수 있어요</div></div>
      <div class=tiles><div class=tile><b>28</b><span>막 이야기</span></div><div class=tile><b>32</b><span>도트 삽화</span></div><div class=tile><b>90</b><span>길가의 장면</span></div></div>
      <div class=phone style='left:1120px;top:120px;height:844px'><img src='{b64(D/"shot_story.png")}'></div>
      {spr(S['seonbi'],948,640,6)}"""
    cards.append(page(5,body))
    # 6 수련 도장(v23.17)
    body=f"""<div class=left><div class=kick>수련 도장 · 엽전으로 영구 강화</div>
      <div class=h>쓰러져도 남는 힘,<br>저마다의 <em>수련</em></div>
      <div class=sub>공통 수련은 누구로 나서든 힘을 내고<br>개별 수련은 그 퇴마사만의 무기·솜씨·비전을 키워요</div></div>
      <div class=tiles><div class=tile><b>{S['up']}</b><span>공통 수련</span></div><div class=tile><b>{S['ps']}</b><span>개별 수련</span></div><div class=tile><b>7</b><span>비전</span></div></div>
      <div class=phone style='left:1120px;top:120px;height:844px'><img src='{b64(D/"shot_shop.png")}'></div>
      {spr(S['uiwon'],948,640,6)}"""
    cards.append(page(6,body))
    # 7 시작
    body=f"""<div class=left><div class=kick>지금 바로 시작</div>
      <div class=h>휴대폰 하나면<br>바로 출정</div>
      <div class=url>marcus30712.github.io/Joseon-Exorcism-Game</div>
      <div class=steps>
        <div class=step><i>1</i><div>카메라로 QR을 찍거나 주소를 열어요<small>회원가입·설치 없음</small></div></div>
        <div class=step><i>2</i><div>설정 → 「홈 화면에 추가」<small>앱처럼 전체 화면 · 오프라인에서도</small></div></div>
        <div class=step><i>3</i><div>진행은 이 기기에 저장돼요<small>기기를 바꿀 땐 「저장 내보내기」</small></div></div>
      </div></div>
      <div class=qr style='left:1100px;top:250px'><img src='{b64(ROOT/"docs/img/qr_play.png")}'><p>찍으면 바로 열려요</p></div>
      {spr(S['boy'],1100,712,7,KW,KH)}{spr(S['seonbi'],1215,672,6)}{spr(S['girl'],1370,712,7,KW,KH)}"""
    cards.append(page(7,body))
    pg=br.new_page(viewport={'width':1620,'height':1000})
    for i,h in enumerate(cards,1):
        pg.set_content(h); pg.wait_for_timeout(300); pg.screenshot(path=str(RI.out_path(f'card-{i:02d}'))); RI.point_readme(f'card-{i:02d}',[f'card-{i:02d}.png'])
    br.close()
print('카드뉴스 7장 →',RI.out_path('card-01').name,'…'); print('README가 더는 가리키지 않는 옛 카드:',RI.stale(['card-']))
