"""안내서의 그림 docs/img/title-<판>.png(v23.9) · prep-<판>.png(v23.10) · story-<판>.png(v23.13) 만들기
시작 화면(처음 온 사람 · 잠긴 퇴마사를 눌렀을 때)과 설정의 네 탭, 출정 준비의 여섯 쪽, 막 앞뒤의 이야기 다섯과 「이야기」 탭을 휴대폰 크기로 찍어 한 장씩 붙이고 안내서의 주소를 바꾼다.
  python3 tools/title_shot.py [글꼴 도우미 realfont.py가 있는 곳] [title,prep,story 가운데 만들 것]   # 구글 글꼴에 닿는 컴퓨터에서는 그냥
파일로 열면 「앱」 탭에 「이 주소에서는 …」이라고 나오므로 작은 서버로 연다.
"""
import functools, http.server, io, re, sys, threading
from playwright.sync_api import sync_playwright
from PIL import Image
import readme_img as RI
if len(sys.argv) > 1: sys.path.insert(0, sys.argv[1])
W, H, GAP, WIDE = 390, 664, 14, 460  # 찍는 크기 · 사이 · 붙일 때의 너비
SHOTS = ("renderTitle();show('title')", "pickFace('jangsu')", "openSettings('title')", "showSetTab('view')", "showSetTab('save')", "showSetTab('app')")
# 출정 준비: 설화를 끝내고 액운 넷까지 골라 본 선비. 위: 출정 방식 · 액운 단계 · 정표 / 아래: 점괘 패 · 차림 · 설화
PREP = ("for(const id in CARDS)if(!unlocked('card:'+id))meta.unl.push('card:'+id);meta.curseMax=6;meta.stats.clears=1;for(const id of ['jumo','jeonwoochi','daejang','halmeom'])meta.hub.aff[id]=3;for(const id of TALE_IDS){meta.tale.frag[id]=id==='bari'?2:3}"
        "meta.tale.done.woochi={best:1234,n:2};fullOn=()=>true;selChar='seonbi';Object.assign(prep,{diff:'hard',curse:4,cards:['gilil','samjae'],hyung:['gosin'],mode:'normal'});meta.hub.ks=ksOwned()[1]||null;openPrep()",
        "prepOpen('curse')", "prepOpen('ks')", "prepOpen('pae')", "prepOpen('skin')", "prep.mode='tale';prepOpen('tale')")
# 막 이야기: 제1막 평정 뒤 · 제4막 평정 뒤 · 제12막 앞 / 제13막 앞 · 결말 · 진혼록의 「이야기」 탭
READ = "const rd=P=>{openBook(P,null);bookPaint();};"
STORY = (READ + "rd([storyPage('1e')])", READ + "rd([storyPage('4e')])", READ + "rd([storyPage('12s')])", READ + "rd([storyPage('13s')])", READ + "rd(endingBook().slice(0,2))",
         "meta.story={};for(const k of ['1s','1e','2s','2e','3s'])meta.story[k]=1;show(null);openCodex('title');$('#tabStory').click()")
SETS = {'title': (SHOTS, '시작과-조작.md'), 'prep': (PREP, '시작과-조작.md'), 'story': (STORY, '세계관과-흐름.md')}
WANT = sys.argv[2].split(',') if len(sys.argv) > 2 else list(SETS)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(RI.ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, locale='ko-KR', is_mobile=True, has_touch=True)
    if len(sys.argv) > 1: import realfont; realfont.real(c)
    g = c.new_page(); g.goto(f'http://localhost:{srv.server_port}/index.html'); g.wait_for_function('navigator.serviceWorker.controller', timeout=60000); g.wait_for_timeout(1500)
    ims = {}
    for name in WANT:
        for js in SETS[name][0]:
            g.evaluate('()=>{' + js + '}'); g.wait_for_timeout(1500 if name == 'story' else 300); ims.setdefault(name, []).append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))   # 이야기는 삽화가 배어 나온 뒤에
    b.close()
h = round(H * WIDE / W)
for name, L in ims.items():
    doc = RI.ROOT / 'docs' / 'guide' / SETS[name][1]
    out = Image.new('RGB', (WIDE * 3 + GAP * 4, h * 2 + GAP * 3), (38, 32, 44))
    for i, im in enumerate(L): out.paste(im.resize((WIDE, h), Image.LANCZOS), (GAP + (i % 3) * (WIDE + GAP), GAP + (i // 3) * (h + GAP)))
    f = RI.out_path(name); out.quantize(256, Image.Quantize.MAXCOVERAGE, 2, dither=Image.Dither.NONE).save(f, compress_level=9)  # 넓은 밤 풍경에 밀려 작은 금빛과 파랑이 사라지지 않게
    doc.write_text(re.sub(rf'img/{name}-v[\d.]+\.png', 'img/' + f.name, doc.read_text(encoding='utf-8')), encoding='utf-8')
    print(f.name, out.size, f'{f.stat().st_size // 1024}KB')
