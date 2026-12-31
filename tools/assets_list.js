/* 에셋 도감 v20.8 · 그릴 목록과 그리는 법 (게임 페이지 위에 얹어 실행 — 게임 코드는 건드리지 않음)
   assetList()      → [{kind, id, name, readme, scale, draw}]  draw.t: 'spr'(도트) | 'url'(게임이 이미 그린 그림 주소: 아이콘·휘장) | 'seal'(도장 글자, 도움말 hseal과 같은 그림) | 'ground'(막 바닥) | 'scene'(장면과 토막) | 'title'(시작 화면의 풍경과 단추 그림)
   assetCanvas(a, refined) → 캔버스('url'만 null — assetURL로) · refined: 그림 다듬기 켬(variants의 ref), 끔(raw)
   쓰는 게임 함수·표: charSpr·variants(raw/ref)·ESPR·PSPR·GNPC·SKY·ICS·ICON·taskBadge·shieldSpr·PROP·CHARS·EN·WD·PD·TASKS·BLESS·CALL·DUO·duoG·SEALS·TEMPER·VARIANTS·PATHS·GIFTS·DKB·KS·NPCS·ULT·ANOM·GRADES·STAGES */
const ASSET_KINDS = [
  // [종류, 이름, README 접두, 기본 배율]
  ['char', '퇴마사·전직', 'char', 4],
  ['enemy', '요괴', 'e', 3],
  ['form', '막 보스의 모습', 'e', 2],
  ['npc', '본부 사람', 'npc', 2], // v23.12 새 그림이 세 배쯤 커서 ×3 → ×2
  ['wander', '길에서 만나는 이', null, 2],
  ['sky', '하늘 손님', 'sky', 2],
  ['pet', '펫', 'pet', 3],
  ['ally', '기술로 부르는 이', 'ally', 2], // v23.12
  ['weapon', '무기·진화·합공', 'w', 1],
  ['skill', '직업 기술', 's', 1],
  ['passive', '보패', 'p', 1],
  ['item', '줍는 것', 'i', 1],
  ['shield', '방패 단계', null, 4],
  ['task', '과업 휘장', 'task', 1],
  ['prop', '설화 흔적', 'tale', 3],
  ['seal', '인장', 'seal', 1],
  ['temper', '담금질', 'tm', 1],
  ['variant', '변종', 'var', 1],
  ['bless', '신령 축복', 'b', 1],
  ['call', '신내림', 'c', 1],
  ['duo', '쌍신 축복', 'd', 1],
  ['path', '갈림길', 'path', 1],
  ['gift', '넋의 선물', 'gift', 1],
  ['dkb', '도깨비의 짐', 'dkb', 1],
  ['ks', '정표', 'ks', 1],
  ['ult', '궁극 오의', 'u', 1],
  ['anom', '이상한 것', 'anom', 1],
  ['grade', '요괴 등급', 'grade', 1],
  ['ground', '막 바닥', null, 2],
  ['scene', '막마다의 장면', null, 2], // v23.8
  ['ruin', '무너진 토막', null, 3],
  ['title', '시작 화면', null, 1], // v23.9
  ['prep', '출정 준비', null, 1], // v23.10
  ['story', '막 앞뒤의 이야기', null, 2] // v23.13
];
/* v23.9 시작 화면의 그림. 단추 그림의 이름표는 MENU_ART의 열쇠 */
const TITLE_NAMES = {
  night: '한양의 밤(휴대폰)', wide: '한양의 밤(넓은 화면)', moon: '보름달과 방아 찧는 토끼', lamp: '청사초롱',
  hub: '본부: 초롱을 건 대문', book: '진혼록: 실로 꿰맨 옛 책', arch: '기록관: 책가도의 서가', dojo: '수련 도장: 활 과녁', home: '도움말의 기와집'
};
/* v23.10 출정 준비의 칸 그림. 이름표는 PREP_ART의 열쇠 */
const PREP_NAMES = {
  mode: '출정 방식: 영기(令旗)', tale: '설화: 두루마리', diff: '난이도: 도깨비 얼굴 기와', curse: '액운 단계: 액막이 방패연', ks: '정표: 노리개', pae: '점괘 패: 산통', hyung: '흉괘: 달을 등진 까마귀'
};
/* v23.13 막 이야기의 삽화. 막 앞뒤가 아닌 넷의 이름과 나오는 곳 */
const STORY_NAMES = {
  end: ['결말: 책 속으로 돌아가는 그림자', '제10막 뒤의 결말 네 쪽과 맺음말'],
  north: ['2부 결말: 잠든 촉음', '제15막 뒤의 결말 세 쪽'],
  dispatch: ['전갈: 말을 달려온 판의금부사', '제10막 뒤의 전갈 세 쪽'],
  kids: ['견습: 길 어귀의 두 아이', '북으로 떠나는 새벽의 두 쪽']
};
/* v23.8 장면과 토막의 이름. 게임 화면에는 나오지 않아 표(SC_SCENE · SC_RUIN)에는 주석으로만 있다 */
const SCENE_NAMES = {
  stall: '주저앉은 가게', crawl1: '기어간 포졸', ox1: '소달구지와 누렁소', mat1: '거적과 초롱', soup1: '엎어진 국밥솥', coop1: '닭장과 떠돌이 개', bamboo: '돌아오지 못한 길손', crawl2: '약초꾼',
  roe2: '뜯긴 노루', cut2: '베다 만 대나무', hut2: '불 꺼진 움막', snare2: '꿩과 덫', palanquin: '뒤집힌 가마', crawl3: '보부상', pony3: '조랑말', gone3: '범에게 물려 간 자리',
  cabin3: '무너진 산막과 나무꾼', stag3: '사슴', ferry: '구멍 난 나룻배', crawl4: '그물에 걸린 어부', ox4: '물가의 황소', fish4: '쏟아진 생선 궤짝', maru4: '나루 주막 평상', heron4: '물새',
  temple: '내려앉은 법당', crawl5: '물동이 지던 사람', bone5: '길손의 뼈와 갓', roof5: '무너진 기와', tower5: '쓰러진 석탑과 까마귀 떼', roe5: '노루', plague: '거적이 늘어선 마당',
  crawl6: '약사발 놓친 사람', pig6: '돼지', pit6: '파다 만 구덩이', burnt6: '불탄 초가와 굴뚝', jige6: '거적 실은 지게', snowhut: '눈에 깔린 귀틀집', crawl7: '사냥꾼', stag7: '뿔 사슴',
  sled7: '짐 썰매와 장작', frozen7: '얼어붙은 길손', buried7: '눈에 묻힌 산막', wreck: '파도에 올라온 돛배', crawl8: '미역 따던 사람', whale8: '고래 뼈', gull8: '바닷새', rack8: '무너진 덕장',
  beacon8: '봉수대와 봉수꾼', bier: '주저앉은 상여', grave9: '파헤쳐진 봉분', bone9: '해골과 지전', shoes9: '흩어진 짚신과 베옷', official9: '쓰러진 문인석', fox9: '무덤을 파는 여우',
  royal: '엎어진 어가', crawl10: '소반 나르던 이', guard10: '호위 군사와 환도', horse10: '검은 말', rail10: '부서진 월대 난간', flags10: '찢긴 의장 깃발', relay: '파발이 끊긴 역',
  crawl11: '보따리 진 사람', pony11: '파발마', mat11: '거적 두 장', cart11: '부서진 수레', tavern11: '길가 주막', pavilion: '불탄 정자', crawl12: '나루 군사', ox12: '소',
  boat12: '깨진 나룻배', stakes12: '뽑힌 목책', net12: '그물과 물고기', ginseng: '털린 인삼 곳간', crawl13: '갓 쓴 장사꾼', dog13: '개', hens13: '닭', wall13: '무너진 기와 담',
  scale13: '깨진 저울과 장부', rampart: '터진 성벽', crawl14: '깃발 든 군사', horse14: '군마', mat14: '거적 두 장', shield14: '부서진 방패와 화살', camp14: '꺼진 화톳불과 솥',
  icepost: '얼음에 갇힌 파수막', crawl15: '파수꾼', stag15: '사슴', ice15: '얼음 속에 갇힌 사람', sled15: '짐 썰매', beacon15: '꺼진 봉수대', awning: '부러진 장대와 찢긴 차일',
  jars: '깨진 장독', mudfence: '무너진 흙담', stubs: '부러진 대나무', cairn: '서낭당 돌무더기와 오색천', culms: '베어 묶은 대나무 단', clawstump: '발톱 자국이 난 그루터기',
  deadtree: '벼락 맞은 나무', hutpost: '주저앉은 산막 기둥', mooring: '배를 매던 말뚝', pots: '물동이와 생선', prow: '뱃머리', lampstub: '석등 밑동', budo: '금 간 부도',
  pagoda: '무너진 돌탑', chimney: '불탄 집의 굴뚝', well6: '뚜껑이 벗겨진 우물', mudwall: '부적이 붙은 흙벽', snowstump: '눈을 인 그루터기', brokenpine: '부러진 소나무',
  woodpile: '눈 덮인 장작더미', anchor: '나무 닻', rack: '생선 말리던 덕', hullribs: '부서진 배의 늑골', statue9: '목이 기운 문인석', brokenstele: '부러진 비석', post9: '넘어진 망주석',
  censer: '다리 부러진 향로', rankstone: '품계석과 깨진 드므', railing: '월대 난간', jangseung: '갈라진 장승', strawstack: '헤쳐진 볏짚가리', cartbed: '부서진 달구지', oars: '꽂아 둔 노',
  prow12: '부서진 뱃머리', stakes: '목책 토막', millstone: '깨진 맷돌', gatepost: '대문 기둥과 문짝', tilewall: '기와 담', spears14: '엇갈려 세운 창', shields: '깨진 방패',
  merlon: '성가퀴', icecrack: '솟은 얼음', icelog: '얼음에 박힌 통나무', beacon: '꺼진 봉수대'
};
const ASSET_KIND = Object.fromEntries(ASSET_KINDS.map(([k, n, p, s]) => [k, {n, p, s}]));
function assetList() {
  const L = [],
    add = (kind, id, name, draw, extra) => {
      const K = ASSET_KIND[kind];
      L.push({kind, id: String(id), name: String(name || id), readme: K.p ? `${K.p}_${id}` : null, scale: K.s, draw, ...(extra || {})});
    },
    seal = (g, bg, color) => ({t: 'seal', g, bg, color: color || null}); // 밝은 바탕의 기술·신령은 게임처럼 먹색(inkOf, v23.20). 글자 크기는 assetSeal이 정함(한 글자 18px · 두 글자 11px, hseal·taskBadge와 같음)
  // 퇴마사: 기본 차림(char_<cid> ×4, charS_<cid> ×2) + 갈래마다 차수 차림(char_<cid>_<갈래><차수>: 갈래 0의 1~6차 → 01~06, 갈래 1 → 11~16)
  for (const cid in CHARS) {
    const C = CHARS[cid];
    add('char', cid, C.name, {t: 'spr', look: [cid]}, {used: C.name, refine: true, also: [`charS_${cid}`]});
    C.branches.forEach((B, bi) =>
      B.tiers.forEach((T, ti) => {
        const id = `${cid}_${bi}${ti + 1}`;
        add('char', id, T.name, {t: 'spr', look: [cid, bi, ti]}, {used: `${C.name} · ${B.name} ${ti + 1}차`, refine: true, scale: 2}); // README 규칙: 전직 차림 ×2(v23.0 새 그림이 26×28칸, 그 전에는 12×13칸을 ×3)
      })
    );
  }
  for (const id in EN) {
    const e = EN[id],
      big = bigBoss(id) || newElite(id) || newMob(id); // v23.2 새로 그린 막 보스: 세 모습, v23.5 중간 보스: 두 모습, 엘리트, v23.11 졸개. 큰 그림이라 ×2(졸개도 ×2라야 도감에서 엘리트보다 작다)
    add('enemy', id, e.n, {t: 'spr', en: id}, {refine: true, used: e.st ? `제${e.st}막` : e.tale ? '설화' : '', ...(big ? {scale: 2} : {})});
    if (bigBoss(id))
      formsOf(BOSS[id]).forEach(([, F], i) =>
        add('form', `${id}_${i + 2}`, F.n, {t: 'spr', en: id, form: i + 1}, {refine: true, used: `제${e.st}막 · ${e.n} ${i ? '세' : '두'} 번째 모습`})
      );
  }
  // v23.12 조력자는 모두 게임의 allyPic으로 그린다(draw.ally = ALLY_ART의 이름표)
  const ally = (kind, id, name, key, x) => add(kind, id, name, {t: 'spr', ally: key}, {refine: true, ...x});
  for (const id in NPCS) ally('npc', id, NPCS[id].n, id === 'dokkaebi' ? 'dokkaebiG' : id, {used: NPCS[id].role || ''});
  ally('npc', 'pangeumbu', '판의금부사', 'pangeumbu', {used: '2부의 전갈', since: 'v22.0'});
  // 장소 안내인(06_run.js GUIDE의 설명: 성황당 = 당 지기 할머니, 괴이 = 포도청 포졸, 샛길 = 길잡이 도깨비)
  const GUIDE_N = {halmi: '당 지기 할머니', pojol: '포도청 포졸', dokkaebi: '길잡이 도깨비'};
  for (const id in GNPC) ally('wander', id, GUIDE_N[id] || id, id === 'dokkaebi' ? 'dokkaebiG' : id, {used: '장소 안내인'});
  for (const id in SKY) ally('sky', id, SKY[id].n, id);
  // 펫은 레벨 1·4·6·8에 모습이 자란다. 레벨 4의 모습이 고르는 창의 그림이라 이름표가 짧다
  const GROW_N = {
    tiger: ['새끼 범', '범', '산군', '백호'],
    bear: ['새끼 곰', '반달곰', '큰 반달곰', '달을 진 곰'],
    falcon: ['초지니', '재지니', '삼지니', '천리 해동청']
  };
  for (const id in PSPR)
    [1, 4, 6, 8].forEach((lv, i) => ally('pet', lv === 4 ? id : `${id}_${lv}`, GROW_N[id][i], id + (i + 1), {used: `${PETS[id].n} 레벨 ${lv}`, ...(lv === 4 ? {} : {since: 'v23.12'})}));
  const CALLED = {yeokjol: ['역졸', 'yeokjol'], navy: ['수군', 'sugun'], uibyeong: ['홍의 의병', 'uibyeong'], porter: ['객주 짐꾼', 'gaekju'], peddler: ['보부상', 'tongmun'], cart: ['장돌림 수레', 'jangdol']}; // 이름, 부르는 기술
  for (const k in CALLED) ally('ally', k, CALLED[k][0], k, {used: `기술 「${WD[CALLED[k][1]].name}」`, since: 'v23.12'});
  for (const id in WD) {
    const d = WD[id];
    if (d.type === 'c') add('skill', id, d.name, seal(d.g, d.col, inkOf(d.col)), {used: d.job ? (CHARS[d.job] || {}).name : ''});
    else if (ICON[id]) add('weapon', id, d.name, {t: 'url', icon: id}, {used: d.fuse ? '합공' : d.job ? (CHARS[d.job] || {}).name + ' 전용' : d.evoOf ? '진화' : '공용'});
  }
  for (const id in PD) if (ICON[id]) add('passive', id, PD[id].name || PD[id].n, {t: 'url', icon: id});
  for (const id of ['coin', 'chest', 'pouch', 'tteok']) if (ICS[id]) add('item', id, {coin: '엽전', chest: '보물 상자', pouch: '복주머니', tteok: '떡'}[id], {t: 'url', icon: id});
  for (let i = 0; i < 6; i++) add('shield', i + 1, i < 5 ? `방패 ${i + 1}단계` : '방패 진화', {t: 'spr', shield: i});
  for (const t of TASKS) add('task', t.id, t.name || t.n, {t: 'url', task: t.id});
  // 설화 흔적: 설화의 흔적 이름(TALES traceN) → 설화 규칙 이름(TALE_RULES) → 엔딩 그림(새벽) 순으로 게임에 있는 이름
  for (const id in PROP) {
    const T = Object.values(TALES).find(t => t.trace === id),
      nm = T ? T.traceN : TALE_RULES[id] ? TALE_RULES[id].n : id === 'dawn' ? '새벽' : id;
    add('prop', id, nm, {t: 'spr', prop: id}, {used: T ? T.n : TALE_RULES[id] ? '설화 규칙' : '설화 끝'});
  }
  for (const id in SEALS) add('seal', id, SEALS[id].n, seal(SEALS[id].g, '#7a2018'));
  for (const id in TEMPER) add('temper', id, TEMPER[id].n, seal(TEMPER[id].g, '#9a4a10'));
  for (const id in VARIANTS) add('variant', id, VARIANTS[id].n, seal(VARIANTS[id].n[0], '#2a2228', VARIANTS[id].col));
  for (const id in BLESS) add('bless', id, BLESS[id].n, seal(BLESS[id].g, BLESS[id].col, inkOf(BLESS[id].col)));
  for (const id in CALL) add('call', id, CALL[id].n, id === 'none' ? seal(CALL[id].g, '#4a3a30') : seal(CALL[id].g, BLESS[id].col, inkOf(BLESS[id].col)));
  for (const id in DUO) add('duo', id, DUO[id].n, seal(duoG(id), '#3a1a4a'));
  for (const id in PATHS) add('path', id, PATHS[id].n, seal(PATHS[id].g, '#2f6b5a'));
  for (const id in GIFTS) add('gift', id, GIFTS[id].n, seal(GIFTS[id].g, '#3a1a4a'));
  for (const id in DKB) add('dkb', id, DKB[id].n, seal(DKB[id].g, '#2a6a6a'));
  for (const id in KS) {
    const N = NPCS[KS[id].npc];
    add('ks', id, KS[id].n, seal(N ? N.g : '無', N ? N.col : '#4a3a30'), {used: N ? N.n : ''});
  }
  for (const id in ULT) add('ult', id, ULT[id].n, seal(ULT[id].g, '#7a2018'), {used: (CHARS[id] || {}).name || ''});
  for (const a of ANOM) add('anom', a.id, a.n, seal(a.g, '#3a1a4a'));
  for (const g of GRADES) add('grade', g.k, g.n + '급', seal(g.n, g.col));
  STAGES.forEach((S, i) => add('ground', i + 1, `제${i + 1}막 ${S.name || S.n || ''}`.trim(), {t: 'ground', st: i}, {used: `제${i + 1}막`}));
  for (const [kind, T] of [['scene', SC_SCENE], ['ruin', SC_RUIN]])
    T.forEach((L, si) => L.forEach((s, i) => add(kind, s.id, SCENE_NAMES[s.id], {t: 'scene', ruin: kind === 'ruin', si, i}, {used: `제${si + 1}막`, since: 'v23.8'})));
  for (const k of ['night', 'wide', 'moon', 'lamp', ...Object.keys(MENU_ART)]) add('title', k, TITLE_NAMES[k], {t: 'title', k}, {used: '시작 화면', since: 'v23.9'});
  for (const k in PREP_ART) add('prep', k, PREP_NAMES[k], {t: 'prep', k}, {used: '출정 준비', since: 'v23.10'});
  for (const id in STORY_PIC) {
    const S = STAGES[storyAct(id)], // 막 앞뒤가 아니면 없음
      [name, used] = STORY_NAMES[id] || [`${S.sub} ${id.endsWith('e') ? '평정 뒤' : '길을 나서며'}`, `${S.sub} ${S.name}`];
    add('story', id, name, {t: 'story', id}, {used, since: 'v23.13'});
  }
  return L;
}
/* 다듬기 끔(raw)·켬(ref)을 설정과 상관없이 직접 고름 */
function assetSpr(d) {
  if (d.look) {
    const [cid, bi, ti] = d.look,
      C = CHARS[cid];
    return charSpr(bi === undefined ? C.look : C.branches[bi].tiers[ti].look);
  }
  if (d.en) return d.form ? bossPic(d.en, d.form, 0) : ESPR[d.en];
  if (d.ally) return allyPic(d.ally, 0);
  return null;
}
function assetCanvas(a, refined) {
  const d = a.draw;
  if (d.t === 'seal') return assetSeal(d);
  if (d.shield !== undefined) return shieldSpr(d.shield + 1, d.shield === 5);
  if (d.prop) return PROP[d.prop];
  if (d.t === 'url') return null; // 그림 주소(assetURL)로
  if (d.t === 'ground') {
    // 막 바닥: 게임이 굽는 128px 바닥 조각(막별 무늬 포함) 네 장을 붙인 256px
    const c = document.createElement('canvas');
    c.width = c.height = VFX_CH * 2;
    const x = c.getContext('2d');
    for (let iy = 0; iy < 2; iy++) for (let ix = 0; ix < 2; ix++) x.drawImage(vfxChunk(d.st, ix, iy), ix * VFX_CH, iy * VFX_CH);
    return c;
  }
  if (d.t === 'scene') {
    // 그 막의 땅 색 위에 얹는다(숯처럼 어두운 것이 도감의 검은 바탕에 묻히지 않게)
    const s = (d.ruin ? SC_RUIN : SC_SCENE)[d.si][d.i],
      g = new TrG(s.w, s.h),
      c = document.createElement('canvas');
    c.width = s.w;
    c.height = s.h;
    const x = c.getContext('2d');
    s.f(g);
    x.fillStyle = STAGES[d.si].gr[1];
    x.fillRect(0, 0, s.w, s.h);
    x.drawImage(g.canvas(s.dim), 0, 0);
    return c;
  }
  if (d.t === 'prep') return ntPix(16, 16, PREP_ART[d.k]);
  if (d.t === 'story') return storyDraw(d.id).leaf(d.id.charCodeAt(0)); // 게임의 storyPic과 같은 그림(고른 퇴마사의 처음 차림)
  if (d.t === 'title') {
    if (MENU_ART[d.k]) return ntPix(16, 16, MENU_ART[d.k]);
    const [W, H] = d.k === 'wide' ? [427, 240] : [195, 332],
      c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    ntDraw(c.getContext('2d'), W, H, 3, {moon: ntMoon(W, H, 0, 0, 0), a: 1});
    return d.k === 'moon' ? ntMoonPic(20) : d.k === 'lamp' ? NT.lamp : c;
  }
  const s = assetSpr(d);
  if (!s) return null;
  return refined ? s.ref.n : s.raw.n;
}
/* 도장 글자: 게임 도움말의 hseal과 같은 그림(검은 테 · 금 테 · 바탕 · 굵은 글자) + 글자 색·두 글자 크기 */
function assetSeal(d) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d');
  x.fillStyle = '#0a080c';
  x.fillRect(0, 0, 32, 32);
  x.fillStyle = '#e0b048';
  x.fillRect(2, 2, 28, 28);
  x.fillStyle = d.bg;
  x.fillRect(4, 4, 24, 24);
  x.font = `bold ${String(d.g).length > 1 ? 11 : 18}px ` + FD();
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = d.color || '#fff6d0';
  x.fillText(d.g, 16, 17);
  return c;
}
function assetURL(a) {
  const d = a.draw;
  if (d.icon) return ICON[d.icon];
  if (d.task) return taskBadge(TASKS.find(t => t.id === d.task));
  return null;
}
/* 시험 하네스(엄격 모드 eval)에서도 보이게 */
Object.assign(globalThis, {ASSET_KINDS, ASSET_KIND, assetList, assetSpr, assetSeal, assetCanvas, assetURL});
