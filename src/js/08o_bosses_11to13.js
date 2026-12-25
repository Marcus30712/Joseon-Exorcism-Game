/* =================== v23.7 제11~13막 보스의 새 기술 ===================
   숫자와 이야기의 출처: docs/superpowers/specs/2026-12-25-11to15-design.md
   짜는 법은 08e · 08j와 같다. 여기서 새로 쓰는 도구(bHaz · bRule · bRibbon …)는 08n에 있다. 표는 맨 아래 */

/* ---------- 제11막 상류 ---------- */
/* 번지는 늪: 3.6초 동안 커졌다가 마른다. z.R = 가장 클 때. 기술이 끊기면 걷힌다 */
function bogGo(z) {
  const u = z.max - z.life;
  z.r = z.life < 0.9 ? z.R * Math.max(0.2, z.life / 0.9) : Math.min(z.R, 11 + (z.R - 11) * (u / 3.6));
}
const bBog = (e, x, y, R1 = 42, life = 5.2) =>
  bZone(x, y, 11, life, '#5f8a3a', {R: R1, go: bogGo, look: 'bog', hold: e});
Object.assign(BSK, {
  /* 목 아홉이 차례로 뻗고, 뻗은 목은 한동안 길을 막는다. 한쪽으로 계속 돌면 엉킨다 */
  neckWeb: bRep('엉키는 아홉 목', 9, 0.42, 2.2, 0, (e, i) => {
    const P = G.P,
      x = e.x,
      y = e.y - 10,
      a = Math.atan2(P.y - y, P.x - x),
      len = clamp(Math.hypot(P.x - x, P.y - y) + 34, 90, 220),
      act = e.act;
    bBeam(x, y, a, len, 13, ez(0.78), {
      col: '#63c4b4',
      on2() {
        if (e.act !== act) return;
        bHaz(e, 'neck', 2.3, {x, y, a, len, n: i, dmg: 6 + G.stage * 3});
        if (i === 8) bDaze(e, 1.4, _t('목이… 엉켰다!'));
      }
    });
  }),
  /* 닿는 곳마다 못이 된다 */
  marshSpread: bRep('번지는 늪', 6, 0.64, 2.1, 0.4, (e, i) => {
    const [ax, ay] = i % 2 ? ahead(48) : ahead(0),
      x = ax + rnd(-9, 9),
      y = ay + rnd(-7, 7),
      t = ez(0.9),
      act = e.act;
    bBit({m: 'lob', spr: 'bogglob', x: e.x, y: e.y - 40, x1: x, y1: y, life: t});
    warn({x, y, r: 16, t, dmg: bdmg(), col: '#7fd06a', on2: () => e.act === act && bBog(e, x, y)});
  }),
  /* 스스로 고리를 이룬다: 똬리 속에서 몸 사이의 길을 따라 빠져나간다 */
  coilMaze: {
    label: '똬리를 틀다',
    hint: () => _t('똬리가 조여 옵니다. 몸과 몸 사이의 길을 따라 밖으로!'),
    mv: 0,
    start(e) {
      const {x, y} = G.P,
        z = ez(1);
      e.k = 6.5 * z;
      e.kt = 4.9 * z; // 조이는 끝에 가운데를 문다
      e.gx = x;
      e.gy = y;
      bHop(e, x, y - Math.min(112, H / 2 - 6), 0.5, 20);
      /* 감는 쪽과 방향은 나가는 길이 나무·바위에 가장 덜 막히는 것으로 */
      const o = {x, y, r0: 36, pitch: 46},
        a0 = rand() * TAU,
        d0 = rand() < 0.5 ? -1 : 1;
      let best = null;
      for (let i = 0; i < 24; i++) {
        const q = {...o, a: a0 + ((i >> 1) / 12) * TAU, dir: i % 2 ? -d0 : d0};
        q.room = coilRoom(q);
        if (!best || q.room > best.room + 0.5) best = q;
      }
      bHaz(e, 'coil', 6.3 * z, {...best, on: 0.3, t0: 1.6 * z, t1: 2.6 * z, t2: 6.1 * z, dmg: bdmg() * 0.7});
    },
    tick(e, dt) {
      if (e.kt > 0 && (e.kt -= dt) <= 0)
        warn({x: e.gx, y: e.gy, r: 40, t: ez(1.2), dmg: bdmg(), col: '#63c4b4', fx: 'slam'});
      return (e.k -= dt) <= 0;
    }
  },
  /* 흙으로 쌓은 네모난 대가 무너지며 네모꼴로 번진다. 문은 가운데에서 보아 언제나 같은 쪽에 있다.
     벽마다 0.7초 동안 문이 날 자리를 먼저 보여 준다 */
  terraceFall: bRep('무너지는 대', 5, 1.12, 3.5, 0, (e, i) => {
    const u = i % 2 ? -1 : 1,
      on = ez(0.7);
    if (!i) e.gu = rnd(0.12, 0.3);
    bHaz(e, 'square', on + 3.5, {
      x: e.x,
      y: e.y,
      s0: 14,
      v: 60,
      on,
      u: [0, 1, 2, 3].map(k => u * (e.gu + (k % 2 ? 0.1 : 0))),
      dmg: bdmg() * 0.8
    });
    G.shake = Math.max(G.shake, 3);
    snd(70, 0.4, 'sawtooth', 0.05);
  }),
  /* 네 귀퉁이의 뱀: 네모난 대 위에 갇힌 채, 두 겹 길을 도는 뱀 사이로 */
  cornerSnakes: {
    label: '네 귀퉁이의 뱀',
    mv: 0,
    start(e) {
      const {x, y} = G.P,
        [w, h] = bView(84);
      e.k = 0;
      e.kt = ez(1.9);
      [e.gx, e.gy] = [x, y];
      bHop(e, x, y - h - 16, 0.6, 24);
      bHaz(e, 'dais', ez(1.4) + 6.9, {x, y, w, h, on: ez(1.4), dmg: bdmg() * 0.8, out: 6 + G.stage * 3});
    },
    tick(e, dt) {
      if ((e.kt -= dt) > 0) return false;
      if (e.k++ >= 3) return true;
      e.kt = 2;
      warn({x: e.gx, y: e.gy, r: 25, t: ez(1.15), dmg: bdmg(), col: '#ffb04a', fx: 'slam'});
      if (e.k === 3) e.kt = 2.9;
      return false;
    }
  },
  /* 세 번 메우고 세 번 꺼졌다: 구덩이를 밟아 메운다. 남은 구덩이는 터져 늪이 된다 */
  fillThree: {
    label: '세 번 메우고 세 번 꺼지다',
    hint: () => _t('땅이 꺼집니다. 금빛 구덩이를 모두 밟아 메우세요'),
    mv: 0,
    start(e) {
      e.k = e.gm = 0;
      e.kt = 0.35;
      e.bt = 1.4;
    },
    tick(e, dt) {
      const P = G.P;
      if (G.rule && G.rule.k === 'pits' && (e.bt -= dt) <= 0) {
        e.bt += ez(1.3);
        warn({x: P.x, y: P.y, r: 16, t: ez(1), dmg: bdmg() * 0.8, col: '#63c4b4', fx: 'slam'});
      }
      if ((e.kt -= dt) > 0) return false;
      if (e.k >= 3) return true;
      const i = e.k++,
        life = ez([4.1, 3.7, 3.4][i]),
        a = rand() * TAU;
      e.bt = 1.1;
      e.kt = life + (i === 2 ? 2.2 : 0.9);
      bRule(e, 'pits', life, {
        L: [0, 1, 2].map(k => {
          const b1 = a + (k / 3) * TAU,
            [x, y] = bClear(P.x + Math.cos(b1) * 40, P.y + Math.sin(b1) * 38);
          return {x, y, ok: 0};
        }),
        end(R) {
          const left = R.L.filter(l => !l.ok);
          e.gm += left.length;
          for (const l of left) {
            warn({
              x: l.x,
              y: l.y,
              r: 40,
              t: ez(0.9),
              dmg: bdmg(),
              col: '#7fd06a',
              fx: 'slam',
              on2: () => e.act === 'fillThree' && bBog(e, l.x, l.y, 34, 3.4)
            });
            bBurst(l.x, l.y, 9, 56, {col: '#9fe06a'});
          }
          if (i === 2 && !e.gm) bDaze(e, 2, _t('또… 메워졌다!'));
        }
      });
      return false;
    }
  }
});

