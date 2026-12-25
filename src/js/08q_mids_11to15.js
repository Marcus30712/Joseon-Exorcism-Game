/* =================== v23.7 제11~15막 중간 보스의 새 기술 ===================
   규칙은 v23.5 그대로: 체력 절반에서 한 번 변하고, 지금 기술에 새 기술 하나가 더해진다 */
Object.assign(BSK, {
  /* 수풀 속 울음: 수풀 다섯 사이를 옮겨 다니다 마지막 수풀에서 튀어나온다 */
  reedCry: {
    label: '수풀 속 울음',
    mv: 0,
    place(e) {
      const P = G.P,
        a = rand() * TAU,
        [rx, ry] = bView(70, 16);
      e.tuft = [0, 1, 2, 3, 4].map(k => {
        const b1 = a + (k / 5) * TAU;
        return {x: P.x + Math.cos(b1) * rx, y: P.y + Math.sin(b1) * Math.min(ry, 66)};
      });
      for (const l of e.tuft) bBit({m: 'reed', x: l.x, y: l.y, on: l, life: 6, hold: e});
      e.ti = (rand() * 5) | 0;
      const l = e.tuft[e.ti];
      bPlace(e, l.x, l.y);
      l.shake = G.time + 0.5;
    },
    start(e) {
      e.n = 0;
      e.kt = ez(0.7);
      e.hidden = 1;
      this.place(e);
    },
    tick(e, dt) {
      if ((e.kt -= dt) > 0) return false;
      if (e.n < 4) {
        /* 바로 옆이 아닌 수풀로도 간다. 흙먼지가 길을 보여 준다 */
        e.n++;
        const from = e.tuft[e.ti];
        e.ti = (e.ti + 1 + ((rand() * 4) | 0)) % 5;
        const l = e.tuft[e.ti],
          t = ez(0.4);
        bBit({m: 'dust', x: from.x, y: from.y, x1: l.x, y1: l.y, life: t, hold: e});
        bPlace(e, l.x, l.y);
        l.shake = G.time + t + 0.35;
        e.kt = t + 0.1;
        return false;
      }
      if (e.n === 4) {
        e.n++;
        const l = e.tuft[e.ti],
          P = G.P,
          a = Math.atan2(P.y - l.y, P.x - l.x),
          len = clamp(Math.hypot(P.x - l.x, P.y - l.y) + 56, 120, 240),
          t = ez(0.78),
          act = e.act;
        l.eyes = G.time + t;
        bBit({m: 'say', x: l.x, y: l.y - 24, life: t, say: _t('응애…'), hold: e});
        bBeam(l.x, l.y, a, len, 26, t, {
          col: '#ffb060',
          on2() {
            if (e.act !== act) return;
            e.hidden = 0;
            e.dash = {x: l.x, y: l.y, a, len, sp: 380, d: 0, n: 0};
          }
        });
        e.kt = t + 0.75;
        return false;
      }
      G.bits = G.bits.filter(f => f.hold !== e);
      e.hidden = 0;
      return true;
    }
  },
  /* 경쇠 울리기: ㄱ자 경돌이 하나씩 울리며 두 다리 쪽으로 소리가 뻗는다 */
  stoneChime: bRep('경쇠 울리기', 12, 0.5, 1.5, 0.3, (e, i) => {
    const P = G.P;
    if (i % 6 === 0) {
      const [w, h] = bView(78, 14);
      e.ston = bMix(
        [-1, 0, 1].flatMap(k => [
          {x: P.x + k * w * 0.72 + rnd(-8, 8), y: P.y - Math.min(h, 74), s: 1},
          {x: P.x + k * w * 0.72 + rnd(-8, 8), y: P.y + Math.min(h, 74), s: -1}
        ])
      );
      e.ston.forEach((l, k) =>
        bBit({
          m: 'chime',
          x: l.x,
          y: l.y,
          flip: l.s < 0,
          at: ez(1) + k * ez(0.5),
          life: ez(1) + k * ez(0.5) + 0.3,
          n: k,
          hold: e
        })
      );
    }
    const l = e.ston[i % 6],
      t = ez(1);
    for (const d of [-1, 1])
      bBeam(l.x, l.y, l.s > 0 ? Math.PI / 2 + d * 0.72 : -Math.PI / 2 + d * 0.72, 210, 14, t, {
        col: '#9fe0c8',
        quiet: d > 0
      });
    snd([392, 440, 523, 587, 659, 784][i % 6], 0.5, 'sine', 0.05);
  }),
  /* 꼬리 물고 구르기: 퇴마사 둘레의 네모(좁은 화면에서는 화면 끝) 안에서 튕긴다. 튕길 길이 먼저 보인다.
     마지막에는 퇴마사 쪽으로 굴러와 곁에서 어지러워 멈춘다 */
  tailWheel: {
    label: '꼬리 물고 구르기',
    mv: 0,
    legs: 3,
    /* (x, y)에서 a쪽으로 가다 네모 끝에 닿는 데까지, 그리고 튕긴 뒤의 방향. last면 퇴마사에게로 */
    leg(x, y, a, last) {
      const P = G.P,
        d = Math.hypot(P.x - x, P.y - y);
      if (last) return {x, y, a: Math.atan2(P.y - y, P.x - x), len: clamp(d, 60, 240), b1: 0};
      const [w, h] = bView(140, 16),
        c = Math.cos(a),
        s = Math.sin(a),
        tx = Math.abs(c) < 0.01 ? 1e9 : ((c > 0 ? P.x + w : P.x - w) - x) / c,
        ty = Math.abs(s) < 0.01 ? 1e9 : ((s > 0 ? P.y + h : P.y - h) - y) / s,
        len = clamp(Math.min(tx > 0 ? tx : 60, ty > 0 ? ty : 60), 60, 340);
      return {x, y, a, len, b1: tx < ty ? Math.PI - a : -a};
    },
    show(e, l, t) {
      bBeam(l.x, l.y, l.a, l.len, 30, t, {dmg: 0, thin: 1, wide: 1, col: '#ffd070'}); // 바퀴의 지름만큼
    },
    start(e) {
      const t = ez(1.05);
      e.k = 0;
      e.kt = t;
      e.leg = this.leg(e.x, e.y, angTo(e, G.P));
      this.show(e, e.leg, t);
      e.whl = bHaz(e, 'wheel', 30, {r: 15, on: t, dmg: bdmg()});
    },
    tick(e, dt) {
      if (e.kt > 0) {
        if ((e.kt -= dt) > 0) return false;
        if (e.k >= this.legs) {
          e.whl.life = 0;
          return true;
        }
        e.k++;
        const l = e.leg;
        bRun(e, d => [l.x + Math.cos(l.a) * d, l.y + Math.sin(l.a) * d], l.len, 205);
        e.dash.a = l.a;
        const n = this.leg(l.x + Math.cos(l.a) * l.len, l.y + Math.sin(l.a) * l.len, l.b1, e.k === this.legs - 1);
        if (e.k < this.legs) this.show(e, n, l.len / 205);
        e.leg = n;
        return false;
      }
      if (e.dash) return false;
      G.shake = Math.max(G.shake, 3);
      particle(e.x, e.y, '#e8d0a0', 10, 90, 0.4);
      snd(150, 0.2, 'square', 0.05);
      e.kt = e.k >= this.legs ? 1.9 : 0.001;
      if (e.k >= this.legs) {
        e.whl.life = 0;
        bDaze(e, 1.7);
      }
      return false;
    }
  },
  /* 두 몸 휘두르기: 마주 도는 두 몸. 아치로 솟은 자리로 지나간다 */
  twinSweep: {
    label: '두 몸 휘두르기',
    mv: 0,
    start(e) {
      const on = ez(1.3);
      e.k = on + 4.4;
      e.kt = on + 1.6;
      bHaz(e, 'twin', e.k, {a: angTo(e, G.P), w: 1.02, on, dmg: bdmg() * 0.9});
    },
    tick(e, dt) {
      /* 멀어지면 두 몸을 끌고 따라온다 */
      const P = G.P,
        d = Math.hypot(P.x - e.x, P.y - e.y);
      if (d > 62) {
        const v = (Math.min(52, (d - 62) * 2.5) * dt) / d;
        e.x += (P.x - e.x) * v;
        e.y += (P.y - e.y) * v;
      }
      if ((e.kt -= dt) <= 0 && e.k > 1.6) {
        e.kt = ez(2);
        bBurst(e.x, e.y - 8, 10, 60, {spr: 'ember', col: '#ff8a3a', r: 4});
      }
      return (e.k -= dt) <= 0;
    }
  },
  /* 방패와 도끼 춤: 도끼가 반 바퀴를 쓸고, 방패가 선 쪽 반쪽만 안전하다. 두 번마다 곁으로 뛰어와 다시 겨누고 거꾸로 돈다 */
  shieldAxe: {
    label: '방패와 도끼 춤',
    mv: 0,
    start(e) {
      e.k = 0;
      e.kt = 0.2;
      e.dir = rand() < 0.5 ? -1 : 1;
    },
    tick(e, dt) {
      if ((e.kt -= dt) > 0) return false;
      if (e.k >= 5) return true;
      const i = e.k++,
        P = G.P,
        t = ez(i % 4 ? 1.2 : 1.35),
        a = angTo(e, P);
      let [x, y] = [e.x, e.y];
      if (Math.hypot(P.x - x, P.y - y) > 76) {
        /* 멀어지면 곁으로 뛰어든다. 같은 줄 위라 겨눈 쪽은 그대로다 */
        [x, y] = [P.x - Math.cos(a) * 60, P.y - Math.sin(a) * 60];
        bHop(e, x, y, 0.35, 26);
      }
      if (i === 4) {
        /* 마지막은 한 바퀴: 품 안으로 */
        bArc(x, y, 46, 140, 0, Math.PI, t, {col: '#ff8a4a'});
        bBit({m: 'axe', on: e, x: 0, y: 0, a: e.ga, spin: 1, at: t, life: t + 0.3, hold: e});
        e.kt = t + 1.4;
        return false;
      }
      if (i % 2) e.ga += e.dir * 0.6;
      else {
        e.dir *= -1;
        e.ga = a - e.dir * 1.2;
      }
      bArc(x, y, 0, 140, e.ga, Math.PI / 2, t, {col: '#ff8a4a', hold: e});
      bBit({m: 'axe', on: e, x: 0, y: 0, a: e.ga, at: t, life: t + 0.25, dir: e.dir, hold: e});
      bBit({m: 'guard', spr: 'shield', on: e, x: 0, y: 0, a: e.ga + Math.PI, life: t + 0.12, hold: e});
      e.kt = t + 0.12;
      return false;
    }
  }
});

