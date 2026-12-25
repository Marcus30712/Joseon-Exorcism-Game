/* =================== v23.6 제6~10막 중간 보스의 둘째 모습과 새 기술 ===================
   설계: docs/superpowers/specs/2026-12-25-6to10-design.md §4 · 이야기의 출처는 §10
   변신의 규칙은 08d(체력 50%에서 한 번), 짜는 법은 08g와 같다. 지금 기술은 하나도 빠지지 않고 여기 것이 하나씩 더해진다 */

/* 굴러가는 눈덩이: 1.5초 동안 커지고 빨라지다가 2초에 깨진다 */
function snowPath(q, dt) {
  q.u += dt;
  const k = Math.min(1, q.u / 1.5),
    v = (72 + 88 * k) * G.mods.eBul;
  q.r = 7 + 18 * k;
  q.spr = 'snow' + Math.min(3, Math.floor(k * 4));
  q.x += Math.cos(q.a) * v * dt;
  q.y += Math.sin(q.a) * v * dt;
  if (q.u <= 2) return;
  q.life = 0;
  bBurst(q.x, q.y, 8, 66, {spr: 'ice', face: 1, r: 3, life: 1.5, col: '#a8e4ff'});
  G.shake = Math.max(G.shake, 3);
  snd(70, 0.3, 'square', 0.05);
}
Object.assign(BSK, {
  /* 역신: 싸리말을 타고 내 둘레를 달리며 병든 안개의 고리를 남기고(70도쯤 열려 있다), 고리를 두 번 가로지른다.
     e.ph: 0 출발 자리로 뜀 · 1 도는 중 · 2 멈칫 · 3 가로지름 */
  horseLap: {
    label: '싸리말 한 바퀴',
    mv: 0,
    start(e) {
      const {x, y} = G.P;
      e.k = 0;
      e.ph = 0;
      e.nt = 0;
      e.kt = ez(0.65);
      [e.gx, e.gy] = [x, y];
      e.ga = Math.atan2(e.y - y, e.x - x);
      e.gd = rand() < 0.5 ? -1 : 1;
      bHop(e, x + Math.cos(e.ga) * 86, y + Math.sin(e.ga) * 76, e.kt, 20);
      warn({x, y, r: 86, t: e.kt, dmg: 0, col: '#ff8a3a'});
    },
    tick(e, dt) {
      const lap = ez(1.5);
      e.kt -= dt;
      if (e.ph === 1) {
        const a = e.ga + e.gd * (1 - Math.max(0, e.kt) / lap) * 5; // 5라디안 = 290도쯤
        e.x = e.gx + Math.cos(a) * 86;
        e.y = e.gy + Math.sin(a) * 76;
        if ((e.nt -= dt) <= 0) {
          e.nt += lap / 22;
          bZone(e.x, e.y, 11, e.kt + ez(1.7), '#7fa040'); // 먼저 남긴 것도 함께 걷히게
        }
      }
      if (e.kt > 0) return false;
      if (e.ph === 0) {
        e.ph = 1;
        e.kt += lap;
      } else if (e.ph === 1) {
        e.ph = 2;
        e.kt += ez(0.25);
      } else if (e.ph === 2) {
        e.ph = 3;
        bDash(e, e.x, e.y, angTo(e, G.P), 185, e.r * 2 + 2, ez(0.78), 340, {col: '#d8405c'}); // 몸보다 조금 넓게(막 보스 자리에서는 몸이 커진다)
        e.kt += ez(0.78) + (e.k ? 0.8 : 0.55);
      } else if (++e.k < 2) {
        e.ph = 2; // 말머리를 돌려 한 번 더
        e.kt += 0.05;
      } else return true;
      return false;
    }
  },
  /* 설산 괴수: 점선을 따라 눈덩이가 구른다. 끝에서 깨져 얼음 조각 여덟 */
  snowRoll: bRep('눈덩이 굴리기', 4, 0.95, 1.9, 0.25, (e, i) => {
    const [x, y] = ahead(i % 2 ? 32 : 0),
      a = Math.atan2(y - e.y, x - e.x),
      x0 = e.x + Math.cos(a) * 18,
      y0 = e.y - 4 + Math.sin(a) * 14;
    bBeam(x0, y0, a, 280, 14, ez(0.62), {
      dmg: 0,
      thin: 1,
      col: '#ff8a3a',
      on2() {
        if (e.dead) return;
        bBul(x0, y0, a, 1, {spr: 'snow0', r: 7, life: 2.1, u: 0, a, path: snowPath, col: '#d6e6f6'});
        snd(110, 0.4, 'triangle', 0.06);
      }
    });
  }),
  /* 불개: 해는 불 장판을, 달은 느려지는 자리를 남긴다 */
  spitOrbs: bRep('해와 달 뱉기', 5, 1.05, 1.5, 0.85, (e, i) => {
    const sun = i % 2 === 0,
      [x, y] = ahead(sun ? 20 : 0),
      t = ez(1.25);
    warn({
      x,
      y,
      r: 35,
      t,
      dmg: bdmg(),
      thing: 1,
      col: sun ? '#ffb02a' : '#a8c8ff',
      on2: () => (sun ? bFire(x, y, 22, 2) : bZone(x, y, 29, 2, '#a8d0ff', {slow: 1, dmg: 0}))
    });
    bBit({
      m: 'fly',
      spr: sun ? 'sunball' : 'moonball',
      x: e.x + (G.P.x < e.x ? -26 : 26), // 입에서
      y: e.y - 26,
      x1: x,
      y1: y - 6,
      life: t
    });
  }),
  /* 지귀: 내가 밟은 자리가 붉게 빛나다가 0.8초 뒤에 불이 된다 */
  footFire: {
    label: '발자국 불',
    mv: 0.8,
    start(e) {
      e.kt = 4.7;
      e.nt = 0;
      e.foot = [];
    },
    tick(e, dt) {
      const P = G.P;
      e.kt -= dt;
      if ((e.nt -= dt) <= 0 && e.kt > 0) {
        const s = {x: P.x, y: P.y + 1, t: ez(0.8)};
        e.nt += 0.1;
        e.foot.push(s);
        bBit({m: 'stand', spr: 'step', x: s.x, y: s.y, life: s.t});
      }
      for (const s of e.foot) if ((s.t -= dt) <= 0) bFire(s.x, s.y, 11, 2);
      e.foot = e.foot.filter(s => s.t > 0);
      return e.kt <= 0 && !e.foot.length;
    }
  },
  /* 장자마리: 둘이 나를 가운데 두고 마주 돌며 바닷말 띠로 마당을 쓴다. 가운데 가까이에서 함께 돌면 닿지 않는다.
     한가운데에서 「얼쑤!」 하고 멈칫했다가 거꾸로 돈다. e.tw 맞은편의 짝(자리만) · e.sp 띠를 이루는 장판 열둘
     e.ph: 0 자리 잡기 · 1 돌기 · 2 멈칫 · 3 거꾸로 · 4 숨 고르기 */
  yardSweep: {
    label: '마당 열기',
    mv: 0,
    start(e) {
      const {x, y} = G.P;
      e.ph = 0;
      e.kt = ez(1);
      e.w = 0;
      e.sp = [];
      e.tw = {x: 0, y: 0};
      [e.gx, e.gy] = [x, y];
      e.ga = Math.atan2(e.y - y, e.x - x);
      e.gd = rand() < 0.5 ? -1 : 1;
      const {x: x0, y: y0} = e;
      this.place(e);
      const {x: x1, y: y1} = e; // 제 자리까지 뛰어간다
      [e.x, e.y] = [x0, y0];
      bHop(e, x1, y1, e.kt, 24);
      bBit({m: 'stand', spr: 'jang', on: e.tw, x: 0, y: -22, life: ez(1.8) + 4.8, bob: 1, hold: e});
      bCross(x, y, e.ga, 176, 16, e.kt, {dmg: 0, thin: 1, col: '#ff8a3a'});
    },
    /* 둘과 띠를 e.ga쪽 줄 위에 놓는다 */
    place(e) {
      const c = Math.cos(e.ga),
        s = Math.sin(e.ga);
      [e.x, e.y] = [e.gx + c * 68, e.gy + s * 62];
      [e.tw.x, e.tw.y] = [e.gx - c * 68, e.gy - s * 62];
      for (const z of e.sp) [z.x, z.y] = [e.gx + c * z.d, e.gy + s * z.d * 0.92];
    },
    tick(e, dt) {
      e.kt -= dt;
      if (e.ph === 1 || e.ph === 3) {
        e.w = Math.min(1.12, e.w + dt * 0.55);
        e.ga += e.gd * e.w * dt;
        this.place(e);
      }
      if (e.kt > 0) return false;
      if (e.ph === 0) {
        e.ph = 1;
        e.kt += 2.1;
        e.w = 0.35;
        for (let i = -6; i <= 6; i++) {
          if (!i) continue; // 한가운데는 빈다
          bZone(0, 0, 7.5, 4.85, '#4a8a5a', {d: i * 13.4});
          const z = G.ezones[G.ezones.length - 1];
          e.sp.push(z);
          bBit({m: 'stand', spr: 'weed' + (Math.abs(i) % 2), on: z, x: 0, y: -4, life: 4.85, hold: e});
        }
        this.place(e);
      } else if (e.ph === 1) {
        e.ph = 2;
        e.kt += 0.55;
        bBit({m: 'say', on: e.tw, x: 0, y: -52, life: 0.9, say: _t('얼쑤!'), hold: e});
      } else if (e.ph === 2) {
        e.ph = 3;
        e.kt += 2.1;
        e.w = 0.2;
        e.gd *= -1;
      } else if (e.ph === 3) {
        e.ph = 4;
        e.kt += ez(0.8);
        for (const z of e.sp) z.life = 0;
      } else {
        bDrop(e);
        return true;
      }
      return false;
    }
  }
});

