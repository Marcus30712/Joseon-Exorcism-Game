// v23.19.1 두고 쓰는 그림은 모두 keepCanvas로: 그래픽 장치가 다시 시작돼도 사본으로 되살린다(실제로 죽여 보는 것은 tests/browser/gpu_reset.py)
{
  const fails = [],
    fs = require('fs'),
    path = require('path'),
    dir = path.join(__dirname, 'src/js'),
    // 매 장면 새로 그리거나 잠깐 쓰는 넷만 날것으로 만든다
    RAW = {'00_boot_i18n.js': 2, '12j_title_night.js': 1, '13j_hit_feel.js': 1};
  const src = fs.existsSync(dir) ? dir : path.join(process.cwd(), 'src/js');
  for (const f of fs.readdirSync(src).filter(f => f.endsWith('.js'))) {
    const n = (fs.readFileSync(path.join(src, f), 'utf8').match(/createElement\('canvas'\)/g) || []).length;
    if (n !== (RAW[f] || 0)) fails.push(f + ' 날 캔버스 ' + n + ' → keepCanvas()로');
  }
  if (typeof keepCanvas !== 'function' || typeof gfxLost !== 'function') fails.push('keepCanvas가 없음');
  else if (gfxLost()) fails.push('크롬이 아닌 곳에서 싸움이 멈춤');
  console.log(fails.length ? 'FAIL gpu_keep | ' + fails.join(' | ') : 'PASS gpu_keep');
  if (fails.length) process.exitCode = 1;
}
