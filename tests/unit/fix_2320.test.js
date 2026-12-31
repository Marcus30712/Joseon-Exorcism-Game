// v23.20 전체 검수(2026-12-31)에서 찾은 고장: 기록관 「퇴마사별」 · 새 창은 맨 위부터 · 직업 기술 6/6 · 조사 · 안 보이는 아이콘 · 도움말의 숫자
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
{
  const ov = $('#overlay'),
    inner = s => $(s).innerHTML,
    calm = () => {
      G.queue.length = 0;
      show(null);
    },
    run = (cid, br = 0, tier = 0) => {
      newGame(cid, [], 0, 'normal', 'normal', 5);
      calm();
      G.P.lvl = Math.max(1, tier * 10);
      G.P.branch = br;
      for (let i = 0; i < tier; i++) {
        G.P.tier = i + 1;
        addWeapon(CHARS[cid].branches[br].tiers[i].skill);
      }
    };
  LANG = 'ko';

  /* ① 기록관 「퇴마사별」: 설화로만 써 본 퇴마사가 있어도 열린다 */
  {
    meta.set.story = 'off';
    meta.arch.cls = {};
    meta.arch.runs = [];
    meta.tale.frag.jiha = 3;
    run('seonbi');
    G.kills = 30;
    G.time = 60;
    archiveRun(false);
    taleStart('jiha');
    G.kills = 80;
    G.rs.dmg = {hwando: 900};
    G.time = 90;
    archiveRun(false);
    const C = meta.arch.cls.jangsu;
    ok(C && C.n === 1 && C.best === null, '설화만 한 장수의 기록 ' + JSON.stringify(C && [C.n, C.best]));
    archTab = 'cls';
    $('#archBody').innerHTML = '';
    let err = null;
    try {
      renderArch();
    } catch (e) {
      err = e.message;
    }
    ok(!err, '「퇴마사별」이 멈춤: ' + err);
    const h = inner('#archBody');
    for (const cid in CHARS) if (unlocked('char:' + cid) || meta.arch.cls[cid]) ok(h.includes(CHARS[cid].name), CHARS[cid].name + ' 칸이 없음');
    ok(/80<\/b>마리/.test(h), '설화에서 잡은 수가 보이지 않음');
    ok(h.includes('설화 출정만'), '왜 조합이 없는지 알려 주지 않음');
    ok(h.includes(WD.hwando.name), '설화에서 준 피해가 보이지 않음');
    ok(!/undefined|null|NaN/.test(h), '이상한 글 ' + (h.match(/.{20}(undefined|null|NaN).{10}/) || [])[0]);
    archTab = 'rec';
    calm();
  }

  /* ② 새 창은 맨 위부터. 같은 창을 다시 그릴 때는 보던 자리 그대로 */
  {
    show('hub');
    ov.scrollTop = 314;
    openArch('hub');
    ok(ov.scrollTop === 0, '본부 → 기록관이 내려간 채 열림 ' + ov.scrollTop);
    ov.scrollTop = 120;
    show('arch');
    ok(ov.scrollTop === 120, '같은 창을 다시 그렸는데 자리가 바뀜 ' + ov.scrollTop);
    ov.scrollTop = 195;
    show('title');
    ok(ov.scrollTop === 0, '시작 화면이 내려간 채 열림 ' + ov.scrollTop);
    run('seonbi');
    const cards = [{ic: '', n: '가', d: '나', f() {}}];
    openPick('A', '첫째', '', cards);
    ov.scrollTop = 80;
    openPick('B', '둘째', '', cards);
    ok(ov.scrollTop === 0, '이어서 열린 고르기 창이 내려간 채 열림 ' + ov.scrollTop);
    openBless('첫째');
    ov.scrollTop = 110;
    openBless('둘째');
    ok(ov.scrollTop === 0, '이어서 열린 축복 창이 내려간 채 열림 ' + ov.scrollTop);
    calm();
  }

  /* ③ 6차 전직 뒤에는 직업 기술 6/6 */
  for (const [t, want] of [
    [1, '1/6'],
    [6, '6/6']
  ]) {
    run('seonbi', 0, t);
    stTab = 'w';
    renderStatus();
    const m = inner('#stBody').match(/직업 기술 <small>(\d+\/\d+)</);
    ok(m && m[1] === want, `직업 기술 ${want} → ${m && m[1]}`);
    calm();
  }

  /* ④ 조사: 괄호 없이 받침에 맞게 */
  {
    const br = /\((으|이|가|을|를|은|는|과|와|야|아)\)|(이|을|은|과)\((가|를|는|와)\)/,
      said = [],
      t0 = toast;
    toast = s => said.push(s);
    for (const cid in CHARS)
      for (const b of [0, 1])
        for (let t = 1; t < 6; t++) {
          run(cid, b, t);
          G.P.lvl = (t + 1) * 10;
          const box = $('#advCards'),
            put = [],
            a0 = box.appendChild;
          box.appendChild = e => put.push(e);
          const mk = document.createElement;
          document.createElement = n => {
            const e = mk(n);
            e.appendChild = x => put.push(x);
            return e;
          };
          openAdv();
          document.createElement = mk;
          box.appendChild = a0;
          const nm = CHARS[cid].branches[b].tiers[t].name,
            ti = $('#advTitle').textContent;
          ok(ti.endsWith(euro(nm)) && !br.test(ti), '전직 제목 ' + ti);
          const c = put.map(e => e.innerHTML || '').join(' ');
          ok(c.includes(`고르면 ${euro(nm)} 전직한다`) && !br.test(c), '전직 카드 ' + (c.match(/고르면 [^<]*/) || [])[0]);
          calm();
        }
    for (const [k, w] of [
      ['tiger', '범이 따라나섰다'],
      ['falcon', '해동청이 따라나섰다']
    ]) {
      run('seonbi', 0, 1);
      said.length = 0;
      pickPet(k);
      ok(said.includes(w), '펫 알림 ' + said);
    }
    said.length = 0;
    for (const k in ELITE_RAGE) {
      const e = {kind: k, elite: true, hp: 1, maxHp: 100, x: 0, y: 0, frz: 0, revived: true};
      eliteRage(e, 0.01, G.P);
    }
    ok(said.length === Object.keys(ELITE_RAGE).length && !said.some(s => br.test(s)), '성난 엘리트 알림 ' + said.filter(s => br.test(s)));
    ok(said.some(s => /[가-힣]이 성났다$/.test(s)) && said.some(s => /[가-힣]가 성났다$/.test(s)), '성났다: 이와 가 ' + said.slice(0, 3));
    toast = t0;
    for (const f of FUSE) {
      const d = WD[f.id].desc[0],
        a = WD[f.a].evoName,
        c = WD[f.b].evoName;
      ok(d.startsWith(fillT('{a:과} {c:이} 하나로 합쳐졌다. ', {a, c})) && !br.test(d), '합공 설명 ' + d.slice(0, 40));
    }
    const talk = (last, w) => {
      meta.hub.last = last;
      meta.hub.runs = 99;
      meta.hub.rx = {};
      const s = npcReact('jeonwoochi');
      ok(s.includes(w) && !br.test(s), `전우치 「${w}」 → ${s}`);
    };
    const L = (cid, br, tier) => ({v: 2, cid, br, tier, stage: 0, mode: 'normal', win: true, kills: 9, lvl: 30});
    talk(L('seonbi', 0, 3), '대제학이라…');
    talk(L('seonbi', 1, 2), '감찰 어사라…');
    talk({...L('seonbi', 0, 0), win: false}, STAGES[0].name + '라. ');
    talk({...L('seonbi', 0, 0), win: false, stage: 1}, STAGES[1].name + '이라. ');
    meta.hub.last = null;
    for (const t of TASKS)
      if (t.rw.unlock) {
        const s = lockText(t.rw.unlock); // 괄호 뒤의 조사는 앞말의 받침을 따라야 하므로 조사 없이 적는다
        ok(s.includes(`「${t.n}」`) && s.includes(t.d) && !/[)」](으로|로|이|가|을|를|은|는)( |$)/.test(s), '해금 과업 ' + s);
      }
    ok(fillT('{x:이라}', {x: '칼'}) === '칼이라' && fillT('{x:이라}', {x: '부채'}) === '부채라', '이라/라');
  }

  /* ⑤ 글자 아이콘: 바탕과 글자의 밝기 대비가 3 이상 */
  {
    const lum = h => {
        const [r, g, b] = [1, 3, 5].map(i => {
          const v = parseInt(h.slice(i, i + 2), 16) / 255;
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      },
      cr = (a, c) => {
        const x = lum(a),
          y = lum(c);
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      },
      // 글 속의 모든 도장: 바탕과 글자 색
      dim = h =>
        [...h.matchAll(/style="[^"]*background:(#[0-9a-f]{6})([^"]*)"[^>]*>([^<]*)</g)]
          .map(m => [m[3], cr(m[1], (m[2].match(/(?:^|;)color:(#[0-9a-f]{6})/) || [0, '#efe6d2'])[1])])
          .filter(x => x[0].trim() && x[1] < 3)
          .map(x => x[0] + ' ' + x[1].toFixed(2));
    const bad = new Set();
    let n = 0;
    for (const id in WD)
      if (WD[id].type === 'c') {
        n++;
        for (const s of dim(iconHTML(id))) bad.add('목록 ' + s);
      }
    for (const id in BLESS) for (const s of dim(iconHTML(id))) bad.add('축복 ' + s);
    ok(n === 84, '직업 기술 84 → ' + n);
    for (const cid in CHARS)
      for (const b of [0, 1]) {
        run(cid, b, 6);
        for (const id in BLESS) G.bless[id] = 1;
        for (const id in DUO) G.duo[id] = 1;
        for (const s of dim(buildHTML())) bad.add('칸 ' + s);
        for (const t of ['w', 'p']) {
          stTab = t;
          renderStatus();
          for (const s of dim(inner('#stBody'))) bad.add('상태창 ' + s);
        }
        calm();
      }
    ok(!bad.size, `글자가 묻히는 아이콘 ${bad.size}: ${[...bad].slice(0, 6)}`);
    /* 싸움판의 표지(장판이 깔릴 때 뜨는 아이콘)도 같은 글자 색 */
    run('mudang', 0, 6);
    const pale = Object.keys(WD).filter(k => WD[k].type === 'c' && cr(WD[k].col, '#fff6d0') < 3);
    ok(pale.length > 5 && pale.every(k => cr(WD[k].col, embInfo(k).ink || '#fff6d0') >= 3), '표지의 글자 색 ' + pale.filter(k => cr(WD[k].col, embInfo(k).ink || '#fff6d0') < 3));
    /* 「넓은 갓」: 어두운 칸에서도 점의 절반 넘게 보인다 */
    const px = IR.gat.join('').split('').filter(c => c !== '.'),
      see = px.filter(c => cr(PAL[c], '#0a080e') >= 1.6 && cr(PAL[c], '#2a2228') >= 1.6);
    ok(see.length >= px.length * 0.5, `넓은 갓 ${see.length}/${px.length}점만 보임`);
  }

  /* ⑥ 도움말의 숫자가 실제와 같음 */
  {
    let all = '';
    for (const t of HELP_TABS) {
      helpTab = Array.isArray(t) ? t[0] : t.id || t;
      renderHelp();
      all += inner('#helpBody');
    }
    ok(all.includes(`인장 칸은 ${sealSlots({id: FUSE[0].id})}개`), '합공 무기의 인장 칸 ' + (all.match(/인장 칸은 \d개/g) || []));
    const s = all.match(/처음에는 <b>선비<\/b>만 출정할 수 있고, ([^<]*?)은 과업으로/);
    ok(
      s && Object.keys(CHARS).every(c => c === 'seonbi' || s[1].includes(CHARS[c].name)),
      '과업으로 여는 퇴마사 ' + (s && s[1])
    );
    ok(all.includes('제5막·제10막·제15막 보스를'), '막걸리를 받는 막 ' + (all.match(/제5막[^<]{0,20}보스를/) || []));
    ok(!/처음이라면 (무당|장수|의원|기생|상인|백정)/.test(all), '처음에는 선비만 열려 있는데 다른 퇴마사를 권함 ' + (all.match(/처음이라면 [^<]{0,20}/) || []));
    run('seonbi');
    G.P.lvl = 10;
    openAdv();
    const up = CHARS.seonbi.branches[0].tiers.map((_, i) => (i + 1) * 10).slice(1).join('·');
    ok($('#advLede').textContent.includes(`레벨 ${up}에`), '첫 전직 창의 레벨 ' + (($('#advLede').textContent.match(/레벨 [\d·]+/) || [])[0]) + ' ≠ ' + up);
    calm();
  }

  /* ⑦ 아이폰 안내: iOS 27(페이지 메뉴)과 26(⋯), 바로 보이는 공유 단추 */
  {
    const p = html.match(/id="a2hsSteps"[^>]*>([\s\S]*?)<\/ol>/)[1];
    ok(!p.includes('판마다') && p.includes('iOS 버전마다'), '「사파리 판」보다 「iOS 버전」이 알아보기 쉬움');
    for (const w of ['페이지 메뉴', '⋯', '공유', '홈 화면에 추가', '웹 앱으로 열기', '추가'])
      ok(p.includes(w), '홈 화면 안내에 「' + w + '」가 없음');
  }

  /* ⑧ 간체: 바뀐 글이 모두 옮겨져 있음 */
  {
    setLang('zh', false);
    const L = [
      _t('{name}에서 {name2:으로}', {name: '甲', name2: '乙'}),
      _t('{n:이} 따라나섰다', {n: '虎'}),
      _t('{n:이} 성났다', {n: '黑虎'}),
      _t('직업 기술 <small>{length}/{m}</small>', {length: 6, m: 6}),
      ...FUSE.map(f => WD[f.id].desc[0])
    ];
    ok(!L.some(s => /[가-힣]/.test(s)), '옮기지 않은 글 ' + L.filter(s => /[가-힣]/.test(s)).slice(0, 3));
    setLang('ko', false);
  }
}
if (fails.length) {
  console.log(`FAIL fix_2320 (${fails.length})\n  ` + fails.slice(0, 14).join('\n  '));
  process.exitCode = 1;
} else console.log('PASS fix_2320 (기록관 · 맨 위부터 · 6/6 · 조사 · 아이콘 84와 축복 · 도움말 · 홈 화면 안내)');
