"""README 맨 위 그림(docs/img/banner-<판>.png) 만들기 (v22.2, 판 번호 이름 v22.3)

퇴마사 일곱이 가운데 견습 둘(복돌·연이)을 둘러싸고, 그 둘레에 1~15막 막 보스가 둘러선 그림. 앞쪽은 비워 퇴마사가 가려지지 않게 한다(v23.6, 새로 그린 보스가 크다).
그림(퇴마사·견습·보스)은 게임의 그리기 함수로 빌드된 index.html에서 뽑고, 제목 글씨는 docs/img/banner_title.png.
  python3 tools/banner.py        # docs/img/banner-<판>.png로 다시 만들고 README 주소도 바꿈(같은 게임이면 같은 그림)
배경의 성곽·문루는 지어낸 모양이다(실제 건물 아님).
"""
import sys,pathlib,math,random,base64,io
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
H=536; W=960
def sprites():
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(); pg.goto((ROOT/'index.html').as_uri()); pg.wait_for_timeout(800)
        r=pg.evaluate("""()=>{const o={};for(const id in CHARS)o[id]=big(charSpr(CHARS[id].look).n,1);
          o.boy=big(charSpr(AP_KIDS.boy.look).n,1);o.girl=big(charSpr(AP_KIDS.girl.look).n,1);
          o.bosses=STAGES.map(s=>big(ESPR[s.boss].n,1));return o;}""")
        b.close()
    img=lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(',',1)[1]))).convert('RGBA')
    return {k:([img(x) for x in v] if k=='bosses' else img(v)) for k,v in r.items()}