/* ---------- 제12막 화사 ---------- */
const FLOTSAM = ['jar', 'log', 'roof', 'door', 'log'];
const bobPath = (q, dt) => {
  q.u += dt;
  q.y = q.y0 + Math.sin(q.u * 3 + q.sd) * 5;
};
/* 물에 돌며 떠내려오는 것: 물살보다 빠르게 돈다 */
function gyrePath(q, dt) {
  q.oa += q.w * dt;
  q.x = q.ox + Math.cos(q.oa) * q.R;
  q.y = q.oy + Math.sin(q.oa) * q.R * 0.94;
}
Object.assign(BSK, {
  /* 뱀처럼 굽어 달린다. 굽이의 안쪽에 서면 지나간다 */
  serpentRun: bRep('뱀걸음', 2, 2, 1.3, 0.4, e => {
    const P = G.P,
      x0 = e.x,
      y0 = e.y,
      a = Math.atan2(P.y - y0, P.x - x0),
      len = clamp(Math.hypot(P.x - x0, P.y - y0) + 84, 170, 280),
      c = Math.cos(a),
      s = Math.sin(a),
      d0 = Math.hypot(P.x - x0, P.y - y0),
      side = rand() < 0.5 ? -1 : 1,
      /* 퇴마사 자리에서 줄이 굽이의 한가운데를 지나게 맞춘다 */
      at = d => {
        const o = Math.sin(((d - d0) / 132) * TAU) * 40 * Math.min(1, d / 34) * side;
        return [x0 + c * d - s * o, y0 + s * d + c * o];
      },
      n = Math.round(len / 17),
      act = e.act;
    bRibbon(
      Array.from({length: n + 1}, (_, i) => at((i / n) * len)),
      30,
      ez(1),
      0.028,
      {col: '#8f7ad8'},
      () => {
        if (e.act !== act) return;
        bRun(e, at, len, 330, (x, y) => bBit({m: 'stand', spr: 'splash', x, y: y - 4, life: 0.45}));
      }
    );
  }),
  /* 꾸짖는 소리에 밀려난다. 밀려날 자리에 물이 없도록 선다 */
  scoldPush: bRep('꾸짖는 소리', 2, 2.75, 0.9, 0, (e, i) => {
    const a = angTo(e, G.P),
      t = ez(1.65),
      s = rand() < 0.5 ? -1 : 1,
      half = 0.42,
      g1 = a + s * rnd(0.85, 1.15), // 가까운 틈
      g2 = g1 + Math.PI + rnd(-0.3, 0.3);
    for (const [p, q] of [
      [g1, g2],
      [g2, g1 + TAU]
    ])
      bArc(e.x, e.y, 74, 250, (p + q) / 2, (q - p) / 2 - half, t + ez(0.42), {col: '#5aa0e0', quiet: 1});
    bRule(e, 'shout', t + 0.26, {at: t, push: 60});
    bBit({
      m: 'say',
      on: e,
      x: 0,
      y: -84,
      life: 0.9,
      off: t - 0.15,
      say: [_t('네 이놈!'), _t('썩 물러가라!')][i],
      hold: e
    });
    bBit({m: 'shout', on: e, x: 0, y: -30, life: 0.5, off: t, hold: e});
  }),
  /* 온 고을에 물길이 난다. 물살이 줄마다 다른 쪽으로 민다 */
  townFlood: {
    label: '고을에 큰물이 들다',
    hint: () => _t('물길마다 흐르는 쪽이 다릅니다. 떠내려오는 것을 피하며 물살을 타세요'),
    mv: 0.6,
    start(e) {
      e.k = ez(1.2) + 8;
      e.kt = ez(0.5);
      e.n = 0;
      bRule(e, 'flow', e.k, {y: G.P.y, dir: rand() < 0.5 ? -1 : 1, sd: (rand() * 99) | 0, on: ez(1.2)});
    },
    tick(e, dt) {
      const R = G.rule,
        P = G.P;
      e.k -= dt;
      if (!R || R.k !== 'flow') return e.k <= 0;
      if ((e.kt -= dt) <= 0 && e.k > 2) {
        e.kt += ez(0.13);
        /* 줄을 띄엄띄엄 돌아가며 하나씩: 같은 줄에서는 1.17초마다 */
        const n = flowRow(R, P.y) + ((e.n++ * 4) % 9) - 4,
          v = flowV(R, n),
          far = Math.min(W / 2, 190) + 40,
          k = Math.abs(n * 7 + e.n) % 5;
        bBul(P.x - Math.sign(v) * far, 0, v > 0 ? 0 : Math.PI, 58 + Math.abs(v), {
          spr: FLOTSAM[k],
          r: 9,
          col: '#c8965a',
          life: (far * 2) / 84,
          u: 0,
          sd: n,
          y0: R.y + n * FLOW_H,
          path: bobPath,
          hold: e
        });
      }
      return e.k <= 0;
    }
  },
  /* 밀물이 한쪽을 덮었다가 빠진다. 빠지는 물을 따라 되돌아간다 */
  tideLine: bRep('밀물과 썰물', 3, 2.3, 1.7, 0.5, (e, i) => {
    const P = G.P,
      on = ez(1.35);
    e.ga = i ? e.ga + Math.PI + rnd(-0.5, 0.5) : rand() * TAU;
    bHaz(e, 'tide', on + 2.05, {
      a: e.ga,
      c: P.x * Math.cos(e.ga) + P.y * Math.sin(e.ga) + 36,
      on,
      dmg: bdmg()
    });
  }),
  /* 소용돌이가 끌고 돈다. 암초와 떠도는 통나무 사이로 */
  whirlpool: {
    label: '소용돌이',
    mv: 0,
    start(e) {
      const P = G.P,
        a = rand() * TAU,
        x = P.x + Math.cos(a) * 66,
        y = P.y + Math.sin(a) * 62,
        dir = rand() < 0.5 ? -1 : 1,
        on = ez(1.2),
        b0 = a + Math.PI,
        act = e.act;
      e.k = on + 6.6;
      e.kt = on + 4.8;
      [e.gx, e.gy] = [x, y];
      bHop(e, x, y, on, 40);
      bRule(e, 'swirl', on + 6.2, {x, y, dir, v: 40, on});
      warn({
        x,
        y,
        r: 26,
        t: on,
        dmg: bdmg(),
        col: '#3f96cc',
        fx: 'slam',
        on2: () => e.act === act && bZone(x, y, 24, 6, '#2c76aa', {hold: e})
      });
      /* 암초 다섯: 퇴마사 자리는 비운다 */
      for (let k = 0; k < 5; k++) {
        const b1 = b0 + dir * (0.9 + k * 1.12),
          r = k % 2 ? 102 : 64,
          [X, Y] = [x + Math.cos(b1) * r, y + Math.sin(b1) * r * 0.94];
        warn({
          x: X,
          y: Y,
          r: 11,
          t: on,
          dmg: bdmg(),
          col: '#8a8f9a',
          on2() {
            if (e.act !== act) return;
            bZone(X, Y, 10, 5.4, '#5a6a7a', {hold: e, bare: 1});
            bBit({m: 'stand', spr: 'reef', on: G.ezones[G.ezones.length - 1], x: 0, y: -6, life: 5.4, hold: e}); // 되살아나도 장판과 함께 남게
          }
        });
      }
      for (const [r, da] of [
        [80, 2.4],
        [80, 5.5]
      ]) {
        const q = bBul(x, y, 0, 0, {
          spr: 'log',
          r: 8,
          col: '#a8703c',
          life: on + 5.6,
          ghost: 1,
          ox: x,
          oy: y,
          R: r,
          oa: b0 + dir * da,
          w: (dir * 78) / r,
          path(q, dt2) {
            if (q.life < 5.7) q.ghost = 0;
            gyrePath(q, dt2);
          },
          wait: on,
          hold: e
        });
        gyrePath(q, 0);
      }
    },
    tick(e, dt) {
      if (e.kt > 0 && (e.kt -= dt) <= 0) bArc(e.gx, e.gy, 0, 66, 0, Math.PI, ez(1.3), {col: '#7fd0f4', fx: 'slam'});
      return (e.k -= dt) <= 0;
    }
  },
  /* 온 땅이 물이다. 나룻배가 가라앉기 전에 다음 배로 */
  ferry: {
    label: '나룻배 갈아타기',
    hint: () => _t('물 위에서는 나룻배만 안전합니다. 금이 가면 다음 배로 옮겨 타세요'),
    mv: 0,
    start(e) {
      const P = G.P,
        z = ez(1),
        dir = rand() < 0.5 ? -1 : 1;
      let [x, y] = [P.x + dir * 26, P.y];
      const L = [0, 1, 2, 3].map(k => {
        if (k) {
          const side = k % 2 ? rand() < 0.5 : null;
          if (side === null) x += (rand() < 0.5 ? -1 : 1) * 60;
          else y += side ? 35 : -35;
        }
        return {
          x,
          y,
          a: k ? (0.3 + k * 2.1) * z : 0.3,
          s: k === 3 ? 99 : (0.3 + (k + 1) * 2.1 + 1.05) * z,
          from: [(k % 2 ? 1 : -1) * dir * 230, 0]
        };
      });
      e.k = 9.3 * z;
      bHop(e, P.x, P.y - Math.min(96, H / 2 - 4), 0.6, 24);
      bRule(e, 'ferry', 9 * z, {L, on: 1.6 * z, vx: dir * 11, vy: 0, wet: 0});
    },
    tick(e, dt) {
      const R = G.rule;
      if (R && R.k === 'ferry' && !(e.hop > 0)) {
        /* 화사도 지금 떠 있는 배를 따라 흐른다 */
        const l = R.L.filter(q => R.t > q.a - 0.4).pop() || R.L[0],
          [x, y] = boatAt(R, l, R.t),
          dx = x - e.x,
          dy = y - Math.min(92, H / 2 - 26) - e.y,
          d = Math.hypot(dx, dy) || 1,
          v = Math.min(d, 34 * dt);
        e.x += (dx / d) * v;
        e.y += (dy / d) * v;
      }
      return (e.k -= dt) <= 0;
    }
  }
});

