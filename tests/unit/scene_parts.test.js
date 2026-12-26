// v23.8 막마다의 장면에 쓰는 그림 부품: 모두 있고, 비지 않고, 틀을 넘지 않고, 난수를 쓰지 않는다
// 설계: docs/superpowers/specs/2026-12-25-battle-traces-design.md §2·5
{
  const fails = [];
  const ok = (c, m) => {
    if (!c) fails.push(m);
  };
  const POSES = ['back', 'face', 'chima', 'side', 'crawl', 'sit'];
  /* 이름: [가로, 세로, 그리기, 적어도 찍히는 칸(없으면 20)] */
  const P = {
    // 사람과 쓰개, 짐
    mat: [28, 11, g => g.mat(1, 1), 120],
    gasa: [27, 10, g => g.gasa(1, 1), 100],
    beads: [12, 9, g => g.beads(5, 3), 10],
    bones: [28, 11, g => g.bones(1, 1), 50],
    skull: [8, 8, g => g.skull(1, 1)],
    paeraengi: [15, 8, g => g.paeraengi(1, 1)],
    satgat: [19, 10, g => g.satgat(1, 1), 50],
    jeonrip: [13, 8, g => g.jeonrip(1, 2)],
    bundle: [15, 12, g => g.bundle(1, 3), 50],
    jige: [32, 22, g => g.jige(2, 3), 80],
    jigeUp: [24, 30, g => g.jigeUp(2, 2), 60],
    logs: [34, 20, g => g.logs(1, 3, 6), 60],
    jar: [16, 16, g => g.jar(2, 2, 5), 60],
    'jar 깨진': [26, 22, g => g.jar(8, 3, 5, true), 60],
    coins: [22, 10, g => g.coins(1, 1, 8), 8],
    crate: [18, 12, g => g.crate(1, 1, 16, 10), 150],
    letter: [11, 7, g => g.letter(0, 0)],
    book: [13, 9, g => g.book(1, 1), 40],
    soban: [20, 12, g => g.soban(1, 1), 50],
    sword: [20, 10, g => g.sword(1, 1)],
    axe: [16, 10, g => g.axe(1, 1)],
    spear: [38, 10, g => g.spear(2, 7, 28, 3)],
    arrow: [12, 12, g => g.arrow(3, 10), 6],
    shield: [16, 26, g => g.shield(1, 1), 120],
    scale: [30, 16, g => g.scale(1, 1), 40],
    cauldron: [26, 18, g => g.cauldron(2, 2), 80],
    'cauldron 엎어진': [40, 22, g => g.cauldron(2, 2, true), 120],
    campfire: [26, 16, g => g.campfire(2, 2), 60],
    // 짐승
    ox: [60, 28, g => g.ox(4, 1), 350],
    pony: [62, 28, g => g.pony(5, 1, '#6a4a34', '#5a5a72'), 300],
    roe: [44, 22, g => g.roe(4, 2), 150],
    'roe 뿔': [48, 28, g => g.roe(9, 7, '#6e5644', true, true), 150],
    dog: [28, 14, g => g.dog(1, 1), 100],
    pig: [30, 16, g => g.pig(1, 1), 130],
    hen: [18, 14, g => g.hen(2, 2), 40],
    pheasant: [28, 14, g => g.pheasant(1, 1), 60],
    heron: [30, 16, g => g.heron(1, 1), 60],
    bird: [13, 9, g => g.bird(1, 1), 30],
    fish: [11, 6, g => g.fish(1, 1)],
    gash: [36, 20, g => g.gash(16, 7, 5, 3), 30],
    // 집과 부서진 것
    beam: [40, 14, g => g.beam(2, 9, 36, 3), 60],
    post: [6, 28, g => g.post(1, 2, 24), 60],
    thatch: [54, 26, g => g.thatch(2, 2, 50, 18), 400],
    mud: [34, 22, g => g.mud(2, 2, 30, 18), 300],
    stone: [36, 20, g => g.stone(2, 2, 32, 16), 300],
    door: [18, 20, g => g.door(1, 1, 12, 16, 0.2), 150],
    logwall: [64, 24, g => g.logwall(2, 2, 58, 5), 400],
    hut: [48, 34, g => g.hut(2, 2, 44, 28), 500],
    maru: [46, 22, g => g.maru(2, 2, 40, 12), 250],
    yongsu: [12, 34, g => g.yongsu(5, 2, 28), 40],
    coop: [28, 20, g => g.coop(2, 2, 24, 15), 120],
    snare: [20, 14, g => g.snare(2, 2), 20],
    rack: [60, 34, g => g.rack(2, 2, 54), 200],
    beacon: [40, 34, g => g.beacon(2, 2, 36, 28), 400],
    pagoda: [64, 32, g => g.pagoda(2, 2), 350],
    official: [52, 25, g => g.official(2, 2), 400],
    mound: [48, 30, g => g.mound(24, 14, 20, 11), 350],
    rail: [66, 24, g => g.rail(2, 2, 4), 200],
    sled: [58, 24, g => g.sled(2, 2), 120],
    palisade: [40, 28, g => g.palisade(2, 4, 7), 120],
    bell: [34, 26, g => g.bell(5, 1), 250],
    drum: [22, 17, g => g.drum(1, 1), 150],
    cannon: [38, 30, g => g.cannon(1, 2), 150],
    boat: [62, 22, g => g.boat(2, 2, 58, 17, '#5e4630', true), 500],
    gama: [58, 30, g => g.gama(10, 4), 350],
    sangyeo: [84, 46, g => g.sangyeo(12, 4), 700],
    manjang: [22, 38, g => g.manjang(2, 4), 80],
    chorong: [18, 12, g => g.chorong(2, 1), 40],
    flag: [38, 18, g => g.flag(6, 4, 22, 9, '#3a4a72'), 80],
    // 땅과 풀, 눈
    blood: [40, 18, g => g.blood(20, 9, 12, 5, 2, 8), 80],
    drag: [44, 14, g => g.drag(3, 8, 40, 5, 4, 4), 40],
    bamboo: [50, 24, g => g.bamboo(3, 20, 44, 5), 60],
    leaves: [40, 24, g => g.leaves(20, 12, 20, 16), 40],
    reeds: [24, 26, g => g.reeds(2, 24, 6, 18), 40],
    jijeon: [40, 22, g => g.jijeon(20, 11, 12, 16), 30],
    ginseng: [14, 8, g => g.ginseng(1, 1)],
    snow: [30, 14, g => g.snow(15, 7, 12, 4), 60],
    ice: [54, 36, g => g.ice(1, 1, 52, 30), 700],
    tint: [30, 16, g => g.crate(1, 1, 20, 10).tint(1, 1, 20, 10, '#5f7e9c', 0.5), 150]
  };
  const none = [...new Set(Object.keys(P).map(k => k.split(' ')[0]))].filter(
    k => typeof TrG.prototype[k] !== 'function'
  );
  if (typeof TrG.prototype.man !== 'function') none.push('man');
  ok(!none.length, '부품 없음: ' + none.join(' · '));
  if (!none.length) {
    const d0 = PX.prototype.d,
      r0 = RNG;
    let out = 0,
      used = 0;
    PX.prototype.d = function (x, y, c) {
      const X = Math.round(x),
        Y = Math.round(y);
      if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) out++;
      return d0.call(this, x, y, c);
    };
    RNG = () => (used++, r0());
    const count = g => ['u', 'o', 'v'].reduce((s, k) => s + g[k].m.filter(Boolean).length, 0),
      run = (name, w, h, f, min = 20) => {
        out = 0;
        const g = new TrG(w, h),
          back = f(g);
        ok(back === g, name + ' 이어 부를 수 없음');
        ok(count(g) >= min, name + ' 찍힌 칸 ' + count(g) + ' < ' + min);
        ok(!out, name + ' 틀 밖에 ' + out + '칸');
        ok(
          ['u', 'o', 'v'].every(k => g[k].m.every(c => !c || /^#[0-9a-f]{6}$/.test(c))),
          name + ' 알 수 없는 색'
        );
        return g;
      };
    for (const k in P) run(k, ...P[k]);
    /* 사람 여섯 자세. 옷과 살의 색만 쓰고 피는 장면이 따로 깐다 */
    const red = c => {
      const [r, g, b1] = pxHex(c);
      return r > 60 && g < r * 0.45 && b1 < r * 0.5;
    };
    for (const pose of POSES)
      for (const flip of [false, true]) {
        const g = run('man ' + pose, 32, 19, q => q.man(pose, 2, 1, {c: '#8a8a7a', t: '#6a6a5a'}, flip), 80);
        ok(!['u', 'o', 'v'].some(k => g[k].m.some(c => c && red(c))), 'man ' + pose + '의 색에 피가 섞임');
      }
    /* 뒤집으면 좌우만 바뀐다 */
    {
      const a = new TrG(30, 19),
        c = new TrG(30, 19);
      a.man('back', 0, 0, {});
      c.man('back', 0, 0, {}, true);
      ok(a.o.m.filter(Boolean).length === c.o.m.filter(Boolean).length && a.o.m.join() !== c.o.m.join(), '뒤집은 사람');
    }
    PX.prototype.d = d0;
    RNG = r0;
    ok(!used, '그리며 쓴 난수 ' + used);
  }
  console.log(
    fails.length
      ? 'FAIL | ' + fails.slice(0, 14).join(' | ') + (fails.length > 14 ? ' | … ' + fails.length + '개' : '')
      : 'PASS scene_parts'
  );
  if (fails.length) process.exitCode = 1;
}
