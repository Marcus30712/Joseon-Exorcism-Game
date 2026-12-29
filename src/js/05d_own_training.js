/* ======================= v23.17 개별 수련 (설계 docs/superpowers/specs/2026-12-28-own-training-design.md, 틀은 어둠 퇴마록 v0.51에서 배움) =======================
   퇴마사마다 세 줄: a 손에 익은 무기(3단계) · b 몸에 밴 솜씨(3단계) · c 비전(1단계, a와 b를 마치면 열림).
   숫자는 이 표의 v에만 두고 글은 {v}로 끼워 넣는다(글과 규칙이 어긋나지 않게).
   판에서는 G.ps = {a, b, c}(그 퇴마사 것, 모두 0이면 null). 엔진의 고리는 모두 if (G.ps) 뒤에 있어서,
   개별 수련이 없는 사람의 판은 v23.16과 한 치도 다르지 않다. */
const PS_COST = {a: [100, 200, 300], b: [100, 200, 300], c: [500]};
const PS = {
  seonbi: {
    a: {n: '번지는 먹', d: '먹이 튀어 곁의 요괴도 피해의 {v}%를 입는다', v: [5, 9, 13]},
    b: {n: '밤샘 공부', d: '출정하자마자 레벨업을 {v}번 한다', v: [1, 2, 3]},
    c: {n: '만 권의 글', d: '출정부터 60초마다 천지개벽 필법을 쓴다. 레벨 74부터는 24초마다, 글자 9 → 14'}
  },
  uiwon: {
    a: {n: '깊은 침', d: '은침에 맞은 요괴가 2초에 걸쳐 그 피해의 {v}%를 더 입는다', v: [20, 40, 60]},
    b: {n: '비상약', d: '체력이 30% 아래로 떨어지면 {v}%를 되찾는다(막마다 한 번)', v: [15, 20, 25]},
    c: {n: '두 첩의 약', d: '출정부터 60초마다 만병회춘을 쓴다. 레벨 74부터는 24초마다, 회복 35 → 50%'}
  },
  mudang: {
    a: {n: '주사 부적', d: '부적 피해 +{v}%, 맞은 요괴가 잠깐 느려진다', v: [9, 18, 27]},
    b: {
      n: '액막이',
      d: [
        '엘리트나 보스를 쓰러뜨리면 둘레의 요괴 탄이 사라진다',
        '엘리트나 보스를 쓰러뜨리면 넓은 둘레의 요괴 탄이 사라진다',
        '엘리트나 보스를 쓰러뜨리면 화면의 요괴 탄이 모두 사라진다'
      ],
      v: [70, 110, 9999]
    },
    c: {n: '열두 거리', d: '출정부터 60초마다 천신강림을 부른다. 레벨 74부터는 24초마다, 벼락 14 → 20'}
  },
  jangsu: {
    a: {n: '무거운 칼', d: '환도 피해 +{v}%, 요괴를 더 멀리 밀어낸다', v: [6, 12, 18]},
    b: {n: '배수진', d: '체력이 절반 아래면 받는 피해 −{v}%', v: [6, 12, 18]},
    c: {n: '거북선단', d: '출정부터 60초마다 만군돌격을 부른다. 레벨 74부터는 24초마다, 거북선 3 → 5척'}
  },
  gisaeng: {
    a: {n: '오르는 흥', d: '가락이 요괴를 꿰뚫을 때마다 피해 +{v}%(다섯 번까지)', v: [12, 24, 36]},
    b: {n: '재청', d: '신내림이나 궁극 오의 뒤 {v}초 동안 재사용 대기 −20%', v: [3, 4, 5]},
    c: {n: '만장의 박수', d: '출정부터 60초마다 경국지색을 펼친다. 레벨 74부터는 24초마다, 멈춤 3 → 4.5초'}
  },
  sangin: {
    a: {n: '코앞의 셈', d: '바로 앞의 요괴에게 주판 피해 +{v}%', v: [15, 30, 45]},
    b: {n: '값 매기기', d: '엘리트와 보스에게 주는 피해 +{v}%', v: [2, 4, 6]},
    c: {n: '넉넉한 덤', d: '출정부터 60초마다 천하 거상을 펼친다. 레벨 74부터는 24초마다, 절반 세기로 한 번 더'}
  },
  baekjeong: {
    a: {n: '되돌아오는 칼', d: '되돌아오는 넓적칼의 피해 +{v}%', v: [15, 30, 45]},
    b: {n: '결을 보는 눈', d: '체력이 30% 아래인 요괴에게 치명타 확률 +{v}%', v: [5, 10, 15]},
    c: {n: '공평한 저울', d: '출정부터 60초마다 형평을 단다. 레벨 74부터는 24초마다, 칼자국 5 → 8'}
  }
};

