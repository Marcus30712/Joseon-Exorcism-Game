#!/usr/bin/env python3
"""홈 화면 앱 아이콘(v23.2.1 「갓과 부적」)을 그린다. 파이썬에 처음부터 있는 것만 쓴다.
  python3 tools/app_icon.py           # docs/app/의 아이콘 네 장을 새로 쓴다
  python3 tools/app_icon.py --check   # 지금 파일이 그린 것과 같은지만 본다
그림은 64×64칸 한 장이고, 정수배로만 키워 도트가 뭉개지지 않는다.
  icon-180 (아이폰 60pt)      가장자리 두 칸씩을 뺀 60칸 × 3
  icon-192 (아이폰 64pt)      64칸 × 3
  icon-512                    64칸 × 8
  icon-maskable-512 (안드로이드) 둥글게 잘려도 되게 둘레를 11칸씩 넓힌 86칸 × 6, 가장자리 2픽셀을 뺌
그림을 고치면 src/shell.html · manifest.webmanifest · sw.js의 주소 끝 ?v= 번호를 함께 올린다
(안드로이드는 주소가 그대로면 이미 추가한 아이콘을 바꾸지 않을 수 있다).
"""
import math, pathlib, struct, sys, zlib

OUT = pathlib.Path(__file__).resolve().parent.parent / 'docs' / 'app'
B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


class Board:
    """w×h칸 도트판. 자리는 늘 64칸 그림의 자리로 적고, 왼쪽 위가 (-o, -o)이다."""

    def __init__(s, n, o=0):
        s.n, s.o = n, o
        s.m = [[(0, 0, 0)] * n for _ in range(n)]
        s.span = range(-o, n - o)

    def dot(s, x, y, c):
        if -s.o <= x < s.n - s.o and -s.o <= y < s.n - s.o:
            s.m[y + s.o][x + s.o] = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))

    def poly(s, P, c):
        for y in s.span:
            xs = []
            for i, (x0, y0) in enumerate(P):
                x1, y1 = P[(i + 1) % len(P)]
                if (y0 <= y + .5) != (y1 <= y + .5):
                    xs.append(x0 + (y + .5 - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(round(a), round(b)):
                    s.dot(x, y, c)
        return s

    def oval(s, x0, y0, x1, y1, c):
        cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
        for y in s.span:
            for x in s.span:
                if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1:
                    s.dot(x, y, c)
        return s

    def line(s, x0, y0, x1, y1, c, t):
        a = math.atan2(y1 - y0, x1 - x0)
        u, v = -math.sin(a) * t / 2, math.cos(a) * t / 2
        return s.poly([(x0 + u, y0 + v), (x1 + u, y1 + v), (x1 - u, y1 - v), (x0 - u, y0 - v)], c)

    def rect(s, x, y, w, h, c):
        return s.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], c)

    def sky(s, C):
        """위에서 아래로 바뀌는 밤하늘. 두 색 사이는 바둑점으로 섞는다."""
        for y in s.span:
            v = max(0, min(.9999, (y + .5) / 64 * 1.05)) * (len(C) - 1)
            for x in s.span:
                s.dot(x, y, C[int(v) + (v % 1 > (B4[y % 4][x % 4] + .5) / 16)])


INK, HAT, SKIN, SHADE, ROBE = '#1a1220', '#0b0912', '#f0bd94', '#c08262', '#efe7d6'
# 부적의 무늬: 뜻이 있는 글자가 아니라 지은 무늬다
GLYPH = '''
...RRR...
..R...R..
...RRR...
....R....
RRRRRRRRR
....R....
.RRRRRRR.
.R..R..R.
.RRRRRRR.
....R....
..R.R.R..
.R..R..R.
R...R...R'''.split()


def bead(c, x, y, col, lit):
    c.oval(x - 2.1, y - 2.1, x + 2.1, y + 2.1, '#0c0a14').oval(x - 1.5, y - 1.5, x + 1.5, y + 1.5, col).rect(x - 1, y - 1, 1, 1, lit)


def talisman(c, x, y, w=13, h=30):
    c.rect(x - 1, y - 1, w + 2, h + 2, '#5a2010').rect(x, y, w, h, '#f6cf4e').rect(x, y, 2, h, '#d29a2c')
    c.rect(x + w - 2, y, 2, h, '#ffe88e').rect(x + 2, y, w - 4, 1, '#ffe88e')
    for j, row in enumerate(GLYPH):
        for i, q in enumerate(row):
            if q == 'R':
                c.rect(x + 2 + i, y + 2.6 + j * 1.45, 1.02, 1.5, '#c81e1c')


