/* =================== v23.7 제14~15막 보스의 새 기술 ===================
   짜는 법은 08o와 같다. 표는 맨 아래 */

/* ---------- 제14막 궁기 ---------- */
const QUILL = {spr: 'quill', col: '#f4e8d0', r: 4, face: 1},
  ICEQ = {spr: 'icequill', col: '#d8f0ff', r: 4, face: 1};
const quillOf = e => ((e.pn || 0) > 1 ? ICEQ : QUILL);
/* 다투는 두 넋: 소는 빠르지만 굼뜨게 돌고, 범은 느리지만 날래게 돈다 */
function beastPath(q, dt, P) {
  q.wait -= dt;
  if (q.wait > 0) return;
  q.ghost = 0;
  const to = Math.atan2(P.y - 4 - q.y, P.x - q.x),
    da = Math.atan2(Math.sin(to - q.ta), Math.cos(to - q.ta));
  q.ta += clamp(da, -q.turn * dt, q.turn * dt);
  q.vx = Math.cos(q.ta) * q.sp * G.mods.eBul;
  q.vy = Math.sin(q.ta) * q.sp * G.mods.eBul;
}
/* 땅에 꽂힌 가시: 떨어져 꽂히고(on), 눕고, 한꺼번에 날아간다(go) */
function plantPath(q, dt) {
  q.u += dt;
  q.ghost = q.u < q.on ? 1 : 0;
  if (q.u < q.go || q.fly) return;
  q.fly = 1;
  q.vx = Math.cos(q.a) * 190 * G.mods.eBul;
  q.vy = Math.sin(q.a) * 190 * G.mods.eBul;
}
Object.assign(BSK, {
  /* 곧은 자부터 먹는다: 한쪽으로 곧게 걸으면 그 길을 따라 덮친다 */
  eatStraight: {
    label: '곧은 자부터 먹는다',
    mv: 0,
    start(e) {
      e.k = 7;
      e.kt = 1.9;
      e.ga = rand() * TAU;
      const act = e.act;
      bRule(e, 'straight', 6.4, {
        a: null,
        len: 0,
        still: 0,
        on: ez(0.9),
        max: 50,
        bite(R, still) {
          if (e.act !== act) return;
          const P = G.P,
            t = ez(0.68);
          if (still) return warn({x: P.x, y: P.y, r: 24, t: ez(0.9), dmg: bdmg(), col: '#c8a888', fx: 'slam'});
          const c = Math.cos(R.a),
            s = Math.sin(R.a);
          bDash(e, P.x - c * 96, P.y - s * 96, R.a, 216, 30, t, 420, {col: '#ff9a6a'});
          bBit({m: 'claw', x: P.x + c * 12, y: P.y + s * 12, a: R.a, life: t + 0.25, at: t});
        }
      });
    },
    tick(e, dt) {
      const P = G.P;
      e.k -= dt;
      /* 덮치지 않을 때는 둘레를 어슬렁거린다 */
      if (!e.dash && !e.at && G.rule && G.rule.k === 'straight') {
        e.ga += 0.55 * dt;
        const tx = P.x + Math.cos(e.ga) * 84,
          ty = P.y + Math.sin(e.ga) * 74,
          d = Math.hypot(tx - e.x, ty - e.y) || 1,
          v = Math.min(d, 96 * dt);
        e.x += ((tx - e.x) / d) * v;
        e.y += ((ty - e.y) / d) * v;
      }
      if ((e.kt -= dt) <= 0 && e.k > 1.2) {
        e.kt += ez(1.7);
        const a = angTo(e, P);
        for (const d of [-0.36, -0.12, 0.12, 0.36]) bBul(e.x, e.y - 10, a + d, 84, quillOf(e));
      }
      return e.k <= 0 && !e.dash;
    }
  },
  /* 소라고도 하고 범이라고도 한다: 두 넋을 서로 부딪히게 하면 저희끼리 싸우다 사라진다 */
  twoBeasts: {
    label: '소와 범의 다툼',
    mv: 0.3,
    start(e) {
      const P = G.P,
        a = rand() * TAU,
        [rx, ry] = bView(112, 4),
        on = ez(1);
      e.k = on + 7.4;
      e.kt = 0;
      e.duo = [
        ['oxghost', 0, 80, 1.25],
        ['tgghost', Math.PI, 54, 4.2]
      ].map(([spr, da, sp, turn]) =>
        bBul(P.x + Math.cos(a + da) * rx, P.y + Math.sin(a + da) * ry, a + da + Math.PI, 0, {
          spr,
          r: 11,
          col: '#d8c0a0',
          life: on + 7.3,
          ghost: 1,
          wait: on,
          sp,
          turn,
          ta: a + da + Math.PI,
          beast: 1,
          path: beastPath,
          hold: e
        })
      );
    },
    tick(e, dt) {
      const [A, B] = e.duo,
        on = q => q.life > 0 && G.ebul.includes(q); // 부적으로 되살아나면 넋도 다른 탄과 함께 사라진다
      e.k -= dt;
      if (e.kt > 0) return (e.kt -= dt) <= 0;
      if (on(A) && on(B) && !A.ghost && Math.hypot(A.x - B.x, A.y - B.y) < 23) {
        const x = (A.x + B.x) / 2,
          y = (A.y + B.y) / 2;
        A.life = B.life = 0;
        particle(x, y, '#e8d0a8', 34, 130, 0.7);
        G.fx.push({t: 'ring', x, y, r: 6, maxR: 40, col: '#ffe0a0', life: 0.4, max: 0.4});
        G.shake = Math.max(G.shake, 4);
        snd(80, 0.5, 'sawtooth', 0.07);
        bDaze(e, 1.7, _t('저희끼리 싸우다니!'));
        e.kt = 1.9;
        return false;
      }
      if (e.k > 0.3) return false;
      for (const q of [A, B])
        if (on(q)) {
          q.life = 0;
          bBurst(q.x, q.y, 11, 74, quillOf(e));
        }
      e.kt = 1.3;
      return false;
    }
  },
  /* 가시가 줄지어 꽂힌 뒤 누운 쪽으로 한꺼번에 날아간다 */
  quillField: bRep(
    '고슴도치 가시밭',
    3,
    3,
    2.6,
    0.5,
    (e, i) => {
      const P = G.P;
      e.ga = i ? e.ga + TAU / 6 + rnd(-0.12, 0.12) : rand() * TAU;
      const a = e.ga + (rand() < 0.5 ? Math.PI : 0),
        c = Math.cos(e.ga),
        s = Math.sin(e.ga),
        on = ez(0.85),
        go = on + ez(1.15),
        ph = rnd(-0.5, 0.5);
      for (let u = -5; u <= 5; u++)
        for (let v = -5; v <= 5; v++) {
          const lx = (u + (v % 2 ? 0.5 : 0)) * 50,
            ly = (v + ph) * 40,
            x = P.x + c * lx - s * ly,
            y = P.y + s * lx + c * ly;
          if (Math.abs(x - P.x) > W / 2 + 50 || Math.abs(y - P.y) > H / 2 + 50) continue;
          bBul(x, y, 0, 0, {
            ...quillOf(e),
            plant: 1,
            face: 0,
            life: go + 1.7,
            u: 0,
            on,
            go,
            a,
            path: plantPath,
            ghost: 1,
            wait: 1
          });
        }
      for (let v = -2; v <= 2; v++) {
        const ly = (v + ph) * 40;
        bCross(P.x - s * ly, P.y + c * ly, a, 420, 8, go, {dmg: 0, thin: 1, col: '#ffd070'});
      }
    },
    {hint: () => _t('가시가 누운 쪽으로 날아갑니다. 줄과 줄 사이에 서세요')}
  ),
  /* 북풍: 숨을 고르는 사이에 위로. 등 뒤는 얼음 벽 */
  northWind: {
    label: '북풍받이',
    mv: 0,
    start(e) {
      const P = G.P,
        on = ez(1.2);
      e.k = on + 7;
      e.kt = on;
      e.bt = on + 0.3;
      e.gv = 0;
      e.n = 0;
      bHop(e, P.x, P.y - Math.min(118, H / 2 - 12), 0.7, 40);
      bHaz(e, 'icewall', e.k, {y: P.y + Math.min(74, H / 2 - 16), on, dmg: bdmg()});
    },
    tick(e, dt) {
      const P = G.P;
      e.k -= dt;
      if (e.kt > 0 && (e.kt -= dt) > 0) return false;
      /* 센 바람 0.95초, 잔바람 1.35초 */
      e.gv += dt;
      const u = e.gv % 2.3,
        v = u < 1.35 ? 14 : 52 * Math.min(1, (u - 1.35) / 0.2);
      G.wind = {x: 0, y: v, t: 0.1, hold: 1};
      e.gust = v > 30;
      /* 센 바람이 오기 직전에 바람 자락이 내려온다 */
      if (u >= 1.1 && u - dt < 1.1)
        for (const k of [-1, 0, 1])
          bBit({
            m: 'stand',
            spr: 'gust',
            x: P.x + k * 62,
            y: P.y - 52 + Math.abs(k) * 12,
            rot: Math.PI / 2,
            life: 1.1,
            hold: e
          });
      if ((e.bt -= dt) <= 0 && e.k > 1.6) {
        e.bt += ez(1.15);
        const n = e.n++,
          gap = rnd(-1.4, 1.4);
        if (!n) e.gx = P.x;
        for (let j = -6; j <= 6; j++) {
          if (Math.abs(j - gap) < 0.9) continue;
          bBul(P.x + j * 34 + (n % 2) * 8, P.y - Math.min(H / 2 + 10, 150), Math.PI / 2, 92, {
            ...ICEQ,
            life: 4,
            hold: e
          });
        }
      }
      return e.k <= 0;
    }
  },
  /* 뿔 → 발톱 → 가시 → 날개. 한 몸의 네 짐승이 차례로 */
  fourBeast: bRep('뿔·발톱·가시·날개', 8, 0.98, 1.5, 0.3, (e, i) => {
    const P = G.P,
      a = angTo(e, P),
      k = i % 4;
    if (k === 0) {
      const L = clamp(Math.hypot(P.x - e.x, P.y - e.y) + 70, 120, 220);
      bDash(e, e.x, e.y, a, L, 30, ez(0.85), 420, {col: '#d8c49a'});
    } else if (k === 1) {
      const b1 = rand() * TAU,
        n = b1 + Math.PI / 2;
      for (const o of [-24, 0, 24])
        bCross(P.x + Math.cos(n) * o, P.y + Math.sin(n) * o, b1, 150, 10, ez(0.85), {col: '#ff8a7a', quiet: o});
      bBit({m: 'claw', x: P.x, y: P.y, a: b1, life: ez(0.85) + 0.25, at: ez(0.85)});
    } else if (k === 2) {
      bBurst(e.x, e.y - 8, 16, 78, ICEQ);
      bBurst(e.x, e.y - 8, 16, 52, ICEQ);
    } else for (const s of [-1, 1]) bArc(e.x, e.y, 16, 165, a + s * 1.15, 0.62, ez(1), {col: '#a8c8e4', quiet: s > 0});
  }),
  /* 굽히고 날개 밑으로 들어오면 비를 피한다. 그러나 곧 문다 */
  underWing: {
    label: '날개 밑',
    hint: () => _t('얼음 가시가 쏟아집니다. 날개 밑에 숨었다가, 물기 전에 빠져나오세요'),
    mv: 0,
    start(e) {
      e.k = 0;
      e.kt = 0.3;
      e.bt = 0;
    },
    tick(e, dt) {
      const P = G.P;
      /* 비가 그치는 순간 문다 */
      if (e.bt > 0 && (e.bt -= dt) <= 0)
        warn({x: e.x, y: e.y, r: 56, t: ez(1.05), dmg: bdmg(), col: '#ff7a6a', fx: 'slam'});
      if ((e.kt -= dt) > 0) return false;
      if (e.k >= 3) return true;
      const i = e.k++,
        t = ez([2.5, 2.2, 2][i]),
        a = Math.atan2(e.y - P.y, e.x - P.x) + rnd(-0.5, 0.5),
        [x, y] = [P.x + Math.cos(a) * 74, P.y + Math.sin(a) * 66];
      bHop(e, x, y, 0.75, 60);
      G.lamp = {t, max: t, wing: e, L: [{x, y, r: 47}]};
      e.bt = t + 0.05;
      e.kt = t + ez(1.05) + (i === 2 ? 1.4 : 0.35);
      return false;
    }
  }
});

