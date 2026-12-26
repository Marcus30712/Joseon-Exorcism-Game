// v23.4 설정 「시체와 핏자국」: 끔·보통·진하게. 처음 값과 옛 저장은 「보통」, 「진하게」는 한 번 더 묻는다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const fs = require('fs');
  // 1. 처음 값, 옛 저장, 엉뚱한 값
  ok(metaSetDefaults({}).gore === 'on', '처음 값은 보통: ' + metaSetDefaults({}).gore);
  delete meta.set.gore;
  normSet();
  ok(meta.set.gore === 'on', '옛 저장(값 없음)은 보통');
  meta.set.gore = 'zz';
  normSet();
  ok(meta.set.gore === 'on', '엉뚱한 값은 보통');
  for (const v of ['off', 'max']) {
    meta.set.gore = v;
    normSet();
    ok(meta.set.gore === v, `고른 값(${v})은 그대로`);
  }
  // 2. 설정 창의 칸: 「화면」 탭의 「효과」 묶음에 「분위기 효과」와 나란히(v23.9), 세 가지
  const sh = fs.readFileSync('src/shell.html', 'utf8'),
    grp = ((sh.match(/id="pane-view"[\s\S]*?id="pane-save"/) || [''])[0].match(/<h3>효과<\/h3>[\s\S]*?<h3>/) || [''])[0];
  ok(grp.includes('id="setGore"') && grp.includes('id="setVfx"'), '설정 칸이 「화면」 탭의 「효과」 묶음에 없음');
  ok(
    /<span class="nm">시체와 핏자국<\/span><select id="setGore"><option value="off">끔<\/option><option value="on">보통<\/option><option value="max">진하게<\/option><\/select>/.test(
      grp
    ),
    '설정 칸의 글과 값'
  );
  // 3. 바꾸면 저장되고, 구워 둔 땅을 버린다
  let asked = 0,
    say = true;
  const c0 = globalThis.confirm;
  globalThis.confirm = m => (asked++, ok(/진하게/.test(m), '묻는 글: ' + m), say);
  const saved = () => JSON.parse(localStorage.getItem(SAVE_KEY)).set.gore,
    pick = v => {
      const t = {value: v};
      VFXS.chunkSi = 0;
      $('#setGore').onchange({target: t});
      return t.value;
    };
  meta.set.gore = 'on';
  openSettings('title');
  if (!$('#setGore') || typeof $('#setGore').onchange !== 'function') fails.push('설정 칸이 바뀌어도 아무 일이 없음');
  else {
    ok($('#setGore').value === 'on', '창을 열면 지금 값');
    pick('off');
    ok(
      meta.set.gore === 'off' && saved() === 'off' && VFXS.chunkSi === -1 && asked === 0,
      '끄면 저장하고 땅을 다시 구움'
    );
    openSettings('title');
    ok($('#setGore').value === 'off', '다시 열어도 끔');
    pick('on');
    ok(meta.set.gore === 'on' && saved() === 'on' && VFXS.chunkSi === -1 && asked === 0, '보통으로');
    // 4. 「진하게」는 묻는다. 아니라면 그대로
    say = false;
    ok(pick('max') === 'on' && meta.set.gore === 'on' && asked === 1 && saved() === 'on', '아니라고 하면 되돌림');
    say = true;
    ok(pick('max') === 'max' && meta.set.gore === 'max' && asked === 2 && saved() === 'max', '그러겠다고 하면 진하게');
    pick('max');
    ok(asked === 2, '이미 진하게면 다시 묻지 않음');
    pick('이상한 값');
    ok(meta.set.gore === 'on', '엉뚱한 값은 보통');
    // 「분위기 효과」를 바꿔도 땅을 다시 굽는다(끄고 켜는 사이 쌓인 피)
    VFXS.chunkSi = 0;
    $('#setVfx').onchange({target: {value: 'on'}});
    ok(VFXS.chunkSi === -1, '분위기 효과를 바꾸면 땅을 다시 구움');
  }
  globalThis.confirm = c0;
  // 5. 싸우다 끄면 바로 사라지고, 다시 켜면 그 자리에 다시 나온다(젖은 피는 남아 떠 있지 않는다)
  meta.set.gore = 'on';
  meta.set.vfx = 'on';
  LOW = false;
  G = null;
  newGame('seonbi', null, 0, 'normal');
  G.queue.length = 0;
  show(null);
  G.enemies.length = 0;
  const e = Object.assign(spawnEnemy('sikingyeon', G.P.x + 50, G.P.y, {novr: 1}), {elite: false});
  kill(e);
  G.time += 0.5;
  const dI = b.drawImage,
    shot = () => {
      for (let n = 0; n < 40; n++) render();
      const im = new Set();
      b.drawImage = a => im.add(a);
      render();
      b.drawImage = dI;
      return [...im].filter(a => [...BL_IMG.values(), ...LV_IMG.values()].includes(a)).length;
    },
    baked = () => {
      // 땅 조각에 새겨진 자국의 수: 조각을 다시 구우며 센다
      let n = 0;
      const key = [...G.blood.keys()][0].split(':').map(Number);
      VFXS.chunks.clear();
      b.drawImage = a => [...BL_IMG.values()].includes(a) && n++;
      vfxChunk(...key);
      b.drawImage = dI;
      return n;
    };
  ok(shot() === 3 && baked() > 0, '켠 때: 몸과 젖은 피 둘, 땅의 자국');
  meta.set.gore = 'off';
  trReset();
  ok(shot() === 0 && baked() === 0, '싸우다 끄면 몸도 피도 땅의 자국도 없음');
  meta.set.gore = 'on';
  trReset();
  ok(shot() === 1 && baked() > 0, '다시 켜면 몸과 땅의 자국이 그 자리에 다시(젖은 피는 끌 때 버림)');
  if (fails.length) {
    console.log('FAIL traces_set\n  ' + [...new Set(fails)].join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS traces_set');
}