def paint(n, o=0):
    c = Board(n, o)
    c.sky(['#0d1030', '#1b2154', '#34307a', '#5a3f8c'])
    # 보름달
    c.oval(7, -6, 59, 46, '#a87a30').oval(8.4, -4.6, 57.6, 44.6, '#f2c860').oval(10, -3, 56, 42, '#fbe7a4').oval(14, 0, 50, 34, '#fff4cc')
    for x, y, r in ((17, 20, 3), (48, 13, 3.6), (46, 30, 2.4), (22, 34, 2)):
        c.oval(x - r, y - r, x + r, y + r, '#f2d68c')
    # 구름
    for y, x0, x1 in ((40, -14, 13), (43, -14, 17), (39, 51, 78), (42.4, 48, 78)):
        c.rect(x0, y, x1 - x0, 2.4, '#4a4590').oval(x0 - 1.2, y, x0 + 1.2, y + 2.4, '#4a4590').oval(x1 - 1.2, y, x1 + 1.2, y + 2.4, '#4a4590')
        c.rect(x0 + 1, y, x1 - x0 - 2, .9, '#7a74c0')
    # 두루마기와 깃
    c.poly([(-4.364, 80), (7, 55), (20, 48), (44, 48), (57, 55), (68.364, 80)], '#1a1626')
    c.poly([(-3.6, 80), (8.4, 56), (21, 49.2), (43, 49.2), (55.6, 56), (67.6, 80)], ROBE)
    c.poly([(-3.6, 80), (8.4, 56), (21, 49.2), (24, 49.2), (14.833, 80)], '#b9ab9c')
    c.poly([(52, 54.4), (55.6, 56), (67.6, 80), (56.414, 80)], '#ffffff')
    c.poly([(23, 46), (32, 60), (41, 46), (44, 49.4), (32, 71.533), (20, 49.4)], '#1f2c5e')
    c.poly([(25, 45), (32, 56), (39, 45), (41, 47), (32, 60), (23, 47)], '#ffffff')
    # 목과 얼굴. 이마는 갓 그늘에 든다
    c.poly([(27, 42), (37, 42), (37, 48), (32, 54), (27, 48)], '#a4644c')
    c.poly([(18.6, 26), (45.4, 26), (45.6, 35), (42.6, 42.6), (35, 48.6), (29, 48.6), (21.4, 42.6), (18.4, 35)], INK)
    c.poly([(20, 26), (44, 26), (44.2, 35), (41.4, 41.8), (34.6, 47.2), (29.4, 47.2), (22.6, 41.8), (19.8, 35)], SKIN)
    c.poly([(20, 26), (24, 26), (25, 40), (29.4, 47.2), (22.6, 41.8), (19.8, 35)], SHADE)
    c.poly([(20, 25), (44, 25), (44, 29.6), (32, 32), (20, 29.6)], '#6a3a38')
    for s in (-1, 1):  # 귀밑머리
        c.rect(32 + s * 12.2 - 1.2, 26, 2.4, 9, INK)
    # 부릅뜬 눈
    for s in (-1, 1):
        X = lambda v: 32 + s * v
        c.poly([(X(2.2), 35.4), (X(9.8), 32.6), (X(10.2), 36.4), (X(8), 38.6), (X(3.4), 38.2)], INK)
        c.poly([(X(3.2), 35.8), (X(9), 33.8), (X(9.2), 36.2), (X(7.6), 37.6), (X(3.9), 37.3)], '#fff6dc')
        c.oval(min(X(4.6), X(8)), 33.7, max(X(4.6), X(8)), 37.7, '#ff9a1c').rect(X(6.3) - .7, 34.6, 1.4, 2.6, '#1a0c10')
        c.line(X(1.6), 33.8, X(10.6), 30, INK, 2.2)
    c.line(32.6, 37, 33.6, 41.4, SHADE, 1.5).line(28.6, 44.4, 36, 44, '#7a3430', 1.6)
    # 갓: 위로 솟은 대우와 넓은 양태
    c.poly([(21, 24), (22.6, 7), (26, 3.4), (38, 3.4), (41.4, 7), (43, 24)], HAT)
    c.poly([(22.6, 23), (24, 8), (27, 4.8), (37, 4.8), (40, 8), (41.4, 23)], '#211d2e')
    c.poly([(34, 4.8), (37, 4.8), (40, 8), (41.4, 23), (37, 23)], '#3a3450')
    for x in (26.6, 30, 33.4):
        c.line(x, 6, x - (32 - x) * .12, 20, '#332e46', .9)
    c.poly([(22.2, 18.6), (41.8, 18.6), (42.4, 22), (21.6, 22)], '#8c1f2c').rect(22.4, 18.8, 19.4, 1, '#c83a3c')
    c.poly([(-3, 29.6), (4, 24), (18, 21), (46, 21), (60, 24), (67, 29.6), (58, 30.4), (44, 28.6), (20, 28.6), (6, 30.4)], HAT)
    c.poly([(1, 27.8), (6, 24.8), (18.4, 22), (45.6, 22), (58, 24.8), (63, 27.8), (46, 25.6), (18, 25.6)], '#2a2538')
    c.line(9, 25, 24, 22.7, '#5a5472', 1).line(41, 22.7, 54, 24.8, '#5a5472', 1)
    # 갓끈에 꿴 구슬. 오른쪽은 부적에 가린다
    for s in (-1, 1):
        for k, (x, y) in enumerate(((14.6, 31), (13.8, 35.4), (14.4, 39.8), (16.4, 44), (19.6, 47.8), (23.6, 51.2), (27.6, 54.4))):
            if s < 0 or k > 3:
                bead(c, 32 + s * (32 - x), y, *(('#2fb39a', '#c8fff0') if k % 2 else ('#f0a02c', '#fff0b0')))
    # 부적과 그것을 쥔 손
    talisman(c, 45, 27.4)
    c.poly([(41.6, 66), (41.6, 57), (43, 53), (46, 51), (58, 51), (60.4, 53.4), (60.4, 60), (58, 66)], INK)
    c.poly([(42.8, 64), (42.8, 57.4), (44, 54), (46.4, 52.2), (57.6, 52.2), (59.2, 54), (59.2, 59.6), (57, 64)], SKIN)
    for x in (47.4, 51.4, 55.4):
        c.rect(x, 52.4, 1.1, 6.4, '#a8664e')
    c.rect(42.8, 58.8, 14, 1.1, '#a8664e').poly([(42.8, 54.6), (45.6, 53), (45.6, 58.6), (42.8, 58.6)], '#ffd6b0')
    c.poly([(34.739, 80), (40.4, 61.4), (60.4, 61.4), (66.87, 80)], INK).poly([(35.459, 80), (41.6, 62.6), (59.4, 62.6), (65.541, 80)], ROBE)
    return c.m


