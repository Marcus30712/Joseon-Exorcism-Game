// v23.4 시작 화면의 안내 「잔인한 그림이 있습니다. 설정에서 끌 수 있습니다.」: 처음 온 사람에게 보이고, 끄면 사라진다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const fs = require('fs');
  const TEXT = '잔인한 그림이 있습니다. 설정에서 끌 수 있습니다.';
  // 1. 자리: 시작 화면의 소개 글과 퇴마사 카드 사이(휴대폰에서 스크롤하지 않아도 보이는 곳)
  const sh = fs.readFileSync('src/shell.html', 'utf8'),
    title = (sh.match(/<section class="screen" id="title">[\s\S]*?<\/section>/) || [''])[0],
    at = s => title.indexOf(s);
  ok(
    at('id="goreNote"') > at('class="lede"') && at('id="goreNote"') < at('id="chars"') && at('id="goreNote"') > 0,
    '안내가 소개 글과 카드 사이에 없음'
  );
  ok(title.includes('>' + TEXT + '<'), '안내의 글');
  // 화면 틀에는 숨긴 채로 둔다: 게임이 설정을 읽기 전에 보이면, 끈 사람에게도 켤 때마다 번쩍인다
  ok(/<p [^>]*id="goreNote" hidden>/.test(title), '설정을 읽기 전에 안내가 보임');
  // 2. 처음 온 사람에게 보이고, 끄면 사라진다. 분위기 효과를 끄면 시체와 피도 없으므로 안내도 없다
  const note = $('#goreNote'),
    set = {gore: meta.set.gore, vfx: meta.set.vfx};
  const shown = (gore, vfx) => {
    meta.set.gore = gore;
    meta.set.vfx = vfx;
    note.hidden = null;
    renderTitle();
    return note.hidden === false;
  };
  G = null;
  ok(set.gore === 'on' && shown(set.gore, set.vfx), '처음 온 사람에게 보이지 않음');
  for (const [g, v, want] of [
    ['on', 'on', true],
    ['max', 'on', true],
    ['on', 'soft', true],
    ['off', 'on', false],
    ['max', 'off', false],
    ['on', 'off', false]
  ])
    ok(shown(g, v) === want, `시체와 핏자국 ${g} · 분위기 효과 ${v}: 안내가 ${want ? '보이지 않음' : '남음'}`);
  // 3. 설정 창에서 바꾸고 돌아오면 바로 맞춰진다
  meta.set.vfx = 'on';
  meta.set.gore = 'on';
  openSettings('title');
  if (typeof $('#setGore').onchange !== 'function') fails.push('설정 칸이 없음');
  else {
    $('#setGore').onchange({target: {value: 'off'}});
    $('#setBack').onclick();
    ok(note.hidden === true, '설정에서 끄고 돌아왔는데 안내가 남음');
    openSettings('title');
    $('#setGore').onchange({target: {value: 'on'}});
    $('#setBack').onclick();
    ok(note.hidden === false, '다시 켜고 돌아왔는데 안내가 없음');
  }
  Object.assign(meta.set, set);
  if (fails.length) {
    console.log('FAIL gore_note\n  ' + [...new Set(fails)].join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS gore_note');
}
