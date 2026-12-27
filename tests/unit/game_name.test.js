// v23.14 게임 이름 「조선 진혼록」 · 책과 메뉴 「진혼록」. 옛 이름이 화면에 남지 않고, 옛 저장은 그대로 이어진다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const fs = require('fs'),
    read = f => fs.readFileSync(f, 'utf8');
  // 1. 배포물 어디에도 옛 이름이 없다(자매 게임 「어둠 퇴마록」을 가리키는 주석은 다른 게임의 이름이라 뺀다)
  for (const f of ['index.html', 'manifest.webmanifest', 'sw.js']) {
    const left = read(f)
      .replace(/어둠 퇴마록/g, '')
      .match(/.{0,20}(퇴마록|退魔錄|退魔录|Night Survivors).{0,20}/g);
    ok(!left, `${f}: 옛 이름 ${left ? left.length + '곳 — ' + left[0] : ''}`);
    if (f !== 'index.html') continue;
    ok(!/镇魂/.test(read(f)), '간체에서 피하기로 한 「镇魂」');
    ok(!/조선진혼록/.test(read(f)), '붙여 쓴 이름');
  }
  for (const f of ['README.md', 'docs/assets/index.html', 'docs/assets/assets.js', 'docs/assets/assets.json'])
    ok(!/퇴마록|退魔錄|退魔录/.test(read(f).replace(/어둠 퇴마록/g, '')), `${f}: 옛 이름`);
  // 2. 이름이 보이는 자리
  const html0 = read('index.html');
  ok(html0.includes('<title>조선 진혼록</title>'), '브라우저 탭');
  ok(/apple-mobile-web-app-title" content="조선 진혼록"/.test(html0), '아이폰 홈 화면 이름');
  // 중국어는 띄어 쓰지 않으므로 칸은 한국어 화면에만 있다
  ok(/<h1>조선<span class="l-ko"> <\/span><em>진혼<\/em>록<\/h1>/.test(html0), '시작 화면 제목');
  ok(html0.includes('朝鮮鎭魂錄'), '한자 부제');
  ok(/Joseon Requiem/i.test(html0), '간체 화면의 영문 부제');
  const mf = JSON.parse(read('manifest.webmanifest'));
  ok(mf.name === '조선 진혼록' && mf.short_name === '조선 진혼록', '홈 화면 앱 이름');
  ok(TITLE_KO === '조선 진혼록' && I18N.zh[TITLE_KO] === '朝鲜安魂录', '간체 이름 ' + I18N.zh[TITLE_KO]);
  ok(I18N.zh['진혼록'] === '安魂录', '간체 책 이름');
  ok(ACT_STORY['1s'].includes('『진혼록』'), '이야기 속 책 이름');
  // 3. 진행이 이어진다: 저장 칸의 이름은 그대로, 옛 이름으로 받은 파일도 읽는다
  ok(SAVE_KEY === 'joseon-toema-v1' && FULL_KEY === 'joseon-toema-full', '저장 칸 이름이 바뀜');
  ok(saveFileRead('조선퇴마록 저장\n' + saveCode()) !== null, '옛 저장 파일을 못 읽음');
  if (fails.length) {
    console.log('FAIL game_name\n  ' + fails.join('\n  '));
    process.exitCode = 1;
  } else console.log('PASS game_name');
}