def scale(m, k, cut=0):
    """k배로 키우고 가장자리 cut픽셀을 잘라 낸다."""
    rows = [b''.join(bytes(p) * k for p in r) for r in m for _ in range(k)]
    n = len(rows) - cut
    return [r[cut * 3:n * 3] for r in rows[cut:n]]


def icons():
    m = paint(64)
    return {
        'icon-180.png': scale([r[2:62] for r in m[2:62]], 3),
        'icon-192.png': scale(m, 3),
        'icon-512.png': scale(m, 8),
        'icon-maskable-512.png': scale(paint(86, 11), 6, 2),
    }


def png(rows):
    part = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    n = len(rows)
    return (b'\x89PNG\r\n\x1a\n' + part(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 2, 0, 0, 0))
            + part(b'IDAT', zlib.compress(b''.join(b'\0' + r for r in rows), 9)) + part(b'IEND', b''))


def pixels(data):
    """png()가 쓴 파일의 그림 부분(압축 방식이 달라도 그림이 같으면 같다)."""
    i, z = 8, b''
    while i < len(data):
        n = struct.unpack('>I', data[i:i + 4])[0]
        if data[i + 4:i + 8] == b'IDAT':
            z += data[i + 8:i + 8 + n]
        i += n + 12
    return zlib.decompress(z)


def main():
    try: sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception: pass
    bad = []
    for name, rows in icons().items():
        f = OUT / name
        if '--check' in sys.argv:
            want = b''.join(b'\0' + r for r in rows)
            if not f.exists() or pixels(f.read_bytes()) != want:
                bad.append(name)
        else:
            f.write_bytes(png(rows))
            print(name, f'{len(rows)}×{len(rows)}', f.stat().st_size, '바이트')
    if bad:
        print('FAIL app_icon --check: 그린 것과 다름', ', '.join(bad), '— python3 tools/app_icon.py 로 다시 만드세요')
        sys.exit(1)
    if '--check' in sys.argv:
        print('PASS app_icon --check')


if __name__ == '__main__':
    main()
