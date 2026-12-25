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
  ok(/밟고 지나/.test(t) && /때리거나 맞지 않/.test(t), '막히지 않고 싸우지 않는다는 말: ' + t);
  ok(/길을 막는다/.test(t) && /담과 기둥/.test(t), '토막은 길을 막는다는 말: ' + t);
  ok(/「시체와 핏자국」을 끄면/.test(t), '끄는 법: ' + t);
  ok(/<img[^>]+src="data:/.test(page('on')), '그림이 없음');
  ok(page('off') && !/<img[^>]+src=""/.test(page('off')), '끈 사람의 도움말에도 줄이 있음');
  meta.set.gore = 'on';
  console.log(fails.length ? 'FAIL ' + fails.length + ' | ' + fails.join(' | ') : 'PASS scene_note');
  if (fails.length) process.exitCode = 1;
}
