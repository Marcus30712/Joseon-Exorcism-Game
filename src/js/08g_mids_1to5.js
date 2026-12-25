/* ======================= v23.5 제1~5막 중간 보스의 둘째 모습과 새 기술 =======================
   설계: docs/superpowers/specs/2026-12-25-mids-and-elites-design.md §5.2~5.4 · 이야기의 출처는 §8
   변신의 규칙은 08d, 그림은 02e, 굴·인형·구멍 숫자를 그리는 일은 13g에 있다.
   지금 기술은 하나도 빠지지 않고 여기 것이 하나씩 더해진다. 빌려 쓰는 목록(BORROW)에는 넣지 않는다 */
Object.assign(BSK, {
  /* 야광귀: 땅에 체를 펼치고 구멍을 1부터 스물까지 세며 터뜨린다. 세다가 놓쳐서 반대쪽 구석부터 한 번 더.
     세면서도 제 걸음으로 걸어온다: 거의 서서, 또 0.6배로 걸으며 세게 했더니 그 자리를 맴도는 동안 내 무기가 닿지 않아
     싸움이 길어지고 졸개에게 맞는 피해가 늘었다(같은 싸움 84판, 짝 차이 +19%). 제 걸음이면 차이가 없다 */
  sieveCount: {
    label: '체 구멍 세기',
    mv: 1,
    start(e) {
      e.k = 0;
      e.kt = 0.15;
    },
    tick(e, dt) {
      if ((e.kt -= dt) > 0) return false;
      if (e.k >= 2) return true;
      const P = G.P,
        t0 = ez(1.1),
        gap = ez(0.115);
      if (!e.k) e.flip = rand() < 0.5 ? -1 : 1;
      const back = e.k++ ? -1 : 1;
      for (let i = 0; i < 20; i++)
        warn({
          x: P.x + ((i % 5) - 2) * 39 * e.flip * back,
          y: P.y + (Math.floor(i / 5) - 1.5) * 35 * back,
          r: 18,
          t: t0 + i * gap,
          dmg: bdmg(),
          col: '#e8dcb8',
          num: i + 1
        });
      e.kt += t0 + 20 * gap + ez(back > 0 ? 0.35 : 0.9);
      return false;
    }
  },
  /* 장산범: 네 쪽 가운데 셋에서 사람 목소리로 부르고, 부르던 곳을 모두 덮친다. 잠잠한 한쪽이 안전하다 */
  voiceCall: bRep(
    '부르는 목소리',
    3,
    i => [2, 1.75][i],
    1.3,
    0.2,
    (e, i) => {
      const P = G.P,
        calls = BOSS.jangsan.m2.calls,
        quiet = (rand() * 4) | 0,
        first = (rand() * 3) | 0,
        t = ez(i ? 1.35 : 1.6),
        L = [];
      for (let k = 0; k < 4; k++) {
        if (k === quiet) continue;
        const a = ((i % 2) * Math.PI) / 4 + (k * TAU) / 4,
          x = P.x + Math.cos(a) * 58,
          y = P.y + Math.sin(a) * 54,
          m = (first + L.length) % 3;
        L.push([x, y]);
        warn({x, y, r: 57, t, dmg: bdmg(), col: '#d8c8ff', fx: 'slam'});
        bBit({m: 'stand', spr: 'mask' + m, x, y: y - 6, life: t, bob: 1, say: calls[m], off: k * 0.06});
      }
      const [x, y] = L[(rand() * 3) | 0];
      bHop(e, x, y, t);
    }
  ),
  /* 금돼지: 땅속으로 쫓아와 발밑에서 솟구친다. 땅 위에는 봉긋한 흙과 명주실(e.silk)만 보인다. 땅속에 있어도 내 공격은 맞는다.
     e.ph: 0 숨어듦 · 1 쫓음 · 2 솟기 직전 · 3 드러나 쉼 · 4 끝 */
  goldBurrow: {
    label: '땅굴 솟구치기',
    mv: 0,
    start(e) {
      e.k = e.kt = 0;
      this.dive(e, ez(0.35));
    },
    dive(e, t) {
      e.ph = 0;
      e.kt += t;
      e.hidden = true;
      e.silk = [[e.x, e.y]];
      particle(e.x, e.y, '#8a6440', 16, 70, 0.5);
      snd(90, 0.3, 'square', 0.05);
    },
    tick(e, dt) {
      const P = G.P;
      e.kt -= dt;
      if (e.ph === 0 && e.kt <= 0) {
        e.ph = 1;
        e.kt += ez(1.15);
      }
      if (e.ph === 1) {
        if (Math.hypot(P.x - e.x, P.y - e.y) > 4) {
          const a = angTo(e, P);
          e.x += Math.cos(a) * 96 * dt;
          e.y += Math.sin(a) * 96 * dt;
        }
        const [x, y] = e.silk[e.silk.length - 1];
        if ((x - e.x) ** 2 + (y - e.y) ** 2 > 36) e.silk.push([e.x, e.y]);
        if (vrand() < 0.5) particle(e.x + vrnd(-8, 8), e.y, '#8a6440', 1, 30, 0.4);
        if (e.kt <= 0) {
          e.ph = 2;
          e.kt += ez(0.62);
          warn({x: e.x, y: e.y, r: 35, t: ez(0.62), dmg: bdmg(), col: '#ffc24a', fx: 'slam', on2: goldErupt});
        }
      } else if (e.ph === 2 && e.kt <= 0) {
        e.hidden = false;
        G.shake = Math.max(G.shake, 5);
        e.ph = ++e.k < 3 ? 3 : 4;
        e.kt += ez(e.ph === 3 ? 0.75 : 0.8);
      } else if (e.ph === 3 && e.kt <= 0) this.dive(e, ez(0.3));
      return e.ph === 4 && e.kt <= 0;
    }
  },
  /* 새우 대왕: 두 집게를 번갈아 튕겨 물줄기를 쏜다. 지나간 줄의 거품이 양옆으로 떠간다 */
  snapClaw: bRep(
    '집게 딱총',
    6,
    i => (i === 2 ? 1.05 : 0.6),
    1.4,
    0.15,
    (e, i) => {
      const [x, y] = ahead(i % 3 === 1 ? 30 : 0),
        ox = e.x + (i % 2 ? 22 : -22),
        oy = e.y - 18;
      bBeam(ox, oy, Math.atan2(y - oy, x - ox), 250, 16, ez(0.88), {col: '#8fdcf4', on2: snapBubbles});
    }
  ),
  /* 염매: 나를 본뜬 짚 인형에 화살이 떨어진다. 인형은 내가 옮긴 만큼 옮겨 가고, 인형이 맞으면 내가 다친다 */
  dollHex: {
    label: '짚 인형 저주',
    mv: 0.2,
    start(e) {
      const P = G.P,
        x = P.x + (e.x > P.x ? -78 : 78),
        y = P.y - 6;
      G.doll = {x, y, px: P.x, py: P.y, hit: -9};
      e.k = 0;
      e.kt = ez(0.9);
      particle(x, y, '#e0301c', 14, 60, 0.5);
    },
    tick(e, dt) {
      const D = G.doll,
        P = G.P;
      if (!D) return true;
      if ((e.kt -= dt) > 0) return false;
      if (e.k >= 11) {
        dollClear();
        particle(D.x, D.y, '#ff8a3a', 18, 60, 0.6);
        return true;
      }
      // 걷고 있으면 한 번 걸러 가는 쪽 앞에, 세 번에 한 번은 조금 흩어서
      const i = e.k++,
        m = P.moving && i % 2 ? 24 : 0,
        far = i % 3 === 2,
        x = D.x + P.dirx * m + (far ? rnd(-16, 16) : 0),
        y = D.y + P.diry * m + (far ? rnd(-14, 14) : 0),
        t = ez(0.86);
      warn({x, y, r: 17, t, dmg: 0, col: '#ff4a5a', hex: 1, on2: dollStuck}); // hex = 인형이 맞으면 다치는 경고
      bBit({m: 'drop', spr: 'curse', x, y: y + 8, at: t});
      e.kt += ez(i === 10 ? 1.1 : 0.46);
      return false;
    }
  }
});
/* 솟구치는 순간: 금빛 털이 튀고, 둘레에 가시가 2초 남는다 */
function goldErupt(w) {
  bBurst(w.x, w.y - 6, 14, 92, {spr: 'bristle', face: 1, col: '#ffd86a', r: 3, life: 3});
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU + 0.4,
      x = w.x + Math.cos(a) * 25,
      y = w.y + Math.sin(a) * 20;
    G.ezones.push({x, y, r: 7, life: 2, max: 2, dmg: 6 + G.stage * 3, col: '#c88a24'});
    bBit({m: 'stand', spr: 'goldspike', x, y: y - 6, life: 2});
  }
}
function snapBubbles(w) {
  snd(900, 0.06, 'square', 0.05);
  G.shake = Math.max(G.shake, 2);
  for (let k = 0; k < 5; k++) {
    const d = 46 * (k + 1);
    bBul(w.x + Math.cos(w.a) * d, w.y + Math.sin(w.a) * d, w.a + (k % 2 ? 1 : -1) * (Math.PI / 2), 22, {
      spr: 'bubble',
      col: '#8fdcf4',
      r: 5,
      life: 2.3,
      sd: k
    });
  }
}

