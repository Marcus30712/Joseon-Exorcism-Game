/* ======================= tasks & codex ======================= */
function V(key) {
  if (key === 'anomKinds') return anomFound();
  if (key === 'elite2Kinds')
    return STAGES.filter(s => {
      const id = s.elite2;
      return id && ((meta.seen[id] || {}).k || 0) + (((G && G.rs.seen[id]) || {}).k || 0) > 0;
    }).length; // 이번 판에 잡은 것도 셈
  if (key === 'fragN') return TALE_IDS.reduce((a, id) => a + meta.tale.frag[id], 0);
  if (key === 'taleN') return TALE_IDS.filter(id => meta.tale.done[id]).length;
  if (key === 'ending') return meta.ending.seen ? 1 : 0;
  if (key === 'charN') return Object.keys(CHARS).filter(id => unlocked('char:' + id)).length;
  if (key === 'runs') return meta.hub.runs || 0;
  if (key.startsWith('evo:')) {
    const id = key.slice(4);
    return (meta.stats.evoList || []).includes(id) || (G && G.rs.evo.has(id)) ? 1 : 0;
  }
  if (key.startsWith('kills_')) {
    const c = key.slice(6);
    return (meta.stats[key] || 0) + (G && !G.merged && G.cid === c ? G.rs.kills : 0);
  }
  if (/^br[01]_/.test(key)) {
    const b = +key[2],
      c = key.slice(4);
    return Math.max(meta.stats[key] || 0, G && G.mode !== 'tale' && G.cid === c && G.P.branch === b ? G.P.tier : 0);
  }
  if (G && G.mode === 'tale' && TALE_NOREC.test(key)) return meta.stats[key] || 0;
  if (key.startsWith('clear_')) return meta.stats[key] || 0;
  if (key === 'ksN') return ksOwned().length;
  if (key === 'codex') {
    const s = new Set([...Object.keys(meta.seen), ...(G ? Object.keys(G.rs.seen) : [])]);
    return s.size;
  }
  if (key === 'evo') {
    const s = new Set([...(meta.stats.evoList || []), ...(G ? [...G.rs.evo] : [])]);
    return s.size;
  }
  const m = meta.stats[key] || 0;
  if (!G || G.merged) return m;
  let r = G.rs[key] || 0;
  if (key.startsWith('tier_')) r = key === 'tier_' + G.cid ? G.P.tier : 0;
  if (key === 'petLv') r = G.pet ? G.pet.lv : 0;
  if (key === 'maxStage') r = G.mode === 'tale' ? 0 : G.stage + 1;
  return MAXKEYS.has(key) ? Math.max(m, r) : m + r;
}
function grantReward(rw) {
  if (rw.coins) meta.coins += rw.coins;
  if (rw.unlock && !meta.unl.includes(rw.unlock)) meta.unl.push(rw.unlock);
  for (const k of ['rr', 'sk', 'bn'])
    if (rw[k]) {
      meta.extra[k] = (meta.extra[k] || 0) + rw[k];
      if (G) G[k] += rw[k];
    }
}
function checkTasks() {
  let any = false;
  for (const t of TASKS) {
    if (meta.done.includes(t.id)) continue;
    if (V(t.key) >= t.need) {
      meta.done.push(t.id);
      grantReward(t.rw);
      any = true;
      taskToast(t);
    }
  }
  if (any) saveMeta();
}

/* ---- v16.2 다음 목표: 가까운 과업 셋, 이번 출정의 전→후 ---- */
const fmtN = n => Number(n).toLocaleString('ko-KR');
// 퇴마사 전용 과업이면 그 퇴마사 id (목표 키가 「_퇴마사」로 끝나거나, 그 퇴마사 시작 무기의 진화)
function taskOwner(t) {
  const k = t.key;
  for (const c in CHARS) {
    if (k.endsWith('_' + c) || k === 'evo:' + CHARS[c].start) return c;
  }
  return null;
}
const isUnlockTask = t => !!(t.rw.unlock && /^(char|w):/.test(t.rw.unlock));
function goalOpen(t) {
  if (meta.done.includes(t.id)) return false;
  if (!fullOn() && needFull(t)) return false; // v23.3 무료로는 이룰 수 없는 과업은 권하지 않음
  const o = taskOwner(t);
  return !o || unlocked('char:' + o);
}
function goalItem(t) {
  const v = Math.min(V(t.key), t.need);
  return {t, v, need: t.need, ratio: v / t.need};
}
const goalCmp = (a, b) => b.ratio - a.ratio || isUnlockTask(b.t) - isUnlockTask(a.t) || a.need - b.need;
function nextGoals(n = 3) {
  const all = TASKS.filter(goalOpen).map(goalItem).sort(goalCmp);
  const pick = all.slice(0, n);
  if (n >= 3 && pick.length === n && !pick.some(g => isUnlockTask(g.t))) {
    const u = all.find(g => isUnlockTask(g.t));
    if (u) {
      u.unlockSlot = true;
      pick[n - 1] = u;
    }
  }
  return pick;
}
function goalSnap() {
  const s = {};
  for (const t of TASKS) if (!meta.done.includes(t.id)) s[t.id] = V(t.key);
  G.goal0 = s;
  G.done0 = meta.done.length;
}
function runGoals() {
  if (!G || !G.goal0) return {moved: [], done: []};
  const done = meta.done
    .slice(G.done0)
    .map(id => TASKS.find(t => t.id === id))
    .filter(Boolean);
  const moved = [];
  for (const t of TASKS) {
    if (!(t.id in G.goal0) || !goalOpen(t)) continue;
    const to = Math.min(V(t.key), t.need),
      from = Math.min(G.goal0[t.id], t.need);
    if (to > from) moved.push({t, from, to, v: to, need: t.need, ratio: to / t.need});
  }
  moved.sort(goalCmp);
  return {moved: moved.slice(0, 3), done};
}
function goalLine(g) {
  const t = g.t;
  let prog = '';
  if (t.need > 1)
    prog =
      g.from !== undefined
        ? t.need < 1000
          ? ` · <b class="pgv">${g.from}/${t.need} → ${g.to}/${t.need}</b>`
          : ` · <b class="pgv">${fmtN(g.from)} → ${fmtN(g.to)} / ${fmtN(t.need)}</b>`
        : ` · <b class="pgv">${fmtN(g.v)}/${fmtN(t.need)}</b>`;
  return _t(
    '<li><img class="bd" src="{p}" alt=""><span><b>{n}</b> · {d}{prog}<small>보상: {rwText}</small></span></li>',
    {p: taskBadge(t), n: t.n, d: t.d, prog: prog, rwText: t.rwText}
  );
}
function goalsHTML(R) {
  const near = R && R.moved && R.moved.length ? null : nextGoals(3);
  const list = near || R.moved;
  let h = '';
  if (R && R.done && R.done.length)
    h += _t('<p class="gdone">이번에 이룬 과업 {length}개: {p}</p>', {
      length: R.done.length,
      p: R.done.map(t => t.n).join(' · ')
    });
  if (!list.length) h += _t('<p class="gdone">모든 과업을 이루었다.</p>');
  else
    h += `<h3>${near ? _t('가까운 과업') : _t('이번 출정으로 가까워진 과업')}</h3><ul>${list.map(goalLine).join('')}</ul>`;
  return h + _t('<button class="btn ghost small" id="goalsMore" type="button">진혼록에서 모두 보기</button>');
}
function hubGoalsHTML() {
  const g = nextGoals(3);
  if (!g.length) return '';
  return (
    _t('<b>가까운 과업</b> · ') +
    g
      .map(x => `${x.t.n} <span class="pg">${x.t.need === 1 ? x.t.d : `${fmtN(x.v)}/${fmtN(x.t.need)}`}</span>`)
      .join(' · ')
  );
}