/* ---- 저장과 사기 ---- */
const psMax = k => PS_COST[k].length;
/* 저장에서 읽은 단계(옛 저장 · 깨진 값은 0~최댓값으로 바로잡아 읽음) */
function psLv(cid, k) {
  const o = meta.ps && meta.ps[cid],
    v = o ? Math.floor(Number(o[k])) : 0;
  return v > 0 ? Math.min(psMax(k), v) : 0;
}
const psSum = cid => psLv(cid, 'a') + psLv(cid, 'b') + psLv(cid, 'c');
const psOpen = cid => psLv(cid, 'a') >= psMax('a') && psLv(cid, 'b') >= psMax('b');
/* 다음 단계의 값. 다 샀거나 비전이 아직 닫혀 있으면 null */
function psCost(cid, k) {
  const l = psLv(cid, k);
  return l >= psMax(k) || (k === 'c' && !psOpen(cid)) ? null : PS_COST[k][l];
}
function psBuy(cid, k) {
  const c = psCost(cid, k);
  if (c == null || meta.coins < c || !PS[cid] || !unlocked('char:' + cid)) return false;
  const l = {a: psLv(cid, 'a'), b: psLv(cid, 'b'), c: psLv(cid, 'c')};
  l[k]++;
  meta.ps = Object.assign({}, meta.ps && typeof meta.ps === 'object' ? meta.ps : null, {[cid]: l});
  meta.coins -= c;
  saveMeta();
  return true;
}
/* 그 단계의 효과 글(표의 글은 applyLang이 덧씌우고, 숫자는 여기서 끼움) */
function psText(cid, k, lv) {
  const L = PS[cid][k];
  return fillT(Array.isArray(L.d) ? L.d[lv - 1] : L.d, {v: L.v ? L.v[lv - 1] : ''}, LANG === 'ko');
}

/* ---- 판 안에서 ---- 출정을 시작할 때 한 번 읽고, 그 판에서는 저장이 바뀌어도 그대로다 */
const PS_CLOSE = 56, // 코앞의 셈: 이 안이면 바로 앞
  PS_SPLASH = 22, // 번지는 먹이 튀는 둘레
  PS_ULT0 = 20, // 비전: 궁극 오의를 깨치기 전, 첫 번째까지 걸리는 초
  PS_ULT = 60, // 그 뒤 되풀이하는 초(깨친 뒤에는 updCall의 24초)
  PS_NB = [];
