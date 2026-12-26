"""아이폰 사파리와 같은 엔진(WebKit)으로 게임을 열어 재는 도구(v23.9, 어둠 퇴마록 v0.63에서). 크롬에서는 멀쩡한데 사파리에서만 어긋나는 것을 잡는다.
  깔기(우분투): apt-get update && apt-get install -y gir1.2-webkit2-4.1 python3-gi python3-gi-cairo xvfb
  돌리기: xvfb-run -a python3.12 tests/browser/<시험>_wk.py …   (python3-gi는 우분투가 기본으로 두는 파이썬에서만 불러진다. 24.04는 3.12)
진짜 아이폰과 다른 것: 손가락, 접히는 주소창, 안전 여백, 눕혔을 때 저절로 커지는 글자, 소리. 이런 것은 실제 기기로 본다."""
import json, pathlib, re, tempfile, time
import gi
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import Gtk, WebKit2 as W
GAME = pathlib.Path(__file__).resolve().parents[2] / 'index.html'
def page(src=GAME, fonts=None):
    """게임 파일을 임시 폴더에 옮기며 구글 글꼴 줄을 fonts(npm @fontsource 폴더)의 글꼴로 바꾼다. 없으면 줄만 뺀다. 여는 주소를 돌려준다"""
    css = ''
    for k in ('song-myung', 'gowun-dodum', 'silkscreen', 'noto-serif-sc'):
        q = pathlib.Path(fonts or '/없음') / k / 'index.css'
        if q.exists(): css += q.read_text().replace('url(./files/', f'url({q.parent.as_uri()}/files/')
    h = re.sub(r'<link rel="preconnect"[^>]*>', '', pathlib.Path(src).read_text(encoding='utf8')); h, n = re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>', lambda m: f'<style>{css}</style>', h); assert n == 1, '글꼴 줄을 찾지 못함'
    p = pathlib.Path(tempfile.mkdtemp()) / 'index.html'; p.write_text(h, encoding='utf8'); return p.as_uri()
class WK:
    def __init__(s, uri, w, h, lang='ko-KR'):
        c = W.WebContext.new_ephemeral(); c.set_preferred_languages([lang]); s.v = W.WebView.new_with_context(c); st = s.v.get_settings()
        for k in ('allow-file-access-from-file-urls', 'allow-universal-access-from-file-urls'): st.set_property(k, True)
        s.w = Gtk.OffscreenWindow(); s.v.set_size_request(w, h); s.w.add(s.v); s.w.show_all(); L = []
        s.v.connect('load-changed', lambda v, e: e == W.LoadEvent.FINISHED and L.append(1)); s.v.load_uri(uri); s.until(L); s.wait(700)
    def until(s, L, sec=40):
        t = time.monotonic() + sec
        while not L:
            if time.monotonic() > t: raise TimeoutError('WebKit이 대답하지 않음')
            Gtk.main_iteration_do(False) or time.sleep(.002)
    def wait(s, ms):
        t = time.monotonic() + ms / 1000
        while time.monotonic() < t: Gtk.main_iteration_do(False) or time.sleep(.002)
    def js(s, fn, arg=None):
        r = []; code = f'(()=>{{try{{const v=({fn})({json.dumps(arg, ensure_ascii=False)});return JSON.stringify({{v:v===undefined?null:v}})}}catch(e){{return JSON.stringify({{e:String(e)}})}}}})()'
        s.v.evaluate_javascript(code, -1, None, None, None, lambda v, q, *_: r.append(v.evaluate_javascript_finish(q).to_string())); s.until(r); o = json.loads(r[0])
        if 'e' in o: raise RuntimeError(o['e'])
        return o['v']
    def shot(s, path):
        r = []; s.v.get_snapshot(W.SnapshotRegion.VISIBLE, W.SnapshotOptions.NONE, None, lambda v, q, *_: r.append(v.get_snapshot_finish(q))); s.until(r); r[0].write_to_png(str(path))
    def close(s): s.w.destroy()