/* ---------- 제15막 촉음 ---------- */
/* 눈이 감긴 동안에만 나아가는 탄. q.o.go = 지금 나아가는가. 한 번에 eyeStep()칸 */
const EYE_V = 176,
  EYE_SHUT = 0.5,
  eyeStep = () => EYE_V * EYE_SHUT * G.mods.eBul;
function blinkPath(q, dt) {
  const v = q.o.go ? q.sp * G.mods.eBul : 0;
  q.spr = q.o.go ? 'eyeshut' : 'eyebul';
  q.vx = Math.cos(q.ta) * v;
  q.vy = Math.sin(q.ta) * v;
  if (!q.o.go) q.life += dt; // 멈춘 동안은 늙지 않는다
}
Object.assign(BSK, {
  /* 불면 겨울: 강이 얼어 발이 미끄러진다 */
  winterBreath: {
    label: '겨울을 불다',
    mv: 0.3,
    start(e) {
      const on = ez(0.9);
      e.k = 7;
      e.kt = on + 0.35;
      bRule(e, 'ice', 6.7, {on, grip: 2.7, vx: 0, vy: 0, ox: e.x, oy: e.y});
    },
    tick(e, dt) {
      const R = G.rule;
      e.k -= dt;
      if ((e.kt -= dt) <= 0 && e.k > 1.4 && R && R.k === 'ice') {
        e.kt += ez(0.66);
        /* 미끄러져 갈 자리를 노린다 */
        const P = G.P,
          u = rnd(0.35, 0.8),
          x = P.x + R.vx * u + rnd(-14, 14),
          y = P.y + R.vy * u + rnd(-12, 12),
          act = e.act;
        bFall('ice', x, y, 19, ez(1.08), {
          col: '#a8dcff',
          on2() {
            if (e.act !== act) return;
            bZone(x, y, 8, 2, '#8fc4e8', {hold: e});
            bBit({m: 'stand', spr: 'icespike', on: G.ezones[G.ezones.length - 1], x: 0, y: -9, life: 2, hold: e});
          }
        });
      }
      return e.k <= 0;
    }
  },
  /* 눈을 뜨면 멈추고, 감으면 나아간다 */
  blinkStep: {
    label: '눈을 감는 사이',
    mv: 0.3,
    start(e) {
      e.lid = {go: 0};
      bBit({m: 'lids', on: e, x: 0, y: 0, o: e.lid, life: 60, hold: e});
      e.k = 0;
      e.kt = 0.15;
    },
    tick(e, dt) {
      const o = e.lid,
        P = G.P;
      if ((e.kt -= dt) > 0) return false;
      if (o.go) {
        o.go = 0;
        if (e.k >= 6) {
          for (const q of G.ebul) if (q.o === o) q.life = 0;
          G.bits = G.bits.filter(f => f.o !== o);
          return true;
        }
      } else if (e.k) {
        o.go = 1;
        e.kt += EYE_SHUT;
        snd(70, 0.25, 'sine', 0.06);
        return false;
      }
      const i = e.k++;
      e.kt += ez(1.12);
      if (i < 5) {
        /* 보스에게서 퍼지는 고리와, 옆에서 가로지르는 줄이 번갈아 */
        const put = (x, y, a) =>
          bBul(x, y, a, 0, {
            spr: 'eyebul',
            r: 5,
            col: '#ffd86a',
            life: 2.2,
            sp: EYE_V,
            ta: a,
            o,
            path: blinkPath,
            hold: e
          });
        if (i % 2) {
          const a = rand() * TAU,
            c = Math.cos(a),
            s = Math.sin(a),
            off = rnd(-0.5, 0.5);
          for (let k = -4; k <= 4; k++) {
            const h = (k + off) * 42;
            put(P.x - c * 104 - s * h, P.y - s * 104 + c * h, a);
          }
        } else {
          const off = rand() * TAU,
            r = clamp(Math.hypot(P.x - e.x, P.y - e.y) - 74, 16, 60);
          for (let k = 0; k < 18; k++) {
            const a = off + (k / 18) * TAU;
            put(e.x + Math.cos(a) * r, e.y - 6 + Math.sin(a) * r, a);
          }
        }
      }
      snd(300, 0.12, 'triangle', 0.05);
      return false;
    }
  },
  /* 불면 겨울, 내쉬면 여름. 한쪽에 오래 있으면 얼거나 탄다 */
  seasons: {
    label: '겨울과 여름',
    hint: () => _t('추우면 여름 쪽으로, 더우면 겨울 쪽으로. 가운데 줄을 오가세요'),
    mv: 0,
    start(e) {
      const on = ez(1.2),
        q = rand() * TAU,
        x = G.P.x + Math.cos(q) * 72,
        y = G.P.y + Math.sin(q) * 66;
      e.k = on + 9.4;
      e.kt = on + 0.5;
      e.n = 0;
      bHop(e, x, y, on * 0.8, 40); // 반은 얼음, 반은 불인 몸이 가운데 줄 위에 앉는다
      bRule(e, 'heat', e.k, {x, y, a: rand() * TAU, w: (rand() < 0.5 ? -1 : 1) * 0.26, v: 0, full: ez(2.1), on});
    },
    tick(e, dt) {
      const R = G.rule;
      e.k -= dt;
      if ((e.kt -= dt) <= 0 && e.k > 1.6 && R && R.k === 'heat') {
        e.kt += ez(1.45);
        const n = e.n++,
          P = G.P;
        for (let j = 0; j < 14; j++) {
          const a = (j / 14) * TAU + n * 0.22,
            x = R.x + Math.cos(a) * 4,
            y = R.y + Math.sin(a) * 4;
          bBul(x, y, a, 58, {
            spr: heatSide(R, R.x + Math.cos(a) * 9, R.y + Math.sin(a) * 9) > 0 ? 'ember' : 'snow',
            r: 4,
            col: '#ffffff',
            life: 4,
            hold: e
          });
        }
        warn({
          x: P.x,
          y: P.y,
          r: 17,
          t: ez(1.05),
          dmg: bdmg() * 0.8,
          col: heatSide(R, P.x, P.y) > 0 ? '#ff8a3a' : '#8fd0ff'
        });
      }
      return e.k <= 0;
    }
  },
  /* 곧게 선 눈의 빛이 뒤쫓는다. 1초에 34도까지, 멀리 있으면 빛 끝이 걸음(1초에 62칸)보다 느린 50칸까지만 돈다.
     그래서 어디에 있든 옆으로 꾸준히 걸으면 따돌리고, 가까이에서 돌수록 쉽다 */
  straightGaze: {
    label: '곧은 눈빛',
    mv: 0,
    start(e) {
      const on = ez(1.15);
      e.gz = [bHaz(e, 'gaze', on + 5.4, {a: angTo(e, G.P), w: 24, on, dmg: bdmg() * 0.8})];
      e.k = on + 5.4;
      e.kt = on + 2.7;
      e.bt = on;
    },
    tick(e, dt) {
      const g = e.gz[0],
        P = G.P;
      e.k -= dt;
      if (g.t > g.on) {
        const dx = P.x - e.x,
          dy = P.y - 3 - e.y + 8,
          to = Math.atan2(dy, dx),
          da = Math.atan2(Math.sin(to - g.a), Math.cos(to - g.a)),
          w = Math.min(0.6, 50 / (Math.hypot(dx, dy) || 1)) * dt;
        g.a += clamp(da, -w, w);
        if (e.gz[1]) e.gz[1].a = g.a + Math.PI;
      }
      /* 절반이 지나면 뒤쪽으로도 뻗는다 */
      if (e.kt > 0 && (e.kt -= dt) <= 0) {
        const on = ez(0.9);
        e.gz[1] = bHaz(e, 'gaze', Math.max(on + 0.2, e.k), {a: g.a + Math.PI, w: 24, on, dmg: bdmg() * 0.8});
      }
      if ((e.bt -= dt) <= 0 && e.k > 1.4) {
        e.bt += ez(1.25);
        warn({x: P.x, y: P.y, r: 15, t: ez(0.95), dmg: bdmg() * 0.8, col: '#ff9a3a'});
      }
      return e.k <= 0;
    }
  },
  /* 키가 천 리: 지나간 몸이 한동안 벽이 된다 */
  thousandLi: bRep('천 리를 감는 몸', 7, 1.16, 1.9, 0, (e, i) => {
    const P = G.P,
      act = e.act,
      on = ez(1.2);
    if (!i) bHop(e, P.x, P.y - Math.min(126, H / 2 - 4), 0.6, 30);
    /* 스무 가지 줄 가운데, 비켜설 쪽이 벽에서 가장 먼 것. 벽 = 이미 지나간 몸과, 곧 지나갈 몸(아직 예고인 줄) */
    const walls = [...G.haz.filter(h => h.k === 'wall' && h.e === e), ...G.warns.filter(w => w.body === e)];
    let best = null;
    for (let k = 0; k < 20; k++) {
      const a = rand() * TAU,
        off = rnd(6, 15),
        n = a + Math.PI / 2,
        ex = P.x - Math.cos(n) * 26,
        ey = P.y - Math.sin(n) * 26, // 비켜설 자리
        room = Math.min(
          90,
          ...walls.map(h => segDist(ex, ey, h.x, h.y, h.x + Math.cos(h.a) * h.len, h.y + Math.sin(h.a) * h.len))
        );
      if (!best || room > best.room) best = {a, off, room, n};
    }
    const x = P.x + Math.cos(best.n) * best.off - Math.cos(best.a) * 210,
      y = P.y + Math.sin(best.n) * best.off - Math.sin(best.a) * 210;
    bBeam(x, y, best.a, 420, 24, on, {
      col: '#ff8a5a',
      body: e,
      on2() {
        if (e.act === act) bHaz(e, 'wall', 1.6, {x, y, a: best.a, len: 420, w: 20, n: i, dmg: bdmg() * 0.7});
      }
    });
  }),
  /* 눈을 뜨면 낮, 감으면 밤. 낮에는 기둥의 그늘로, 밤에는 등불 곁으로 */
  dayNight: {
    label: '낮과 밤',
    hint: () => _t('눈을 뜨면 기둥 뒤 그늘로, 눈을 감으면 등불 곁으로'),
    mv: 0,
    start(e) {
      e.k = 0;
      e.kt = 0.8;
      const P = G.P;
      bHop(e, P.x, P.y - Math.min(112, H / 2 - 14), 0.6, 30);
    },
    tick(e, dt) {
      if ((e.kt -= dt) > 0) return false;
      if (e.k >= 6) return true;
      const i = e.k++,
        P = G.P,
        day = i % 2 === 0,
        t = ez([2.7, 2.3, 2.3, 2, 2, 1.8][i]);
      if (day) {
        /* 기둥 셋: 하나는 보스와 퇴마사 사이에 */
        const a0 = Math.atan2(P.y - e.y, P.x - e.x),
          D = clamp(Math.hypot(P.x - e.x, P.y - e.y) - 26, 62, 120),
          [vw, vh] = [W / 2 - 26, H / 2 - 26]; // 좁은 화면에서는 화면 안으로 당긴다
        e.pil = [0, 0.95, -0.95].map((d, k) => {
          const a1 = a0 + (k ? d + rnd(-0.14, 0.14) : rnd(-0.5, 0.5)),
            r1 = D + (k ? rnd(-6, 16) : 0),
            x = clamp(e.x + Math.cos(a1) * r1, P.x - vw, P.x + vw),
            y = clamp(e.y + Math.sin(a1) * r1, P.y - vh, P.y + vh),
            a = Math.atan2(y - e.y, x - e.x),
            r = Math.hypot(x - e.x, y - e.y) - 46;
          return {x, y, r: 13, lx: e.x + Math.cos(a) * r, ly: e.y + Math.sin(a) * r};
        });
        const life = t + ez([2.3, 0, 2, 0, 1.8][i]) + 0.5;
        for (const l of e.pil) bBit({m: 'pop', spr: 'pillar', x: l.x, y: l.y, at: 0.5, life, stay: 1, hold: e});
        G.lamp = {t, max: t, L: e.pil, shade: e, eye: 1};
      } else {
        G.lamp = {t, max: t, L: e.pil.map(l => ({x: l.lx, y: l.ly, r: 23})), night: 1};
        for (const l of e.pil)
          bBit({m: 'pop', spr: 'lamp', x: l.lx, y: l.ly, at: 0.3, life: t + 0.3, stay: 1, hold: e});
      }
      bBit({
        m: 'say',
        on: e,
        x: 0,
        y: -86,
        life: 1,
        say: day ? _t('눈을 뜬다. 낮이다.') : _t('눈을 감는다. 밤이다.'),
        hold: e
      });
      e.kt = t + (i === 5 ? 1.6 : 0.35);
      return false;
    }
  }
});