/* ---------- 둘째 모습의 이름 · 빛깔 · 기술 · 말 · 피하는 법 ---------- */
BOSS.yeoksin.m2 = {
  n: '싸리말을 탄 손님',
  col: '#e86a7a',
  add: ['horseLap'],
  say: '대접이 소홀하구나. 말머리를 돌려라!',
  hint: '안개 고리의 열린 쪽으로 빠져나가기!'
};
BOSS.baekdusan.m2 = {
  n: '얼음을 두른 설산 괴수',
  col: '#a8e4ff',
  add: ['snowRoll'],
  say: '이 산의 눈은 모두 내 것이다!',
  hint: '눈덩이는 굴러갈수록 커진다. 일찍 비켜서기!'
};
BOSS.bulgae.m2 = {
  n: '해를 문 불개',
  col: '#ffb02a',
  add: ['spitOrbs'],
  say: '뜨거워도 놓지 않는다!',
  hint: '해는 태우고 달은 얼린다. 떨어질 자리 밖으로!'
};
BOSS.jigwi.m2 = {
  n: '탑을 휘감은 불',
  col: '#ff8a3a',
  add: ['footFire'],
  say: '여왕님이 다녀가셨다… 나는 잠들어 있었다!',
  hint: '내 발자국에 불이 붙는다. 멈추지 말기!'
};
BOSS.jangjamari.m2 = {
  n: '둘이 된 장자마리',
  col: '#f0c040',
  add: ['yardSweep'],
  say: '얼쑤! 마당을 넓혀라!',
  hint: '가운데 가까이에서 띠를 따라 돌기!'
};
