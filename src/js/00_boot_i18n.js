'use strict';
const $ = s => document.querySelector(s);
/* v20.1 씨앗 난수: 판의 일(요괴·드롭·선택지·피해)은 rand()·rnd(), 보이기만 하는 것(그리기·소리·잔상)은 vrand()·vrnd().
   newGame이 씨앗(G.seed)으로 판 난수를 새로 만든다. 같은 씨앗이면 그리기·기기 빠르기·절약 모드와 상관없이 같은 판.
   시험이 Math.random을 바꿔 두면 rand()도 그것을 따른다(옛 시험이 난수를 고정하던 방식 그대로). */
const NATIVE_RANDOM = Math.random;
function mulberry32(s) {
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let RNG = NATIVE_RANDOM;
const rand = () => (Math.random !== NATIVE_RANDOM ? Math.random() : RNG()),
  vrand = () => Math.random();
const TAU = Math.PI * 2,
  rnd = (a, b) => a + rand() * (b - a),
  vrnd = (a, b) => a + vrand() * (b - a),
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  R = Math.round;
const cvs = $('#game'),
  ctx = cvs.getContext('2d');
const buf = document.createElement('canvas'),
  b = buf.getContext('2d');
/* v23.19.1 두고 쓰는 그림(요괴·땅·빛·표)은 모두 keepCanvas로 만든다.
   크롬은 그래픽 장치가 다시 시작되면(드라이버 오류·절전·기억 부족) 캔버스의 그림을 말없이 지운다. 보통 메모리에 두라고 한 캔버스도 지워진다(크롬 159에서 확인).
   그래서 다 그린 뒤 점의 사본을 들고 있다가, 되살아났다는 신호(contextrestored)가 오면 그 자리에 다시 채운다.
   willReadFrequently는 사본을 뜰 때 그래픽 장치를 기다리지 않게 한다. 매 장면 새로 그리는 것(buf·cvs·밤 배경)과 잠깐 쓰는 것(feSnap)은 사본이 필요 없다.
   크롬 계열에서만 한다: 사파리(아이폰)와 파이어폭스에서는 이 증상을 확인하지 못했고 그리는 방식도 다르다 */
const KEEP = typeof navigator !== 'undefined' && !!navigator.userAgentData;
const keepCtx = c => c.getContext('2d', KEEP ? {willReadFrequently: true} : undefined); // 처음 부를 때의 뜻이 끝까지 간다
/* 지금 하던 일이 끝나면 c의 사본을 뜬다. 나중에 덧그린 그림은 다시 부른다 */
function keepPic(c) {
  if (!KEEP) return c;
  const x = keepCtx(c);
  if (!c.keepOn) {
    c.keepOn = true;
    c.addEventListener('contextrestored', () => c.kept && x.putImageData(c.kept, 0, 0));
  }
  queueMicrotask(() => {
    if (c.width && c.height && !x.isContextLost()) c.kept = x.getImageData(0, 0, c.width, c.height);
  });
  return c;
}
const keepCanvas = () => keepPic(document.createElement('canvas'));
const gfxLost = () => KEEP && (b.isContextLost() || ctx.isContextLost()); // 장치가 돌아올 때까지 싸움을 멈춘다(frame)
let S = 3,
  W = 320,
  H = 180,
  DPR = 1,
  vig = null;

/* ======================= 언어 (v18.0) =======================
   한국어 원문이 곧 열쇠다. _t('원문', {변수}) → 한국어면 원문, 간체면 I18N.zh[원문]에 변수를 끼워 넣는다.
   끼워 넣기 {name}, 한국어 조사 {name:을}·{name:으로}·{name:이}·{name:은}·{name:과}·{name:이라} (마지막 글자가 한글이 아니면 받침 없음).
   같은 원문이 뜻이 다를 때만 '원문|꼬리표'. 데이터 표는 applyLang()이 사전으로 덧씌운다. 설계: docs/specs/2026-10-24-다국어.md */
const I18N = {zh: {}};
let LANG = 'ko';
const LANG_ZH_PUBLIC = true;
let tMissed = false; // v18.1: 간체 사전이 다 채워져 시작 화면·설정에 언어 단추를 연다
const FD = () =>
  LANG === 'zh'
    ? '"Noto Serif SC","Noto Serif CJK SC","Songti SC","SimSun","Song Myung", serif'
    : '"Song Myung", serif'; // 캔버스 제목 글꼴(간체는 간체 글꼴 먼저)
const jongOf = w => {
  w = String(w);
  const c = w.charCodeAt(w.length - 1) - 0xac00;
  return c >= 0 && c < 11172 ? c % 28 : 0;
};
// prettier-ignore
const JOSA={'을':['을','를'],'를':['을','를'],'이':['이','가'],'가':['이','가'],'은':['은','는'],'는':['은','는'],'과':['과','와'],'와':['과','와'],'이라':['이라','라']}; //i18n-skip 조사 표(번역하지 않음)
function fillT(s, v, ko = true) {
  return s.replace(/\{(\w+)(?::(을|를|이라|이|가|은|는|과|와|으로|로))?\}/g, (m, k, j) => {
    if (!v || !(k in v)) return m;
    const x = String(v[k]);
    if (!j || !ko) return x; // 간체 문구에 {x:을}이 남아도 조사를 붙이지 않음
    const jg = jongOf(x);
    if (j === '으로' || j === '로') return x + (jg === 0 || jg === 8 ? '로' : '으로'); //i18n-skip 조사 고르기
    const p = JOSA[j];
    return x + (jg ? p[0] : p[1]);
  });
} //i18n-skip 조사 고르기(번역하지 않음)
function _t(s, v) {
  // 이름이 _t 인 까닭: 코드 곳곳에 t 라는 지역 변수(시간·과업)가 있어 가려진다
  const base = s.includes('|') ? s.slice(0, s.indexOf('|')) : s;
  if (LANG === 'ko') return fillT(base, v);
  const z = I18N[LANG] && I18N[LANG][s];
  if (z == null) {
    if (!tMissed && typeof diagNote === 'function') {
      tMissed = true;
      diagNote('i18n', '번역 없음: ' + base.slice(0, 60)); //i18n-skip 오류 기록 글은 한국어
    }
    return fillT(base, v);
  }
  return fillT(z, v, false);
} //i18n-skip 오류 기록 글은 한국어