let psBack = false; // 지금 때리는 것이 되돌아오는 넓적칼인가(updProjs가 적는다)
function psStart() {
  const c = G.cid,
    l = {a: psLv(c, 'a'), b: psLv(c, 'b'), c: psLv(c, 'c')};
  G.ps = PS[c] && l.a + l.b + l.c > 0 ? l : null;
  psStudy();
  if (l.c) G.psUlt = {t: PS_ULT0};
}
/* 선비의 밤샘 공부. 설화 출정은 시작하며 줄을 비우므로 taleStart가 한 번 더 부른다 */
function psStudy() {
  if (G.cid === 'seonbi') for (let i = 0; i < psV('b'); i++) G.queue.push('lvl');
}
/* updCall: 깨치기 전에도 60초마다 */
function psEarly(dt) {
  G.psUlt.t -= dt;
  if (G.psUlt.t > 0 || G.clearT !== undefined || G.bossDone) return;
  G.psUlt.t = PS_ULT;
  castUlt();
}
/* 비전으로 커진 궁극 오의인가(레벨 74에 깨친 뒤에만. 그 전에 60초마다 쓰는 것은 본디 크기) */
const psBig = () => !!(G.ps && G.ps.c && G.ult);
/* 이 판에서 지금 힘을 내는 숫자(표의 v). 사지 않았으면 0 */
function psV(k) {
  const l = G.ps ? G.ps[k] : 0;
  return l > 0 ? PS[G.cid][k].v[l - 1] : 0;
}
/* 시작 무기이거나, 시작 무기를 품은 합공 무기인가 */
function psMine(src) {
  const s = CHARS[G.cid].start;
  if (src === s) return true;
  const f = src && WD[src] && WD[src].fuse;
  return !!f && (f.a === s || f.b === s);
}
/* 지금 때리는 것이 시작 무기의 직접 타격인가(지속 피해 · 번진 피해는 아님) */
const psOwn = noCrit => !noCrit && !G._dg && G.ps.a > 0 && psMine(HSRC || CUR_SRC);
/* 이미 들어간 피해의 몇 %를 더 입힌다. hurt가 다시 곱할 배수(표시 · 산천정기)는 미리 나누고, 1보다 작은 피해도 기댓값대로(hurt는 1 아래를 모두 1로 올린다) */
function psHurt(e, v) {
  if (e.mark > G.time) v /= 1.5;
  if (duoOn('sancheon') && G.P.hp >= G.P.maxHp * 0.8) v /= 1.25;
  const n = Math.floor(v) + (rand() < v % 1 ? 1 : 0);
  if (n > 0) feTick(() => hurt(e, n, 0, 0, 0, true));
}
/* hurt: 때리기 전에 피해 고치기 */
function psDmg(e, dmg, noCrit) {
  const c = G.cid,
    P = G.P;
  if (c === 'sangin' && (e.elite || e.boss)) dmg *= 1 + psV('b') / 100; // 값 매기기는 모든 피해에
  if (!psOwn(noCrit)) return dmg;
  if (
    c === 'jangsu' ||
    c === 'mudang' ||
    (c === 'baekjeong' && psBack) ||
    (c === 'sangin' && (e.x - P.x) ** 2 + (e.y - P.y) ** 2 < PS_CLOSE * PS_CLOSE)
  )
    dmg *= 1 + psV('a') / 100;
  return dmg;
}
const psKb = noCrit => (G.cid === 'jangsu' && psOwn(noCrit) ? 1 + 0.2 * G.ps.a : 1);
/* hurt: 백정의 결을 보는 눈(더해지는 치명타 확률) */
const psCrit = e => (G.cid === 'baekjeong' && e.hp < e.maxHp * 0.3 ? psV('b') / 100 : 0);
/* hurt: 맞은 뒤. dmg는 실제로 들어간 피해 */
function psHit(e, dmg) {
  const c = G.cid,
    v = psV('a');
  if (c === 'seonbi') {
    const pv = G._dg;
    G._dg = 1; // 번진 피해는 다시 번지지 않는다
    for (const o of near(e.x, e.y, PS_SPLASH, PS_NB)) if (o !== e && !o.prop) psHurt(o, (dmg * v) / 100);
    G._dg = pv;
    if (vrand() < 0.35) particle(e.x, e.y - 3, '#2a2a3a', 2, 40, 0.25);
  } else if (c === 'uiwon') {
    if (!(e.psBn > 0)) {
      e.psBk = 0.5;
      e.psBl = 0;
    }
    e.psBn = 4; // 0.5초마다 네 번 = 2초
    e.psBl = Math.max(e.psBl, (dmg * v) / 100);
    e.psBs = HSRC || CUR_SRC; // 피해의 이름(합공이면 합공)
  } else if (c === 'mudang' && !e.boss) e.slow = Math.max(e.slow || 0, 0.5);
}
/* updEnemies: 깊은 침 */
function psBleed(e, dt) {
  e.psBk -= dt;
  if (e.psBk > 0) return;
  e.psBk += 0.5;
  e.psBn--;
  const pv = HSRC;
  HSRC = e.psBs;
  psHurt(e, e.psBl / 4);
  HSRC = pv;
  if (vrand() < 0.6) particle(e.x, e.y - 3, '#9adfb8', 1, 18);
}
/* 가락이 요괴 하나를 꿰뚫은 뒤 */
function psRoll(p) {
  if (G.cid !== 'gisaeng' || !G.ps.a || !psMine(p.src)) return;
  if (p.psN === undefined) {
    p.psN = 0;
    p.psD = p.dmg;
  }
  p.psN = Math.min(5, p.psN + 1);
  p.dmg = p.psD * (1 + (psV('a') / 100) * p.psN);
}
/* damagePlayer: 장수의 배수진 */
const psGuard = () => (G.cid === 'jangsu' && G.P.hp < G.P.maxHp / 2 ? 1 - psV('b') / 100 : 1);
/* damagePlayer: 맞은 뒤 의원의 비상약(막마다 한 번) */
function psAid() {
  const P = G.P,
    v = G.cid === 'uiwon' ? psV('b') : 0,
    at = (G.loop || 0) * 100 + G.stage;
  if (!v || P.hp <= 0 || P.hp >= P.maxHp * 0.3 || G.psAidAt === at) return;
  G.psAidAt = at;
  heal((P.maxHp * v) / 100 / P.healM);
  toast(_t('비상약'), 'big');
  particle(P.x, P.y - 6, '#9af0b0', 18, 60, 0.6);
  snd(880, 0.18, 'triangle', 0.05);
}
/* kill: 엘리트나 보스를 쓰러뜨린 순간, 무당의 액막이 */
function psWard() {
  const P = G.P,
    r = G.cid === 'mudang' ? psV('b') : 0;
  if (!r) return;
  let n = 0;
  for (const q of G.ebul) {
    const dx = Math.abs(q.x - P.x),
      dy = Math.abs(q.y - P.y);
    if (q.life > 0 && (r > 999 ? dx < W / 2 + q.r && dy < H / 2 + q.r : dx * dx + dy * dy < r * r)) {
      q.life = 0;
      n++;
    }
  }
  if (!n) return;
  flash('255,214,190', 0.18);
  G.fx.push({t: 'ring', x: P.x, y: P.y, r: 4, maxR: Math.min(r, W / 2), col: '#ffd0a0', life: 0.3, max: 0.3});
}
/* 신내림이나 궁극 오의를 쓴 뒤, 기생의 재청(recompute가 재사용 대기 −20%) */
function psEncore() {
  const v = G.cid === 'gisaeng' ? psV('b') : 0;
  if (!v) return;
  G.psEnc = v;
  recompute();
}

