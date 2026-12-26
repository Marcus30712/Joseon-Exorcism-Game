// v23.8 도움말: 길가의 장면과 새·짐승은 보이기만 하는 그림이고, 홀로 선 토막은 길을 막는다. 끌 수 있다
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const page = gore => {
    meta.set.gore = gore;
    openHelp('title');
    helpTab = 'basic';
    renderHelp();
    const h = $('#helpBody').innerHTML,
      i = h.indexOf('무너진 집');
    show(null);
    return i < 0
      ? ''
      : h.slice(Math.max(0, h.lastIndexOf('hrow', i) - 20), h.indexOf('hrow', i) < 0 ? i + 500 : h.indexOf('hrow', i));
  };
  const t = page('on').replace(/<[^>]+>/g, '');
  ok(/쓰러진 사람/.test(t) && /까마귀/.test(t) && /그 막에서 있었던 일/.test(t), '장면이 무엇인지: ' + t);
  ok(/밟고 지나/.test(t) && /때릴 수도 맞을 수도 없/.test(t), '막히지 않고 싸우지 않는다는 말: ' + t);
  ok(/「시체와 핏자국」을 끄면 사라진다/.test(t), '끄는 법: ' + t);
  /* 토막은 끄면 사라지는 것이 아니라 나무와 바위로 돌아가고, 그때도 길을 막는다 */
  ok(/담과 기둥은[^.]*길을 막[^.]*끄면[^.]*나무와 바위로/.test(t), '토막은 꺼도 길을 막는다는 말: ' + t);
  ok(t.indexOf('사라진다') < t.indexOf('담과 기둥'), '「사라진다」가 토막까지 가리킴: ' + t);
  {
    /* 도움말 그림: 까마귀의 두 발 가운데 하나는 담에 닿는다 */
    const cv = TrG.prototype.canvas,
      hit = [];
    TrG.prototype.canvas = function (...a) {
      if (this.w === 26 && this.h === 22) {
        const m = this.o.m,
          legs = m.map((c, j) => (c === SC_CROW.y ? j : -1)).filter(j => j >= 0),
          low = Math.max(...legs.map(j => (j / 26) | 0));
        hit.push(legs.filter(j => ((j / 26) | 0) === low && m[j + 26]).length);
      }
      return cv.apply(this, a);
    };
    HELPIMG.ok = false; // 앞에서 만들어 둔 그림을 버리고 다시
    helpImgs();
    TrG.prototype.canvas = cv;
    ok(hit.length === 1 && hit[0] >= 1, '도움말 그림의 까마귀가 떠 있음 ' + hit);
  }
  ok(/<img[^>]+src="data:/.test(page('on')), '그림이 없음');
  ok(page('off') && !/<img[^>]+src=""/.test(page('off')), '끈 사람의 도움말에도 줄이 있음');
  meta.set.gore = 'on';
  console.log(fails.length ? 'FAIL ' + fails.length + ' | ' + fails.join(' | ') : 'PASS scene_note');
  if (fails.length) process.exitCode = 1;
}
