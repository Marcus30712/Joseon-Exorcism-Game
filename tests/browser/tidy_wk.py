"""v23.9 시작 화면과 설정을 아이폰 사파리와 같은 엔진으로 본다. xvfb-run -a python3.12 tests/browser/tidy_wk.py [그림 폴더] [@fontsource 폴더]
 시작 화면: 한 장에 들어감 · 「출정 준비」가 첫 화면 안 · 카드 높이 그대로 · 얼굴과 단추 그림이 제 크기로 보임 · 넘침 없음 · 달이 제목을 가리지 않음
 설정: 네 탭이 한 장 · 끝까지 내려도 「돌아가기」가 보임 · 스위치와 나란한 단추가 값을 바꿈"""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
import wk
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/tidy_wk'); out.mkdir(parents=True, exist_ok=True)
fonts = sys.argv[2] if len(sys.argv) > 2 else None; SLACK = 0 if fonts else 24
uri = wk.page(fonts=fonts); fails = []
def ok(c, m):
    if not c: fails.append(m)
OPEN = "meta.unl=Object.keys(CHARS).map(c=>'char:'+c);meta.coins=5210;meta.best={stage:14,kills:52318,win:true};meta.done=TASKS.slice(0,96).map(t=>t.id);fullOn=()=>true;"
SEE = """()=>{const o=$('#overlay'),T=$('#title'),v=e=>e.offsetParent&&e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility!=='hidden',bad=[];
 for(const e of [...T.querySelectorAll('*')].filter(v)){const r=e.getBoundingClientRect();if((r.right>innerWidth+.5||r.left<-.5)&&!e.closest('.dots'))bad.push('화면 밖 '+(e.id||e.className||e.tagName));if(e.matches('button')&&r.height<30)bad.push('낮은 단추 '+(e.id||e.textContent));}
 for(const e of T.querySelectorAll('.face img,.tile img,#charCard img')){if(!v(e))continue;const r=e.getBoundingClientRect(),k=r.width/r.height,n=e.naturalWidth/e.naturalHeight;if(!e.complete||!e.naturalWidth||r.height<20||Math.abs(k-n)>.06)bad.push('그림이 이상함 '+(e.closest('button')||{}).id+' '+Math.round(r.width)+'×'+Math.round(r.height)+' '+n.toFixed(2));}
 const q=ntScale(W,H)*S,m=ntMoon(Math.ceil(W*S/q),Math.ceil(H*S/q),titleTop/q,titleRight/q,titleEdge/q),g=document.createRange();g.selectNodeContents(T.querySelector('h1'));if(!m.side&&(m.x-m.r)*q<g.getBoundingClientRect().right-2)bad.push('달이 제목을 가림');
 return {bad:[...new Set(bad)],start:Math.round($('#startBtn').getBoundingClientRect().bottom),more:o.scrollHeight-o.clientHeight,card:Math.round($('#charCard').getBoundingClientRect().height),cls:T.className,has:CSS.supports('selector(:has(a))')}}"""
TAB = """k=>{$('#tab-'+k).click();const o=$('#overlay'),bad=[];for(const e of document.querySelectorAll('#settings *')){if(!e.offsetParent)continue;const r=e.getBoundingClientRect(),b=e.closest('.setbox');if(r.width&&(r.right>innerWidth+.5||r.left<-.5||b&&e!==b&&r.right>b.getBoundingClientRect().right+.5))bad.push('넘침 '+(e.id||e.className||e.tagName))}
 const more=o.scrollHeight-o.clientHeight;o.scrollTop=9999;const r=$('#setBack').getBoundingClientRect(),x=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);const back=!!x&&!!x.closest('#setBack');o.scrollTop=0;return {bad:[...new Set(bad)],more,back}}"""
n = 0
for lang in ('ko-KR', 'zh-CN'):
    for w, h in ((390, 664), (390, 844), (375, 667), (360, 640), (430, 740), (844, 390), (1280, 720)):
        g = wk.WK(uri, w, h, lang)
        for name, js in (('처음', ''), ('다 연', OPEN)):
            at = f'{lang[:2]} {w}×{h} {name}'; g.js('()=>{' + js + "renderTitle();show('title');$('#ach').style.display='none'}"); H = []
            for id in ('seonbi', 'jangsu', 'baekjeong'):
                g.js(f"()=>pickFace('{id}')"); g.wait(120); r = g.js(SEE); H.append(r['card']); n += 1
                for b in r['bad']: fails.append(f'{at}: {b}')
            if h >= 640: ok(r['more'] <= SLACK, f"{at}: 한 장에 안 들어감 +{r['more']} {r['cls']}"); ok(r['start'] <= h + SLACK, f"{at}: 「출정 준비」가 밖 {r['start']}")
            ok(len(set(H)) == 1, f'{at}: 카드 높이 {H}'); ok(r['has'], '이 엔진은 :has()를 모름'); g.js("()=>pickFace('seonbi')"); g.wait(300); g.shot(out / f'title_{lang[:2]}_{w}x{h}_{name}.png')
        g.js("()=>$('#setBtn').click()"); g.wait(150)
        for k in ('base', 'view', 'save', 'app'):
            r = g.js(TAB, k); n += 1; at = f'{lang[:2]} {w}×{h} 설정 {k}'
            for b in r['bad']: fails.append(f'{at}: {b}')
            if h >= 664: ok(r['more'] <= SLACK, f"{at}: 한 장에 안 들어감 +{r['more']}")
            ok(r['back'], f'{at}: 「돌아가기」가 가려짐'); g.wait(150); g.shot(out / f'set_{lang[:2]}_{w}x{h}_{k}.png')
        if w == 390 and h == 664:
            r = g.js("""()=>{const o=[];const seg=(id,v)=>document.querySelector(`#${id} + .seg button[value="${v}"]`).click();seg('setVfx','soft');o.push(meta.set.vfx);seg('setVfx','on');o.push(meta.set.vfx);const a=meta.set.refine;document.querySelector('#setRefine + .sw').click();o.push(meta.set.refine!==a);const b=meta.set.shake;$('#setShake').click();o.push(meta.set.shake===!b);return o}"""); ok(r == ['soft', 'on', True, True], f'{lang[:2]} 설정을 눌러 바꾸기 {r}')
        g.close()
fails = list(dict.fromkeys(fails)); print(('FAIL' if fails else 'PASS') + f' tidy_wk (사파리 엔진 {n}판)'); print('\n'.join(fails[:60])); sys.exit(bool(fails))
