// v23.20 GitHub 안내서(docs/guide)의 표가 게임과 같은지: 무기·진화·합공·보패·과업의 이름과 설명이 빠짐없이 있고, 개수도 맞다.
// (백정의 무기·합공·보패와 여섯 퇴마사의 6차 전직 과업 열둘이 빠져 있던 것을 v23.20 검수에서 찾음)
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
{
  const flat = s => s.replace(/<[^>]*>|\*\*|\s/g, ''),
    read = n => fs.readFileSync('docs/guide/' + n + '.md', 'utf8'),
    arms = read('무기와-보패'),
    rule = read('출정-밖의-성장과-규칙'),
    A = flat(arms),
    has = (t, s, m) => ok(t.includes(flat(s)), m + ' 「' + s.slice(0, 30) + '」');
  let w = 0;
  for (const k in WD) {
    const d = WD[k];
    if (d.type !== 'w' || d.fuse) continue;
    w++;
    for (const s of [d.name, d.desc[0], d.evoName, d.evoDesc, PD[d.evo].name]) has(A, s, d.name + ': 안내서에 없음');
  }
  for (const f of FUSE) for (const s of [f.n, f.d]) has(A, s, f.n + ': 안내서에 없음');
  for (const k in PD) has(A, `${PD[k].name}|${PD[k].desc}|${PD[k].max}|`, PD[k].name + ': 안내서에 없음');
  ok(arms.includes(`진화는 모두 ${w}가지입니다`), '진화의 수 ' + w + ' → ' + (arms.match(/진화는 모두 \d+가지/) || []));
  const T = flat(rule);
  for (const t of TASKS) has(T, `|${t.n}|${t.d}`, '과업이 안내서에 없음');
  // 과업 묶음 머리의 수 = 그 표의 줄 수, 합 = 게임의 과업 수
  let sum = 0;
  for (const p of rule.split(/\n#### /).slice(1)) {
    const m = p.match(/과업 \((\d+)/);
    if (!m) continue;
    const n = (p.match(/\n\| <img [^\n]*task_/g) || []).length;
    sum += n;
    ok(n === +m[1], p.split('\n')[0].replace(/<[^>]*>/g, '').trim() + ' → 표에는 ' + n + '줄');
  }
  ok(sum === TASKS.length, '과업 표의 합 ' + sum + ' ≠ ' + TASKS.length);
  // 전직하는 레벨이 끝(6차)까지 적혀 있음
  const flow = fs.readFileSync('docs/guide/세계관과-흐름.md', 'utf8'),
    lv = CHARS.seonbi.branches[0].tiers.map((_, i) => (i + 1) * 10).join('·');
  ok(flow.includes(`Lv ${lv}마다 전직`), '전직 레벨 ' + (flow.match(/Lv [\d·]+마다 전직/) || []) + ' ≠ ' + lv);
  for (const f of fs.readdirSync('docs/guide'))
    for (const m of fs.readFileSync('docs/guide/' + f, 'utf8').matchAll(/src="\.\.\/\.\.\/(docs\/img\/[^"]+)"/g))
      ok(fs.existsSync(m[1]), f + ': 그림이 없음 ' + m[1]);
}
if (fails.length) {
  console.log(`FAIL guide_docs (${fails.length})\n  ` + fails.slice(0, 12).join('\n  '));
  process.exitCode = 1;
} else console.log('PASS guide_docs (무기 36 · 합공 16 · 보패 29 · 과업 142, 안내서 그림)');