/* ---------- 둘째 모습의 이름 · 빛깔 · 기술 · 말 · 피하는 법 ---------- */
BOSS.mabok.m2 = {
  n: '아기 울음을 내는 마복',
  col: '#ffb060',
  add: ['reedCry'],
  say: '응애… 응애… 이리 온, 가까이.',
  hint: '흔들리는 수풀을 눈으로 좇기!'
};
BOSS.myeongsa.m2 = {
  n: '가뭄을 울리는 명사',
  col: '#e8c078',
  add: ['stoneChime'],
  say: '경쇠가 울리면 강바닥이 드러난다!',
  hint: '경돌의 두 다리가 가리키는 쪽을 비키기!'
};
BOSS.jegeon.m2 = {
  n: '꼬리를 문 제건',
  col: '#f0d070',
  add: ['tailWheel'],
  say: '으허엉! 꼬리를 물었으니 멈출 수가 없다!',
  hint: '튕겨서 되돌아온다. 주황 점선 밖으로!'
};
BOSS.biyu.m2 = {
  n: '머리 하나에 몸이 둘인 비유',
  col: '#ff9a4a',
  add: ['twinSweep'],
  say: '한 머리에 두 몸이니, 갈 곳이 없으리라!',
  hint: '몸이 솟은 아치 밑으로 지나가기!'
};
BOSS.hyeongcheon.m2 = {
  n: '방패와 도끼로 춤추는 형천',
  col: '#ff9a5a',
  add: ['shieldAxe'],
  say: '머리가 없어도 춤은 멈추지 않는다!',
  hint: '도끼는 벤다. 방패 쪽으로 돌아서기!'
};
