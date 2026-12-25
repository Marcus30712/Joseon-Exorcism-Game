// v23.4.1 「복사」 단추 둘(오류 기록 · 저장 코드): 클립보드가 되는 브라우저, 거절하는 브라우저, 아예 없는 브라우저(다른 앱 안에서 연 창)에서 모두
// 정말 복사되거나, 안 되면 글을 골라 두고 무엇을 할지 알려 준다. 어느 쪽이든 오류가 나지 않는다
{
  const fails = [],
    ok = (c, m) => c || fails.push(m),
    HINT = '글상자를 길게 눌러 복사하세요',
    clip0 = navigator.clipboard;
  let sel = null, // 골라 둔 글상자
    got = null; // 정말 복사된 글
  const WAYS = [
    ['되는 브라우저', t => ((got = t), Promise.resolve()), false, true],
    ['거절 · 예전 방식은 됨', () => Promise.reject(new Error('NotAllowedError')), true, true],
    ['거절 · 예전 방식도 안 됨', () => Promise.reject(new Error('NotAllowedError')), false, false],
    ['부르자마자 오류', () => { throw new Error('SecurityError'); }, false, false],
    ['없음 · 예전 방식은 됨', null, true, true],
    ['없음 · 예전 방식도 안 됨', null, false, false],
    ['없음 · 예전 방식이 오류', null, 'throw', false]
  ];
  (async () => {
    meta.coins = 77;
    diagNote('시험', '복사 시험용 기록');
    for (const [btn, box, note, good] of [
      ['#diagCopy', '#diagText', '#diagN', '복사했습니다'],
      ['#saveCodeCopy', '#saveCodeText', '#saveCodeN', '복사했습니다. 메모 앱 같은 곳에 붙여 두세요']
    ])
      for (const [name, clip, old, done] of WAYS) {
        const tag = `${btn} ${name}`,
          a = $(box);
        openSettings('title');
        Object.assign(a, {focus() {}, select() { sel = a; }, setSelectionRange() { sel = a; }});
        navigator.clipboard = clip ? {writeText: clip} : undefined;
        document.execCommand = c => {
          if (old === 'throw') throw new Error('execCommand');
          if (old && c === 'copy' && sel) got = sel.value;
          return old;
        };
        sel = got = null;
        $(note).textContent = '';
        let err = null;
        try {
          $(btn).onclick();
          for (let i = 0; i < 6; i++) await null;
        } catch (e) {
          err = e;
        }
        ok(!err, `${tag}: 오류 ${err && err.message}`);
        ok($(note).textContent === (done ? good : HINT), `${tag}: 안내 「${$(note).textContent}」`);
        if (done) ok(got && got === a.value, `${tag}: 글이 복사되지 않음 ${String(got).slice(0, 30)}`);
        else ok(sel === a, `${tag}: 글상자가 골라져 있지 않음`);
      }
    navigator.clipboard = clip0;
    diagClear();
    if (fails.length) {
      console.log('FAIL copy_text (' + fails.length + ')\n  ' + fails.join('\n  '));
      process.exitCode = 1;
    } else console.log('PASS copy_text (단추 둘 × 브라우저 ' + WAYS.length + ')');
  })();
}