SP=sprites()
SKY=(21,18,26,255); HILL=(13,11,16,255); EDGE=(19,16,24,255)
top=150
rnd=random.Random(7)
c=Image.new('RGBA',(W,H),SKY)
px=c.load()
# 1) 하늘: 위는 지금 그림 빛깔, 지평선 쪽으로 보랏빛(2px 디더 띠)
def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))+(255,)
for y in range(H):
    t=min(1,max(0,(y-60)/170))
    for x in range(W):
        tt=t+(((x//2+y//2)%2)*0.04 if 0<t<1 else 0)
        px[x,y]=lerp((21,18,26),(44,32,52),min(1,tt))
TITLE=(290,20,680,125)
def in_title(x,y): return TITLE[0]-10<x<TITLE[2]+10 and TITLE[1]-10<y<TITLE[3]+6
for _ in range(160):
    x,y=rnd.randrange(W),rnd.randrange(0,230)
    if in_title(x,y): continue
    col=(82,115,141,255) if rnd.random()<0.6 else (142,113,53,255)
    px[x,y]=col
    if rnd.random()<0.12: px[min(W-1,x+1),y]=col
d=ImageDraw.Draw(c)
# 2) 달(왼쪽 위) + 달무리
MX,MY,MR=140,74,30
halo=Image.new('RGBA',(W,H),(0,0,0,0)); hd=ImageDraw.Draw(halo)
for r,a in ((MR+26,12),(MR+16,16),(MR+8,22)): hd.ellipse([MX-r,MY-r,MX+r,MY+r],fill=(200,190,150,a))
c.alpha_composite(halo)
d.ellipse([MX-MR,MY-MR,MX+MR,MY+MR],fill=(236,226,190,255))
for ox,oy,rr in ((-10,-6,7),(9,8,5),(6,-13,3),(-4,13,4),(14,-2,3)): d.ellipse([MX+ox-rr,MY+oy-rr,MX+ox+rr,MY+oy+rr],fill=(214,202,164,255))
# 3) 산 세 겹 + 능선의 소나무 + 먼 성곽
def ridge(x,base,amp,f1,f2,ph): return int(base+amp*math.sin(x/f1+ph)+amp*0.55*math.sin(x/f2+ph*2.3))
L1=[ridge(x,top+20,22,170,57,0.3) for x in range(W)]
L2=[ridge(x,top+58,16,120,43,1.7) for x in range(W)]
L3=[ridge(x,top+92,10,90,31,2.9) for x in range(W)]
def fillridge(L,col,edge):
    for x in range(W):
        h=L[x]-L[x]%2
        for y in range(h,H): px[x,y]=edge if y<h+2 else col
fillridge(L1,(34,26,44,255),(48,38,60,255))
# 먼 성곽(가상의 성문과 성벽, 실제 건물 아님)
GX=760; gy=L1[GX]-4
d.rectangle([GX-150,gy+6,GX+150,gy+22],fill=(44,34,56,255))
for x in range(GX-150,GX+151,8): d.rectangle([x,gy+2,x+4,gy+6],fill=(44,34,56,255))
d.rectangle([GX-26,gy-14,GX+26,gy+22],fill=(44,34,56,255))
d.polygon([(GX-40,gy-12),(GX+40,gy-12),(GX+30,gy-24),(GX-30,gy-24)],fill=(44,34,56,255))
d.polygon([(GX-30,gy-26),(GX+30,gy-26),(GX+20,gy-36),(GX-20,gy-36)],fill=(44,34,56,255))
d.rectangle([GX-8,gy+8,GX+8,gy+22],fill=(30,23,39,255))
for wx in (GX-18,GX+14): d.rectangle([wx,gy-6,wx+4,gy-2],fill=(200,140,60,255))
fillridge(L2,(26,20,34,255),(36,28,46,255))
def pine(x,base,hgt,col):
    for i in range(0,hgt,3):
        w=int((hgt-i)*0.45)+1
        d.rectangle([x-w,base-i-2,x+w,base-i],fill=col)
    d.rectangle([x-1,base-hgt-2,x+1,base],fill=col)
for x in range(8,W,23):
    if 60<x<220 and rnd.random()<0.5: continue
    pine(x+rnd.randrange(-6,6),L2[min(W-1,x)]+4,rnd.randrange(14,26),(22,17,29,255))
fillridge(L3,(19,15,25,255),(28,22,36,255))
for x in range(4,W,31): pine(x+rnd.randrange(-8,8),L3[min(W-1,x)]+4,rnd.randrange(18,32),(16,13,21,255))
# 4) 안개 띠
fog=Image.new('RGBA',(W,H),(0,0,0,0)); fd=ImageDraw.Draw(fog)
for base,a in ((top+60,22),(top+96,26)):
    for x in range(0,W,2):
        y=base+int(6*math.sin(x/70+base))
        fd.rectangle([x,y,x+1,y+10],fill=(150,130,170,a))
c.alpha_composite(fog)
# 5) 땅: 흙빛 + 풀포기·돌
G0=min(L3)+30
for x in range(W):
    g=max(L3[x]+16,G0); g-=g%2
    for y in range(g,H): px[x,y]=(16,13,20,255) if ((x//2+y//2)%3) else (19,15,23,255)
for _ in range(70):
    x,y=rnd.randrange(W),rnd.randrange(G0+6,H-4)
    col=(34,48,38,255) if rnd.random()<0.7 else (52,46,56,255)
    if col[1]==48:
        for k in (-2,0,2): d.rectangle([x+k,y-(4 if k==0 else 2),x+k+1,y],fill=col)
    else: d.rectangle([x,y,x+3,y+1],fill=col)
# 제목은 지금 그림에서 그대로(배경을 이 하늘빛과 같게 지움)
t=Image.open(ROOT/'docs'/'img'/'banner_title.png').convert('RGBA')
c.alpha_composite(t,TITLE[:2])
up=lambda im,k: im.resize((im.width*k,im.height*k),Image.NEAREST)
cx,cy=W//2, top+80+ (H-(top+80))//2 + 14
d=ImageDraw.Draw(c)
# 결계 고리: 바깥(보스 자리)·안(퇴마사 자리) — 금빛 점선
def ring(rx,ry,col,step):
    n=int(2*math.pi*max(rx,ry)/step)
    for i in range(n):
        a=2*math.pi*i/n; x=cx+rx*math.cos(a); y=cy+ry*math.sin(a); d.rectangle([x-1,y,x,y],fill=col)
ORX,ORY=415,(H-(top+80))//2-38
IRX,IRY=150,ORY*0.42
glow=Image.new('RGBA',(W,H),(0,0,0,0)); gd=ImageDraw.Draw(glow)
for k,a in ((1.0,16),(0.8,16),(0.6,18)): gd.ellipse([cx-(IRX+40)*k,cy-(IRY+20)*k,cx+(IRX+40)*k,cy+(IRY+20)*k],fill=(230,180,80,a))
gd.ellipse([cx-ORX-20,cy-ORY-18,cx+ORX+20,cy+ORY+18],outline=(160,40,40,60),width=10)
c.alpha_composite(glow)
ring(ORX-10,ORY-6,(120,44,44,255),9); ring(IRX+30,IRY+14,(200,160,80,255),6); ring(IRX+40,IRY+19,(142,113,53,255),12)
for i in range(16):
    a=2*math.pi*i/16; x=cx+(IRX+35)*math.cos(a); y=cy+(IRY+16.5)*math.sin(a)
    d.rectangle([x-2,y-1,x+2,y+1],fill=(230,190,100,255))
items=[]
spr=lambda k: SP[k]
heroes=['seonbi','uiwon','mudang','jangsu','gisaeng','sangin','baekjeong']
# 안쪽 원: 퇴마사 일곱(바깥쪽 고리) + 가운데에 견습 둘
for i,k in enumerate(heroes):
    a=-math.pi/2+2*math.pi*i/len(heroes)
    items.append((cx+IRX*math.cos(a), cy+IRY*math.sin(a), up(spr(k),2), k))
items.append((cx-22,cy+4,up(spr('boy'),2),'boy')); items.append((cx+22,cy+4,up(spr('girl'),2),'girl'))
# 바깥 큰 원: 보스 열다섯
bs=SP['bosses']
# 타원 둘레를 같은 길이로 나눠 자리(옆쪽이 몰리지 않게)
pts=[(-math.pi/2+2*math.pi*j/3600) for j in range(3600)]
L=[0]
for j in range(1,3600):
    a0,a1=pts[j-1],pts[j]; L.append(L[-1]+math.hypot(ORX*(math.cos(a1)-math.cos(a0)),ORY*(math.sin(a1)-math.sin(a0))))
# 앞쪽(아래 한가운데)에서 양옆으로 OPEN만큼은 비운다. pts는 위쪽에서 시작해 오른쪽으로 돈다
OPEN=math.radians(40); lo,hi=[next(j for j in range(3600) if pts[j]>=v) for v in (math.pi/2-OPEN,math.pi/2+OPEN)]
free=[j for j in list(range(hi,3600))+list(range(0,lo))]; S2=[0]
for a,b in zip(free,free[1:]): S2.append(S2[-1]+math.hypot(ORX*(math.cos(pts[b])-math.cos(pts[a])),ORY*(math.sin(pts[b])-math.sin(pts[a]))))
def at(frac):
    t=frac*S2[-1]; return pts[free[max(k for k in range(len(S2)) if S2[k]<=t)]]
bs=[up(f,2) for f in bs]   # 새로 그린 큰 보스는 퇴마사와 같은 2배(v23.7부터 열다섯 모두)
room=[f.width+24 for f in bs]   # 큰 보스일수록 자리를 넓게
for i,f in enumerate(bs):
    a=at((sum(room[:i])+room[i]/2-room[0]/2)/(sum(room)-room[0]/2-room[-1]/2))   # 제1막은 왼쪽 앞, 제15막은 오른쪽 앞
    items.append((min(max(cx+ORX*math.cos(a),f.width/2+8),W-f.width/2-8), cy+ORY*math.sin(a), f, 'boss%d'%i))   # 그림 밖으로 나가지 않게
# 그림자 + 뒤에서 앞으로
for x,y,im,k in sorted(items,key=lambda t:t[1]):
    sh=Image.new('RGBA',(im.width,8),(0,0,0,0)); ImageDraw.Draw(sh).ellipse([4,0,im.width-4,7],fill=(0,0,0,110))
    c.alpha_composite(sh,(int(x-im.width/2),int(y-4)))
    c.alpha_composite(im,(int(x-im.width/2),int(y-im.height)))
wisp=Image.new('RGBA',(W,H),(0,0,0,0)); wd=ImageDraw.Draw(wisp)
for i in range(12):
    a=2*math.pi*(i+0.25)/12; x=cx+(ORX+30)*math.cos(a)*rnd.uniform(0.85,1.05); y=cy+(ORY+10)*math.sin(a)-rnd.randrange(30,70)
    if in_title(x,y): continue
    for r,al in ((9,30),(6,60),(3,200)): wd.ellipse([x-r,y-r*1.3,x+r,y+r],fill=(120,230,210,al))
for _ in range(40):
    x,y=rnd.randrange(W),rnd.randrange(top+20,H)
    wd.rectangle([x,y,x+1,y+1],fill=(240,220,120,220))
c.alpha_composite(wisp)
import sys as _s; _s.path.insert(0,str(ROOT/'tools')); import readme_img as RI
out=RI.out_path('banner'); c.convert('RGB').save(out,optimize=True)
print('banner',out.name,c.size,'· README →',RI.point_readme('banner',['banner_ring.png','banner.png']))
print('README가 더는 가리키지 않는 옛 배너:',RI.stale(['banner']))