/* ---- 과업 휘장 (도트 로고) ---- */
const TASK_IC = {
  k100: ['enemy', 'dokkaebi'],
  k1000: ['char', 'uiwon'],
  k5000: ['enemy', 'dokchief'],
  k20000: ['enemy', 'gumiho'],
  k50000: ['seal', '百', '#7a2018'],
  s2: ['seal', '二', '#2f6b5a'],
  s5: ['seal', '五', '#2f6b5a'],
  s8: ['seal', '八', '#2f6b5a'],
  clear: ['seal', '曉', '#9a6a10'],
  curse5: ['seal', '厄', '#7a2018'],
  elite2_all: ['seal', '精', '#5a3a6a'],
  curse10: ['seal', '厄', '#1a1418'],
  elite10: ['icon', 'chest'],
  mid10: ['seal', '中', '#7a2018'],
  tteok20: ['icon', 'tteok'],
  pot30: ['seal', '甕', '#8a5a2b'],
  shrine5: ['seal', '神', '#2f6b5a'],
  shrine20: ['seal', '神', '#9a6a10'],
  tav100: ['icon', 'makgeolli'],
  evo1: ['icon', 'meok'],
  evo6: ['seal', '進', '#3a5f9e'],
  evo12: ['seal', '進', '#9a6a10'],
  lv30: ['seal', '卅', '#3a5f9e'],
  lv100: ['seal', '百', '#3a5f9e'],
  pet10: ['pet', 'tiger'],
  dogam30: ['seal', '鑑', '#4a3a30'],
  dogam58: ['seal', '鑑', '#9a6a10'],
  awk1: ['seal', '覺', '#7a2018'],
  ult1: ['seal', '極', '#7a2018'],
  duo1: ['seal', '雙', '#3a1a4a'],
  call30: ['seal', '降', '#9a6a10'],
  fuse1: ['seal', '合', '#7a2018'],
  seal10: ['seal', '印', '#7a2018'],
  graze100: ['seal', '掠', '#3a5f9e'],
  graze1000: ['seal', '風', '#3a5f9e'],
  loop1: ['seal', '夜', '#1a1418'],
  loop3: ['seal', '夜', '#3a1a4a'],
  rush1: ['seal', '征', '#7a2018'],
  rush10: ['seal', '征', '#9a6a10'],
  var100: ['seal', '變', '#2a2228'],
  anom6: ['seal', '怪', '#3a1a4a'],
  anom12: ['seal', '怪', '#9a6a10'],
  temper1: ['seal', '鍛', '#9a4a10'],
  temper10: ['seal', '鍛', '#7a2018'],
  dk1: ['seal', '鬼', '#2a6a6a'],
  dk10: ['seal', '鬼', '#1a4a4a'],
  quest10: ['seal', '依', '#2f6b5a'],
  quest30: ['seal', '依', '#9a6a10'],
  combo300: ['seal', '連', '#9a6a10'],
  combo1000: ['seal', '連', '#7a2018'],
  ks3: ['seal', '情', '#7a2018'],
  allchar: ['seal', '六', '#9a6a10'],
  runs30: ['seal', '卅', '#4a3a30']
};
const TALE_TASK_IC = {
  t_frag1: ['seal', '話', '#9a6a10'],
  t_tale1: ['seal', '說', '#2f4a7a'],
  t_ending: ['seal', '曉', '#7a2018']
};
function taskSpec(t) {
  if (TASK_IC[t.id]) return TASK_IC[t.id];
  if (TALE_TASK_IC[t.id]) return TALE_TASK_IC[t.id];
  const k = t.key;
  if (t.rw.unlock && t.rw.unlock.startsWith('char:')) return ['char', t.rw.unlock.slice(5)];
  if (t.rw.unlock && t.rw.unlock.startsWith('w:')) return ['icon', t.rw.unlock.slice(2)];
  if (k.startsWith('boss_')) return ['enemy', k.slice(5)];
  if (k.startsWith('tier_')) return ['tier', k.slice(5), 0, t.need - 1];
  if (/^br[01]_/.test(k)) return ['tier', k.slice(4), +k[2], t.need - 1]; // v19.0 6차 과업은 6차 차림
  if (k.startsWith('evo:')) return ['icon', k.slice(4)];
  if (k.startsWith('kills_')) return ['char', k.slice(6)];
  if (k.startsWith('clear_')) return ['char', k.slice(6), 'dawn'];
  if (k.startsWith('card:') || (t.rw.unlock || '').startsWith('card:'))
    return ['seal', CARDS[(t.rw.unlock || '').slice(5)] ? CARDS[t.rw.unlock.slice(5)].n[0] : '卦', '#2a2228'];
  return ['seal', '功', '#4a3a30'];
}
const BADGE_BG = {char: '#3a4a6a', tier: '#5a4a7a', enemy: '#6a2a22', icon: '#4a3a2a', pet: '#3a5a3a', seal: '#2a2228'};
const badgeCache = {};
function taskBadge(t) {
  if (badgeCache[t.id]) return badgeCache[t.id];
  const sp = taskSpec(t),
    S = 36,
    c = keepCanvas();
  c.width = c.height = S;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  // 양피지 틀
  x.fillStyle = '#0a080c';
  x.fillRect(0, 0, S, S);
  x.fillStyle = '#c9b48a';
  x.fillRect(1, 1, S - 2, S - 2);
  x.fillStyle = '#a8925f';
  x.fillRect(1, S - 3, S - 2, 2);
  x.fillRect(S - 3, 1, 2, S - 2);
  x.fillStyle = '#e8dcb8';
  x.fillRect(1, 1, S - 2, 1);
  x.fillRect(1, 1, 1, S - 2);
  for (const [px, py] of [
    [3, 3],
    [S - 5, 4],
    [4, S - 6],
    [S - 6, S - 5]
  ]) {
    x.fillStyle = '#8a7448';
    x.fillRect(px, py, 1, 1);
  }
  const ix = 4,
    iy = 4,
    iw = S - 8;
  x.fillStyle = sp[0] === 'seal' ? sp[2] : BADGE_BG[sp[0]];
  x.fillRect(ix, iy, iw, iw);
  x.fillStyle = 'rgba(0,0,0,0.25)';
  x.fillRect(ix, iy + iw - 2, iw, 2);
  let spr = null;
  if (sp[0] === 'char') {
    spr = charSpr(CHARS[sp[1]].look).n;
    if (sp[2] === 'dawn') {
      x.fillStyle = '#e0b048';
      x.fillRect(ix + 2, iy + 2, 6, 6);
      x.fillStyle = '#ffd880';
      x.fillRect(ix + 3, iy + 3, 4, 4);
    }
  } else if (sp[0] === 'tier') {
    const C = CHARS[sp[1]],
      tr = C.branches[sp[2]].tiers[Math.max(0, Math.min(C.branches[sp[2]].tiers.length - 1, sp[3]))];
    spr = charSpr(tr.look).n;
  } else if (sp[0] === 'enemy') {
    spr = bigBoss(sp[1]) ? bossFace(sp[1]) : ESPR[sp[1]] ? ESPR[sp[1]].n : null;
  } else if (sp[0] === 'icon') {
    spr = ICS[sp[1]] || null;
  } else if (sp[0] === 'pet') {
    spr = PSPR[sp[1]] ? PSPR[sp[1]].n : null;
  }
  if (spr) {
    const k = Math.max(1, Math.floor((iw - 2) / Math.max(spr.width, spr.height)));
    const w = spr.width * k,
      h = spr.height * k;
    x.drawImage(spr, ix + Math.floor((iw - w) / 2), iy + Math.floor((iw - h) / 2), w, h);
  } else {
    const g = sp[0] === 'seal' ? sp[1] : '?';
    x.font = `bold ${g.length > 1 ? 11 : 18}px "Song Myung","Noto Serif CJK KR",serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#0a080c';
    x.fillText(g, S / 2 + 1, S / 2 + 2);
    x.fillStyle = '#fff3d0';
    x.fillText(g, S / 2, S / 2 + 1);
  }
  return (badgeCache[t.id] = big(c, 2));
}
/* 오른쪽 위의 알림 하나를 ms 동안. 막 이야기를 읽는 동안에는 글을 가리지 않게 기다린다(v23.13) */
const achWait = [];
function achPut(d, ms) {
  const box = $('#ach');
  if (!box) return;
  if (modal === 'story') return void achWait.push(d);
  box.appendChild(d);
  while (box.children && box.children.length > 4) box.firstChild.remove();
  setTimeout(() => d.remove(), ms);
}
/* 책장을 펴면 떠 있던 알림을 거두고(본을 떠 두어 앞서 걸린 시계와 끊는다), 덮으면 처음부터 다시 */
function achHold() {
  for (const d of [...$('#ach').children]) {
    achWait.push(d.cloneNode(true));
    d.remove();
  }
}
function achFree() {
  for (const d of achWait.splice(0)) achPut(d, 5000);
}
function taskToast(t) {
  const d = document.createElement('div');
  d.className = 'achv';
  d.setAttribute('role', 'status');
  d.innerHTML = _t(
    '<img src="{p}" alt=""><div><small>과업 달성</small><b>{n}</b><span>{d}</span><em>{rwText}</em></div>',
    {p: taskBadge(t), n: t.n, d: t.d, rwText: t.rwText}
  );
  achPut(d, 5000);
  snd(880, 0.12, 'triangle', 0.04);
  setTimeout(() => snd(1320, 0.18, 'triangle', 0.035), 110);
}
/* 출정이 끝날 때 받는 엽전. 흉괘는 줍는 엽전(G.mods.coin)과 함께 막·처치·평정 보너스에도 장마다 ×HYUNG_COIN(v21.2 검토) */
function runEarned(cleared) {
  const hy = Math.pow(HYUNG_COIN, (G.hyung || []).length);
  return Math.round(
    (G.coins +
      (Math.floor(G.kills / 25) +
        (G.mode === 'tale' ? G.tale.act : G.stage) * 15 +
        (cleared ? 150 : 0) +
        G.loop * 150) *
        hy) *
      (1 + G.curse * 0.15) *
      DIFFS[G.diff].coin *
      (G.mods.coinShop || 1)
  );
}
function mergeRun() {
  const rs = G.rs,
    st = meta.stats;
  for (const k of [
    'kills',
    'elites',
    'mids',
    'pots',
    'tteok',
    'shrines',
    'tavern',
    'awkTot',
    'duo',
    'calls',
    'fuse',
    'seals',
    'graze',
    'rushRounds',
    'rushClear',
    'variants',
    'temper',
    'dkIn',
    'quests',
    'rageKills'
  ])
    st[k] = (st[k] || 0) + (rs[k] || 0);
  st.comboMax = Math.max(st.comboMax || 0, rs.comboMax || 0);
  for (const k in rs) if (k.startsWith('boss_')) st[k] = (st[k] || 0) + rs[k];
  if (G.mode !== 'tale') st.maxStage = Math.max(st.maxStage || 0, G.stage + 1);
  if (G.mode !== 'tale') {
    st.maxLevel = Math.max(st.maxLevel || 0, rs.maxLevel);
    st['tier_' + G.cid] = Math.max(st['tier_' + G.cid] || 0, G.P.tier);
  }
  st.ult = Math.max(st.ult || 0, G.rs.ult || 0);
  st.bestLoop = Math.max(st.bestLoop || 0, G.rs.bestLoop || 0);
  st.petLv = Math.max(st.petLv || 0, G.pet ? G.pet.lv : 0);
  st['kills_' + G.cid] = (st['kills_' + G.cid] || 0) + rs.kills;
  if (G.mode !== 'tale' && G.P.tier && G.P.branch != null) {
    const bk = 'br' + G.P.branch + '_' + G.cid;
    st[bk] = Math.max(st[bk] || 0, G.P.tier);
  }
  st.anoms = (st.anoms || 0) + (rs.anoms || 0);
  st.evoList = [...new Set([...(st.evoList || []), ...rs.evo])];
  for (const id in rs.seen) {
    const m = meta.seen[id] || (meta.seen[id] = {s: 1, k: 0});
    m.k += rs.seen[id].k;
  }
  /* v16.2 이번 출정 수치를 저장했으니 과업 계산(V)에서 다시 더하지 않는다 */
  G.merged = true;
}

/* ======================= level-up options ======================= */
const jobHas = (d, c) => d.job === c || !!(d.also && d.also.includes(c)); // v17.4: also = 함께 쓰는 퇴마사(명태: 무당·상인, 상인 됫박의 진화 짝)
const jobOk = d => !d.job || jobHas(d, G.cid);
const wUnlocked = id => !WD[id].lock || unlocked('w:' + id);
/* v20.6 칸 줄이기 · 2단계 성장(설계 docs/specs/2026-11-06-칸-줄이기-2단계-성장-v20.6.md) */
const W_SLOTS = 4, // 무기(type w) 칸(예전 6)
  P_SLOTS = 4, // 보패 칸(예전 6)
  STAGE_CHEST = 2; // 막 끝 상자 강화 수(예전 3, 삼재 +1은 그대로)
/* 무기가 더 클 곳이 없는지: 진화·합공 무기는 진화 Lv 5, 직업 기술은 숙련 3, 진화 안 한 무기는 Lv 5 */
function wFull(w) {
  const d = WD[w.id];
  if (w.lv < d.max) return false;
  if (d.type === 'c') return (w.mas || 0) >= MAS_MAX;
  if (w.evo) return (w.ev2 || 0) >= EV2_MAX;
  return true;
}
/* 다 큰 뒤에도 키울 곳(진화 Lv·숙련) — 레벨업 카드와 상자가 같이 씀 */
function growOpts(B) {
  const o = [];
  for (const w of G.weapons) {
    if (B && B.has(w.id)) continue;
    const d = WD[w.id];
    if (w.evo && w.lv >= d.max && (w.ev2 || 0) < EV2_MAX) o.push({k: 'evup', id: w.id, wt: 1.2});
    else if (d.type === 'c' && w.lv >= d.max && (w.mas || 0) < MAS_MAX) o.push({k: 'mas', id: w.id, wt: 1.2});
  }
  return o;
}
function genOptions() {
  const pool = [],
    B = G.banned;
  for (const w of G.weapons) {
    if (w.lv < WD[w.id].max && !B.has(w.id)) pool.push({k: 'wup', id: w.id, wt: WD[w.id].type === 'c' ? 1.5 : 1.3});
  }
  const wc = G.weapons.filter(w => WD[w.id].type === 'w').length;
  if (wc < W_SLOTS)
    for (const id in WD) {
      const d = WD[id];
      if (
        d.type === 'w' &&
        !d.fuse &&
        jobOk(d) &&
        wUnlocked(id) &&
        !B.has(id) &&
        !G.weapons.some(w => w.id === id || (w.kids && w.kids.some(k => k.id === id)))
      )
        pool.push({k: 'wnew', id, wt: d.job ? 1.3 : 0.9});
    }
  const pc = Object.keys(G.passives).length;
  for (const id in PD) {
    const d = PD[id];
    if (!jobOk(d) || B.has(id)) continue;
    const l = G.passives[id] || 0;
    if (l > 0 && l < d.max) pool.push({k: 'pup', id, wt: 1});
    else if (!l && pc < P_SLOTS) pool.push({k: 'pnew', id, wt: d.job ? 1 : 0.7});
  }
  pool.push(...growOpts(B));
  if (G.P.lvl >= 50 || !pool.length)
    for (const w of G.weapons) if (wFull(w) && !B.has(w.id)) pool.push({k: 'lb', id: w.id, wt: 0.8}); // v20.6 다 키운 뒤에만
  const apC = G.ap ? apPick2(B) : [], // v22.1 견습 카드 두 칸(퇴마사 칸은 하나 줄임)
    n = (G.P.luck ? 4 : 3) + G.mods.choice - (apC.length >= 2 ? 1 : 0), // v22.2 단련 한 장뿐이면 퇴마사 칸은 그대로
    picks = [];
  while (picks.length < n && pool.length) {
    const tot = pool.reduce((s, o) => s + o.wt, 0);
    let r = rand() * tot,
      i = 0;
    for (; i < pool.length - 1; i++) {
      r -= pool[i].wt;
      if (r <= 0) break;
    }
    picks.push(pool.splice(i, 1)[0]);
  }
  if (!picks.length && !apC.length) return [{k: 'heal'}, {k: 'cash'}].map(decorate);
  return [...picks, ...apC].map(decorate);
}
/* v18.6.2 가진 무기·기술의 아이콘 칸: 단계 그림이 있는 무기(방패)만 단계 그림, 직업 기술·다른 무기는 예전 iconHTML(직업 기술은 도장) */
function wIconHTML(w) {
  const d = WD[w.id];
  return d && d.lvName ? `<img src="${wIcon(w)}" alt="">` : iconHTML(w.id);
}
/* v23.20 글자 아이콘의 글자 색. 바탕이 밝으면 한지색 글자가 묻힌다(무당 「길닦음」·「진오귀굿」은 바탕도 한지색이라 빈 네모로 보였다) →
   밝기 대비가 3에 못 미치는 바탕에는 먹색. inkOf(바탕) = 먹색 또는 빈 글 · bgInk(바탕) = style의 「background:」 뒤에 그대로 넣는 글 */
const INK_OF = new Map();
function inkOf(bg) {
  if (!INK_OF.has(bg)) {
    const lum = h =>
      [0.2126, 0.7152, 0.0722].reduce((a, w, i) => {
        const v = parseInt(h.slice(1 + i * 2, 3 + i * 2), 16) / 255;
        return a + w * (v > 0.03928 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92);
      }, 0.05);
    INK_OF.set(bg, lum(PAL.w) / lum(bg) < 3 ? PAL.k : '');
  }
  return INK_OF.get(bg);
}
const bgInk = bg => bg + (inkOf(bg) && ';color:' + inkOf(bg));
function iconHTML(id) {
  const d = WD[id];
  if (d && d.type === 'c') return `<span class="seal" style="background:${bgInk(d.col)}">${d.g}</span>`;
  if (BLESS[id]) return `<span class="seal" style="background:${bgInk(BLESS[id].col)}">${BLESS[id].g}</span>`;
  return `<img src="${ICON[id]}" alt="">`;
}
/* v17.4 진화 짝 강조: 무기 카드는 짝 보패를 가졌는지, 보패 카드는 그 보패와 짝인 무기를 가졌는지 보여 준다.
   evoState → {kind:'w'|'p', pair(강조할지), ready(상자를 열면 진화), rows:[{wid,pid,own,lv,evoName}]} · 진화했거나 짝이 없으면 null */
function evoState(o) {
  if (!G) return null;
  if (o.k === 'wnew' || o.k === 'wup') {
    const d = WD[o.id];
    if (!d || d.type !== 'w' || !d.evo) return null;
    const w = G.weapons.find(w => w.id === o.id);
    if (w && w.evo) return null;
    const lv = w ? w.lv : 0,
      has = (G.passives[d.evo] || 0) > 0,
      nl = o.k === 'wup' ? lv + 1 : 1;
    return {
      kind: 'w',
      pair: has,
      ready: has && nl >= d.max,
      rows: [{wid: o.id, pid: d.evo, own: has, lv, evoName: d.evoName}]
    };
  }
  if (o.k === 'pnew' || o.k === 'pup') {
    const rows = [];
    for (const wid in WD) {
      const d = WD[wid];
      if (d.evo !== o.id || d.type !== 'w' || !jobOk(d)) continue;
      const w = G.weapons.find(w => w.id === wid);
      if (w) {
        if (!w.evo) rows.push({wid, pid: o.id, own: true, lv: w.lv, evoName: d.evoName});
      } else if (wUnlocked(wid) && !G.weapons.some(x => x.kids && x.kids.some(k => k.id === wid)))
        rows.push({wid, pid: o.id, own: false, lv: 0, evoName: d.evoName});
    }
    if (!rows.length) return null;
    rows.sort((a, b) => b.own - a.own);
    return {kind: 'p', pair: rows.some(r => r.own), ready: rows.some(r => r.own && r.lv >= WD[r.wid].max), rows};
  }
  return null;
}
const epH = (id, name, own, lv) =>
  `<span class="ep ${own ? 'own' : 'no'}"><img src="${lv ? wIcon({id, lv}) : ICON[id]}" alt="">${name}</span>`;
function evoHTML(o) {
  const st = evoState(o);
  if (!st) return '';
  if (st.kind === 'w') {
    const r = st.rows[0];
    return _t(
      '<span class="evo"><span class="et">진화 짝</span> {p} <i class="{p2}">{p3}</i> → <b>{evoName}</b>{p4}</span>',
      {
        p: epH(r.pid, PD[r.pid].name, r.own),
        p2: r.own ? 'y' : 'n',
        p3: r.own ? _t('보유') : _t('아직 없음'),
        evoName: r.evoName,
        p4: st.ready
          ? _t('<em>{p}보물상자를 열면 진화</em>', {p: o.k === 'wup' ? _t('이번에 LV ') + WD[o.id].max + ' · ' : ''})
          : ''
      }
    );
  }
  const pn = PD[o.id].name;
  return _t('<span class="evo"><span class="et">진화 짝</span>{p}{p2}</span>', {
    p: st.rows
      .map(
        r =>
          `<span class="er">${epH(r.wid, r.own ? wName({id: r.wid, lv: r.lv}) : WD[r.wid].name, r.own, r.own && r.lv)} <i class="${r.own ? 'y' : 'n'}">${r.own ? _t('보유 LV ') + r.lv : _t('없음')}</i> + ${pn} → <b>${r.evoName}</b></span>`
      )
      .join(''),
    p2: st.ready ? _t('<em>보물상자를 열면 진화</em>') : ''
  });
}
function decorate(o) {
  if (/^ap/.test(o.k)) return apDecorate(o); // v22.1 견습 카드
  if (o.k === 'heal')
    return {
      ...o,
      ic: iconHTML('tteok'),
      name: _t('떡 한 접시'),
      desc: _t('체력을 50 회복한다.'),
      badge: _t('보급'),
      bc: ''
    };
  if (o.k === 'cash')
    return {
      ...o,
      ic: iconHTML('coin'),
      name: _t('엽전 꾸러미'),
      desc: _t('엽전 25닢을 얻는다.'),
      badge: _t('보급'),
      bc: ''
    };
  if (o.k === 'evup' || o.k === 'mas') {
    const w = G.weapons.find(w => w.id === o.id),
      ev = o.k === 'evup',
      a = ev ? w.ev2 || 0 : w.mas || 0,
      b = a + 1,
      mx = ev ? EV2_MAX : MAS_MAX,
      cd = ev ? (b === 3 || b === 5 ? _t(' · 재사용 −5%') : '') : b === MAS_MAX ? _t(' · 재사용 −10%') : '';
    return {
      ...o,
      ic: wIconHTML(w),
      name: wName(w) + (ev ? _t(' 진화 성장') : _t(' 숙련')),
      desc: _t('피해 +{p}% · 최대 체력 +{h} · 초당 회복 +{r}{cd}.', {
        p: Math.round((ev ? EV2_STEP : MAS_STEP) * 100),
        h: TRAIN_HP,
        r: TRAIN_REGEN,
        cd
      }),
      badge: ev ? _t('진화 Lv {a} → {b}/{m}', {a, b, m: mx}) : _t('숙련 {a} → {b}/{m}', {a, b, m: mx}),
      bc: ev ? 'lb' : 'cls' // 진화 성장은 한계 돌파와 같은 금빛 꼬리표
    };
  }
  if (o.k === 'lb') {
    const d = WD[o.id],
      w = G.weapons.find(w => w.id === o.id),
      l = w.lb || 0;
    return {
      ...o,
      ic: iconHTML(o.id),
      name: wName(w) + _t(' 한계 돌파'),
      desc: _t('피해 +5%{p}. 끝없이 쌓을 수 있다.', {p: (l + 1) % 5 === 0 ? _t(' · 범위 +10%') : ''}),
      badge: _t('돌파 {l} → {p}', {l: l, p: l + 1}),
      bc: 'lb'
    };
  }
  if (o.k === 'wnew' || o.k === 'wup') {
    const d = WD[o.id],
      w = G.weapons.find(w => w.id === o.id);
    if (o.k === 'wnew')
      return {
        ...o,
        ic: wIconHTML({id: o.id, lv: 1}),
        name: wName({id: o.id, lv: 1}),
        desc: d.desc[0] + evoHTML(o),
        badge: d.job ? _t('전용 무기') : _t('신규 무기'),
        bc: d.job ? 'job' : 'new',
        pair: !!(evoState(o) || {}).pair
      };
    return {
      ...o,
      ic: wIconHTML(w),
      name: !w.evo && d.lvName && wName(w) !== wName(w, w.lv + 1) ? `${wName(w)} → ${wName(w, w.lv + 1)}` : wName(w),
      desc: d.desc[w.lv] + evoHTML(o),
      badge: `LV ${w.lv} → ${w.lv + 1}`,
      bc: d.type === 'c' ? 'cls' : '',
      pair: !!(evoState(o) || {}).pair
    };
  }
  const d = PD[o.id],
    l = G.passives[o.id] || 0;
  return {
    ...o,
    ic: iconHTML(o.id),
    name: d.name,
    desc: d.desc + evoHTML(o),
    badge: l ? `LV ${l} → ${l + 1}` : d.job ? _t('전용 보패') : _t('신규 보패'),
    bc: l ? '' : d.job ? 'job' : 'new',
    pair: !!(evoState(o) || {}).pair
  };
}
function applyOpt(o) {
  if (/^ap/.test(o.k)) return apApply(o); // v22.1 견습 카드
  if (o.k === 'heal') heal(50);
  else if (o.k === 'cash') G.coins += 25;
  else if (o.k === 'wnew') addWeapon(o.id);
  else if (o.k === 'wup') G.weapons.find(w => w.id === o.id).lv++;
  else if (o.k === 'evup') {
    const w = G.weapons.find(w => w.id === o.id);
    if ((w.ev2 || 0) < EV2_MAX) {
      w.ev2 = (w.ev2 || 0) + 1;
      trainUp();
    }
  } else if (o.k === 'mas') {
    const w = G.weapons.find(w => w.id === o.id);
    if ((w.mas || 0) < MAS_MAX) {
      w.mas = (w.mas || 0) + 1;
      trainUp();
    }
  } else if (o.k === 'lb') {
    const w = G.weapons.find(w => w.id === o.id);
    w.lb = (w.lb || 0) + 1;
  } else {
    G.passives[o.id] = (G.passives[o.id] || 0) + 1;
    recompute();
  }
  refreshSlots();
}

/* ======================= screens ======================= */
const ARM_MS = 500; // 입력 보호: 고르기 창이 열린 뒤 0.5초 동안 누름 무시(프로젝트 규칙 0.3~0.6초, v17.2에서 0.18초 → 0.5초로 되돌림)
const PICK_SCREENS = new Set(['levelup', 'adv', 'bless', 'petpick', 'pick', 'chest', 'scene', 'story']);
let armUntil = 0;
/* v23.9 빠르게 두 번 누르면 둘째 누름이 새로 열린 창의 같은 자리에 떨어진다(「수련 도장」을 두 번 누르니 수련을 사 버림).
   누름 하나로 창이 바뀐 지 0.4초 안에 같은 자리에 온 누름은 버린다. 저절로 열린 창의 첫 누름은 버리지 않는다. 거는 곳은 아래의 #overlay click
   v23.10 판의 단추(소리 · 상태 · 정지)에도 건다: 「출정」이 화면 아래의 같은 자리에 와서, 두 번 누르면 막 시작한 판의 소리가 꺼지거나 멈췄다 */
const GHOST_MS = 400;
let tapOn = false, // 누름 하나를 처리하는 동안
  tapX = 0,
  tapY = 0,
  turnAt = -1e9; // 그 누름으로 창이 바뀐 때
const tapHere = (x, y) => {
    tapX = x;
    tapY = y;
    tapOn = true;
    setTimeout(() => (tapOn = false), 0);
  },
  ghostTap = (x, y) => performance.now() - turnAt < GHOST_MS && Math.hypot(x - tapX, y - tapY) < 30;
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  $('#overlay').hidden = !id;
  if (tapOn && modal !== id) turnAt = performance.now();
  if (id && modal !== id) $('#overlay').scrollTop = 0; // v23.20 창은 모두 한 틀 안에서 바뀐다 → 앞 창을 내린 자리가 새 창에 남지 않게(같은 창을 다시 그릴 때는 그대로)
  modal = id;
  {
    const hb = $('#hudbtns');
    if (hb) hb.style.visibility = id ? 'hidden' : '';
  }
  if (document.activeElement && document.activeElement.blur)
    document.activeElement.blur(); /* 창이 떠도 누르고 있는 이동 손가락은 놓지 않는다(v16.3 이동 중 카드 고르기, v17.2에서 되돌림) */
  const ov = $('#overlay');
  if (PICK_SCREENS.has(id)) {
    const ms = id === 'story' ? BOOK_ARM : ARM_MS; // v23.13 이야기는 조금 더 길게
    armUntil = performance.now() + ms;
    ov.classList.add('arming');
    clearTimeout(show._t);
    show._t = setTimeout(() => ov.classList.remove('arming'), ms);
  } else ov.classList.remove('arming');
  if (id === 'title') {
    fitTitle();
    updSoon();
  } else {
    titleView = UPD.say = null; // v23.9 다른 창에 다녀오면 고른 퇴마사의 카드로(잠긴 얼굴을 보던 것은 잊음)
    if (UPD.st === 'lost') UPD.st = '';
    if (!$('#codePane').hidden) codeFold(true);
  }
}
const armed = () => performance.now() >= armUntil;
/* v16.3 고르기 창 터치: 다른 손가락이 화면에 닿아 있으면(이동 중) 휴대폰 브라우저가 탭을 클릭으로 보내지 않는다.
   고르기 창에서는 같은 버튼 위에서 손가락을 떼면 바로 누른 것으로 처리하고, 뒤따르는 클릭은 한 번 걸러 두 번 처리되지 않게 한다. */
{
  const ov = $('#overlay'),
    down = new Map();
  let tapAt = -1e9;
  const btnOf = e => (e.target && e.target.closest ? e.target.closest('button') : null);
  ov.addEventListener(
    'pointerdown',
    e => {
      if (e.pointerType === 'mouse') return;
      const bt = btnOf(e);
      if (bt && ov.contains(bt)) down.set(e.pointerId, {bt, x: e.clientX, y: e.clientY});
    },
    true
  );
  ov.addEventListener(
    'pointerup',
    e => {
      const d = down.get(e.pointerId);
      down.delete(e.pointerId);
      if (!d) return;
      if (btnOf(e) !== d.bt || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return;
      if (d.bt.disabled || !PICK_SCREENS.has(modal) || !armed() || !document.body.contains(d.bt)) return;
      tapAt = performance.now();
      tapHere(e.clientX, e.clientY); // v23.13 창이 닫히면 뒤따르는 진짜 클릭은 드러난 판의 단추에 떨어진다. 그것도 거르게 자리를 적어 둔다
      d.bt.click();
    },
    true
  );
  ov.addEventListener('pointercancel', e => down.delete(e.pointerId), true);
  ov.addEventListener(
    'click',
    e => {
      if (e.isTrusted && performance.now() - tapAt < 700) {
        tapAt = -1e9;
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
  for (const box of [ov, $('#hudbtns')])
    box.addEventListener(
      'click',
      e => {
        if (!e.isTrusted || !e.detail) return; // 글쇠나 코드로 누른 것은 자리가 없다
        if (!ghostTap(e.clientX, e.clientY)) return tapHere(e.clientX, e.clientY);
        e.stopPropagation();
        e.preventDefault();
      },
      true
    );
}
let curOpts = [],
  banMode = false;
function openLevel(regen = true) {
  if (regen) curOpts = genOptions();
  banMode = false;
  renderLevel();
  show('levelup');
  if (regen) {
    snd(660, 0.15, 'triangle', 0.05);
    setTimeout(() => snd(990, 0.2, 'triangle', 0.05), 90);
  }
}
function renderLevel() {
  const box = $('#luCards');
  box.innerHTML = '';
  box.classList.toggle('banmode', banMode);
  $('#luEye').textContent = `LEVEL UP · LV ${G.P.lvl}`;
  $('#luTitle').textContent = banMode
    ? _t('봉인할 것을 고르세요')
    : [_t('수련의 결실'), _t('깨달음이 오다'), _t('기운이 차오른다'), _t('한 고비를 넘다')][G.P.lvl % 4];
  curOpts.forEach((o, i) => {
    const bt = document.createElement('button');
    bt.className = 'card' + (o.pair ? ' pair' : '');
    bt.id = 'opt' + i;
    bt.innerHTML = `<span class="ic">${o.ic}</span><div class="cm"><span class="bdgs"><span class="badge ${o.bc}">${o.badge}</span>${o.pair ? _t('<span class="badge pairb">진화 짝</span>') : ''}</span><b>${o.name}</b><p>${o.desc}</p></div><kbd>${i + 1}</kbd>`;
    bt.onclick = () => pickOpt(i);
    box.appendChild(bt);
  });
  $('#rrN').textContent = '×' + G.rr;
  $('#skN').textContent = '×' + G.sk;
  $('#bnN').textContent = '×' + G.bn;
  $('#rrBtn').disabled = G.rr <= 0;
  $('#skBtn').disabled = G.sk <= 0;
  $('#bnBtn').disabled = G.bn <= 0;
  $('#bnBtn').setAttribute('aria-pressed', banMode);
}
function pickOpt(i) {
  const o = curOpts[i];
  if (!o) return;
  if (banMode) {
    if (!o.id || G.bn <= 0) return;
    G.bn--;
    const isAp = /^ap/.test(o.k); // v22.1 견습 카드는 견습 카드로 바꿔 둘을 지킴 · 봉인 id는 'ap:'를 붙여 퇴마사 것과 따로
    G.banned.add(isAp ? 'ap:' + o.id : o.id);
    snd(200, 0.2, 'sawtooth', 0.04);
    const fresh = (isAp ? apOpts(G.banned).map(decorate) : genOptions().filter(x => !/^ap/.test(x.k))).filter(
      x => !curOpts.some(c => c.id === x.id && c.k === x.k)
    );
    curOpts[i] =
      fresh[0] || decorate(isAp && !curOpts.some(c => c.k === 'aptr') ? {k: 'aptr', id: 'aptr'} : {k: 'cash'});
    banMode = false;
    renderLevel();
    return;
  }
  applyOpt(o);
  show(null);
}
function reroll() {
  if (G.rr <= 0) return;
  G.rr--;
  curOpts = genOptions();
  banMode = false;
  renderLevel();
  snd(500, 0.15, 'square', 0.03);
}
function skipLevel() {
  if (G.sk <= 0) return;
  G.sk--;
  G.coins += 5;
  show(null);
}
let advPick = [];
function grantTier(bi, bonus) {
  const P = G.P,
    C = CHARS[G.cid];
  P.branch = bi;
  const t = C.branches[bi].tiers[P.tier];
  P.tier++;
  t.apply(G.base);
  if (bonus) bonus.f(G.base);
  addWeapon(t.skill);
  recompute();
  refreshSlots();
  show(null);
  queueTier6();
  toast(_t('{p} 전직 · {name}', {p: TIER_NAME[P.tier], name: t.name}), 'big');
  flash('255,230,160', 0.3);
  particle(P.x, P.y - 6, '#e0b048', 24, 70, 0.7);
  if (P.tier === 1 && !G.pet && G.mode !== 'tale') openPet();
}
function openAdv() {
  const P = G.P,
    C = CHARS[G.cid],
    box = $('#advCards');
  box.innerHTML = '';
  advPick = [];
  $('#advEye').textContent = _t('CLASS ADVANCE · {p}차 · LV {p2}', {p: P.tier + 1, p2: (P.tier + 1) * 10});
  if (P.tier === 0) {
    $('#advTitle').textContent = _t('전직의 갈림길');
    $('#advLede').textContent = _t(
      '한 길을 고르면 되돌릴 수 없다. 레벨 20·30·40·50·60에 같은 길의 다음 직업으로 오르며, 단계마다 새 기술과 새 차림을 얻는다.'
    );
    C.branches.forEach((br, i) => {
      const t = br.tiers[0],
        sk = WD[t.skill];
      const bt = document.createElement('button');
      bt.className = 'adv';
      bt.id = 'adv' + i;
      bt.innerHTML = _t(
        '<span class="badge cls">{name}</span><div class="top"><img src="{p}" alt=""><b>{name2}</b></div><div class="sk">{p2}고유 기술 · {name3}</div><p>{p3}</p><div class="bn">전직 보너스 · {bonus}</div><div class="tree">{name4} → <span>{name5}</span> → {p4}</div>',
        {
          name: br.name,
          p: big(charSpr(t.look).n, 5),
          name2: t.name,
          p2: iconHTML(t.skill),
          name3: sk.name,
          p3: sk.desc[0],
          bonus: t.bonus,
          name4: C.name,
          name5: t.name,
          p4: br.tiers
            .slice(1)
            .map(x => `${x.name}(${WD[x.skill].name})`)
            .join(' → ')
        }
      );
      bt.onclick = () => grantTier(i);
      box.appendChild(bt);
      advPick.push(() => grantTier(i));
    });
  } else {
    const br = C.branches[P.branch],
      t = br.tiers[P.tier],
      sk = WD[t.skill];
    $('#advTitle').textContent = _t('{name}에서 {name2:으로}', {name: br.tiers[P.tier - 1].name, name2: t.name});
    $('#advLede').textContent = _t('새 직업과 기술, 새 차림이 주어진다. 함께 받을 수련 하나를 고르면 전직이 끝난다.');
    const card = document.createElement('div');
    card.className = 'adv advinfo';
    const bonus = TIER_BONUS.slice()
      .sort(() => rand() - 0.5)
      .slice(0, 3);
    card.innerHTML = _t(
      '<span class="badge cls">{name} · {p}차</span><div class="top"><img src="{p2}" alt=""><b>{name2}</b></div><div class="sk">{p3}고유 기술 · {name3}</div><p>{p4}</p><div class="bn">전직 보너스 · {bonus}</div><div class="tree">{p5}</div>',
      {
        name: br.name,
        p: P.tier + 1,
        p2: big(charSpr(t.look).n, 5),
        name2: t.name,
        p3: iconHTML(t.skill),
        name3: sk.name,
        p4: sk.desc[0] + (t.who ? `<br><small class="who">${t.who}</small>` : ''),
        bonus: t.bonus,
        p5: br.tiers.map((x, i) => (i === P.tier ? `<span>${x.name}</span>` : x.name)).join(' → ')
      }
    );
    box.appendChild(card);
    /* v16.3 고르는 칸: 레벨업 카드처럼 칸 전체가 버튼 (전에는 큰 카드의 대부분이 눌리지 않고 아래 작은 버튼만 반응했다) */
    const picks = document.createElement('div');
    picks.className = 'cards advpicks';
    bonus.forEach((bn, i) => {
      const bb = document.createElement('button');
      bb.className = 'card advpick';
      bb.id = 'adv' + i;
      bb.innerHTML = _t(
        '<span class="ic"><span class="seal" style="background:#2f6b5a">修</span></span><div class="cm"><span class="badge cls">함께 받을 수련</span><b>{n}</b><p>고르면 {name:으로} 전직한다.</p></div><kbd>{p}</kbd>',
        {n: bn.n, name: t.name, p: i + 1}
      );
      bb.onclick = () => grantTier(P.branch, bn);
      picks.appendChild(bb);
      advPick.push(() => grantTier(P.branch, bn));
    });
    box.appendChild(picks);
    card.onclick = () => {
      picks.scrollIntoView({block: 'nearest', behavior: 'smooth'});
      picks.classList.remove('nudge');
      void picks.offsetWidth;
      picks.classList.add('nudge');
    };
  }
  show('adv');
  snd(440, 0.4, 'triangle', 0.06);
}
let blessPick = [];
function openBless(title) {
  const box = $('#blessCards');
  box.innerHTML = '';
  blessPick = [];
  $('#overlay').scrollTop = 0; // v23.20 길의 축복과 막의 축복이 이어질 때도 맨 위부터
  $('#blessTitle').textContent = title || _t('신령께 비나이다');
  const ids = Object.keys(BLESS)
    .filter(id => (G.bless[id] || 0) < 3)
    .sort(() => rand() - 0.5)
    .slice(0, 3);
  const done = () => {
    if (G.afterBless) {
      const a = G.afterBless;
      G.afterBless = null;
      a();
    } else show(null);
  };
  const duos = Object.keys(DUO).filter(d => !G.duo[d] && G.bless[DUO[d].a] && G.bless[DUO[d].b]);
  if (duos.length && (rand() < 0.7 || !ids.length)) {
    const id = duos[(rand() * duos.length) | 0],
      u = DUO[id];
    if (ids.length >= 3) ids.pop();
    const bt = document.createElement('button');
    bt.className = 'card';
    bt.innerHTML = _t(
      '<span class="ic"><span class="seal" style="background:#3a1a4a;font-size:15px">{p}</span></span><div class="cm"><span class="badge duo">쌍신 축복 · {n}+{n2}</span><b>{n3}</b><p>{d}</p></div><kbd>{p2}</kbd>',
      {p: duoG(id), n: BLESS[u.a].n, n2: BLESS[u.b].n, n3: u.n, d: u.d, p2: ids.length + 1}
    );
    const f = () => {
      G.duo[id] = 1;
      G.rs.duo = (G.rs.duo || 0) + 1;
      recompute();
      refreshSlots();
      toast(_t('쌍신 축복 · {n}', {n: u.n}), 'big');
      flash('220,180,255', 0.3);
      done();
    };
    bt.onclick = f;
    setTimeout(() => {
      blessPick.push(f);
      box.appendChild(bt);
    }, 0);
  }
  if (!ids.length && !duos.length) {
    heal(G.P.maxHp * 0.5);
    done();
    return;
  }
  ids.forEach((id, i) => {
    const g = BLESS[id],
      l = G.bless[id] || 0;
    const bt = document.createElement('button');
    bt.className = 'card';
    bt.innerHTML = `<span class="ic">${iconHTML(id)}</span><div class="cm"><span class="badge god">${l ? _t('{l} → {p}단계', {l: l, p: l + 1}) : _t('첫 축복')}</span><b>${g.n}</b><p>${g.d}</p></div><kbd>${i + 1}</kbd>`;
    const f = () => {
      if (!l) G.blessOrder.push(id);
      G.bless[id] = l + 1;
      recompute();
      refreshSlots();
      toast(_t('{n}의 축복', {n: g.n}), 'big');
      done();
    };
    bt.onclick = f;
    blessPick.push(f);
    box.appendChild(bt);
  });
  show('bless');
  snd(780, 0.4, 'triangle', 0.05);
}
let petPick = [];
function openPet() {
  const box = $('#petCards');
  box.innerHTML = '';
  petPick = [];
  Object.keys(PETS).forEach((id, i) => {
    const p = PETS[id],
      bt = document.createElement('button');
    bt.className = 'adv';
    bt.id = 'pet' + i;
    const row = (k, lab) =>
      _t('<p><b>{lab} · {p}초</b> {p2}</p>', {
        lab: lab,
        p: PET_CD[k],
        p2: p.sk[k].map(s => `Lv ${s.lv} 「${s.n}」 ${s.d}`).join(' → ')
      });
    // 자라는 네 모습(v23.12): 점 하나를 2픽셀로, 넷 모두 같은 배율로 늘어놓아 커지는 것이 보이게
    const grow = [1, 4, 6, 8]
      .map(l => {
        const s = petPic(id, l, 0).n;
        return `<span><img src="${big(s, 2)}" alt="" style="width:${s.width * 2}px"><small>Lv ${l}</small></span>`;
      })
      .join('');
    bt.innerHTML = `<span class="badge" style="background:${bgInk(p.col)}">${p.kind}</span><div class="top"><img src="${big(PSPR[id].n, 5)}" alt=""><b>${p.n}</b></div><p>${p.d}</p><div class="grow">${grow}<em>${_t('펫 레벨 4 · 6 · 8에 모습이 자란다')}</em></div>${row('a', _t('일반 공격'))}${row('h', _t('홀딩 기술'))}${row('u', _t('궁극기'))}`;
    const f = () => pickPet(id);
    bt.onclick = f;
    petPick.push(f);
    box.appendChild(bt);
  });
  show('petpick');
  snd(520, 0.4, 'triangle', 0.05);
}
let chestCb = null;
function openChest(n, cb) {
  chestCb = cb || null;
  const list = $('#lootList');
  list.innerHTML = '';
  const ev = G.weapons.find(
    w => !w.evo && WD[w.id].type === 'w' && w.lv >= WD[w.id].max && (G.passives[WD[w.id].evo] || 0) > 0
  );
  if (ev) {
    ev.evo = true;
    if (!(ev.ev2 > 0)) {
      ev.ev2 = 1; // v20.6 진화 순간 진화 Lv 1
      trainUp();
    }
    G.rs.evo.add(ev.id);
    const d = WD[ev.id];
    list.innerHTML += `<div><img src="${ICON[ev.id]}" alt=""><div><span class="ev">${d.name} → ${d.evoName}</span><br>${d.evoDesc}</div></div>`;
    n--;
  } else {
    const fu = findFusion();
    if (fu) {
      doFusion(fu);
      list.innerHTML += _t(
        '<div><img src="{p}" alt=""><div><span class="ev">합공 · {evoName} + {evoName2} → {n}</span><br>{d}</div></div>',
        {p: ICON[fu.id], evoName: WD[fu.a].evoName, evoName2: WD[fu.b].evoName, n: fu.n, d: fu.d}
      );
      n--;
    }
  }
  for (let i = 0; i < n; i++) {
    const c = [];
    for (const w of G.weapons) if (w.lv < WD[w.id].max) c.push({k: 'wup', id: w.id});
    for (const id in G.passives) if (G.passives[id] < PD[id].max) c.push({k: 'pup', id});
    c.push(...growOpts()); // v20.6 진화 Lv·숙련도 상자에서
    const full = G.weapons.filter(wFull);
    if (!c.length && full.length) {
      const w = full[(rand() * full.length) | 0]; // v20.6 한계 돌파는 다 키운 무기에만
      const o = decorate({k: 'lb', id: w.id});
      applyOpt(o);
      list.innerHTML += `<div><span class="ic">${o.ic}</span><b>${o.name}</b>&nbsp;${o.badge}</div>`;
      continue;
    }
    if (!c.length) {
      G.coins += 25;
      list.innerHTML += _t('<div><img src="{coin}" alt="">엽전 25닢</div>', {coin: ICON.coin});
      continue;
    }
    const o = decorate(c[(rand() * c.length) | 0]);
    applyOpt(o);
    list.innerHTML += `<div><span class="ic">${o.ic}</span><b>${o.name}</b>&nbsp;${o.badge}</div>`;
  }
  if (rand() < 0.4) {
    G.queue.push('seal');
    list.innerHTML += _t(
      '<div><span class="ic"><span class="seal" style="background:#7a2018">印</span></span><b>인장 하나</b>&nbsp;상자를 닫으면 새긴다</div>'
    );
  }
  refreshSlots();
  show('chest');
  snd(520, 0.3, 'triangle', 0.05);
  setTimeout(() => snd(780, 0.3, 'triangle', 0.05), 120);
}

/* --- 주막 between stages --- */
const TAVERN = [
  {id: 'gukbap', n: '국밥 한 그릇', d: '체력을 60% 회복한다.', p: 12, f: () => heal((G.P.maxHp * 0.6) / G.P.healM)},
  {
    id: 'makgeolli',
    n: '막걸리 한 사발',
    d: '다음 막 동안 공격력 +20%.',
    p: 18,
    f: () => {
      G.stageMight += 0.2;
      recompute();
    }
  },
  {
    id: 'santong',
    n: '새 산통',
    d: '산통 흔들기 +2.',
    p: 10,
    f: () => {
      G.rr += 2;
    }
  },
  {
    id: 'bujeok',
    n: '봉인 부적',
    d: '봉인 +1.',
    p: 10,
    f: () => {
      G.bn += 1;
    }
  },
  {
    id: 'mul',
    n: '물리기 패',
    d: '물리기 +2.',
    p: 8,
    f: () => {
      G.sk += 2;
    }
  },
  {
    id: 'bottari',
    n: '보부상 보따리',
    d: '가진 무기나 보패 하나를 무작위로 강화한다.',
    p: 25,
    why: () => (bottariOpts().length ? null : _t('더 키울 무기·보패가 없다.')),
    f: () => {
      const c = bottariOpts();
      if (c.length) {
        const o = decorate(c[(rand() * c.length) | 0]);
        applyOpt(o);
        toast(o.k === 'lb' ? o.name : _t('{name} 강화', {name: o.name}));
      }
    }
  },
  {
    id: 'jeonghwa',
    n: '정화수 한 그릇',
    d: '신령께 올려 축복 하나를 고른다.',
    p: 35,
    why: () => (blessLeft() ? null : _t('받을 축복이 남지 않았다.')),
    f: () => {
      G.tavBless = true;
    }
  },
  {
    id: 'smith',
    n: '대장장이',
    d: '무기 하나를 내려놓고 셋 가운데 하나로 바꾼다(레벨 −1).',
    p: 30,
    swap: 'w', // v22.6 고르는 창을 거친 뒤에 값을 냄
    why: () => (swapOutW().length ? null : _t('바꿀 수 있는 무기가 없다.')),
    f: () => {}
  },
  {
    id: 'pmerch',
    n: '보패상',
    d: '보패 하나를 내려놓고 셋 가운데 하나로 바꾼다(레벨 −1).',
    p: 25,
    swap: 'p',
    why: () => (swapOutP().length ? null : _t('바꿀 수 있는 보패가 없다.')),
    f: () => {}
  },
  {
    id: 'injang',
    n: '인장 장인',
    d: '무기 하나에 인장을 새긴다.',
    p: 30,
    why: () =>
      G.weapons.some(w => (w.seals || []).length < sealSlots(w) && Object.keys(SEALS).some(k => sealOk(w, k)))
        ? null
        : _t('인장을 새길 빈 칸이 없다.'),
    f: () => {
      G.tavSeal = true;
    }
  }
];
/* 막마다 내놓는 다섯(v23.19): 국밥은 늘, 나머지는 자리마다 무작위. 지금 사도 효과가 없는 것은 뽑지 않고,
   late번 내리 빠진 것부터 먼저 뽑아 어느 물건도 세 막 내리 빠지지 않는다(소모품은 셋 가운데 하나뿐이라 한 번만 빠져도) */
const TAV_SLOT = [
  {n: 1, late: 1, ids: ['santong', 'bujeok', 'mul']},
  {n: 2, late: 2, ids: ['makgeolli', 'bottari', 'jeonghwa', 'injang']},
  {n: 1, late: 2, ids: ['smith', 'pmerch']}
];
function tavPick() {
  const miss = (G.tavMiss = G.tavMiss || {}),
    can = id => !tavWhy(TAVERN.find(t => t.id === id)),
    dice = mulberry32((G.seed ^ Math.imul(G.stage + 1 + 100 * (G.loop || 0), 0x9e3779b1)) >>> 0), // 판의 난수 차례를 건드리지 않게 따로
    rest = [],
    L = ['gukbap'];
  for (const s of TAV_SLOT) {
    const c = s.ids
      .filter(can)
      .map(id => ({id, k: ((miss[id] || 0) >= s.late ? miss[id] : 0) + dice()}))
      .sort((a, b) => b.k - a.k)
      .map(o => o.id);
    L.push(...c.slice(0, s.n));
    rest.push(...c.slice(s.n));
  }
  while (L.length < 5 && rest.length) L.push(rest.splice((dice() * rest.length) | 0, 1)[0]);
  for (const it of TAVERN) miss[it.id] = L.includes(it.id) ? 0 : (miss[it.id] || 0) + 1;
  return TAVERN.map(t => t.id).filter(id => L.includes(id)); // 늘 같은 차례로 늘어놓는다
}
/* 보부상 보따리가 키울 수 있는 것 — 상자와 같은 규칙(Lv 5 전 → 진화 Lv·숙련 → 다 키운 무기 한계 돌파) */
function bottariOpts() {
  const c = [];
  for (const w of G.weapons) if (w.lv < WD[w.id].max) c.push({k: 'wup', id: w.id});
  for (const id in G.passives) if (G.passives[id] < PD[id].max) c.push({k: 'pup', id});
  for (const o of growOpts()) c.push({k: o.k, id: o.id});
  if (!c.length) for (const w of G.weapons) if (wFull(w)) c.push({k: 'lb', id: w.id}); // 키울 게 없으면 상자처럼 한계 돌파
  return c;
}
/* 받을 축복이 남았는지(보통 축복 3단계 전 또는 쌍신 축복) */
function blessLeft() {
  return (
    Object.keys(BLESS).some(id => (G.bless[id] || 0) < 3) ||
    Object.keys(DUO).some(d => !G.duo[d] && G.bless[DUO[d].a] && G.bless[DUO[d].b])
  );
}
/* 지금 사도 효과가 없으면 그 까닭(살 수 있으면 null) */
function tavWhy(it) {
  return it.why ? it.why() : null;
}
/* 사기: 엽전이 모자라거나 효과가 없으면 사지 않음(false) */
function tavBuy(it) {
  const p = tavPrice(it);
  if (G.coins < p || tavWhy(it)) return false;
  G.coins -= p;
  G.rs.tavern += p;
  G.tavBuy[it.id] = (G.tavBuy[it.id] || 0) + 1;
  it.f();
  return true;
}
const TAV_ICON = {
  gukbap: 'gukbap',
  makgeolli: 'makgeolli',
  santong: 'santong',
  bujeok: 'bujeok',
  mul: 'santong',
  bottari: 'bottari',
  jeonghwa: 'jeonghwasu',
  injang: 'nakgwan',
  smith: 'moru',
  pmerch: 'bopan'
};
/* ---- v22.6 대장장이·보패상: 내려놓을 것 → 들어올 셋 → 값 ---- */
// 바꿀 수 있는 무기: 일반 무기(type w)만, 직업 시작 무기와 그것을 품은 합공 무기는 빼고
function swapOutW() {
  const st = CHARS[G.cid].start;
  return G.weapons.filter(w => WD[w.id].type === 'w' && w.id !== st && !(w.kids && w.kids.some(k => k.id === st)));
}
function swapInW(drop) {
  const B = G.banned,
    gone = new Set([drop.id, ...(drop.kids || []).map(k => k.id)]),
    c = [];
  for (const id in WD) {
    const d = WD[id];
    if (d.type !== 'w' || d.fuse || !jobOk(d) || !wUnlocked(id) || B.has(id) || gone.has(id)) continue;
    if (G.weapons.some(w => w.id === id || (w.kids && w.kids.some(k => k.id === id)))) continue;
    c.push(id);
  }
  const out = [];
  while (out.length < 3 && c.length) out.push(c.splice((rand() * c.length) | 0, 1)[0]);
  return swapSure(true, out, c);
}
const swapLvW = w => Math.max(1, (w.evo ? 5 : w.lv) - 1);
/* 바꾸면 사라지는 것(진화·합공·인장·담금질·한계 돌파) */
function swapLoss(w) {
  const l = [];
  if (w.evo) l.push(w.kids ? _t('합공') : _t('★진화'));
  if ((w.seals || []).length) l.push(_t('인장 {n}', {n: w.seals.length}));
  if (w.tm) l.push(_t('담금질'));
  if (w.lb) l.push(_t('한계 돌파 +{n}', {n: w.lb}));
  return l.join(', ');
}
function doSwapW(drop, id) {
  const lv = swapLvW(drop),
    i = G.weapons.indexOf(drop);
  G.weapons.splice(i, 1, {id, lv: Math.min(lv, WD[id].max), evo: false, t: 0.2, on: false, pos: []});
  G.rs.swaps = (G.rs.swaps || 0) + 1;
  G.tavOffer = {};
  recompute();
}
function swapOutP() {
  return Object.keys(G.passives).filter(id => G.passives[id] > 0);
}
function swapInP(dropId) {
  const B = G.banned,
    c = Object.keys(PD).filter(id => id !== dropId && jobOk(PD[id]) && !B.has(id) && !G.passives[id]),
    out = [];
  while (out.length < 3 && c.length) out.push(c.splice((rand() * c.length) | 0, 1)[0]);
  return swapSure(false, out, c);
}
function doSwapP(dropId, id) {
  const lv = Math.max(1, G.passives[dropId] - 1);
  delete G.passives[dropId];
  G.passives[id] = Math.min(lv, PD[id].max);
  G.rs.swaps = (G.rs.swaps || 0) + 1;
  G.tavOffer = {};
  recompute();
}
/* ---- v23.15 바꾸는 창의 진화 짝: 무엇을 내려놓아도 되고, 무엇이 지금 가진 것과 맞는지(설계 docs/superpowers/specs/2026-12-28-trade-pairs-design.md) ----
   칸 넷이 다 차면 레벨업에는 새 보패와 새 무기가 나오지 않는다. 그래서 여기서 고르는 것이 사실상 마지막인데, 레벨업 카드에는 있는 짝이 이 창에는 없었다 */
// 이 보패와 짝인, 지금 든 무기. 합공에 들어간 둘도 본다(둘 다 이미 진화한 것이다)
const mateWs = id => wAll().filter(w => WD[w.id].type === 'w' && !WD[w.id].fuse && WD[w.id].evo === id);
// 들어올 것이 지금 가진 것과 짝인가: 보패는 아직 진화하지 않은 무기의 짝일 때, 무기는 짝 보패를 가졌을 때
const swapFits = (isW, id) => (isW ? (G.passives[WD[id].evo] || 0) > 0 : mateWs(id).some(w => !w.evo));
/* 짝 보장(사용자 승인 예외): 셋 가운데 하나는 꼭 짝이 맞는다. 맞는 것이 남아 있지 않으면 뽑은 그대로. rest = 뽑고 남은 것 */
function swapSure(isW, out, rest) {
  if (out.some(id => swapFits(isW, id))) return out;
  const c = rest.filter(id => swapFits(isW, id));
  if (c.length) out[(rand() * out.length) | 0] = c[(rand() * c.length) | 0];
  return out;
}
const evoBox = (kind, tag, rows, end) =>
  `<span class="evo${kind && ' ' + kind}"><span class="et">${tag}</span>${rows.map(r => `<span class="er">${r}</span>`).join('')}${end ? `<em>${end}</em>` : ''}</span>`;
const doneRow = w => `${epH(w.id, WD[w.id].name, true)} — ${_t('이미 진화했다')}`;
/* 내려놓을 것에 붙는 표시. need 붉음 = 내려놓으면 진화를 잃는다 · free 초록 = 잃는 것이 없다 · 그 사이(아직 짝을 기다리는 무기, 짝은 없지만 인장 같은 것이 사라짐)는 빛깔 없이. 뜻은 색이 아니라 글로도 적는다 */
function swapMark(isW, x) {
  const mark = (kind, ...a) => ({need: kind === 'need', evo: evoBox(kind, ...a)}),
    free = _t('내려놓아도 됨');
  if (isW) {
    const loss = swapLoss(x),
      gone = loss && _t('바꾸면 사라짐: {l}', {l: loss}),
      d = WD[x.id];
    if (x.evo) return mark('need', _t('진화한 무기'), [gone]);
    const own = (G.passives[d.evo] || 0) > 0,
      row = `${epH(d.evo, PD[d.evo].name, own)} <i class="${own ? 'y' : 'n'}">${own ? _t('보유') : _t('없음')}</i> → <b>${d.evoName}</b>`;
    return own
      ? mark('need', _t('진화할 수 있음'), [row], gone)
      : G.banned.has(d.evo)
        ? mark(gone ? '' : 'free', gone ? _t('짝 없음') : free, [row], gone)
        : mark('', _t('짝을 기다림'), [row], gone); // v23.16 아직 구할 수 있는 짝: 보패상 창의 「짝을 기다리는 무기」와 같은 말
  }
  const L = mateWs(x),
    wait = L.filter(w => !w.evo);
  if (wait.length)
    return mark(
      'need',
      _t('진화에 필요'),
      wait.map(w => `${epH(w.id, wName(w), true, w.lv)} LV ${w.lv} → <b>${WD[w.id].evoName}</b>`),
      _t('내려놓으면 진화할 수 없다')
    );
  if (L.length) return mark('free', free, L.map(doneRow));
  const far = (evoState({k: 'pup', id: x}) || {rows: []}).rows;
  return mark(
    'free',
    free,
    far.length
      ? far.map(r => `${epH(r.wid, WD[r.wid].name, false)} — ${_t('지금 없는 무기의 짝')}`)
      : [_t('지금 든 무기와 짝이 아니다')]
  );
}
/* 들어올 것에 붙는 짝: 레벨업 카드와 같은 표시. 거기서는 비워 두는 두 경우(이미 진화한 무기의 짝 · 짝이 없음)도 여기서는 적는다 */
function swapPair(isW, id) {
  if (isW) {
    const d = WD[id],
      own = (G.passives[d.evo] || 0) > 0;
    return evoBox('', _t('진화 짝'), [
      `${epH(d.evo, PD[d.evo].name, own)} <i class="${own ? 'y' : 'n'}">${own ? _t('보유') : _t('아직 없음')}</i> → <b>${d.evoName}</b>`
    ]);
  }
  const L = mateWs(id);
  return (
    evoHTML({k: 'pnew', id}) ||
    (L.length
      ? evoBox('', _t('진화 짝'), L.map(doneRow))
      : evoBox('', _t('짝 없음'), [_t('지금 든 무기와 짝이 아니다')]))
  );
}
/* 짝을 기다리는 것 → [이름, 찾을 것]. 보패상에서는 짝 보패가 아직 없는 무기, 대장장이에서는 짝인 무기가 하나도 없는 보패. 봉인한 것은 나오지 않으므로 뺀다 */
function swapWait(isW) {
  const B = G.banned;
  if (!isW)
    return G.weapons
      .filter(w => WD[w.id].type === 'w' && !w.evo && !G.passives[WD[w.id].evo] && !B.has(WD[w.id].evo))
      .map(w => [wName(w), PD[WD[w.id].evo].name]);
  return Object.keys(G.passives)
    .filter(id => G.passives[id] > 0 && !mateWs(id).length)
    .map(id => [
      PD[id].name,
      (evoState({k: 'pup', id}) || {rows: []}).rows
        .filter(r => !B.has(r.wid))
        .map(r => WD[r.wid].name)
        .join(' · ')
    ])
    .filter(r => r[1]);
}
/* 받을 셋(v23.16): 한 주막에서 같은 것을 내려놓으면 늘 같은 셋이다. 그만두고 다시 열어 엽전 없이 새로 뽑지 못한다. 값을 내고 바꾸거나(doSwap) 다음 주막에 가면(openTavern) 비운다 */
function swapOffer(isW, drop) {
  const O = (G.tavOffer = G.tavOffer || {}),
    k = isW ? 'w:' + drop.id : 'p:' + drop;
  return (O[k] = O[k] || (isW ? swapInW(drop) : swapInP(drop)));
}
/* 주막에서 고르기 두 번 — 마지막에 고르면 값을 내고(tavBuy), 「그만두기」면 엽전 그대로 back() */
function openSwap(it, back) {
  const isW = it.swap === 'w',
    eye = isW ? 'SMITH' : 'BOPAE',
    stop = {
      ic: '<span class="seal" style="background:#4a3a30">止</span>',
      badge: '',
      stop: true,
      name: _t('그만두기'),
      desc: _t('엽전을 내지 않고 주막으로 돌아간다.'),
      f: back
    },
    price = tavPrice(it);
  const second = drop => {
    const ins = swapOffer(isW, drop),
      lv = isW ? swapLvW(drop) : Math.max(1, G.passives[drop] - 1);
    openPick(
      eye,
      isW ? _t('{n} 대신 들 무기', {n: wName(drop)}) : _t('{n} 대신 찰 보패', {n: PD[drop].name}),
      _t('들어올 것은 Lv {lv}로 받는다. 값 {p}닢.', {lv, p: price}),
      [
        ...ins.map(id => {
          const D = isW ? WD[id] : PD[id],
            l2 = Math.min(lv, D.max),
            nm = isW ? wName({id, lv: l2}) : D.name;
          return {
            ic: isW ? wIconHTML({id, lv: l2}) : iconHTML(id),
            badge: 'LV ' + l2,
            bc: 'new',
            name: nm,
            desc: isW ? D.desc[0] : D.desc, // 무기는 무엇을 하는지(첫 줄)
            pair: swapFits(isW, id),
            evo: swapPair(isW, id),
            f: () => {
              if (!tavBuy(it)) return back();
              isW ? doSwapW(drop, id) : doSwapP(drop, id);
              snd(700, 0.12, 'square');
              toast(_t('{a} → {b}', {a: isW ? wName(drop) : PD[drop].name, b: nm}));
              back();
            }
          };
        }),
        stop
      ],
      // 짝 보장이 있으므로 셋에 없으면 정말 없는 것이다
      ins.some(id => swapFits(isW, id))
        ? ''
        : isW
          ? _t('지금 찬 보패와 짝이 될 무기는 더 남아 있지 않다.')
          : _t('지금 든 무기와 짝이 될 보패는 더 남아 있지 않다.')
    );
  };
  const full = isW
      ? G.weapons.filter(w => WD[w.id].type === 'w').length >= W_SLOTS
      : Object.keys(G.passives).length >= P_SLOTS,
    wait = swapWait(isW)
      .map(r => r.join(' → '))
      .join(', ');
  openPick(
    eye,
    isW ? _t('대장장이 · 내려놓을 무기') : _t('보패상 · 내려놓을 보패'),
    isW
      ? full
        ? _t('무기 칸이 다 차서 레벨업에는 새 무기가 나오지 않는다. 시작 무기와 직업 기술은 바꿀 수 없다.')
        : _t('내려놓은 무기 자리에 다른 무기를 들인다. 시작 무기와 직업 기술은 바꿀 수 없다.')
      : full
        ? _t('보패 칸이 다 차서 레벨업에는 새 보패가 나오지 않는다.')
        : _t('내려놓은 보패 자리에 다른 보패를 찬다.'),
    [
      ...(isW ? swapOutW() : swapOutP()).map(x => ({
        ic: isW ? wIconHTML(x) : iconHTML(x),
        badge: isW ? (x.evo ? '★' : 'LV ' + x.lv) : 'LV ' + G.passives[x],
        bc: '',
        name: isW ? wName(x) : PD[x].name,
        desc: isW ? (WD[x.id].fuse ? WD[x.id].fuse.d : x.evo ? WD[x.id].evoDesc : WD[x.id].desc[0]) : PD[x].desc,
        ...swapMark(isW, x),
        f: () => second(x)
      })),
      stop
    ],
    wait && (isW ? _t('짝을 기다리는 보패: {l}', {l: wait}) : _t('짝을 기다리는 무기: {l}', {l: wait}))
  );
}
function tavPrice(it) {
  return Math.round(it.p * (1 + G.stage * 0.3) * Math.pow(1.5, G.tavBuy[it.id] || 0));
}
function openTavern() {
  const s = curStg();
  if (trialStop()) {
    openTrialEnd(openTavern); // v23.3 무료 플레이는 제5막까지
    return;
  }
  if (G.stage >= stageEnd()) {
    // v22.0: 10막(아직 북으로 안 감) → 본편 결말 → 판의금부사 전갈 / 15막 → 2부 결말 → 끝없는 밤
    const at = G.mode === 'normal' ? G.stage : -1;
    if (at === ACT1_END && !G.loop)
      openEnding(openNorth); // 1부 끝없는 밤 2바퀴째부터는 결말과 전갈 없이(검토 지적)
    else if (at === ACT2_END) openNorthEnding(openEndless);
    else openEndless();
    return;
  }
  G.tavBuy = {};
  G.tavOffer = {};
  G.tavShow = tavPick();
  G.stageMight = 0;
  recompute();
  $('#tavEye').textContent = `${s.sub} CLEAR`;
  $('#tavTitle').textContent = _t('{name} 평정 · 주막', {name: s.name});
  const n = STAGES[G.stage + 1];
  $('#tavLede').textContent = _t(
    '{sub} {name:으로} 떠나기 전에 엽전을 쓴다. 떠나면 체력을 30% 회복하고, 남은 엽전은 수련 도장에서 쓴다.',
    {sub: n.sub, name: n.name}
  );
  renderTavern();
  show('tavern');
}
function renderTavern() {
  $('#tavCoins').textContent = _t('가진 엽전 {coins}닢', {coins: G.coins});
  const box = $('#tavList');
  box.innerHTML = '';
  if (ksOwned().length) {
    const d = document.createElement('div');
    d.className = 'it';
    const K = G.ks ? KS[G.ks] : null;
    d.innerHTML = _t(
      '<span class="ic"><span class="seal" style="background:{p}">{p2}</span></span><div class="cm"><b>정표 바꾸기</b><p>{p3}</p></div><button id="tav-ks">바꾸기</button>',
      {
        p: K ? NPCS[K.npc].col : '#4a3a30',
        p2: K ? NPCS[K.npc].g : '情',
        p3: K ? _t('지금 「{n}」 — {d}', {n: K.n, d: K.d}) : _t('지금은 정표를 차지 않았다.')
      }
    );
    d.querySelector('button').onclick = () =>
      openKsSwap(() => {
        renderTavern();
        show('tavern');
      });
    box.appendChild(d);
  }
  for (const it of TAVERN) {
    if (!G.tavShow.includes(it.id)) continue;
    const p = tavPrice(it),
      no = tavWhy(it);
    const d = document.createElement('div');
    d.className = 'it' + (no ? ' no' : '');
    d.innerHTML = _t(
      '<span class="ic"><img src="{p}" alt=""></span><div class="cm"><b>{n}</b><p>{d}</p></div><button id="tav-{id}" {p2}>{p3}닢</button>',
      {
        p: ICON[TAV_ICON[it.id]],
        n: it.n,
        d: no ? it.d + '<br><em class="tav-no">' + no + '</em>' : it.d,
        id: it.id,
        p2: G.coins < p || no ? 'disabled' : '',
        p3: p
      }
    );
    d.querySelector('button').onclick = () => {
      if (it.swap) {
        if (G.coins < tavPrice(it) || tavWhy(it)) return;
        return openSwap(it, () => {
          renderTavern();
          show('tavern');
        }); // v22.6 고른 뒤에 값을 냄
      }
      if (!tavBuy(it)) return;
      snd(1000, 0.1, 'triangle');
      if (G.tavBless) {
        G.tavBless = false;
        G.afterBless = () => {
          renderTavern();
          show('tavern');
        };
        openBless(_t('정화수를 올리다'));
        return;
      }
      if (G.tavSeal) {
        G.tavSeal = false;
        G.afterSeal = () => {
          renderTavern();
          show('tavern');
        };
        openSeal();
        return;
      }
      renderTavern();
    };
    box.appendChild(d);
  }
}
function nextStage() {
  G.gfx = [];
  apStage(); // v22.1 견습: 체력 가득 · 기절 0번 · 숨음 풀림
  if (G.P) G.P.clingT = 0;
  G.hm = null; // v23.0 하던 공격 모션
  G.eclipse = 0;
  G.eclOwner = null;
  G.tide = null;
  G.deumeu = [];
  G.dawnT = null;
  VFXS.debris.length = 0;
  trClear(); // v23.4 앞 막의 피와 시체
  G.stage++;
  G.st = 0;
  G.bossDone = false;
  G.boss = null;
  G.mid = null;
  G.midDone = false;
  G.swarmDone = false;
  G.eliteT = 40;
  G.shrine = null;
  G.shrineN = 0;
  G.gateMsg = false;
  G.skyAt = rnd(32, 95);
  G.skyGod = null;
  G.anom = null;
  G.anomAt = rnd(20, 90);
  G.dkC = null;
  dkPlan();
  questPlan();
  tracePlan();
  G.enemies.length = 0;
  G.ebul.length = 0;
  G.bits = [];
  G.lamp = null;
  G.tie = G.nameCall = null;
  G.doll = G.rule = null;
  G.haz = [];
  G.warns = [];
  G.scars = [];
  G.ezones = [];
  G.pull = null;
  G.morph = null;
  G.wind = null;
  G.dark = 0;
  G.zones = G.zones.filter(z => z.follow);
  G.items = G.items.filter(i => i.k === 'chest');
  G.rs.maxStage = Math.max(G.rs.maxStage, G.stage + 1);
  G.P.hp = Math.min(G.P.maxHp, G.P.hp + G.P.maxHp * 0.3);
  show(null);
  stageToast();
  checkTasks();
}
function statHTML() {
  const P = G.P;
  return [
    [G.mode === 'rush' ? _t('원정') : _t('막'), G.mode === 'rush' ? `${G.stage + 1} / ${rushEnd() + 1}` : stageLabel()],
    [_t('버틴 시간'), fmtT(totalTime())],
    [_t('레벨'), P.lvl],
    [_t('처치'), G.kills],
    [_t('엽전'), G.coins],
    [_t('직업'), className(), 1],
    [_t('펫'), G.pet ? `${PETS[G.pet.type].n} Lv ${G.pet.lv}` : _t('없음|칸'), 1],
    [_t('난이도'), DIFFS[G.diff].n, 1],
    [_t('액운'), G.curse],
    [_t('점괘 패'), G.cards.length ? cardNames(G.cards) : _t('없음'), 1],
    ...((G.hyung || []).length ? [[_t('흉괘'), G.hyung.map(h => HYUNG[h].n).join('·'), 1]] : []),
    [_t('공격력'), Math.round(P.might * 100) + '%'],
    [_t('치명타'), Math.round(P.crit * 100) + '%']
  ]
    .map(([a, v, k]) => `<div><span>${a}</span><strong${k ? ' class="k"' : ''}>${v}</strong></div>`)
    .join('');
}
function buildHTML() {
  return (
    apSlotsHTML() + // v22.1 견습 칸
    (G.pet
      ? `<div class="slot pet" title="${PETS[G.pet.type].n}"><img src="${big(petPic(G.pet.type, G.pet.lv, 0).n, 2)}" alt="${PETS[G.pet.type].n}"><b>${G.pet.lv}</b></div>`
      : '') +
    G.weapons
      .map(w => {
        const d = WD[w.id];
        return d.type === 'c'
          ? `<div class="slot cls${w.awk ? ' awk' : ''}" title="${w.awk ? AWK[w.awk].n + _t('의 ') : ''}${d.name}"><span class="si" style="background:${bgInk(d.col)}">${d.g}</span><b>${w.lv}${w.mas ? '·' + w.mas : ''}${w.lb ? '+' + w.lb : ''}</b></div>`
          : `<div class="slot ${d.fuse ? 'fuse' : w.evo ? 'evo' : ''}" title="${wName(w)}${w.tm ? _t(' · 담금질 ') + TEMPER[w.tm].n : ''}${(w.seals || []).length ? _t(' · 인장 ') + w.seals.map(k => SEALS[k].g).join('') : ''}"><img src="${wIcon(w)}" alt="${wName(w)}">${(w.seals || []).length ? `<i class="sl">${'•'.repeat(w.seals.length)}</i>` : ''}${w.tm ? `<i class="tm">${TEMPER[w.tm].g}</i>` : ''}<b>${d.fuse ? '合' + (w.ev2 || '') : w.evo ? '★' + (w.ev2 || '') : w.lv}${w.lb ? '+' + w.lb : ''}</b></div>`;
      })
      .join('') +
    Object.keys(G.passives)
      .map(
        id =>
          `<div class="slot" title="${PD[id].name}"><img src="${ICON[id]}" alt="${PD[id].name}"><b>${G.passives[id]}</b></div>`
      )
      .join('') +
    (G.ult
      ? `<div class="slot ult" title="${ULT[G.cid].n}"><span class="si" style="background:#7a2018">${ULT[G.cid].g}</span></div>`
      : '') +
    Object.keys(G.duo || {})
      .map(
        id =>
          `<div class="slot god duo" title="${DUO[id].n}"><span class="si" style="background:#3a1a4a">${duoG(id)}</span></div>`
      )
      .join('') +
    Object.keys(G.bless)
      .map(
        id =>
          `<div class="slot god" title="${BLESS[id].n}"><span class="si" style="background:${bgInk(BLESS[id].col)}">${BLESS[id].g}</span><b>${G.bless[id]}</b></div>`
      )
      .join('')
  );
}
function totalTime() {
  if (G.mode === 'tale') return G.time - G.tale.t0;
  return (G.loop * (stageEnd() + 1) + G.stage) * STAGE_T + Math.min(G.st, STAGE_T);
}
function endGame(win) {
  if (G.over) return;
  G.over = true;
  G.P.iframe = 0;
  if (win && G.mode === 'normal') recordClear();
  if (win && G.mode === 'rush') meta.stats.rushBest = Math.max(meta.stats.rushBest || 0, ACT1_END + 1);
  const cleared = win || G.loop > 0 || !!G.north; // v22.0 북으로 간 판은 10막 평정이 이미 인정됨(검토 지적)
  mergeRun();
  const earned = runEarned(cleared);
  meta.coins += earned;
  {
    const r = archiveRun(win),
      h = meta.hub;
    h.runs++;
    h.mak += G.rs.mak || 0;
    h.last = {
      win: !!win,
      tr: r.tr, // v23.3 무료 완주
      kills: G.kills,
      where: r.where,
      cls: r.cls,
      lvl: r.lvl,
      v: r.v,
      cid: r.cid,
      tier: r.tier,
      br: r.br,
      mode: r.mode,
      stage: r.stage,
      tale: r.tale,
      act: r.act
    };
    G.archR = r;
  }
  checkTasks();
  const rec = {stage: G.stage, kills: G.kills, win};
  if (
    G.mode !== 'tale' &&
    (!meta.best || G.stage > meta.best.stage || (G.stage === meta.best.stage && G.kills > meta.best.kills))
  )
    meta.best = rec;
  saveMeta();
  if (G.mode === 'tale') {
    const T = TALES[G.tale.id],
      A = T.acts[G.tale.act];
    $('#overEye').textContent = win ? 'TALE CLEAR' : 'TALE';
    // prettier-ignore
    $('#overTitle').textContent=win?_t("『{n}』{p} 끝맺었다 · {p2}{p3}",{n:T.n,p:LANG==='ko'?(jong(T.n)?'을':'를'):'',p2:fmtT(G.tale.time),p3:G.tale.rec?_t(" · 새 기록"):''}):_t("『{n}』 {p}막 「{name}」에서 쓰러졌다",{n:T.n,p:G.tale.act+1,name:A.name}); //i18n-skip 조사(간체 문구는 {p}를 쓰지 않음)
    $('#overStats').innerHTML = statHTML() + overExtra(earned);
    showGoals();
    $('#overBuild').innerHTML = buildHTML();
    setTimeout(() => show('over'), win ? 200 : 700);
    return;
  }
  if (G.mode === 'rush') {
    $('#overEye').textContent = win ? 'EXPEDITION CLEAR' : G.trialEnd ? 'FREE PLAY CLEAR' : 'EXPEDITION';
    $('#overTitle').textContent = win
      ? _t('열 번의 원정을 모두 마쳤다')
      : G.trialEnd
        ? _t('무료 원정을 모두 마쳤다')
        : _t('{p}번째 원정에서 쓰러졌다', {p: G.stage + 1});
    $('#overStats').innerHTML = statHTML() + overExtra(earned);
    showGoals();
    $('#overBuild').innerHTML = buildHTML();
    setTimeout(() => show('over'), win ? 200 : 700);
    return;
  }
  $('#overEye').textContent = win
    ? 'VICTORY'
    : G.trialEnd
      ? 'FREE PLAY CLEAR'
      : G.loop
        ? 'ENDLESS NIGHT'
        : G.north
          ? 'NORTHERN ROAD'
          : 'GAME OVER';
  $('#overTitle').textContent = win
    ? G.loop
      ? _t('끝없는 밤 {p}바퀴 끝에 새벽을 맞았다', {p: G.loop + 1})
      : G.north && G.stage >= ACT2_END
        ? _t('촉음을 잠재우고 압록강에서 새벽을 맞았다')
        : _t('그슨대를 걷어 내고 새벽을 맞았다')
    : G.trialEnd
      ? _t('다섯 막을 끝까지 버텼다')
      : G.loop
        ? _t('끝없는 밤 {p}바퀴 · {name}에서 쓰러졌다', {p: G.loop + 1, name: curStg().name})
        : _t('{name}에서 쓰러졌다', {name: curStg().name});
  $('#overStats').innerHTML = statHTML() + overExtra(earned);
  showGoals();
  $('#overBuild').innerHTML = buildHTML();
  setTimeout(() => show('over'), win ? 200 : 700);
}
function showGoals() {
  $('#overGoals').innerHTML = goalsHTML(runGoals());
  const b = $('#goalsMore');
  if (b) b.onclick = () => openCodex('over');
}
function overExtra(earned) {
  const r = G.archR,
    J = jdate(r.t),
    m = G.rs.mak || 0,
    top = r.dmg[0];
  return _t(
    '<div><span>가져가는 엽전</span><strong>+{earned}</strong></div><div><span>최대 연격</span><strong>{combo}</strong></div><div><span>막 의뢰</span><strong>{q}번</strong></div><div><span>막걸리</span><strong>+{m}병</strong></div>{p}<div><span>기록관</span><strong class="k">{j}</strong></div>',
    {
      earned: earned,
      combo: r.combo,
      q: r.q,
      m: m,
      p: top
        ? _t('<div><span>주력</span><strong class="k">{p} {p2}%</strong></div>', {
            p: srcName(top[0], r.cid, r.w),
            p2: Math.round((top[1] / Math.max(1, r.tot)) * 100)
          })
        : '',
      j: J.j
    }
  );
}
function openPause() {
  if (!G || G.over || modal) return;
  $('#pauseStats').innerHTML = statHTML();
  $('#pauseBuild').innerHTML = buildHTML();
  show('pause');
}
function refreshSlots() {
  if (G) {
    $('#slots').innerHTML = buildHTML();
    $('#clsName').textContent = className();
  }
}
function fmtT(t) {
  const m = Math.floor(t / 60),
    s = Math.floor(t % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

/* --- title, prep, codex, shop, settings --- */
function charLock(id) {
  const t = TASKS.find(t => t.rw.unlock === 'char:' + id);
  return t ? _t('과업 「{n}」: {d}', {n: t.n, d: t.d}) : '';
}
function renderTitle() {
  checkTasks();
  {
    const mn = $('#migNote');
    if (mn) mn.hidden = !meta.migNote;
    const rb = $('#rescueBak'),
      rn = $('#rescueNone');
    if (rb) rb.hidden = saveRescue !== 'bak';
    if (rn) rn.hidden = saveRescue !== 'none';
    $('#goreNote').hidden = meta.set.gore === 'off' || meta.set.vfx === 'off'; // v23.4 피와 시체를 끈 사람에게는 맞지 않는 안내
  }
  if (selChar && !unlocked('char:' + selChar)) selChar = null;
  if (!selChar) selChar = Object.keys(CHARS).find(id => unlocked('char:' + id)) || null;
  drawFaces(); // v23.9 얼굴 일곱을 한 줄로, 보고 있는 퇴마사는 카드 한 장으로(10c_tidy.js)
  $('#startBtn').disabled = !drawCard();
  titleMenu();
  renderCode();
  diffChips($('#titleDiffChips'), $('#titleDiffDesc'), renderTitle);
  const bst = meta.best
    ? _t(' · 최고 기록 {sub}{p}, 처치 {kills}', {
        sub: STAGES[Math.min(meta.best.stage, STAGES.length - 1)].sub,
        p: meta.best.win ? _t(' 완주') : '',
        kills: meta.best.kills
      })
    : '';
  const line = _t('보유 엽전 {coins}닢 · 과업 {length}/{length2}{bst}', {
    coins: meta.coins,
    length: meta.done.length,
    length2: TASKS.length,
    bst: bst
  });
  // 좁은 화면에서 줄이 넘어가면 「·」로 나뉜 덩어리째로(가운뎃점은 모양 규칙 .dots가 찍는다)
  $('#titleCoins').innerHTML = `<span class="dots">${line
    .split('·')
    .map(x => `<span>${x.trim()}</span>`)
    .join('')}</span>`;
  updDraw(); // 새 판 알림(10b_update.js)
  fitTitle();
}
function diffChips(box, desc, after) {
  box.innerHTML = '';
  for (const k of ['easy', 'normal', 'hard']) {
    const bt = document.createElement('button');
    bt.textContent = DIFFS[k].n;
    bt.setAttribute('aria-pressed', prep.diff === k);
    bt.onclick = () => {
      prep.diff = k;
      meta.diff = k;
      saveMeta();
      after();
    };
    box.appendChild(bt);
  }
  desc.textContent = DIFFS[prep.diff].d;
}
let codexTab = 'task';
let codexFrom = 'title';
function openCodex(from) {
  codexFrom = from || 'title';
  codexTab = 'task';
  renderCodex();
  show('codex');
}
function renderCodex() {
  $('#tabTask').setAttribute('aria-selected', codexTab === 'task');
  $('#tabDogam').setAttribute('aria-selected', codexTab === 'dogam');
  $('#tabAnom').setAttribute('aria-selected', codexTab === 'anom');
  $('#tabTale').setAttribute('aria-selected', codexTab === 'tale');
  $('#tabStory').setAttribute('aria-selected', codexTab === 'story');
  $('#tabStory').textContent = _t('이야기|탭'); // 본부 식구의 「이야기」(聊天)와 간체가 달라 여기서 쓴다
  const body = $('#codexBody');
  if (codexTab === 'story') {
    // v23.13 막 앞뒤의 이야기(12o_story.js)
    $('#codexSum').textContent = storySum();
    body.innerHTML = storyTabHTML();
    storyTabDraw();
    return;
  }
  if (codexTab === 'tale') {
    const f = TALE_IDS.reduce((a, id) => a + meta.tale.frag[id], 0);
    $('#codexSum').textContent = _t('설화 조각 {f} / {p} · 끝맺은 설화 {length} / {length2}', {
      f: f,
      p: TALE_IDS.length * 3,
      length: TALE_IDS.filter(id => meta.tale.done[id]).length,
      length2: TALE_IDS.length
    });
    body.innerHTML = taleCodexHTML();
    return;
  }
  if (codexTab === 'anom') {
    const n = anomFound();
    $('#codexSum').textContent = _t('조사한 괴이 {n} / {length}', {n: n, length: ANOM.length});
    body.innerHTML =
      _t(
        '<div class="help"><div class="hcard"><h3>괴이</h3><p>막마다 한 번, 평소와 다르게 구는 물건이 나타난다. 화면 가장자리 보라색 화살표를 따라가 곁에 2.5초 머물면 조사한다. 처음 조사한 괴이는 여기에 기록되고, 모은 수에 따라 퇴마사들의 이야기 조각이 열린다.</p>{p}</div>',
        {
          p: ANOM.map(a => {
            const c = (meta.anom || {})[a.id];
            return `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:${c ? '#3a1a4a' : '#2a2228'}">${c ? a.g : '?'}</span></span><div><p><b>${c ? a.n : '???'}</b>${c ? _t(' · 조사 {c}번', {c: c}) : ''}</p><p>${c ? a.d : _t('아직 만나지 못했다.')}</p></div></div>`;
          }).join('')
        }
      ) +
      Object.keys(STORY)
        .map(cid =>
          _t('<div class="hcard"><h3>{name}의 이야기</h3><ol>{p}</ol></div>', {
            name: CHARS[cid].name,
            p: STORY[cid]
              .map(
                (t, i) =>
                  `<li>${n >= STORY_AT[i] ? t : _t('<small>괴이 {p}종을 조사하면 열린다.</small>', {p: STORY_AT[i]})}</li>`
              )
              .join('')
          })
        )
        .join('') +
      '</div>';
    return;
  }
  if (codexTab === 'task') {
    $('#codexSum').textContent = _t('이룬 과업 {length} / {length2}', {
      length: meta.done.length,
      length2: TASKS.length
    });
    body.innerHTML = `<div class="tasklist">${TASKS.map(t => {
      const d = meta.done.includes(t.id),
        v = Math.min(V(t.key), t.need);
      return `<div class="${d ? 'done' : ''}"><img class="bd" src="${taskBadge(t)}" alt="${d ? _t('달성') : _t('미달성')}"><p style="margin:0"><b>${t.n}</b><span>${t.d}</span> <span class="pg">${d ? '' : `${v}/${t.need}`}</span></p><em>${t.rwText}</em></div>`;
    }).join('')}</div>`;
  } else {
    const seen = Object.keys(meta.seen).length;
    $('#codexSum').textContent = _t('만난 요괴 {seen} / {length}', {seen: seen, length: DOGAM_IDS.length});
    const cat = {n: _t('일반'), e: _t('엘리트'), m: _t('중간 보스'), b: _t('막 보스')};
    body.innerHTML = _t(
      '<div class="dogam">{p}</div><p class="credit">요괴 이름과 유래는 한국민족문화대백과사전·한국민속대백과사전 등 공개 자료를 따랐고(요괴마다 출처 표기), 일부는 게임에서 지었습니다. 2부 요괴는 『산해경』을 따랐습니다. 게임 속 행동은 놀이에 맞게 지어냈습니다. 참고 문헌: 고성배, 『한국 요괴 도감』(위즈덤하우스, 2019).</p>',
      {
        p: STAGES.map(
          (s, i) =>
            `<h3>${s.sub} ${s.name}</h3><div class="dgrid">${DOGAM_IDS.filter(id => EN[id].st === i + 1)
              .map(id => {
                const e = EN[id],
                  m = meta.seen[id];
                const p = `<p style="margin:0;min-width:0"><b>${m ? e.n : '???'}</b><span>${cat[e.c]}${m ? _t(' · 퇴치 {k}', {k: m.k}) : ''}</span><span>${m ? e.d : _t('아직 만나지 못했다.')}</span>${m && e.src ? `<span class="src">${_t('출처: {s}', {s: e.src})}</span>` : ''}${m && ELITE_RAGE[id] ? `<span class="rage">${_t('성나면: {d}', {d: ELITE_RAGE[id].d})}</span>` : ''}</p>`;
                if (m && bigBoss(id)) return `<div class="big"><div class="forms">${bossForms(id)}</div>${p}</div>`; // v23.2 · v23.5 모습마다 하나
                if (m)
                  return `<div class="mon${newMob(id) ? ' sm' : ''}"><div class="forms">${lazyPic(id, 0, 2)}</div>${p}</div>`; // v23.5 엘리트 · v23.11 졸개
                return `<div class="unk">${lazyPic(id, 0)}${p}</div>`;
              })
              .join('')}</div>`
        ).join('')
      }
    );
    fillForms();
  }
}
/* 새로 그린 요괴의 그림. 도감을 연 뒤 한 장면에 한 장씩 채운다(한꺼번에 만들면 멈칫한다). n = 몇 번째 모습, k = 몇 배로 */
const lazyPic = (id, n, k = 1) => `<img data-form="${id},${n}" data-k="${k}" alt="">`;
/* v23.2 만난 막 보스의 세 모습 · v23.5 만난 중간 보스의 두 모습 */
const bossForms = id =>
  [EN[id].n, ...formsOf(BOSS[id]).map(q => q[1].n)]
    .map((n, i) => `<figure>${lazyPic(id, i)}<figcaption>${n}</figcaption></figure>`)
    .join('');