/* ---------- 모습마다의 이름 · 빛깔 · 기술 ---------- */
BOSS.gunggi.p2 = bForm(
  '날개를 편 궁기',
  '#d8b890',
  ['charge', 'slam'],
  ['eatStraight', 'twoBeasts'],
  'quillField',
  '둘이 다투면 옳은 쪽부터 먹는다. 너는 곧은 자냐?'
);
BOSS.gunggi.p3 = bForm(
  '북풍에서 난 궁기',
  '#bfe0ff',
  null,
  ['northWind', 'fourBeast'],
  'underWing',
  '굽히면 품어 주마. 내 날개 밑으로 오너라!'
);
BOSS.chokeum.p2 = bForm(
  '겨울을 불고 여름을 내쉬는 촉음',
  '#ffb06a',
  ['spiral', 'fog'],
  ['winterBreath', 'blinkStep'],
  'seasons',
  '불면 겨울이고 내쉬면 여름이다. 내 숨 하나에 한 해가 간다.'
);
BOSS.chokeum.p3 = bForm(
  '아홉 어둠을 비추는 촉룡',
  '#ffe27a',
  null,
  ['straightGaze', 'thousandLi'],
  'dayNight',
  '아홉 어둠을 다 비추고도 나는 잠들지 않았다.'
);
