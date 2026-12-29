"""v23.19.1 브라우저의 그래픽 장치가 다시 시작돼도 그림이 남는가.
   사용자 영상(2026-12-29): 싸움 도중 땅·퇴마사·요괴가 사라지고 선만 쌓이고, 시작 화면의 퇴마사도 빈칸이 됐다.
   실제로 그래픽 장치(GPU 프로세스)를 죽여 보고, 싸움터 · 시작 화면 · 이야기책의 그림이 그대로인지 센다."""
import os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
GAME = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'index.html')
ARGS = ['--use-angle=swiftshader', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization',
        '--enable-unsafe-swiftshader', '--use-gl=angle', '--disable-gpu-process-crash-limit']
COUNT = """()=>{
  const dots=c=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);
    const d=x.getImageData(0,0,o.width,o.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>8)n++;return n};
  const g=[...VFXS.chunks.values()].map(v=>v&&v.width?v:v&&(v.c||v.img)).filter(c=>c&&c.width);
  return {hero:dots(charSpr(playerLook()).n),dog:dots(ESPR[STAGES[0].boss].n),vig:dots(vig),
    chunks:g.length,blankChunks:g.filter(c=>!dots(c)).length,
    clear:(()=>{const d=b.getImageData(0,0,buf.width,buf.height).data;let z=0;for(let i=3;i<d.length;i+=40)if(d[i]<255)z++;return z})()}}"""
bad = []
def ok(name, c, more=''):
    print(('PASS ' if c else 'FAIL ') + name, more)
    if not c: bad.append(name)

with sync_playwright() as p:
    br = p.chromium.launch(args=ARGS)
    g = br.new_page(viewport={'width': 1280, 'height': 640})
    errs = []
    g.on('pageerror', lambda e: errs.append(str(e)))
    cdp = br.new_browser_cdp_session()
    def crash(n=1):
        for _ in range(n):
            g.evaluate("()=>{window.lost=0;buf.addEventListener('contextlost',()=>lost++,{once:true})}")
            cdp.send('Browser.crashGpuProcess')
            g.wait_for_timeout(3500)
    g.add_init_script("window.ALL=new Set();const oc=document.createElement.bind(document);document.createElement=(t,...a)=>{const e=oc(t,...a);if(t==='canvas')ALL.add(e);return e}")
    g.goto('file://' + GAME + '?seed=4')
    g.wait_for_timeout(1500)
    g.evaluate("""()=>{fullOn=()=>true;meta.set.story='off';newGame('uiwon',[],0,'normal','normal',4);show(null);G.queue.length=0;G.stage=1;
      window.keep=setInterval(()=>{if(G){G.P.hp=G.P.maxHp;G.queue.length=0;if(modal)show(null)}},50)}""")
    g.wait_for_timeout(4000)
    # 사본이 낡지 않았는가: 막마다 싸우며 만들어진 그림을 사본과 견준다(굽는 땅은 새로 구우므로 뺀다)
    STALE = """()=>{const ch=new Set(VFXS.chunks.values()),out=[];let n=0;for(const c of ALL){if(!c.keepOn||!c.width||ch.has(c)||c.todo)continue;n++;
      if(!c.kept){out.push('없음 '+c.width+'x'+c.height);continue}const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,k=c.kept.data;
      if(d.length!==k.length||d.some((v,i)=>v!==k[i]))out.push(c.width+'x'+c.height)}return {n,out}}"""
    stale = {}; seen = 0
    for st in range(15):
        g.evaluate("s=>{for(const c of VFXS.chunks.values())ALL.delete(c);newGame(Object.keys(CHARS)[s%7],[],0,'normal','normal',4);show(null);G.queue.length=0;G.stage=s;spawnBoss(STAGES[s].mid,true);spawnBoss(STAGES[s].boss)}", st)
        g.wait_for_timeout(5000)
        r = g.evaluate(STALE); seen = r['n']
        if r['out']: stale[st + 1] = r['out'][:12]
    ok('사본이 모두 지금 그림과 같다', seen > 500 and not stale, (seen, stale))
    g.evaluate("()=>{newGame('uiwon',[],0,'normal','normal',4);show(null);G.queue.length=0;G.stage=1}")
    g.wait_for_timeout(4000)
    a = g.evaluate(COUNT)
    crash()
    lost = g.evaluate('lost')
    z = g.evaluate(COUNT)
    ok('그래픽 장치가 정말 다시 시작됐다', lost > 0, lost)
    ok('퇴마사 그림이 그대로', z['hero'] == a['hero'] > 0, (a['hero'], z['hero']))
    ok('요괴 그림이 그대로', z['dog'] == a['dog'] > 0, (a['dog'], z['dog']))
    ok('화면 가장자리 어둠이 그대로', z['vig'] == a['vig'] > 0, (a['vig'], z['vig']))
    ok('구워 둔 땅이 비지 않았다', z['chunks'] > 0 and z['blankChunks'] == 0, z)
    ok('싸움터에 덜 칠한 곳이 없다(앞 장면이 쌓이지 않는다)', z['clear'] == 0, z['clear'])
    crash(2)
    y = g.evaluate(COUNT)
    ok('세 번 거듭돼도 그대로', y['hero'] == a['hero'] and y['blankChunks'] == 0 and y['clear'] == 0, y)
    # 사용자가 보낸 둘째 그림: 그 판에서 시작 화면으로 돌아오면 퇴마사 얼굴이 모두 빈칸이었다
    g.evaluate("()=>{clearInterval(keep);G=null;show('title');renderTitle()}")
    g.wait_for_timeout(1500)
    f = g.evaluate("""async()=>{const out=[];for(const i of document.querySelectorAll('#chars img')){await i.decode();const o=document.createElement('canvas');o.width=i.naturalWidth;o.height=i.naturalHeight;
      const x=o.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,o.width,o.height).data;let n=0;for(let k=3;k<d.length;k+=4)if(d[k])n++;out.push(n)}return out}""")
    ok('시작 화면 퇴마사 일곱의 얼굴이 모두 보인다', len(f) == 7 and min(f) > 1000, f)
    crash()
    n = g.evaluate("()=>{const d=ctx.getImageData(0,0,cvs.width,cvs.height).data,s=new Set();for(let i=0;i<d.length;i+=16)s.add(d[i]<<16|d[i+1]<<8|d[i+2]);return s.size}")
    ok('시작 화면에서 다시 시작돼도 밤하늘이 그려진다', n > 1000, n)
    if len(sys.argv) > 2: g.screenshot(path=sys.argv[2])
    # 이야기책을 펼친 채로 다시 시작돼도 삽화가 남는다
    BK = "()=>{const c=$('#storyArt'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n}"
    g.evaluate("()=>openBook([storyPage(Object.keys(STORY_PIC)[0])],()=>{})")
    g.wait_for_timeout(1500)
    k0 = g.evaluate(BK); crash(); k1 = g.evaluate(BK)
    ok('펼친 이야기책의 삽화가 그대로', k0 == k1 > 10000, (k0, k1))
    ok('페이지 오류 없음', not errs, errs[:3])
    br.close()
print('FAILED', bad) if bad else print('ALL PASS')
sys.exit(bool(bad))