function fillForms() {
  const im = $('#codexBody').querySelector('img[data-form]'),
    f = im && im.dataset.form;
  if (!f) return;
  const [id, n] = f.split(',');
  im.src = big((newElite(id) || newMob(id) ? ESPR[id] : bossPic(id, +n, 0)).n, +im.dataset.k || 1);
  im.removeAttribute('data-form');
  requestAnimationFrame(fillForms);
}
let shopTab = 'c'; // 수련 도장의 탭: c 공통 수련 · p 개별 수련(v23.17)
function renderShop() {
  const box = $('#shopList'),
    own = shopTab === 'p';
  $('#shopCoins').textContent = _t('보유 엽전 {coins}닢', {coins: meta.coins});
  $('#tabShopC').setAttribute('aria-selected', !own);
  $('#tabShopP').setAttribute('aria-selected', own);
  $('#shopLedeC').hidden = own;
  $('#shopLedeP').hidden = !own;
  $('#psWho').hidden = !own;
  box.classList.toggle('own', own);
  box.innerHTML = '';
  if (own) return renderOwn(box);
  for (const u of UPG) {
    const l = meta.up[u.id] || 0,
      mx = l >= u.max,
      c = u.cost(l),
      B = !!meta.upB[u.id],
      nm = B ? u.b.name : u.name,
      ds = B ? u.b.desc : u.desc;
    const d = document.createElement('div');
    d.className = 'it';
    d.innerHTML = _t(
      '<div class="cm"><b>{nm}</b> <span class="pips">{p}{p2}</span><p>{ds} (단계마다)</p><div class="upg2"><button id="upa-{id}" aria-pressed="{p3}">갑 · {name}</button><button id="upb-{id2}" aria-pressed="{B}">을 · {name2}</button></div></div><button id="buy-{id3}" {p4}>{p5}</button>',
      {
        nm: nm,
        p: '●'.repeat(l),
        p2: '○'.repeat(u.max - l),
        ds: ds,
        id: u.id,
        p3: !B,
        name: u.name,
        id2: u.id,
        B: B,
        name2: u.b.name,
        id3: u.id,
        p4: mx || meta.coins < c ? 'disabled' : '',
        p5: mx ? _t('완료') : c + _t('닢')
      }
    );
    d.querySelector('#upa-' + u.id).onclick = () => {
      meta.upB[u.id] = false;
      saveMeta();
      renderShop();
      snd(600, 0.08, 'triangle');
    };
    d.querySelector('#upb-' + u.id).onclick = () => {
      meta.upB[u.id] = true;
      saveMeta();
      renderShop();
      snd(700, 0.08, 'triangle');
    };
    d.querySelector('#buy-' + u.id).onclick = () => {
      if (meta.coins < c || mx) return;
      meta.coins -= c;
      meta.up[u.id] = l + 1;
      saveMeta();
      renderShop();
      snd(1000, 0.1, 'triangle');
    };
    box.appendChild(d);
  }
}
function openSettings(from) {
  prevScreen = from;
  if (modal !== 'settings') setTab = 'base'; // v23.9 밖에서 열면 늘 「기본」, 언어를 바꿔 다시 그릴 때는 보던 탭
  diagRender();
  saveUndoShow();
  homeUI();
  const s = meta.set;
  {
    const L = $('#setLang');
    if (L) L.value = LANG;
  }
  $('#setVol').value = s.vol;
  $('#setBgm').value = s.bgm;
  barMark('#setVol', s.vol);
  barMark('#setBgm', s.bgm);
  $('#setShake').checked = s.shake;
  $('#setNums').checked = s.nums;
  $('#setApTalk').checked = s.apTalk;
  $('#setFlash').checked = s.flash;
  $('#setFxA').value = String(s.fxA);
  $('#setScale').value = s.scale;
  $('#setVfx').value = s.vfx;
  $('#setGore').value = s.gore;
  $('#setFeel').value = s.feel;
  $('#setStory').value = s.story;
  {
    const r = $('#setRefine');
    if (r) r.value = s.refine;
  }
  $('#setEnt').value = String(entOff ? 1 : s.ent);
  entNote();
  $('#setJoy').checked = s.joy;
  $('#setPerf').value = s.perf;
  $('#setFps').checked = s.fps;
  perfNote();
  if (modal !== 'settings') UPD.st = UPD.st === 'get' ? 'get' : ''; // 앞서 확인한 대답은 지움
  updDraw();
  setTabNames();
  segAll();
  showSetTab(setTab);
  show('settings');
  $('#overlay').scrollTop = 0; // 정지 화면을 내린 채 열어도 맨 위부터
}
function entNote() {
  $('#setEntNote').textContent = entOff
    ? _t('화면이 느려져 기본 크기로 돌렸습니다. 2배를 누르면 다시 켭니다')
    : _t('보이는 넓이와 맞는 범위는 그대로');
}
function perfNote() {
  const n = $('#perfNote');
  if (n)
    n.textContent =
      meta.set.perf === 'auto' ? (autoLow ? _t('느려져서 절약으로 도는 중') : _t('지금 고화질 · 느려지면 절약')) : '';
}
function bindSettings() {
  const s = meta.set,
    save = () => {
      saveMeta();
    };
  $('#diagCopy').onclick = diagCopy;
  $('#diagClear').onclick = () => {
    diagClear();
    diagRender(_t('지웠습니다'));
  };
  $('#setVol').oninput = e => {
    s.vol = +e.target.value;
    barMark('#setVol', s.vol);
    save();
  };
  $('#setVol').onchange = () => {
    initAudio();
    snd(660, 0.1, 'triangle');
  };
  $('#setBgm').oninput = e => {
    s.bgm = +e.target.value; // v21.0 배경음 크기(0이면 끔 · 받지도 않음)
    barMark('#setBgm', s.bgm);
    save();
  };
  $('#setShake').onchange = e => {
    s.shake = e.target.checked;
    save();
  };
  $('#setNums').onchange = e => {
    s.nums = e.target.checked;
    save();
  };
  $('#setApTalk').onchange = e => {
    s.apTalk = e.target.checked; // v22.5 견습 말풍선
    if (!s.apTalk && G && G.ap) G.ap.say = null;
    save();
  };
  $('#setFlash').onchange = e => {
    s.flash = e.target.checked;
    save();
  };
  $('#setFxA').onchange = e => {
    const v = +e.target.value;
    s.fxA = v === 0.7 || v === 0.4 ? v : 1;
    save();
  };
  $('#setScale').onchange = e => {
    s.scale = e.target.value;
    save();
    resize();
  };
  $('#setEnt').onchange = e => {
    const v = +e.target.value;
    s.ent = v === 2 ? 2 : 1;
    entOff = false;
    entNote();
    save();
    resize();
  };
  $('#setJoy').onchange = e => {
    s.joy = e.target.checked;
    save();
  };
  $('#setVfx').onchange = e => {
    const v = e.target.value;
    s.vfx = ['on', 'soft', 'off'].includes(v) ? v : 'on';
    VFXS.dk.key = '';
    trReset(); // v23.4 끄고 켜는 사이의 피
    save();
  };
  $('#setFeel').onchange = e => {
    s.feel = ['full', 'soft', 'off'].includes(e.target.value) ? e.target.value : 'full'; // v23.18 타격감
    feReset();
    save();
  };
  $('#setStory').onchange = e => {
    s.story = ['on', 'once', 'off'].includes(e.target.value) ? e.target.value : 'on'; // v23.13 막 이야기
    save();
  };
  $('#setGore').onchange = e => {
    const v = e.target.value;
    if (
      v === 'max' &&
      s.gore !== 'max' &&
      !confirm(_t('「진하게」에서는 짐승 모습 요괴의 몸이 부서지고 뼈가 드러납니다. 어른에게만 권합니다. 켤까요?'))
    ) {
      e.target.value = s.gore;
      return;
    }
    s.gore = ['off', 'on', 'max'].includes(v) ? v : 'on';
    trReset(); // 이미 구운 땅에서도 바로 바뀌게
    save();
  }; // v23.4 시체와 핏자국
  $('#setRefine').onchange = e => {
    s.refine = e.target.value === 'off' ? 'off' : 'on';
    for (const k in HELPIMG) delete HELPIMG[k];
    for (const k in badgeCache) delete badgeCache[k];
    refreshSlots();
    save();
  }; // v18.6 그림 다듬기: 도감·과업 휘장 그림 저장을 비우고 무기 칸(펫 그림)을 다시
  $('#setPerf').onchange = e => {
    s.perf = e.target.value;
    autoLow = false;
    save();
    applyPerf();
    resize();
    perfNote();
  };
  $('#setFps').onchange = e => {
    s.fps = e.target.checked;
    save();
  };
}
const HELP_TABS = [
  ['basic', '처음이라면'],
  ['class', '직업과 전직'],
  ['pet', '펫'],
  ['weapon', '무기와 진화'],
  ['item', '보패와 축복'],
  ['rule', '난이도·점괘·액운'],
  ['foe', '요괴와 보스']
];
let helpTab = 'basic',
  helpFrom = 'title';