/* ---- 수련 도장의 「개별 수련」 탭 ---- */
let psSel = null; // 지금 보고 있는 퇴마사(없으면 시작 화면에서 고른 사람)
/* 카드 셋에 쓸 글(그리기와 나누어 시험하기 쉽게) */
function psCards(cid) {
  const lock = !unlocked('char:' + cid);
  return ['a', 'b', 'c'].map(k => {
    const l = psLv(cid, k),
      mx = psMax(k),
      c = psCost(cid, k),
      done = l >= mx;
    return {
      k,
      kind:
        k === 'a'
          ? _t('손에 익은 무기 · {n}', {n: WD[CHARS[cid].start].name})
          : k === 'b'
            ? _t('몸에 밴 솜씨')
            : _t('비전 · {n}', {n: ULT[cid].n}),
      n: PS[cid][k].n,
      pips: '●'.repeat(l) + '○'.repeat(mx - l),
      cur: l ? psText(cid, k, l) : '',
      next: done ? '' : psText(cid, k, l + 1),
      btn: done ? _t('완료') : lock ? _t('잠김') : c == null ? _t('앞의 둘을<br>마치면') : c + _t('닢'),
      dis: done || lock || c == null || meta.coins < c
    };
  });
}
function renderOwn(box) {
  const who = $('#psWho');
  if (!CHARS[psSel]) psSel = selChar || Object.keys(CHARS)[0];
  who.innerHTML = '';
  for (const id in CHARS) {
    const bt = document.createElement('button'),
      lock = !unlocked('char:' + id);
    bt.id = 'psw-' + id;
    bt.className = lock ? 'locked' : '';
    bt.setAttribute('aria-pressed', psSel === id);
    bt.innerHTML = `<img src="${big(charSpr(CHARS[id].look).n, 3)}" alt=""><b>${CHARS[id].name}</b><i>${lock ? _t('잠김') : psSum(id) + '/7'}</i>`;
    bt.onclick = () => {
      psSel = id;
      renderShop();
      snd(600, 0.06, 'triangle');
    };
    who.appendChild(bt);
  }
  for (const c of psCards(psSel)) {
    const d = document.createElement('div');
    d.className = 'it' + (c.k === 'c' ? ' vis' : '');
    d.innerHTML = `<div class="cm"><span class="psk">${c.kind}</span><b>${c.n}</b> <span class="pips">${c.pips}</span>${
      c.cur ? `<p>${c.k === 'c' ? c.cur : _t('지금: {d}', {d: c.cur})}</p>` : ''
    }${c.next ? `<p class="nx">${c.k === 'c' ? c.next : _t('다음: {d}', {d: c.next})}</p>` : ''}</div><button id="psb-${c.k}" ${c.dis ? 'disabled' : ''}>${c.btn}</button>`;
    d.querySelector('#psb-' + c.k).onclick = () => {
      if (!psBuy(psSel, c.k)) return;
      renderShop();
      snd(1000, 0.1, 'triangle');
    };
    box.appendChild(d);
  }
}