/* ---------- 제13막 제강 ---------- */
const NOTE_COL = ['#5aa0ff', '#ff5a4a', '#ffd24a', '#ffffff', '#b48aff'];
/* 줄지어 추는 음표: 모두 한 몸처럼 움직인다(o = 줄 전체의 자리) */
function latticePath(q) {
  q.x = q.o.x + q.gx;
  q.y = q.o.y + q.gy;
  if (q.ghost && q.o.t > q.o.on) q.ghost = 0;
}
/* 여섯 발이 구르는 벌집 자리: 세 빛깔로 나눈다 */
const HEX = 44;
function hexNear(ox, oy, R0) {
  const L = [],
    P = G.P,
    h = HEX * 0.866,
    r0 = Math.round((P.y - oy) / h);
  for (let r = r0 - 4; r <= r0 + 4; r++) {
    const y = oy + r * h,
      c0 = Math.round((P.x - ox - (r * HEX) / 2) / HEX);
    for (let c = c0 - 4; c <= c0 + 4; c++) {
      const x = ox + c * HEX + (r * HEX) / 2;
      if (Math.hypot(x - P.x, y - P.y) < R0 && Math.abs(x - P.x) < W / 2 + 24 && Math.abs(y - P.y) < H / 2 + 24)
        L.push([x, y, (((c - r) % 3) + 3) % 3]);
    }
  }
  return L;
}
const TEMPO = [1.5, 1.25, 1.1, 1, 0.95, 0.9, 0.86, 0.82, 0.8, 0.78],
  TEMPO_SAY = {0: () => _t('진양조'), 2: () => _t('중모리'), 5: () => _t('자진모리'), 7: () => _t('휘모리')};