/* ---------- 짚 인형 ---------- G.doll = {x, y 자리, px, py 앞서 본 내 자리, hit 맞은 때}. 염매가 한 번에 하나만 세운다 */
/* 내가 정말로 옮겨 간 만큼 옮긴다(벽에 막혀 제자리걸음이면 인형도 제자리). update에서 내 자리가 정해진 뒤에 부른다 */
function dollTick() {
  const D = G.doll,
    P = G.P;
  if (!D) return;
  D.x += P.x - D.px;
  D.y += P.y - D.py;
  D.px = P.x;
  D.py = P.y;
}
function dollStuck(w) {
  const D = G.doll,
    P = G.P;
  if (!D || Math.hypot(D.x - w.x, D.y - w.y) >= w.r + 2) return;
  D.hit = G.time;
  if (P.iframe <= 0) damagePlayer(bdmg());
  particle(P.x, P.y - 8, '#e0301c', 8, 50, 0.4);
}
/* 인형과, 인형에게 걸린 경고와, 떨어지던 화살을 함께 치운다 */
function dollClear() {
  if (!G.doll) return;
  G.doll = null;
  G.warns = G.warns.filter(w => !w.hex);
  G.bits = G.bits.filter(f => f.spr !== 'curse');
}

/* ---------- 둘째 모습 ---------- hint = 변신 알림 밑에 함께 띄우는 피하는 법 · calls = 부르는 말(탈 셋) */
BOSS.yagwang.m2 = {
  n: '체 구멍을 세는 야광귀',
  col: '#9fe8ff',
  add: ['sieveCount'],
  say: '하나, 둘, 셋… 에잇, 놓쳤다! 처음부터!',
  hint: '1부터 차례로 터진다. 터진 자리로!'
};
BOSS.jangsan.m2 = {
  n: '목소리를 쓴 장산범',
  col: '#d8c8ff',
  add: ['voiceCall'],
  say: '얘야, 나다. 문 좀 열어 다오…',
  hint: '부르지 않는 쪽으로!',
  calls: ['여기야!', '살려 줘!', '이리 온!']
};
BOSS.geumdwaeji.m2 = {
  n: '털을 세운 금돼지',
  col: '#ffd86a',
  add: ['goldBurrow'],
  say: '내 굴에 들어온 것은 모두 내 것이다!',
  hint: '명주실 끝, 봉긋한 흙에서 멀어지기!'
};
BOSS.geodaeha.m2 = {
  n: '허물을 벗은 새우 대왕',
  col: '#ff9a8c',
  add: ['snapClaw'],
  say: '낡은 껍데기는 벗어 던졌다!',
  hint: '집게가 겨눈 줄 밖으로!'
};
BOSS.yeommae.m2 = {
  n: '풀려난 저주',
  col: '#ff4a5a',
  add: ['dollHex'],
  say: '묶은 것이 풀렸다. 이제 네 차례다.',
  hint: '인형이 맞으면 내가 다친다!'
};