function openHelp(from) {
  helpFrom = from;
  renderHelp();
  show('help');
}
const lockText = k => {
  const t = TASKS.find(t => t.rw.unlock === k);
  return t ? _t('해금하는 과업 「{n}」: {d}', {n: t.n, d: t.d}) : '';
};
const hcard = (h, body) => `<div class="hcard"><h3>${h}</h3>${body}</div>`;
/* 도움말 그림(v17.3): 게임이 쓰는 도트를 정수 배율로 키워 그림으로 쓴다. 장판·경고·성황당은 실제 그리기 함수로 작은 장면을 그려 잘라 낸다 */
const HELPIMG = {};
function hpix(c, box = 32, sq = true) {
  const w = c.width,
    h = c.height,
    k = Math.max(1, Math.floor(box / Math.max(w, h)));
  const o = keepCanvas();
  o.width = sq ? box : w * k;
  o.height = sq ? box : h * k;
  const x = o.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(c, sq ? Math.floor((box - w * k) / 2) : 0, sq ? Math.floor((box - h * k) / 2) : 0, w * k, h * k);
  return o.toDataURL();
}
function hsnap(w, h, fn) {
  const G0 = G,
    rx = RCX,
    ry = RCY;
  try {
    if (!G) G = {time: 0.45, P: {x: 0, y: 0}, warns: []}; // 시작 화면에서 열면 판이 없다
    RCX = 0;
    RCY = 0;
    EMQ.length = 0;
    BUBQ.length = 0;
    b.save();
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.globalAlpha = 1;
    b.imageSmoothingEnabled = false;
    b.fillStyle = '#2a2620';
    b.fillRect(0, 0, w, h);
    fn();
    b.restore();
    const c = keepCanvas();
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(buf, 0, 0, w, h, 0, 0, w, h);
    for (let i = 0; i < EMQ.length; i += 4) {
      const inf = embInfo(EMQ[i]);
      if (!inf) continue;
      const ex = Math.round(EMQ[i + 1] - 6),
        ey = Math.round(EMQ[i + 2] - 6);
      x.fillStyle = '#0a080c';
      x.fillRect(ex, ey, 12, 12);
      x.fillStyle = inf.bd;
      x.fillRect(ex + 1, ey + 1, 10, 10);
      x.fillStyle = inf.bg;
      x.fillRect(ex + 2, ey + 2, 8, 8);
      if (inf.ic) x.drawImage(inf.ic, ex + 2, ey + 2, 8, 8);
      else if (inf.bang) {
        x.fillStyle = '#fff6d0';
        x.fillRect(ex + 5, ey + 3, 2, 4);
        x.fillRect(ex + 5, ey + 8, 2, 1);
      }
    }
    return c;
  } catch (e) {
    return null;
  } finally {
    G = G0;
    RCX = rx;
    RCY = ry;
    EMQ.length = 0;
    BUBQ.length = 0;
  }
}
const inl = src => (src ? `<img class="inl" src="${src}" alt="">` : '');
function hrowI(img, t, wide) {
  return `<div class="hrow${wide ? ' wide' : ''}"><span class="ic">${img ? `<img src="${img}" alt="">` : ''}</span><div><p>${t}</p></div></div>`;
}
function hseal(g, bg) {
  const c = keepCanvas();
  c.width = c.height = 32;
  const x = c.getContext('2d');
  x.fillStyle = '#0a080c';
  x.fillRect(0, 0, 32, 32);
  x.fillStyle = '#e0b048';
  x.fillRect(2, 2, 28, 28);
  x.fillStyle = bg;
  x.fillRect(4, 4, 24, 24);
  x.font = 'bold 18px ' + FD();
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#fff6d0';
  x.fillText(g, 16, 17);
  return c.toDataURL();
}
function helpImgs() {
  if (HELPIMG.ok) return HELPIMG;
  const H = HELPIMG,
    sp = s => (s && s.n ? hpix(s.n) : ''),
    ic = k => (ICS[k] ? hpix(ICS[k]) : '');
  H.hero = sp(charSpr(CHARS.seonbi.look));
  H.tier = sp(charSpr(CHARS.seonbi.branches[0].tiers[0].look));
  H.mudang = sp(charSpr(CHARS.mudang.look));
  H.jw = sp(charSpr(JW_BODY));
  H.boss = hpix(bossFace('dokchief'));
  H.tiger = sp(PSPR.tiger);
  H.bear = sp(PSPR.bear);
  H.falcon = sp(PSPR.falcon);
  for (const k of [
    'chest',
    'pot',
    'tteok',
    'pouch',
    'coin',
    'gukbap',
    'makgeolli',
    'santong',
    'bottari',
    'meok',
    'seochaek',
    'deungpae'
  ])
    H[k] = ic(k);
  H.evo = ICON.meok || H.meok;
  H.ban = hseal('封', '#5a2a50');
  H.btns = hseal('停', '#3a3a48');
  H.status = hseal('狀', '#2f4a7a');
  H.home = hpix(ntPix(16, 16, MENU_ART.home)); // v23.9 비어 있던 「저장과 홈 화면 앱」 줄
  H.book = hseal('錄', '#7a2018');
  H.hub = hseal('府', '#2f6b5a');
  H.fallen = hpix(lvArt('dokkaebi', false, true).canvas(0.9), 34, false); // v23.4 피 웅덩이의 몽당빗자루
  H.fallenOff = hpix(lvArt('dokkaebi', false, false).canvas(0.9), 34, false); // 끈 사람에게는 피 없이
  {
    // v23.8 까마귀가 앉은 무너진 담
    const g = new TrG(26, 22);
    g.mud(2, 9, 22, 11, '#7a6448', 6, 3).rows(4, 6, SC_BIRD.sit, SC_CROW);
    H.scene = hpix(g.canvas(1), 52, false);
  }
  const sn = (w, h, fn, box) => {
    const c = hsnap(w, h, fn);
    return c ? hpix(c, box || Math.max(w, h) * 2, false) : '';
  };
  H.elite = sn(
    32,
    32,
    () => {
      drawSpr(elitePic('geolgwi', 0), 16, 33); // v23.5 새 그림
      b.fillStyle = '#000';
      b.fillRect(3, 28, 26, 3);
      b.fillStyle = '#e0b048';
      b.fillRect(4, 29, 18, 1);
    },
    32
  );
  H.gem = sn(
    12,
    12,
    () => {
      const c = '#7fb0ff';
      b.fillStyle = c;
      b.fillRect(5, 6, 3, 1);
      b.fillRect(6, 5, 1, 3);
      b.fillStyle = '#6fd3c1';
      b.fillRect(2, 3, 3, 1);
      b.fillRect(3, 2, 1, 3);
      b.fillStyle = '#ff7a8a';
      b.fillRect(8, 9, 3, 1);
      b.fillRect(9, 8, 1, 3);
    },
    32
  );
  H.shrine = sn(60, 60, () => drawShrine({x: 34, y: 54, prog: 0, need: 1}), 64); // v17.5 서낭나무·할머니가 들어가게 넓힘
  H.ob = sn(24, 24, () => drawOb(STAGES[0].ob, 12, 18, 7), 32);
  /* 장판과 경고: 게임의 그리기 함수로 그린 작은 장면(84×60칸 자리에 2배로) */
  const zn = fn => sn(42, 30, fn, 84),
    zz = (x, y, r, o) => ({x, y, r, life: 4.5, max: 5, dmg: 1, heal: 0, ...o});
  H.zone = zn(() => {
    drawZones([zz(21, 17, 12, {src: 'yaktang', col: '#5fbf6a'})]);
    emblem('yaktang', 21, 6, 1);
  });
  H.ezone = zn(() => drawEZones([zz(11, 15, 9, {col: '#7a3aa0'}), zz(31, 15, 9, {col: '#3a7aa0', slow: 1})]));
  H.warn = zn(() => {
    drawWarn({x: 21, y: 17, r: 12, t: 0.5, max: 1.2, dmg: 1, col: '#ff3a2a', src: 'boss'});
    emblem('boss', 21, 6, 1); // 실제로는 큰 공격에만 붙는다
  });
  H.sign = zn(() => drawWarn({x: 21, y: 15, r: 12, t: 0.5, max: 1.2, dmg: 0, col: '#ff8a3a'}));
  H.fall = zn(() =>
    drawWarn({x: 21, y: 19, r: 10, t: 0.12, max: 1, dmg: 1, friendly: 1, src: 'chilseong', col: '#ffe8a0'})
  );
  H.line = zn(() =>
    drawWarn({kind: 'line', x: 3, y: 17, a: 0, len: 38, w: 12, t: 0.6, max: 1.2, dmg: 1, col: '#ff3a2a', src: 'boss'})
  );
  H.tele = sn(
    84,
    60,
    () => {
      b.fillStyle = 'rgba(255,60,40,0.6)';
      b.beginPath();
      b.ellipse(42, 52, 36, 7, 0, 0, TAU);
      b.fill();
      drawSpr(ESPR.gangcheol, 42, 57);
    },
    84
  );
  H.ok = true;
  return H;
}
function renderHelp() {
  const tb = $('#helpTabs');
  tb.innerHTML = '';
  for (const [k, n] of HELP_TABS) {
    const bt = document.createElement('button');
    bt.setAttribute('role', 'tab');
    bt.setAttribute('aria-selected', helpTab === k);
    bt.textContent = n;
    bt.onclick = () => {
      helpTab = k;
      renderHelp();
    };
    tb.appendChild(bt);
  }
  const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  let h = '';
  if (helpTab === 'basic') {
    const I = helpImgs(),
      r = (img, t) => hrowI(img, t),
      rw = (img, t) => hrowI(img, t, true);
    h +=
      hcard(
        _t('장판과 경고 표식 읽기'),
        rw(
          I.zone,
          _t(
            '내 장판은 기술마다 바닥 그림이 다르고, 둘레가 <b>점선</b>이다. 깔리는 순간 1초 동안 <b>그 장판을 만든 무기·기술 아이콘</b>이 뜬다. 아이콘은 왼쪽 위 슬롯 아이콘과 같다. 펫이 깐 장판에는 펫 표식(虎·熊·鷹)이 뜬다. 십자 반짝임이 오르는 장판은 안에 서 있으면 체력이 찬다.'
          )
        ) +
          rw(I.ezone, _t('<b>붉은 실선</b>을 두른 장판은 밟으면 다친다. <b>푸른 실선</b>은 느려지기만 한다.')) +
          rw(
            I.warn,
            _t(
              '<b>붉은 실선 원</b>은 보스나 요괴의 공격 예고다. 가운데 밝은 속이 붉은 테두리까지 차오르면 터지고, 직전에는 테두리가 깜빡인다. 몸이 선에 닿아도 맞는다. 큰 공격에는 위쪽에 ! 표식이 붙는다.'
            )
          ) +
          rw(I.sign, _t('<b>주황 점선 원</b>은 요괴가 무언가 하려는 표시다. 이 원에는 다치지 않는다.')) +
          rw(I.fall, _t('<b>가는 금빛 원</b>은 내 기술이 하늘에서 떨어질 자리다.')) +
          rw(I.line, _t('띠 모양 경고는 돌진·광선 경로다. 화살표(>)가 가리키는 방향으로 온다.'))
      ) +
      hcard(
        _t('조작'),
        r(
          I.hero,
          _t(
            '이동: <b>WASD</b> 또는 방향키. 휴대폰은 화면 아무 곳이나 누른 채 끌면 그쪽으로 걷는다. 공격은 모두 자동이다. 움직이며 피하는 데만 집중하면 된다.'
          )
        ) +
          r(
            I.btns,
            _t(
              '일시정지: <b>ESC</b> 또는 <b>P</b>, 휴대폰은 오른쪽 아래 <b>정지</b> 버튼. 오른쪽 아래 버튼은 왼쪽부터 <b>신내림</b>·<b>소리</b>·<b>상태</b>·<b>정지</b>.'
            )
          ) +
          r(
            I.status,
            _t(
              '<b>캐릭터 상태창</b>: <b>C</b>(또는 Tab) 키나 오른쪽 아래 <b>상태</b> 버튼. 지금 쓰는 무기·직업 기술·보패·축복·정표와 능력치, 무기마다 이번 출정에서 준 피해와 비중을 본다. 열어 둔 동안 게임이 멈춘다. 일시정지 화면에서도 열 수 있다.'
            )
          ) +
          r(I.santong, _t('레벨업 화면: 숫자 키로 고르기, <b>R</b> 산통 흔들기, <b>X</b> 물리기, <b>B</b> 봉인.')) +
          r(
            I.home,
            _t(
              '<b>저장과 홈 화면 앱</b>: 진행은 이 브라우저에만 남는다. 휴대폰을 바꿀 때는 설정 → 「저장」의 「저장 내보내기」로 파일을 받아 새 기기에서 「저장 가져오기」. 설정 → 「앱」의 「홈 화면에 추가」에서 기기에 맞는 방법을 볼 수 있다(아이폰은 사파리에서). 홈 화면 앱은 인터넷 없이도 열린다.'
            )
          )
      );
    h += hcard(
      _t('한 판의 흐름'),
      r(
        I.boss,
        _t(
          '막은 모두 10개(2부를 고르면 15개). 막마다 {p}분을 버틴다. {MID_T}초가 되면 <b>중간 보스</b>가 나온다. 중간 보스를 토벌해야 <b>막 보스</b>가 나타난다. 시간이 다 되어도 중간 보스가 살아 있으면 막 보스는 기다린다.',
          {p: STAGE_T / 60, MID_T: MID_T}
        )
      ) +
        r(I.chest, _t('막 보스를 쓰러뜨리면 보물상자를 열고 <b>주막</b>에 들른 뒤 다음 막으로 간다.')) +
        r(
          I.book,
          _t(
            '막을 떠날 때와 평정한 뒤에는 옛 책의 <b>책장</b>이 떠서 이야기를 보여 준다. 읽는 동안 싸움은 멈춘다. 읽은 쪽은 진혼록의 「이야기」에서 다시 읽는다. 처음 한 번만 보거나 끄려면 설정 → 「기본」의 <b>「막 이야기」</b>를 바꾼다.'
          )
        ) +
        r(I.gem, _t('요괴가 떨군 구슬로 레벨이 오른다. 레벨이 오를 때마다 무기나 보패 하나를 고른다.')) +
        r(I.tier, _t('레벨 10·20·30·40·50·60에 <b>전직</b>한다.'))
    );
    h += hcard(
      _t('막 안에서 만나는 것'),
      r(I.elite, _t('<b>엘리트</b>: 금빛 체력 막대가 달린 큰 요괴. 쓰러뜨리면 보물상자를 떨군다.')) +
        r(I.chest, _t('<b>보물상자</b>: 진화 조건을 갖춘 무기가 있으면 진화시키고, 없으면 가진 것 하나를 강화한다.')) +
        r(
          I.shrine,
          _t(
            '<b>성황당</b>: 막마다 두 번 나타난다. 화면 가장자리의 금빛 화살표를 따라가 그 안에 3.5초 머물면 신령의 축복을 받는다.'
          )
        ) +
        r(I.pot, _t('<b>옹기</b>: 아무 공격에나 깨진다. 떡, 엽전, 복주머니, 큰 구슬이 나온다.')) +
        r(I.tteok, _t('<b>떡</b>은 체력 회복, {p}<b>복주머니</b>는 화면의 구슬을 모두 끌어온다.', {p: inl(I.pouch)})) +
        r(
          I.tiger,
          _t('레벨 10 전직 직후 <b>펫</b>({p}범·{p2}반달곰·{p3}해동청)을 고른다. 자세한 것은 「펫」 탭.', {
            p: inl(I.tiger),
            p2: inl(I.bear),
            p3: inl(I.falcon)
          })
        ) +
        r(
          I.ob,
          _t('막마다 장애물(장독, 대숲, 바위, 석등, 장승, 비석 등)이 길을 막는다. 날아다니는 요괴와 보스는 넘어온다.')
        ) +
        r(
          meta.set.gore === 'off' ? I.fallenOff : I.fallen,
          _t(
            '쓰러진 요괴는 <b>몸이나 물건</b>을 남기고 피를 흘린다. 보이기만 하는 그림이라 밟아도 아무 일이 없다. 보고 싶지 않으면 설정 → 「화면」에서 <b>「시체와 핏자국」</b>을 끈다.'
          )
        ) +
        r(
          I.elite,
          _t(
            '맞는 순간의 느낌은 <b>타격의 세기</b>에 따라 다르다. 치명타에는 화면이 잠깐 멈추고, 막 보스가 쓰러질 때는 흑백 장면이 스친다. 보이기만 하는 것이라 피해와 난이도는 같다. 설정 → 「기본」의 <b>「타격감」</b>에서 약하게 하거나 끈다.'
          )
        ) +
        r(
          I.scene,
          _t(
            '길가의 무너진 집과 쓰러진 사람, 까마귀와 들개는 <b>그 막에서 있었던 일</b>을 보여 주는 그림이다. 밟고 지나갈 수 있고, 때릴 수도 맞을 수도 없다. 설정 → 「화면」에서 <b>「시체와 핏자국」</b>을 끄면 사라진다. 다만 <b>홀로 선 무너진 담과 기둥</b>은 나무나 바위처럼 길을 막고, 끄면 그 자리에 나무와 바위로 보인다.'
          )
        )
    );
    h += hcard(
      _t('도사 전우치'),
      r(
        I.jw,
        _t(
          '체력이 <b>50%</b> 아래로 떨어지면 전우치가 구름을 타고 나타나 5초 동안 부적과 벼락으로 요괴를 친다. 보통 난이도 기준 {p}초에 한 번.',
          {p: 45}
        )
      ) +
        r(
          I.jw,
          _t(
            '체력이 <b>20%</b> 아래로 떨어지면 「금강불괴」 도술로 체력을 40% 채워 주고 10초 동안 방어 +5, 받는 피해 −30%를 걸어 준 뒤 5초 동안 함께 싸운다. 보통 난이도 기준 90초에 한 번.'
          )
        ) +
        _t(
          '<p class="hint">쉬움은 더 자주, 어려움은 더 드물게 온다. 화면 오른쪽 위에 다음 출현까지 남은 시간이 보인다.</p>'
        )
    );
    h += hcard(
      _t('주막과 엽전'),
      r(
        I.gukbap,
        _t(
          '막 사이 주막에서 이번 출정의 엽전을 쓴다. 국밥(회복)은 늘 있고, 나머지는 <b>막마다 네 가지만</b> 바뀌어 나온다. {p}막걸리(다음 막 공격력 +20%), {p2}산통·봉인 부적·물리기 패, {p3}보부상 보따리(무작위 강화), 정화수(신령 축복), 무기에 새기는 인장이 있다. 대장장이는 무기를, 보패상은 보패를 바꿔 준다. 짝이 될 것이 남아 있으면 셋 가운데 하나는 꼭 그것이고, 한 주막에서는 다시 열어도 같은 셋이다. 같은 물건은 살수록 비싸진다.',
          {p: inl(I.makgeolli), p2: inl(I.santong), p3: inl(I.bottari)}
        )
      ) +
        r(
          I.coin,
          _t(
            '출정이 끝나면 남은 엽전과 처치 수, 도달한 막에 따라 <b>엽전</b>을 받는다. 수련 도장에서 영구 강화를 산다.'
          )
        ) +
        r(
          I.book,
          _t(
            '<b>진혼록</b>의 과업을 이루면 퇴마사·무기·점괘 패가 해금되고 엽전과 산통 같은 보상이 붙는다. 처음에는 <b>선비</b>만 출정할 수 있고, 의원·무당·장수·기생·상인·백정은 과업으로 하나씩 열린다.'
          )
        ) +
        r(
          I.hub,
          _t(
            '출정이 끝나면 <b>퇴마사 본부</b>로 돌아온다. 식구와 이야기하고 막걸리를 건네 <b>정표</b>를 받는다. 지난 출정은 <b>기록관</b>에 날짜와 함께 남는다.'
          )
        )
    );
    h += hcard(
      _t('팁'),
      r(
        I.evo,
        _t(
          '진화 조건: 무기 최대 레벨(5) + 짝 보패 보유 + 보물상자. 카드 아래 「진화 짝」을 보고 보패를 같이 모으자. (예: {p}먹탄 + {p2}서책 → {evoName})',
          {p: inl(I.meok), p2: inl(I.seochaek), evoName: WD.meok.evoName}
        )
      ) +
        r(I.ban, _t('원치 않는 무기나 보패가 계속 나오면 <b>봉인</b>으로 그 판에서 지워 버리자.')) +
        rw(
          I.tele,
          _t(
            '보스 발밑이 붉게 깜빡이면 돌진·순간이동 같은 큰 기술을 준비 중이다. 붉은 장판과 선 예고를 먼저 피하자. 보스 체력 막대의 금색 눈금에서 필살기가 나오고, 흰 눈금에서 모습을 바꾼다. 눈금 직전에 체력을 채워 두자.'
          )
        ) +
        r(I.boss, _t('「홀림」에 걸리면 보스 쪽으로 끌려간다. 반대 방향으로 계속 걸으면 버틸 수 있다.')) +
        r(I.deungpae, _t('장수의 등패는 요괴 탄을 막는다. 탄막이 많은 뒤쪽 막에서 특히 쓸모 있다.')) +
        r(I.mudang, _t('무당은 레벨업 선택지가 4개라 원하는 조합을 맞추기 쉽다. 선비 다음으로는 무당이나 장수가 편하다.'))
    );
  }
  if (helpTab === 'class') {
    h += hcard(
      _t('5차 전직 이후의 성장'),
      _t('<p>5차 전직(Lv 50)을 마친 뒤에도 레벨업마다 성장이 이어진다.</p>') +
        _t(
          '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#7a2018">覺</span></span><div><p><b>오의 각성</b> · Lv {p}</p><p>직업 기술 하나를 골라 각성한다. 한 기술은 한 번만 각성한다. {p2} 늘 켜져 있는 기술(결계·소환·궤도형)은 극의만 고를 수 있다.</p></div></div>',
          {
            p: AWK_LV.join('·'),
            p2: Object.values(AWK)
              .map(a => `<b>${a.n}</b> ${a.d}`)
              .join(' / ')
          }
        ) +
        _t(
          '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#7a2018">極</span></span><div><p><b>궁극 오의</b> · Lv {ULT_LV} (각성 4번 이상)</p><p>{p} — 직업마다 하나. 24초마다 저절로 펼쳐진다.</p></div></div>',
          {
            ULT_LV: ULT_LV,
            p: Object.values(ULT)
              .map(u => `<b>${u.n}</b>`)
              .join(' · ')
          }
        ) +
        _t(
          '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#9a6a10">破</span></span><div><p><b>진화 성장 · 숙련 · 한계 돌파</b></p><p>무기 칸은 넷, 보패 칸도 넷이다. 칸이 다 차면 레벨업에 새 무기와 새 보패는 나오지 않는다. 진화·합공 무기는 진화 Lv 1~5로 더 자라고(레벨마다 피해 +10%, 3·5에 재사용 −5%), 직업 기술은 Lv 5 뒤 숙련 1~3(단계마다 피해 +10%, 숙련 3에 재사용 −10%)을 더 쌓는다. 진화 Lv·숙련이 한 단계 오를 때마다 몸도 단련되어 최대 체력 +6, 초당 회복 +0.075. 합공 무기는 두 무기 중 높은 진화 Lv를 이어받는다. 다 키운 무기·기술만 Lv 50부터(또는 더 올릴 것이 없을 때) 「한계 돌파」가 나온다. 돌파마다 피해 +5%, 5번마다 범위 +10%. 막을 평정할 때 받는 보물 상자는 강화 둘이다.</p></div></div>'
        )
    );
    for (const id in CHARS) {
      const C = CHARS[id],
        ok = unlocked('char:' + id);
      const jw = Object.keys(WD)
          .filter(k => WD[k].job === id && WD[k].type === 'w' && !WD[k].fuse)
          .map(k => WD[k].name)
          .join(', '),
        jp = Object.keys(PD)
          .filter(k => jobHas(PD[k], id))
          .map(k => PD[k].name)
          .join(', ');
      let body = _t(
        '<p>{desc}</p><p><b>특성</b> {trait} · <b>시작 무기</b> {name}</p><p><b>전용 무기</b> {jw} · <b>전용 보패</b> {jp}</p>{p}',
        {
          desc: C.desc,
          trait: C.trait,
          name: WD[C.start].name,
          jw: jw,
          jp: jp,
          p: ok ? '' : _t('<p><span class="tag">잠김</span> {p}</p>', {p: charLock(id)})
        }
      );
      for (const br of C.branches) {
        body += `<h4>${br.name}</h4><div class="looks"><figure><img src="${big(charSpr(C.look).n, 3)}" alt=""><figcaption>${C.name}</figcaption></figure>${br.tiers.map(t => `<figure><img src="${big(charSpr(t.look).n, 3)}" alt=""><figcaption>${t.name}</figcaption></figure>`).join('')}</div>`;
        body += `<ol>${br.tiers.map((t, i) => _t('<li><b>Lv {p} {name}</b> · 기술 「{name2}」 {p2} <small>보너스: {bonus}</small></li>', {p: (i + 1) * 10, name: t.name, name2: WD[t.skill].name, p2: WD[t.skill].desc[0], bonus: t.bonus}).replace(/<\/li>$/, t.who ? `<br><small class="who">${t.who} · <a href="${t.src}" target="_blank" rel="noopener">${_t('한국민족문화대백과사전')}</a></small></li>` : '</li>')).join('')}${br.tiers.length < 6 ? _t('<li><b>Lv 60 6차</b> · 곧</li>') : ''}</ol>`;
      } // v19.0 6차 인물 소개·출처
      h += hcard(`<span class="seal" style="width:28px;height:28px;font-size:18px">${C.seal}</span>${C.name}`, body);
    }
    h += hcard(
      _t('전직 규칙'),
      ul([
        _t('레벨 10에 두 갈래 중 하나를 고른다. 이후 레벨 20·30·40·50에는 같은 갈래의 다음 직업으로 오른다.'),
        _t('전직할 때마다 그 직업의 고유 기술을 얻고, 차림(쓰개·옷·손에 든 것)이 바뀐다. 5차 전직에는 후광이 생긴다.'),
        _t('2차부터는 공격력·체력·재사용 대기·범위·치명타 등 수련 보너스 셋 가운데 하나를 골라 함께 받는다.'),
        _t(
          '5차를 마친 뒤 레벨 60에 6차 전직을 한다. 6차는 그 갈래를 대표하는 조선의 실존 인물이며, 발밑에 금빛 고리가 생긴다.'
        ),
        _t('전직 기술은 레벨업에서 다른 카드보다 자주 나오며 5레벨까지 오른다.')
      ])
    );
  }
  if (helpTab === 'pet') {
    h += hcard(
      _t('펫 규칙'),
      ul([
        _t('레벨 10에서 1차 전직을 고르면 바로 펫을 고른다. 한 번 고르면 그 출정 동안 바뀌지 않는다.'),
        _t('펫은 죽지 않고 요괴에게 맞지도 않는다. 곁을 따라다니며 기술을 스스로 쓴다.'),
        _t(
          '펫 레벨은 레벨 10에서 1로 시작해 네 레벨마다 하나씩 오른다(최대 10). 오를 때마다 기술 피해 +30%, 범위 +7%.'
        ),
        _t('기술은 셋이다. <b>일반 공격</b> {a}초 · <b>홀딩 기술</b> {h}초 · <b>궁극기</b> {u}초마다 쓴다.', {
          a: PET_CD.a,
          h: PET_CD.h,
          u: PET_CD.u
        }),
        _t('홀딩 기술은 펫 레벨 2, 궁극기는 4에 익힌다. 레벨 5·6·8에는 세 기술이 차례로 강해진 기술로 바뀐다.'),
        _t('펫 기술은 공격력 보정을 받고, 막이 깊어질수록 피해가 함께 커진다.')
      ])
    );
    for (const id in PETS) {
      const p = PETS[id];
      h += hcard(
        `<img src="${big(PSPR[id].n, 3)}" alt="" style="image-rendering:pixelated">${p.n} <small>${p.kind}</small>`,
        `<p>${p.d}</p>` +
          [
            ['a', _t('일반 공격')],
            ['h', _t('홀딩 기술')],
            ['u', _t('궁극기')]
          ]
            .map(([k, lab]) =>
              _t('<h4>{lab} · {p}초</h4><ul>{p2}</ul>', {
                lab: lab,
                p: PET_CD[k],
                p2: p.sk[k].map(s => _t('<li><b>펫 Lv {lv} 「{n}」</b> {d}</li>', {lv: s.lv, n: s.n, d: s.d})).join('')
              })
            )
            .join('')
      );
    }
  }
  if (helpTab === 'weapon') {
    const row = id => {
      const d = WD[id],
        lt = d.lock ? lockText('w:' + id) : '';
      return _t(
        '<div class="hrow"><span class="ic"><img src="{p}" alt=""></span><div><p><b>{name}</b>{p2} · {p3}</p><p><small>진화: {name2} → <b>{evoName}</b>. {evoDesc}</small></p>{p4}</div></div>',
        {
          p: ICON[id],
          name: d.name,
          p2: lt ? _t(' <span class="tag">잠김</span>') : '',
          p3: d.desc[0],
          name2: PD[d.evo].name,
          evoName: d.evoName,
          evoDesc: d.evoDesc,
          p4:
            (d.lvName ? `<p><small>${_t('단계: ')}${d.lvName.join(' → ')}</small></p>` : '') +
            (lt ? `<p><small>${lt}</small></p>` : '')
        }
      );
    };
    h += hcard(
      _t('진화하는 법'),
      ul([
        _t('무기를 최대 레벨(5)까지 올린다.'),
        _t('그 무기의 <b>짝 보패</b>를 하나 이상 갖는다.'),
        _t(
          '엘리트·중간 보스·막 보스가 떨군 <b>보물상자</b>를 열면 진화한다. 조건을 갖춘 무기가 여럿이면 한 번에 하나씩 진화한다.'
        ),
        _t('무기는 4개, 보패는 4개까지 가질 수 있다. 전직 기술은 따로 세며 칸을 차지하지 않는다.')
      ])
    );
    h += hcard(
      _t('공용 무기'),
      Object.keys(WD)
        .filter(k => WD[k].type === 'w' && !WD[k].job && !WD[k].fuse)
        .map(row)
        .join('')
    );
    for (const id in CHARS)
      h += hcard(
        _t('{name} 전용 무기', {name: CHARS[id].name}),
        Object.keys(WD)
          .filter(k => WD[k].type === 'w' && WD[k].job === id && !WD[k].fuse)
          .map(row)
          .join('')
      );
    h += hcard(
      _t('합공 (무기 합체)'),
      _t(
        '<p>짝이 맞는 두 무기를 <b>모두 진화</b>시킨 채 보물 상자를 열면 두 무기가 하나로 합쳐진다. 무기 칸이 하나 비고, 두 무기의 공격은 피해 +20%(약방울은 +20% 없음)로 그대로 나가며, 합공 무기만의 기술이 더해진다. 인장 칸은 4개.</p>'
      ) +
        FUSE.map(
          f =>
            `<div class="hrow"><span class="ic"><img src="${ICON[f.id]}" alt=""></span><div><p><b>${f.n}</b> · ${WD[f.a].evoName} + ${WD[f.b].evoName}${f.job ? ` <small>(${CHARS[f.job].name})</small>` : _t(' <small>(공용)</small>')}</p><p>${f.d}</p></div></div>`
        ).join('')
    );
    h += hcard(
      _t('인장 각인'),
      _t(
        '<p>보물 상자를 열면 40% 확률로, 또는 주막의 「인장 장인」에게서 인장을 얻는다. 인장 셋 가운데 하나를 골라 무기에 새기면 그 무기만 강해진다. 칸은 일반 무기 1개, 진화 무기 2개, 합공 무기 4개(합칠 때 두 무기의 인장을 모두 옮긴다). 그 무기가 쓰지 않는 능력을 올리는 인장(예: 칼날 무기에 투사체 속도)은 나오지 않는다. 같은 인장을 겹쳐 새길 수 있다. 새긴 인장은 슬롯 왼쪽 위 점으로 보인다.</p>'
      ) +
        Object.keys(SEALS)
          .map(k =>
            _t(
              '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#7a2018">{g}</span></span><div><p><b>{n}의 인장</b> · {d}</p></div></div>',
              {g: SEALS[k].g, n: SEALS[k].n, d: SEALS[k].d}
            )
          )
          .join('')
    );
  }
  if (helpTab === 'item') {
    const prow = id => {
      const d = PD[id],
        ev = Object.keys(WD)
          .filter(k => WD[k].evo === id)
          .map(k => `${WD[k].name} → ${WD[k].evoName}`)
          .join(', ');
      return _t(
        '<div class="hrow"><span class="ic"><img src="{p}" alt=""></span><div><p><b>{name}</b> · {desc} <small>(최대 {max}레벨)</small></p>{p2}</div></div>',
        {
          p: ICON[id],
          name: d.name,
          desc: d.desc,
          max: d.max,
          p2: ev ? _t('<p><small>진화 짝: {ev}</small></p>', {ev: ev}) : ''
        }
      );
    };
    h += hcard(
      _t('공용 보패'),
      Object.keys(PD)
        .filter(k => !PD[k].job)
        .map(prow)
        .join('')
    );
    for (const id in CHARS)
      h += hcard(
        _t('{name} 전용 보패', {name: CHARS[id].name}),
        Object.keys(PD)
          .filter(k => jobHas(PD[k], id))
          .map(prow)
          .join('')
      );
    h += hcard(
      _t('신내림'),
      _t(
        '<p>요괴를 잡으면 오른쪽 아래 <b>신내림</b> 버튼의 게이지가 찬다 (보통 요괴 0.25, 엘리트 6, 중간 보스 25, 막 보스 40, 맞을 때 2). 가득 차면 <b>Space</b> 또는 버튼을 눌러 신령의 힘을 빌린다. 축복을 가장 많이 받은 신령(같으면 먼저 받은 신령)의 기술이 나간다.</p>'
      ) +
        Object.keys(CALL)
          .map(
            k =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:${bgInk(k === 'none' ? '#4a3a30' : BLESS[k].col)}">${CALL[k].g}</span></span><div><p><b>${CALL[k].n}</b>${k === 'none' ? _t(' (축복이 없을 때)') : ' · ' + BLESS[k].n} — ${CALL[k].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('쌍신 축복'),
      _t(
        '<p>짝이 맞는 두 신령의 축복을 모두 받으면, 다음 축복 고르기에 두 신령이 함께 내리는 쌍신 축복이 섞여 나온다.</p>'
      ) +
        Object.keys(DUO)
          .map(
            id =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:12px;background:#3a1a4a">${duoG(id)}</span></span><div><p><b>${DUO[id].n}</b> · ${BLESS[DUO[id].a].n} + ${BLESS[DUO[id].b].n} — ${DUO[id].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('신령 축복'),
      _t(
        '<p>성황당에서 기도하거나 주막에서 정화수를 사면 신령 셋 가운데 하나의 축복을 고른다. 같은 신령은 3단계까지 깊어진다.</p>'
      ) +
        Object.keys(BLESS)
          .map(id =>
            _t(
              '<div class="hrow"><span class="ic">{p}</span><div><p><b>{n}</b> · {d} <small>(단계마다)</small></p></div></div>',
              {p: iconHTML(id), n: BLESS[id].n, d: BLESS[id].d}
            )
          )
          .join('')
    );
  }
  if (helpTab === 'rule') {
    h += hcard(
      _t('명장의 담금질'),
      _t(
        '<p>갈림길의 <b>대장간(鍛)</b> 길을 고르고 막을 평정하면, 무기 하나를 골라 움직임을 바꾼다. 무기마다 한 번만 담글 수 있고, 담근 무기는 슬롯 오른쪽 위에 글자가 붙는다. 투사체를 쏘는 무기와 장판을 까는 무기는 그에 맞는 담금질이 더 자주 나온다. 합공하면 담금질이 이어진다.</p>'
      ) +
        Object.keys(TEMPER)
          .map(
            k =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#9a4a10">${TEMPER[k].g}</span></span><div><p><b>${TEMPER[k].n}</b> <small>(${TEMPER[k].k === 'p' ? _t('투사체 무기') : TEMPER[k].k === 'z' ? _t('장판 무기') : _t('모든 무기')})</small> · ${TEMPER[k].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('도깨비 샛길'),
      _t(
        '<p>막마다 절반 확률로, 40~110초 사이 청록색 도깨비불 문이 열린다(청록 화살표). 1.2초 서 있으면 도깨비가 거래를 건다. 들어가면 체력 15%를 내고 그 막이 끝날 때까지 <b>짐</b> 하나를 진다. 막을 평정하면 갈림길 보상보다 먼저 <b>도깨비 보물</b> 셋 가운데 하나를 고른다. 문은 45초 뒤 꺼진다.</p><p><b>짐</b>: {p}</p>',
        {
          p: Object.values(DKC)
            .map(c => `${c.n}(${c.d})`)
            .join(' · ')
        }
      ) +
        Object.keys(DKB)
          .map(
            k =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#2a6a6a">${DKB[k].g}</span></span><div><p><b>${DKB[k].n}</b> · ${DKB[k].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('막 의뢰'),
      _t(
        '<p>막마다 마을에서 의뢰 하나가 들어온다. 오른쪽 위 정보창에 진행이 보이고, 끝내면 곧바로 엽전과 <b>막걸리 한 병</b>을 받는다. 막걸리는 퇴마사 본부 식구에게 건네는 선물이다. 제5막·제10막·제15막 보스를 쓰러뜨려도 한 병씩 보내온다.</p><p>{p}</p>',
        {
          p: Object.values(QUESTS)
            .map(q => q.n)
            .join(' · ')
        }
      )
    );
    h += hcard(
      _t('연격'),
      _t(
        '<p>요괴를 2.2초 안에 이어서 잡으면 연격이 쌓인다. 끊기면 0부터 다시 센다. 정보창에 10연격부터 보인다.</p><ul>{p}</ul>',
        {
          p: CB_TIERS.map((v, i) =>
            _t('<li><b>{v}연격</b> · 이동 속도 +{p}% · 깨달음(경험치) +{p2}%</li>', {
              v: v,
              p: (i + 1) * 5,
              p2: (i + 1) * 10
            })
          ).join('')
        }
      )
    );
    h += hcard(
      _t('퇴마사 본부와 정표'),
      _t(
        '<p>출정이 끝나면 본부로 돌아온다. 식구들은 출정을 거듭할수록, 정이 깊어질수록 새 이야기를 들려준다(이야기 버튼에 ! 표시). 막걸리를 건네면 정이 한 칸(최대 다섯 칸) 깊어지고, 처음 건넬 때 <b>정표</b>를 준다. 출정 준비나 본부에서 정표 하나를 차고 나가며, 주막에서 바꿀 수 있다.</p>'
      ) +
        Object.keys(NPCS)
          .map(id =>
            _t(
              '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:{col}">{g}</span></span><div><p><b>{n}</b> · 정표 「{n2}」 — {d}{p}</p></div></div>',
              {
                col: NPCS[id].col,
                g: NPCS[id].g,
                n: NPCS[id].n,
                n2: NPCS[id].ks.n,
                d: NPCS[id].ks.d,
                p: NPCS[id].appear ? _t(' <small>(도깨비 샛길에 한 번 들어간 뒤 나타난다)</small>') : ''
              }
            )
          )
          .join('')
    );
    h += hcard(
      _t('수련 도장'),
      _t(
        '<p>엽전으로 사는 영구 수련. <b>공통 수련</b>은 누구로 출정하든 힘을 낸다. 수련마다 <b>갑</b>·<b>을</b> 두 길이 있고, 쌓은 단계는 그대로 둔 채 언제든 공짜로 바꿀 수 있다.</p>'
      ) +
        UPG.map(u =>
          _t(
            '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:14px;background:#3a5f9e">修</span></span><div><p><b>갑 {name}</b> {desc} ↔ <b>을 {name2}</b> {desc2} <small>(최대 {max}단계)</small></p></div></div>',
            {name: u.name, desc: u.desc, name2: u.b.name, desc2: u.b.desc, max: u.max}
          )
        ).join('') +
        _t(
          '<p><b>개별 수련</b>: 퇴마사마다 다른 세 줄이고, 그 퇴마사로 출정할 때만 힘을 낸다. 손에 익은 무기와 몸에 밴 솜씨를 끝까지 익히면 비전이 열린다. 비전을 배우면 레벨 74 전에도 60초마다 궁극 오의를 쓴다.</p>'
        )
    );
    h += hcard(
      _t('기록관'),
      _t(
        '<p>출정이 끝날 때마다 퇴마사, 직업, 결과, 버틴 시간, 처치 수, 레벨, 연격, 무기·보패 조합, 주력 무기의 피해 비중을 날짜와 함께 남긴다. 날짜는 간지 해와 열두 시각(자시~해시)으로 적는다.</p><ul><li><b>명예록</b>: 가장 빠른 새벽, 최다 처치, 가장 높은 레벨, 가장 오래 버틴 밤, 가장 긴 연격, 가장 큰 피해, 가장 높은 액운 평정, 가장 먼 끝없는 밤, 가장 빠른 원정.</li><li><b>퇴마사별</b>: 출정·새벽 횟수, 가장 좋았던 판의 조합, 분당 피해가 가장 큰 무기·기술 셋.</li><li><b>출정 일지</b>: 최근 50번의 출정.</li></ul>'
      )
    );
    h += hcard(
      _t('퇴마 원정'),
      _t(
        '<p>출정 준비에서 「퇴마 원정」을 고르면 보스만 열 번 연달아 상대한다. 막마다 보스 셋이 하·중·상 등급으로 제시되고, 하나를 골라 싸운다. 시작할 때 레벨업 세 번을 받는다.</p>'
      ) +
        GRADES.map(g =>
          _t(
            '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:{col}">{n}</span></span><div><p><b>{n2}급</b> · 체력 ×{hp}{p}{p2} · 넋의 선물 {gifts}개</p></div></div>',
            {
              col: g.col,
              n: g.n,
              n2: g.n,
              hp: g.hp,
              p: g.borrow ? _t(' · 다른 보스 기술 {borrow}개를 빌려 씀', {borrow: g.borrow}) : '',
              p2: g.ult ? _t(' · 필살기 한 번 더') : '',
              gifts: g.gifts
            }
          )
        ).join('') +
        _t('<p><b>넋의 선물</b>: {p} 가운데 셋이 나오고 하나를 고른다.</p>', {
          p: Object.values(GIFTS)
            .map(x => x.n)
            .join(' · ')
        })
    );
    h += hcard(
      _t('액운 변종'),
      _t(
        '<p>액운 단계마다 변종 요괴가 나올 확률이 3%씩 오른다(어려움 +5%, 끝없는 밤 바퀴마다 +5%, 최대 45%). 변종은 발밑에 색 고리가 돈다.</p>'
      ) +
        Object.keys(VARIANTS)
          .map(
            k =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:15px;background:#2a2228;color:${VARIANTS[k].col}">${VARIANTS[k].n[0]}</span></span><div><p><b>${VARIANTS[k].n}</b> · ${VARIANTS[k].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('괴이 조사'),
      _t(
        '<p>막마다 한 번, 무대의 물건 하나가 이상하게 군다(거꾸로 서거나, 피눈물을 흘리거나, 혼자 돈다). 보라색 화살표를 따라가 곁에 2.5초 머물면 조사해 엽전·신내림·깨달음·인장 가운데 하나를 받는다. 조사한 괴이는 진혼록의 「괴이록」에 남고, 2·5·8·12종을 모으면 퇴마사마다 이야기 조각이 열린다.</p>'
      )
    );
    h += hcard(
      _t('끝없는 밤'),
      _t(
        '<p>제10막을 평정하면 판의금부사의 전갈이 온다. <b>북으로</b> 가면 제11막부터 제15막 압록강까지 다섯 막을 더 치르고, 출정을 마치거나 <b>끝없는 밤</b>으로 이어 갈 수도 있다. 제15막을 평정한 뒤에도 끝없는 밤을 고를 수 있다. 이어 가면 제1막부터 다시 돌며(2부를 거친 판은 제15막까지), 바퀴마다 요괴 체력 ×1.9·받는 피해 ×1.3·엽전 +25%가 겹쳐 쌓인다. 쓰러져도 평정은 이미 인정되고, 바퀴마다 엽전 150닢이 더해진다. 결과 화면과 진혼록에 가장 멀리 간 바퀴가 남는다.</p>'
      )
    );
    h += hcard(
      _t('스치기'),
      _t(
        '<p>요괴 탄을 맞지 않고 아슬아슬하게 스쳐 지나가면 「스침」이 뜬다. 스칠 때마다 신내림 게이지가 1.2 차고, 2초 동안 모든 무기의 재사용 대기가 15% 짧아진다. 탄막 사이를 누비며 다닐수록 강해진다.</p>'
      )
    );
    h += hcard(
      _t('갈림길'),
      _t(
        '<p>주막을 나서면 다음 막으로 가는 길 셋이 나온다. 길마다 끝에 기다리는 보상이 미리 보이고, 보상은 그 막을 평정한 뒤 보물 상자보다 먼저 받는다. <b>험로</b>는 요괴 체력 +30%·수 +15%지만 보상이 두 배다. 마지막 막으로 가는 길에는 갈림길이 없다.</p>'
      ) +
        Object.keys(PATHS)
          .map(
            id =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#2f6b5a">${PATHS[id].g}</span></span><div><p><b>${PATHS[id].n}</b> — ${PATHS[id].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('하늘 신령의 강림'),
      _t(
        '<p>환웅을 따라 내려온 풍백·우사·운사 가운데 한 분이 막마다 한 번, 30~95초 사이 아무 때나 구름을 타고 내려온다. 셋 가운데 한 가지 가호를 무작위로 내리며 {SKY_T}초 동안 이어진다. 남은 시간은 오른쪽 위 정보창에 나온다.</p>',
        {SKY_T: SKY_T}
      ) +
        Object.keys(SKY)
          .map(
            k =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#2a2228;color:${SKY[k].col}">${SKY[k].n[0]}</span></span><div><p><b>${SKY[k].n}</b> · ${SKY[k].t}</p><p>${SKY[k].fx.map(f => `<b>${f.n}</b> ${f.d}`).join(' / ')}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('난이도'),
      Object.keys(DIFFS)
        .map(
          k =>
            `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:${k === 'easy' ? '#2f6b5a' : k === 'hard' ? '#7a2018' : '#3a5f9e'}">${DIFFS[k].n[0]}</span></span><div><p><b>${DIFFS[k].n}</b> · ${DIFFS[k].d}</p></div></div>`
        )
        .join('') + _t('<p>모든 난이도에서 막 보스는 중간 보스를 토벌한 뒤에 나타난다.</p>')
    );
    h += hcard(
      _t('점괘 패'),
      _t('<p>출정 준비 화면에서 세 장까지 고른다. 고른 패의 효과가 모두 함께 이번 출정의 규칙을 바꾼다.</p>') +
        Object.keys(CARDS)
          .map(id => {
            const ok = unlocked('card:' + id),
              lt = lockText('card:' + id);
            return `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:15px;background:#2a2228">${CARDS[id].n[0]}</span></span><div><p><b>${CARDS[id].n}</b>${ok ? '' : _t(' <span class="tag">잠김</span>')} · ${CARDS[id].d}</p>${!ok && lt ? `<p><small>${lt}</small></p>` : ''}</div></div>`;
          })
          .join('')
    );
    h += hcard(
      _t('액운 단계'),
      _t(
        '<p>제10막을 완주하면 다음 단계가 열린다. 단계는 앞 단계의 효과를 모두 안고 간다. 단계마다 출정 뒤 엽전 +15%.</p><ol>{p}</ol>',
        {
          p: CURSES.slice(1)
            .map(c => `<li>${c}</li>`)
            .join('')
        }
      )
    );
  }
  if (helpTab === 'foe') {
    const cat = {n: _t('일반'), e: _t('엘리트'), m: _t('중간 보스'), b: _t('막 보스')};
    h += hcard(
      _t('읽는 법'),
      ul([
        _t(
          '요괴 이름과 유래는 공개 자료를 따랐고 일부는 게임에서 지었다(요괴 도감에 출처 표기). 게임 속 행동은 놀이에 맞게 지어냈다.'
        ),
        _t('중간 보스와 막 보스는 아래 기술을 섞어 쓴다. 어려움에서는 다른 보스의 기술 두 가지가 무작위로 더해진다.'),
        _t(
          '막 보스는 체력 70%와 40%에서 <b>모습을 바꾼다</b>. 1.5초 동안 모두 멈추고, 그때마다 기술과 필살기가 달라진다. 모습만 커지고 맞는 자리와 빠르기는 그대로다.'
        ),
        _t(
          '중간 보스는 체력 절반에서 <b>한 번 모습을 바꾼다</b>. 1.1초 동안 모두 멈추고, 쓰던 기술에 새 기술 하나가 더해진다. 새 기술을 피하는 법은 그때 화면에 한 줄로 뜬다.'
        ),
        _t(
          '제5막 중간 보스의 「짚 인형 저주」는 나를 본뜬 짚 인형을 노린다. 인형이 맞으면 내가 다친다. 인형은 내가 움직인 만큼 똑같이 움직이니, 내가 아니라 인형을 보고 피한다.'
        ),
        _t('막 보스는 체력 85%·60%·25%에서 필살기를 쓴다.'),
        _t(
          '제5막 보스의 필살기 「불 꺼진 산사」는 거꾸로다. 화면이 어두워지면 금빛 점선을 두른 등불 아래가 안전하고, 그 밖에 있으면 다친다.'
        ),
        _t(
          '제9막 보스와 싸울 때는 셋을 알아 두자. 「오라 던지기」에 맞으면 3초 동안 점선 고리 안에서만 걸을 수 있다. 「세 번 부르는 이름」은 좁아지는 고리가 나에게 닿는 순간 멈춰 서 있으면 다치지 않는다. 「업경 비추기」는 비석 뒤로 뻗은 그늘이 안전하다.'
        ),
        _t(
          '제10막 보스의 필살기 「해와 달」은 달빛 안만 안전하다. 달이 움직이니 함께 걷고, 해가 지나갈 붉은 길은 비켜선다.'
        ),
        // v23.7 제11~15막: 기술이 도는 동안 바뀌는 판의 규칙
        _t(
          '제11막부터는 기술이 도는 동안 땅의 규칙이 잠깐 바뀐다. 물살은 화살표 쪽으로 나를 밀고, 언 땅에서는 걸음이 미끄러져 늦게 멈추고, 온 땅이 물이 되면 나룻배 위만 안전하다. 큰 소리에 밀려날 자리는 발자국으로 보인다.'
        ),
        _t(
          '제13막 보스의 「춤사위」는 먼저 뜨는 그림이 차례를 알려 준다. 그림에서 붉은 데가 터질 자리다. 바닥의 금빛 춤판에서 붉지 않은 쪽으로 옮겨 선다.'
        ),
        _t(
          '제14막 보스의 「곧은 자부터 먹는다」는 한쪽으로 곧게 걸은 길이 다 붉어지면 그 길을 따라 덮친다. 붉어지기 전에 꺾어 걷고, 가만히 서 있지도 않는다. 「날개 밑」은 날개 밑이 안전하지만 가시가 그치자마자 무니, 곧바로 빠져나온다.'
        ),
        _t(
          '제15막 보스의 「겨울과 여름」은 머리 위 눈금이 차기 전에 반대쪽 땅으로 건너간다. 「낮과 밤」은 눈을 뜨면 기둥 뒤 그늘, 눈을 감으면 등불 곁이 안전하다.'
        ),
        _t(
          '가는 주황 점선은 다치지 않는다. 곧 무엇이 날아오거나 굴러올 길을 알려 줄 뿐이다. <b>금빛 테두리</b>는 안전한 자리이거나 밟아야 할 자리다.'
        ),
        _t(
          '보스 체력은 그때까지 내가 보여 준 화력(최근 20초 동안 준 피해)에 맞춰 정해진다. 너무 빨리 녹지 않도록, 보스는 1초에 최대 체력의 6%(중간 보스 10%)까지만 피해를 받는다. 막 보스는 두 번째 모습에서 4%, 세 번째 모습에서 3%이고, 쓰지 않은 몫은 3초까지 모인다.'
        ),
        _t('자세한 설명과 처치 수는 진혼록의 요괴 도감에서 본다.')
      ])
    );
    STAGES.forEach(s => {
      const D = BOSS[s.mid],
        B = BOSS[s.boss];
      const nm = id => (meta.seen[id] ? EN[id].n : '???');
      const sk = d => d.skills.map(k => BSK[k].label).join(', ');
      const add = F => F.add.map(k => BSK[k].label).join(', ');
      // v23.2 모습마다 새로 쓰는 기술
      const form = (t, F) =>
        _t('<p><b>{t}</b> {n} · {s} · <b>필살기</b> {u}</p>', {
          t,
          n: meta.seen[s.boss] ? F.n : '???',
          s: add(F),
          u: F.ult.n
        });
      // v23.5 중간 보스의 둘째 모습은 같은 줄에 잇는다(막 보스의 두 번째 모습과 헷갈리지 않게)
      const mid2 = D.m2
        ? _t(' → <b>둘째 모습</b> {n} · {s}', {n: meta.seen[s.mid] ? D.m2.n : '???', s: add(D.m2)})
        : '';
      h += hcard(
        `${s.sub} ${s.name}`,
        _t(
          '<p><b>일반</b> {p} · <b>엘리트</b> {p2}</p><p><b>중간 보스</b> {p3} · {p4}</p><p><b>막 보스</b> {p5} · {p6} · <b>필살기</b> {p7}</p>',
          {
            p: s.early.concat(s.late).map(nm).join(', '),
            p2: nm(s.elite) + (s.elite2 ? ' · ' + nm(s.elite2) : ''),
            p3: nm(s.mid),
            p4: sk(D) + mid2,
            p5: nm(s.boss),
            p6: sk(B),
            p7: B.ults.map(u => u.n).join(', ')
          }
        ) + (B.p2 ? form(_t('두 번째 모습'), B.p2) + form(_t('세 번째 모습'), B.p3) : '')
      );
    });
    h += _t('<p class="credit">아직 만나지 못한 요괴는 ???로 표시된다.</p>');
  }
  $('#helpBody').innerHTML = h;
}
{
  const _u = castUlt;
  castUlt = function () {
    const f0 = G.fx.length,
      m0 = G.movers.length;
    _u();
    tagNew(f0, m0, 'ult');
  };
  const _c = castCall;
  castCall = function () {
    if (!G) return;
    const f0 = G.fx.length,
      m0 = G.movers.length;
    _c();
    tagNew(f0, m0, 'call');
  };
}
function begin() {
  if (!selChar) return;
  if (meta.migNote) {
    meta.migNote = false;
    saveMeta();
  }
  initAudio();
  if (prep.mode === 'tale') {
    const c = taleCards().find(c => c.id === prep.tale);
    if (c && c.state !== 'lock') taleStart(prep.tale);
    return;
  }
  newGame(selChar, prep.cards.concat(prep.hyung || []), prep.curse, prep.diff, prep.mode || 'normal');
  storyStart();
}
/* v23.13 출정하면 첫 이야기부터. 막 알림은 책장 뒤에서 사라지므로 닫힌 뒤에 다시 띄운다 */
function storyStart() {
  if (storyDue('1s')) storyGo('1s', stageToast);
}
function goHome() {
  G = null;
  $('#hud').hidden = true;
  $('#hudbtns').hidden = true;
  renderTitle();
  show('title');
}

$('#startBtn').onclick = openPrep;
$('#goBtn').onclick = begin;
$('#prepBack').onclick = () => {
  renderTitle();
  show('title');
};
$('#codexBtn').onclick = () => openCodex('title');
$('#helpBtn').onclick = () => openHelp('title');
$('#pauseHelp').onclick = () => openHelp('pause');
$('#helpBack').onclick = () => {
  if (helpFrom === 'pause') show('pause');
  else {
    renderTitle();
    show('title');
  }
};
$('#codexBack').onclick = () => {
  if (codexFrom === 'over' && G) show('over');
  else if (codexFrom === 'hub') openHub();
  else {
    renderTitle();
    show('title');
  }
};
$('#tabTask').onclick = () => {
  codexTab = 'task';
  renderCodex();
};
$('#tabTale').onclick = () => {
  codexTab = 'tale';
  renderCodex();
};
$('#tabStory').onclick = () => {
  codexTab = 'story';
  renderCodex();
};
$('#codexBody').onclick = e => {
  const b = e.target.closest && e.target.closest('[data-story]');
  if (b) storyOpen(b.dataset.story);
};
$('#tabAnom').onclick = () => {
  codexTab = 'anom';
  renderCodex();
};
$('#tabDogam').onclick = () => {
  codexTab = 'dogam';
  renderCodex();
};
for (const [id, k] of [
  ['#tabShopC', 'c'],
  ['#tabShopP', 'p']
])
  $(id).onclick = () => {
    shopTab = k;
    renderShop();
    snd(600, 0.06, 'triangle');
  };
$('#shopBtn').onclick = () => {
  psSel = selChar;
  renderShop();
  show('shop');
};
$('#shopBack').onclick = () => {
  renderTitle();
  show('title');
};
$('#setBtn').onclick = () => openSettings('title');
$('#pauseSet').onclick = () => openSettings('pause');
$('#setBack').onclick = () => {
  if (prevScreen === 'pause') show('pause');
  else {
    renderTitle();
    show('title');
  }
};
$('#sceneNext').onclick = () => sceneNext();
$('#storyNext').onclick = () => bookNext(); // v23.13
$('#chestOk').onclick = () => {
  const cb = chestCb;
  chestCb = null;
  show(null);
  if (cb) cb();
};
$('#tavGo').onclick = openPath;
$('#resumeBtn').onclick = () => show(null);
$('#quitBtn').onclick = () => {
  show(null);
  endGame(false);
};
$('#againBtn').onclick = () => {
  if (G.mode === 'tale') {
    taleStart(G.tale.id);
    return;
  }
  newGame(G.cid, G.cards.concat(G.hyung || []), G.curse, G.diff, G.mode);
  storyStart();
};
$('#homeBtn').onclick = () => {
  $('#toast').innerHTML = '';
  G = null;
  $('#hud').hidden = true;
  $('#hudbtns').hidden = true;
  openHub();
};
$('#hubBtn').onclick = openHub;
$('#hubGo').onclick = () => {
  renderTitle();
  show('title');
};
$('#hubArch').onclick = () => openArch('hub');
$('#archBtn').onclick = () => openArch('title');
$('#archBack').onclick = () => {
  if (archFrom === 'hub') openHub();
  else {
    renderTitle();
    show('title');
  }
};
$('#tabRec').onclick = () => {
  archTab = 'rec';
  renderArch();
};
$('#tabCls').onclick = () => {
  archTab = 'cls';
  renderArch();
};
$('#tabLog').onclick = () => {
  archTab = 'log';
  renderArch();
};
$('#pauseBtn').onclick = openPause;
$('#statBtn').onclick = e => {
  e.stopPropagation();
  openStatus();
};
$('#pauseStat').onclick = openStatus;
$('#statClose').onclick = closeStatus;
$('#tabStW').onclick = () => {
  stTab = 'w';
  renderStatus();
};
$('#tabStP').onclick = () => {
  stTab = 'p';
  renderStatus();
};
$('#tabStS').onclick = () => {
  stTab = 's';
  renderStatus();
};
$('#tabStA').onclick = () => {
  stTab = 'a'; // v22.2 견습
  renderStatus();
};
$('#callBtn').onclick = e => {
  e.stopPropagation();
  castCall();
};
$('#muteBtn').onclick = () => {
  muted = !muted;
  if (muted && FE.out) FE.out.gain.value = 0; // v23.18 울리던 징 소리도 바로 멎게
  $('#muteBtn').textContent = muted ? _t('소리 끔') : _t('소리');
};
$('#rrBtn').onclick = reroll;
$('#skBtn').onclick = skipLevel;
$('#bnBtn').onclick = () => {
  if (G.bn > 0) {
    banMode = !banMode;
    renderLevel();
  }
};
bindSettings();
/* 홈 화면 앱: 오프라인 캐시 (https 배포에서만) */
if (
  'serviceWorker' in navigator &&
  (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
/* v19.8 저장 코드: 복사는 지금 진행을 글상자에 채워 클립보드로(안 되면 글상자를 골라 둠), 불러오기는 글상자의 코드를 확인한 뒤 다시 시작 */
$('#saveCodeCopy').onclick = () => {
  const a = $('#saveCodeText'),
    n = $('#saveCodeN'),
    code = saveCode();
  a.value = code;
  copyText(
    a,
    code,
    () => (n.textContent = _t('복사했습니다. 메모 앱 같은 곳에 붙여 두세요')),
    () => (n.textContent = _t('글상자를 길게 눌러 복사하세요'))
  );
};
/* v20.7 불러오기 흐름 하나(저장 코드 글상자·저장 파일이 함께 씀): 'bad' 맞지 않음 · 'cancel' 아니요 · 'ok' 바꿈(부른 쪽이 다시 시작) · 'fail' */
function saveLoadFlow(code) {
  const s = saveDecode(code);
  if (!s) return 'bad';
  if (
    !confirm(
      _t(
        '이 코드의 진행(엽전 {coins}닢)으로 바꾸고 다시 시작합니다. 지금 진행은 설정 → 「저장」의 「불러오기 전으로」로 되돌릴 수 있습니다. 바꿀까요?',
        {
          coins: Math.floor(+s.coins || 0)
        }
      )
    )
  )
    return 'cancel';
  return saveImport(code) ? 'ok' : 'fail';
}
$('#saveCodeLoad').onclick = () => {
  const n = $('#saveCodeN'),
    r = saveLoadFlow($('#saveCodeText').value);
  if (r === 'ok') location.reload();
  else if (r === 'bad') n.textContent = _t('저장 코드가 맞지 않습니다 (JTM1: 로 시작하는 글 전체를 붙여넣으세요)');
  else if (r === 'fail') n.textContent = _t('불러오지 못했습니다');
};
/* v20.7 저장 파일 내보내기·가져오기 */
$('#saveFileOut').onclick = () => {
  const n = $('#saveFileN'),
    name = saveFileName();
  try {
    const url = URL.createObjectURL(new Blob([saveFileText()], {type: 'text/plain'})),
      a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    n.textContent = _t('내보냈습니다: {name} · 다른 기기에서는 「저장 가져오기」로 이 파일을 고르세요', {name});
  } catch (e) {
    n.textContent = _t('파일로 내보내지 못했습니다. 아래 「저장 코드」를 쓰세요');
  }
};
$('#saveFileIn').onclick = () => {
  const p = $('#saveFilePick');
  p.value = '';
  p.click();
};
$('#saveFilePick').onchange = e => {
  const f = e.target.files && e.target.files[0],
    n = $('#saveFileN');
  if (!f) return;
  const go = t => {
    const r = saveLoadFlow(saveFileCode(t) || '');
    if (r === 'ok') location.reload();
    else if (r === 'bad') n.textContent = _t('조선 진혼록 저장 파일이 아닙니다');
    else if (r === 'fail') n.textContent = _t('불러오지 못했습니다');
  };
  if (f.size > 2e6) return void (n.textContent = _t('조선 진혼록 저장 파일이 아닙니다'));
  const rd = new FileReader();
  rd.onload = () => go(String(rd.result || ''));
  rd.onerror = () => (n.textContent = _t('파일을 읽지 못했습니다'));
  rd.readAsText(f);
};
/* v20.7 오프라인 표시 · 홈 화면에 추가 */
let swReady = false,
  installEv = null;
if ('serviceWorker' in navigator && navigator.serviceWorker.ready)
  navigator.serviceWorker.ready.then(
    () => {
      swReady = true;
      homeUI();
    },
    () => {}
  );
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installEv = e;
  homeUI();
});
addEventListener('appinstalled', () => {
  installEv = null;
  homeUI();
});
function homeUI() {
  try {
    homeUIDraw();
  } catch (e) {} // 안내 줄이 설정 화면을 막지 않게
}
function homeUIDraw() {
  const L = typeof location !== 'undefined' ? location : {},
    st = offlineState({proto: L.protocol, host: L.hostname, sw: 'serviceWorker' in navigator, ready: swReady}),
    o = $('#offlineN');
  o.textContent =
    st === 'ready'
      ? _t('✓ 오프라인 준비 완료 · 인터넷 없이도 열립니다')
      : st === 'wait'
        ? _t('오프라인 준비 중… (한 번 연 뒤 잠시 기다리면 됩니다)')
        : _t('이 주소에서는 오프라인을 쓸 수 없습니다 (플레이 사이트 주소로 열면 됩니다)');
  o.className = st === 'ready' ? 'ok' : '';
  const k = homeKind({
      ua: navigator.userAgent || '',
      standalone: !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone),
      prompt: !!installEv,
      touch: navigator.maxTouchPoints || 0
    }),
    T = {
      app: _t('홈 화면 앱으로 실행 중입니다. 진행은 이 앱 안에 저장됩니다.'),
      'ios-safari': _t('아이폰·아이패드 사파리에서는 홈 화면에 추가해 두면 앱처럼 열리고 기록도 더 안전합니다.'),
      'ios-other': _t(
        '아이폰·아이패드에서는 사파리에서만 홈 화면에 추가할 수 있습니다. 이 주소를 사파리로 열어 주세요.'
      ),
      prompt: _t('홈 화면(또는 바탕 화면)에 추가하면 앱처럼 한 화면으로 열리고, 인터넷 없이도 할 수 있습니다.'),
      manual: _t('브라우저 메뉴(⋮)에서 「홈 화면에 추가」 또는 「앱 설치」를 고르면 앱처럼 열립니다.')
    };
  $('#a2hsN').textContent = T[k];
  const b = $('#a2hsBtn');
  b.hidden = k === 'app' || k === 'manual' || k === 'ios-other';
  b.textContent = k === 'prompt' ? _t('추가하기') : _t('방법 보기');
  b.dataset.k = k;
  if (k !== 'ios-safari') $('#a2hsSteps').hidden = true;
}
$('#a2hsBtn').onclick = () => {
  const b = $('#a2hsBtn');
  if (b.dataset.k === 'prompt' && installEv) {
    const ev = installEv;
    installEv = null;
    ev.prompt();
    (ev.userChoice || Promise.resolve()).then(homeUI, homeUI);
  } else $('#a2hsSteps').hidden = !$('#a2hsSteps').hidden;
};
/* v20.4 저장 코드를 불러오기 전 진행으로 되돌리기: 되돌릴 진행이 있을 때만 단추를 보임 */
function saveUndoShow() {
  let has = false;
  try {
    has = !!saveParse(localStorage.getItem(SAVE_UNDO) || 'null');
  } catch (e) {}
  $('#saveCodeUndo').hidden = !has;
  if (has) $('details.savecode').open = true; // v20.7 파일로 가져온 뒤에도 「불러오기 전으로」가 보이게
}
$('#saveCodeUndo').onclick = () => {
  if (!confirm(_t('저장 코드를 불러오기 전의 진행으로 되돌리고 다시 시작합니다. 되돌릴까요?'))) return;
  if (saveImportUndo()) location.reload();
  else $('#saveCodeN').textContent = _t('되돌릴 진행이 없습니다');
};
$('#resetBtn').onclick = () => {
  if (
    !confirm(
      _t('엽전·과업·해금·본부·기록관을 모두 지우고 처음(선비만)부터 다시 시작합니다. 되돌릴 수 없습니다. 지울까요?')
    )
  )
    return;
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) {}
  location.reload();
};

let shutAt = -1e9; // v23.13 글쇠로 책장이나 장면을 덮은 때. 바로 뒤의 둘째 Space가 신내림을 쓰지 않게
addEventListener('keydown', e => {
  if (e.target && e.target.className === 'codein') return; // v23.3 코드를 치는 동안은 게임 글쇠로 읽지 않음
  keys[e.code] = true;
  if (modal && PICK_SCREENS.has(modal) && (e.repeat || !armed())) {
    if (e.code.startsWith('Arrow') || e.code === 'Space' || e.code === 'Enter') e.preventDefault();
    return;
  }
  if (e.code === 'KeyC' || e.code === 'Tab') {
    if (e.code === 'Tab') e.preventDefault();
    if (modal === 'status') closeStatus();
    else if (G && !G.over && (!modal || modal === 'pause')) openStatus();
    return;
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (modal === 'status') {
      closeStatus();
      return;
    }
    if (modal === 'pause') show(null);
    else if (!modal) openPause();
  }
  const n = parseInt(e.key, 10);
  if (modal === 'levelup') {
    if (n >= 1 && n <= curOpts.length) pickOpt(n - 1);
    else if (e.code === 'KeyR') reroll();
    else if (e.code === 'KeyX') skipLevel();
    else if (e.code === 'KeyB') $('#bnBtn').click();
  } else if (modal === 'adv' && n >= 1 && n <= advPick.length) advPick[n - 1]();
  else if (modal === 'bless' && n >= 1 && n <= blessPick.length) blessPick[n - 1]();
  else if (modal === 'petpick' && n >= 1 && n <= petPick.length) petPick[n - 1]();
  else if (modal === 'pick' && n >= 1 && n <= pickFns.length) pickFns[n - 1]();
  if (!modal && e.code === 'Space' && !e.repeat && performance.now() - shutAt > GHOST_MS) castCall();
  if (modal === 'chest' && (e.code === 'Enter' || e.code === 'Space')) {
    e.preventDefault();
    $('#chestOk').click();
  }
  if ((modal === 'scene' || modal === 'story') && (e.code === 'Enter' || e.code === 'Space' || n === 1)) {
    e.preventDefault();
    if (modal === 'story') bookNext();
    else sceneNext();
    if (!modal) shutAt = performance.now();
  }
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => {
  keys[e.code] = false;
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
  if (G && !G.over && !modal) openPause();
});
/* v18.6.3 이동 손가락이 「눌린 채」 남지 않게: 손을 뗀 알림을 놓치면(휴대폰 제어 센터·알림·창 전환 등) 예전에는 이동이 끝없이 남고 새 터치도 막혔다.
   ① 새로 누를 때 남은 이동의 손가락이 이미 화면에 없으면(붙잡기 풀림 · 켜진 손가락 목록에 없음) 버리고 새 손가락이 맡는다
   ② 화면의 손가락이 하나도 없다는 터치 알림(touches 0)이 오면 이동을 푼다 ③ 창이 초점을 잃거나 가려지면 푼다 ④ 어느 요소에서 떼든 같은 손가락이면 푼다 */
const PTR = new Set();
addEventListener('pointerdown', e => PTR.add(e.pointerId), true);
const ptrEnd = e => {
  PTR.delete(e.pointerId);
  if (joy && joy.id === e.pointerId) {
    try {
      cvs.releasePointerCapture(e.pointerId);
    } catch (_) {}
    joy = null;
  }
};
addEventListener('pointerup', ptrEnd, true);
addEventListener('pointercancel', ptrEnd, true);
const dropJoy = () => {
  if (joy) {
    try {
      cvs.releasePointerCapture(joy.id);
    } catch (_) {}
    joy = null;
  }
  PTR.clear();
};
addEventListener(
  'touchend',
  e => {
    if (!e.touches || e.touches.length === 0) dropJoy();
  },
  true
);
addEventListener(
  'touchcancel',
  e => {
    if (!e.touches || e.touches.length === 0) dropJoy();
  },
  true
);
addEventListener('blur', dropJoy);
addEventListener('pagehide', dropJoy);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') dropJoy();
});
const joyStale = () => {
  if (!joy) return false;
  let cap = true;
  try {
    cap = cvs.hasPointerCapture(joy.id);
  } catch (_) {}
  return !cap || !PTR.has(joy.id);
};
cvs.addEventListener('pointerdown', e => {
  if (joy && joy.id !== e.pointerId && joyStale()) dropJoy(), PTR.add(e.pointerId);
  if (modal || joy) return;
  initAudio();
  joy = {id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, active: true};
  try {
    cvs.setPointerCapture(e.pointerId);
  } catch (_) {}
});
cvs.addEventListener('pointermove', e => {
  if (joy && joy.id === e.pointerId) {
    joy.x = e.clientX;
    joy.y = e.clientY;
  }
});
const endJoy = e => {
  if (joy && joy.id === e.pointerId) {
    try {
      cvs.releasePointerCapture(e.pointerId);
    } catch (_) {}
    joy = null;
  }
};
cvs.addEventListener('pointerup', endJoy);
cvs.addEventListener('pointercancel', endJoy);
cvs.addEventListener('lostpointercapture', endJoy); // 붙잡기를 잃어도 이동 손가락이 남아 다음 터치를 막지 않게