const SEVEN = () => [_t('하루'), _t('이틀'), _t('사흘'), _t('나흘'), _t('닷새'), _t('엿새'), _t('이레')];
Object.assign(BSK, {
  /* 머리 위에 차례가 미리 뜬다. 바닥의 예고는 박자 직전에야 */
  danceScore: {
    label: '춤사위',
    mv: 0,
    start(e) {
      e.k = 0;
      e.kt = 0.25;
    },
    tick(e, dt) {
      if ((e.kt -= dt) > 0) return false;
      if (e.k >= 2) return true;
      const n = 4 + e.k++,
        beat = ez(1),
        lead = ez(1.1),
        seq = [];
      while (seq.length < n) {
        const m = 'LRUDIO'[(rand() * 6) | 0],
          p = seq[seq.length - 1];
        if (m !== p) seq.push(m);
      }
      const life = lead + n * beat + 0.1;
      bRule(e, 'score', life, {x: G.P.x, y: G.P.y, seq, beat, lead, i: 0});
      e.kt = life + ez(0.7);
      return false;
    }
  },
  /* 음표가 줄지어 한쪽으로 움직인다. 화살표 쪽으로 함께 걸으면 닿지 않는다 */
  latticeDance: {
    label: '줄지어 추는 춤',
    mv: 0,
    start(e) {
      const P = G.P,
        o = {x: P.x, y: P.y, t: 0, on: ez(1.1), a: rand() * TAU, vx: 0, vy: 0},
        S = 46,
        nx = Math.ceil((Math.min(W / 2, 240) + 60) / S),
        ny = Math.ceil((Math.min(H / 2, 220) + 60) / S);
      o.a = (Math.round(o.a / (TAU / 8)) * TAU) / 8;
      e.lat = o;
      bBit({m: 'dance', on: e, x: 0, y: 0, o, life: 60, hold: e});
      e.k = 0;
      e.kt = o.on;
      for (let i = -nx; i < nx; i++)
        for (let j = -ny; j < ny; j++)
          bBul(0, 0, 0, 0, {
            spr: 'note' + ((((i + j * 2) % 5) + 5) % 5),
            col: NOTE_COL[(((i + j * 2) % 5) + 5) % 5],
            r: 5,
            life: 60,
            ghost: 1,
            wait: 1,
            o,
            gx: (i + 0.5) * S,
            gy: (j + 0.5) * S,
            path: latticePath,
            hold: e
          });
    },
    tick(e, dt) {
      const o = e.lat,
        beat = ez(1.12);
      o.t += dt;
      e.kt -= dt;
      /* 한 박자: 0.24초 쉬고 나머지 동안 62칸 */
      const u = 1 - e.kt / beat;
      if (e.k && u > 0.2) {
        const x = (Math.cos(o.a) * 62 * dt) / (beat * 0.8),
          y = (Math.sin(o.a) * 62 * dt) / (beat * 0.8);
        o.x += x;
        o.y += y;
        e.x += x; // 제강도 함께 춤춘다
        e.y += y;
      }
      if (e.kt > 0) return false;
      if (e.k >= 8) {
        for (const q of G.ebul) if (q.o === o) q.life = 0;
        G.bits = G.bits.filter(f => f.o !== o);
        return true;
      }
      if (e.k) o.a = o.b1;
      /* 다음 쪽: 바로 되돌아가지는 않는다 */
      do o.b1 = (((rand() * 8) | 0) * TAU) / 8;
      while (angDiff(o.b1, o.a) > 2.6 || angDiff(o.b1, o.a) < 0.1);
      e.k++;
      e.kt += beat;
      snd(e.k % 2 ? 110 : 160, 0.16, 'triangle', 0.07);
      return false;
    }
  },
  /* 느린 장단에서 빠른 장단으로. 박자마다 세 빛깔 가운데 하나만 비운다 */
  hwimori: {
    label: '휘모리',
    hint: () => _t('장단이 점점 빨라집니다. 발이 떨어지지 않는 자리로 한 칸씩'),
    mv: 0,
    start(e) {
      e.k = 0;
      e.kt = 0.2;
      e.gs = 0;
      [e.gx, e.gy] = [G.P.x, G.P.y];
    },
    tick(e, dt) {
      if ((e.kt -= dt) > 0) return false;
      if (e.k >= TEMPO.length) return true;
      const i = e.k++,
        t = ez(TEMPO[i]);
      e.gs = (e.gs + (rand() < 0.5 ? 1 : 2)) % 3; // 비는 빛깔
      if (TEMPO_SAY[i]) bBit({m: 'say', on: e, x: 0, y: -70, life: 1.2, say: TEMPO_SAY[i](), hold: e});
      for (const [x, y, c] of hexNear(e.gx, e.gy, 158)) {
        if (c === e.gs) continue;
        warn({x, y, r: 24, t, dmg: bdmg() * 0.85, col: '#ff8a3a', quiet: 1});
        if (!((Math.round(x) + Math.round(y)) % 2))
          bBit({m: 'drop', spr: 'beoseon', x, y: y + 6, at: t, rot: hash(i, x) - 0.5});
      }
      e.kt += t + (i === TEMPO.length - 1 ? 1.4 : 0); // 더해 가야 장단이 밀리지 않는다
      return false;
    }
  },
  /* 네 조각으로 갈라져 박자마다 자리를 바꾸며 뛰어내린다 */
  fourSacks: bRep('네 조각 춤', 8, 1, 1.4, 0, (e, i) => {
    const P = G.P,
      k = i % 4;
    if (!k) {
      [e.gx, e.gy, e.ga] = [P.x, P.y, rand() * TAU];
    }
    const put = (n, R1, da, r) => {
      for (let j = 0; j < n; j++) {
        const a = e.ga + da + (j / n) * TAU;
        bFall('sack', e.gx + Math.cos(a) * R1, e.gy + Math.sin(a) * R1, r, ez(1), {
          col: '#ff9a3a',
          fx: 'slam',
          quiet: j > 0
        });
      }
    };
    // 넷 → 엇갈려 넷 → 가운데로 모임 → 여덟로 흩어짐
    if (k === 0) put(4, 47, 0, 26);
    else if (k === 1) put(4, 47, TAU / 8, 26);
    else if (k === 2) put(1, 0, 0, 38);
    else put(8, 64, TAU / 16, 24);
  }),
  /* 자루를 뒤집는다: 먼저 원 안이 터지고, 곧이어 원 밖이 터진다 */
  insideOut: bRep('안팎 뒤집기', 3, 2.75, 1.2, 0.2, e => {
    const P = G.P,
      t = ez(1.2),
      a = rand() * TAU,
      act = e.act,
      L = [[P.x, P.y]];
    for (let k = 0; k < 3; k++)
      L.push([P.x + Math.cos(a + (k / 3) * TAU) * 78, P.y + Math.sin(a + (k / 3) * TAU) * 74]);
    L.forEach(([x, y], k) =>
      warn({
        x,
        y,
        r: 31,
        t,
        dmg: bdmg(),
        col: '#ff9a3a',
        fx: 'slam',
        on2() {
          if (k || e.act !== act) return;
          const u = ez(0.95);
          G.lamp = {t: u, max: u, flip: 1, L: L.map(([X, Y]) => ({x: X, y: Y, r: 31}))};
        }
      })
    );
  }),
  /* 하루에 한 구멍씩, 이레 */
  sevenHoles: {
    label: '일곱 구멍',
    hint: () => _t('하루에 한 구멍씩 뚫립니다. 빛줄기가 도는 쪽으로 함께 도세요'),
    mv: 0,
    start(e) {
      e.k = 0;
      e.kt = 0.3;
      e.bt = 0;
      e.sa = rand() * TAU;
      e.dir = rand() < 0.5 ? -1 : 1;
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.kt <= 0) {
        if (e.k >= 7) return true;
        e.k++;
        e.kt = e.k === 7 ? ez(1.4) + 2.2 : ez(1.35);
        bBit({m: 'say', on: e, x: 0, y: -84, life: 1.1, say: SEVEN()[e.k - 1], hold: e});
        snd(120 + e.k * 40, 0.3, 'square', 0.05);
        G.shake = Math.max(G.shake, 3);
        if (e.k === 7) {
          const a = angTo(e, G.P);
          for (let j = 0; j < 7; j++)
            bBeam(e.x, e.y - 8, a + (j / 7) * TAU, 300, 18, ez(1.4), {
              col: ['#5aa0ff', '#ff5a4a', '#ffd24a', '#ffffff', '#8a6aff'][j % 5],
              quiet: j
            });
          bBit({m: 'daze', on: e, x: 0, y: 0, life: 1.9, off: ez(1.5), hold: e});
        }
      }
      if (e.k && e.k < 7 && (e.bt -= dt) <= 0) {
        e.bt += 0.15;
        e.sa += e.dir * 0.066;
        for (let j = 0; j < e.k; j++)
          bBul(e.x, e.y - 10, e.sa + (j / e.k) * TAU, 66, {spr: 'ray' + (j % 5), col: NOTE_COL[j % 5], r: 4, face: 1});
      }
      return false;
    }
  }
});

/* ---------- 모습마다의 이름 · 빛깔 · 기술 ---------- */
BOSS.sangryu.p2 = bForm(
  '산을 삼킨 상류',
  '#63c4b4',
  ['spiral', 'slam'],
  ['neckWeb', 'marshSpread'],
  'coilMaze',
  '산 아홉을 먹었다. 이 고개도 내 밥이다!'
);
BOSS.sangryu.p3 = bForm(
  '대를 무너뜨린 상류',
  '#d8c890',
  null,
  ['terraceFall', 'cornerSnakes'],
  'fillThree',
  '메워 보아라. 세 번을 메워도 세 번 꺼진다!'
);
BOSS.hwasa.p2 = bForm(
  '큰물을 부른 화사',
  '#b89ed4',
  ['coil', 'spiral'],
  ['serpentRun', 'scoldPush'],
  'townFlood',
  '누가 나루에 섰느냐! 온 고을을 물에 담그리라!'
);
BOSS.hwasa.p3 = bForm(
  '물길이 된 화사',
  '#7fd0f4',
  null,
  ['tideLine', 'whirlpool'],
  'ferry',
  '이제 이 강이 곧 나다. 건널 테면 건너 보아라!'
);
BOSS.jegang.p2 = bForm(
  '흥이 오른 제강',
  '#ffc04a',
  ['blink', 'ring2'],
  ['danceScore', 'latticeDance'],
  'hwimori',
  '덩 덩 덕 쿵 덕! 덩 덩 덕 쿵 덕!'
);
BOSS.jegang.p3 = bForm(
  '일곱 구멍이 뚫린 혼돈',
  '#ff7a4a',
  null,
  ['fourSacks', 'insideOut'],
  'sevenHoles',
  '…보인다. 들린다. 아아, 시끄럽구나!'
);
