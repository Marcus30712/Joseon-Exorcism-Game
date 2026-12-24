# v23.0 퇴마사 새 모습과 공격 모션 — 작업 계획

> **작업하는 쪽에게:** `superpowers:executing-plans`로 작업 1부터 차례로 한다(이 대화에서 직접). 칸(`- [ ]`)으로 진행을 표시한다.

**목표:** 퇴마사 일곱의 차림 91가지를 새 그림으로 바꾸고, 무기·합공·기술 116가지가 나갈 때 퇴마사가 그 물건을 들고 움직이게 한다.

**구조:** 직업마다 몸을 도형으로 칠하는 도구를 새 파일에 두고, 지금 있는 차림 표를 읽어 그림을 만든다. 공격 모션은 보이기만 하는 층으로 따로 두고, 무기의 재사용 대기가 다시 차는 순간을 읽어 움직인다. 게임 규칙을 다루는 코드는 고치지 않고 「나갔다」는 알림만 더한다.

**쓰는 것:** 외부 라이브러리 없는 캔버스 2D, `src/js/*.js` → `python3 build.py`, 단위 시험 `node tests/harness.js`, 브라우저 시험 Playwright.

**설계서:** `docs/superpowers/specs/2026-12-24-exorcist-redesign-design.md` (2026-12-24 사용자 확인: 「이대로 진행」)

## 모든 작업에 걸리는 약속

- 게임 규칙·숫자·판의 난수(`rand`·`rnd`)·저장은 그대로. 그림과 모션에는 `vrand`·`vrnd`·`G.time`만 쓴다.
- 어둠 퇴마록에서 가져오는 것은 그리는 도구와 팔의 움직임 값뿐이다. 사람·옷·물건 그림은 시안5~8의 것을 쓴다.
- `index.html`은 직접 고치지 않는다. `src/`를 고친 뒤 `python3 build.py`.
- 판 번호는 마지막 작업에서 `GAME_VER`를 `23.0`으로 한 번만 올린다.
- 고증은 설계서 §4.8의 표를 넘지 않는다. 새 사실을 그림에 더하지 않는다.
- 기존 시험은 설계서 §6에 적은 넷만 내용을 바꾼다. 그 밖에 실패하는 시험이 나오면 고치기 전에 사용자에게 이름을 들어 알린다.
- **커밋과 푸시는 하지 않는다.** 일은 새 작업 가지 `v23.0-exorcists`에서 하고, 모두 끝난 뒤 한 번 여쭙는다.

## Review Focus — 시험이 놓치기 쉬운 것

| 이런 때 | 이렇게 되어야 | 막는 시험 |
|---|---|---|
| 왼쪽을 보며 공격 | 악기·활·깃발이 거꾸로 뒤집히지 않고 왼쪽에 그려짐 | 작업 3 `hero_swing` ⑧ |
| 아주 자주 나가는 무기(방울, 0.45초마다)를 함께 듦 | 방울이 모션을 독차지하지 않고 다른 무기도 번갈아 보임 | 작업 3 `hero_swing` ④ |
| 모션 중에 크기 설정이 바뀌거나 절약 모드로 떨어짐 | 그림이 사라지거나 오류가 나지 않음 | 작업 3 `hero_swing` ⑨ |
| 모션 중에 레벨업 창이 열리거나 쓰러짐·되살아남 | 창을 닫으면 이어서 끝나고, 멈춘 채 남지 않음 | 작업 3 `hero_swing` ⑨ |
| 여러 판을 이어서 함(15막 → 새 출정) | 만들어 둔 물건 그림이 끝없이 늘지 않음 | 작업 3 `hero_swing` ⑩ |

---

### 작업 1: 차림 91가지

**파일**
- 만들기: `src/js/01c_pixel_tools.js`, `src/js/04c_exorcists.js`, `tests/unit/exorcist_art.test.js`
- 고치기: `src/js/01_sprites.js`(`refinePix`·`refineCanvas`·`variants`·`charPal`·`charSpr`·`heroGrids`·`heroFrames`·`charGrid`), `tests/unit/hero_motion.test.js`, `tests/unit/bj_looks.test.js`

**주고받는 이름**
- 만드는 것
  - `class PX(w, h)`: `d r l e o p` · `class SPX(w, h, k)`: `p e r l`, `paint(line)` → 캔버스, `spr(line)` → 그림 묶음 · `pxMix(a, b, t)` · `pxCanvas(g)`
  - `exGrid(L, up=0, sw=0, arm=0, bob=0, lean=0, small=false)` → 글자 줄(큰 그림 28줄×26칸, 싸움터 23줄×21칸)
  - `exFrames(L, small=false)` → `{stand, walk[4], breathe, leanF, leanB}`(양옆 한 칸 여유)
  - `EX_HAT` · `EX_ITEM` · `EX_BACK` · `EX_SKIN` · `EX_PAL`
  - 차림마다 이름표 `look.b`(직업) · `look.br`(갈래 -1·0·1) · `look.n`(차수 0~6). 손을 비우는 값 `noarm`, 등을 비우는 값 `noback`
  - `variants(c, rim = true)`: `rim`이 거짓이면 「검은 요괴용 밝은 테두리」를 쓰지 않음

- [x] **1. 시험 먼저** — `exorcist_art.test.js`
  - `exGrid`가 있음 · 차림 91가지 모두 `look.b`가 자기 직업
  - 큰 그림 28줄 × 26칸, 싸움터 그림 23줄 × 23칸(여유 포함)
  - 91장이 모두 다름(백정 처음 ≠ 칼잡이 포함) · 한 장에 칠한 칸 200 넘음
  - 처음 차림 일곱의 윤곽이 서로 겹치는 비율 < 0.8
  - 그림 밖으로 나간 붓질 0(`PX.prototype.d`를 감싸 두 크기 모두 셈)
  - 표에 있는 모자·물건이 `EX_HAT`·`EX_ITEM`에 다 있음 · 표에 없는 이름을 주어도 오류 없이 그려짐
  - 걷기 4장 가운데 서로 다른 것 3장 이상 · 숨쉬기·기울기가 서 있는 그림과 다름 · 움직일 때 칠한 칸 차이 < 10%
  - 설화 옷 빛깔 셋: 원래 그림과 30칸 넘게 다르고 윤곽은 같음
  - `rim = false`인 짙은 그림에 테두리 빛깔 `[122,100,108]`이 없음
- [x] **2. 돌려서 실패 확인** — `node tests/harness.js index.html tests/unit/exorcist_art.test.js` → 「exGrid 없음」으로 실패
- [x] **3. 그림 도구와 몸을 옮겨 넣기** — 시안에서 확정한 그림을 `04c`로. 표처럼 긴 그림 줄에는 `// prettier-ignore`
- [x] **4. 내용을 바꾸는 시험 둘**
  - `hero_motion`: 이름표가 있는 차림은 칸 수 차이를 10%까지 허용(두 줄). 나머지 조건은 그대로
  - `bj_looks`: 앞치마를 `P` 글자 대신 「앞치마를 벗긴 그림과 다르고 가죽 색 `#7a4a2a` 칸이 있음」으로 확인
- [x] **5. 통과 확인** — `python3 build.py && bash tests/run_unit.sh` → 전부 통과

### 작업 2: 싸움터 크기와 창

**파일**
- 고치기: `src/js/13_render.js`(`heroBox`·`drawHeroBody`·둘레 빛과 고리·말풍선), `src/js/04_tier6.js`(`drawTier6Ring`), `src/js/07_world_spawn.js`(`drawPet`의 보호 고리), `src/shell.html`, `tests/unit/ent_size.test.js`, `tests/unit/exorcist_art.test.js`

**주고받는 이름**
- 쓰는 것: 작업 1의 `heroFrames(L).stand`
- 만드는 것: `heroK()` → 크기 설정이 기본이면 1, 2배면 1.5 · `heroU()` → `heroK() * 1.45`(고리·빛·그림자의 단위) · `drawTier6Ring(x, y, u = 1)`

- [x] **1. 시험 먼저**
  - `ent_size`: 퇴마사 그림 폭이 기본 ×1, 「2배」 ×1.5. 요괴 ×2, 보스 ×1.5는 그대로
  - `exorcist_art`에 더하기: `heroK()` 1·1.5 · `G.P.r`이 v22.8과 같은 값(5) · `heroBox()`의 높이가 23칸 그림을 다 덮음 · 말풍선이 새 머리 위로 비킴
- [x] **2. 실패 확인** → 폭 ×2로 실패
- [x] **3. 구현** — 창의 그림 칸은 `.ch img` 84px, `.adv .top img` 78px, `.looks img` 50px
- [x] **4. 통과 확인** — `bash tests/run_unit.sh` 전부 통과

### 작업 3: 공격 모션

**파일**
- 만들기: `src/js/13c_hero_motion.js`, `tests/unit/hero_swing.test.js`
- 고치기: `src/js/07_world_spawn.js`(`update`의 몸짓 시간 줄, 무기 도는 자리), `src/js/03_systems.js`(`castUlt`), `src/js/06_run.js`(`newGame`), `src/js/10_ui.js`(`nextStage`), `src/js/13_render.js`(`drawHeroBody`)

**주고받는 이름**
- 쓰는 것: 작업 1의 `noarm`·`noback`·`SPX.paint`, 작업 2의 `heroK`
- 만드는 것
  - `HM_ON`(시험이 켜고 끔) · `HM_TAB[id] = [동작, 물건]` · `HM_NONE`(20가지) · `HM_ULT[직업] = 물건` · `HM_ART[물건]` · `HM_BACK`(등의 짐을 감추는 물건)
  - `hmOf(id)` → `[동작, 물건]` 또는 `null` · `hmPick(나간 것, 곧 나갈 것)` · `hmLead(id)` · `heroMotion(id, 동작, 물건, 길이)` · `hmTick(dt)`
  - `G.hm`(지금 동작), `G.hmLast`(마지막으로 보인 때). 저장하지 않음
- 동작 이름: `swing thrust shoot throw spin up push draw play kick`. 길이와 나가는 때는 설계서 §4.3 표의 값

- [x] **1. 시험 먼저** — `hero_swing.test.js`
  - ① `WD`의 136가지가 모두 `HM_TAB`(116)이나 `HM_NONE`(20) 가운데 하나에만 있음 · 물건 그림이 다 있음
  - ② 설계서 표의 대표 16가지가 정한 동작: 먹탄 swing, 쇠갈고리 thrust, 신기전 shoot, 은침 throw, 편곤 spin, 방울 up, 등패 push, 각궁 draw, 가야금 play, 제기 kick, 만궁 draw, 청산리 벽계수 play, 가죽 채찍 swing, 물미장 spin, 대침 발근 thrust, 황소 들이받기 push
  - ③ 직업마다 두 가지씩 실제로 7초 돌리면 그 동작이 나오고 저절로 끝남 · 200칸 안에 요괴가 없으면 미리 치켜들지 않음
  - ④ 방울·각궁·투호·약탕을 함께 들고 30초: 넷 모두 5번 이상 보이고 한 번에 하나만
  - ⑤ 필살기 일곱: `up`, 0.8초, `HM_ULT`의 물건
  - ⑥ **모션을 켠 판과 끈 판**: 같은 씨앗으로 15초 뒤 퇴마사 자리·요괴 체력과 자리·다음 난수가 똑같음(직업 셋)
  - ⑦ 모션 함수들에 판의 난수 `rand(`·`rnd(`가 없음 · `nextStage()`·`newGame()` 뒤 `G.hm`이 비어 있음
  - ⑧ 동작 열 가지 × 왼쪽·오른쪽: 오류 없이 그려지고, 물건이 보는 쪽에 있음 · 던지기·쏘기·내지르기·활 당기기는 가장 가까운 요괴 쪽을 봄 · 활·가야금·지게·봇짐을 쓸 때 등의 것이 없음
  - ⑨ 모션 중에 크기 2배 → 1배, 절약 모드, 레벨업 창 열고 닫기, 쓰러졌다 되살아나기: 오류 없고 1초 안에 끝남 · 절약 모드에서는 휘두른 자국을 그리지 않음
  - ⑩ 세 판을 이어서 돌린 뒤 만들어 둔 물건 그림 수 ≤ (쓴 물건 수 × 48)
- [x] **2. 실패 확인** → 「hmOf 없음」
- [x] **3. 구현** — 물건 그림은 각도마다 처음 쓸 때 한 장만 만듦. 등패는 방패가 요괴에 닿을 때만
- [x] **4. 통과 확인** — `bash tests/run_unit.sh` 전부 통과(`rng_det`·`act2_off_same` 포함)

### 작업 4: 옆에 서는 사람들

**파일**
- 만들기: `tests/unit/hero_company.test.js`
- 고치기: `src/js/04c_exorcists.js`(`exKid`), `src/js/07_world_spawn.js`(`JW_BODY`), `src/js/13_render.js`(`drawJW`), `src/js/08c_apprentice.js`(`AP_KIDS`·`drawAp`), `src/js/06_run.js`(`GUIDE`)

**주고받는 이름**
- 만드는 것: `exKid(L)` → 18줄 × 16칸(`look.b = 'kid'`, `look.kid = 'boy'|'girl'`) · `JW_BODY`(도움으로 오는 전우치의 차림. `JW_LOOK`은 그대로 둠)

- [x] **1. 시험 먼저**
  - 도움으로 온 전우치를 그릴 때 쓰는 그림이 23 × 23칸 · `ESPR.jwclone`은 12 × 13칸 그대로
  - 복돌·연이 16 × 18칸이고 서로 다름 · 체력 막대가 머리보다 위(기본·2배 모두)
  - `GUIDE.shrine.sc`와 `GUIDE.anom.sc`가 1.4 · 본부 식구 그림 12 × 13칸 그대로
- [x] **2. 실패 확인** → 전우치 12 × 13으로 실패
- [x] **3. 구현 · 4. 통과 확인** — `bash tests/run_unit.sh` 전부 통과

### 작업 5: 실제 화면

**파일**
- 만들기: `tests/browser/hero_swing.py`
- 고치기: `tests/browser/refine_same.py`

- [x] **1. `hero_swing.py`** — PC(1280×720)와 휴대폰(390×844)에서 동작 열 가지 × 왼쪽·오른쪽: 모션을 켰을 때 화면이 30점 넘게 달라짐 · 화면 오류 0 · 다섯 장면씩 찍어 `tests/browser/out/`에
- [x] **2. `refine_same.py`** — 옛 판과 견줄 때 퇴마사 둘레(발에서 위 40·아래 12·좌우 32칸)를 두 화면 모두 가린 뒤 비교. 나머지는 한 점도 다르지 않아야 함
- [x] **3. 폭 360px** — 고르기·전직(두 갈래)·상태·도움말 창에서 가로 넘침 0
- [x] **4. 브라우저 시험 전부**를 하나씩 → v22.8에서 통과한 29개가 모두 통과. 원래 실패하던 셋은 새로 나빠진 것이 없음
- [x] **5. 눈으로 보기** — 직업 일곱의 싸움 화면(휴대폰·PC), 고르기·전직 창

### 작업 6: 그림 파일·주소·기록

**파일**
- 고치기: `tools/assets_list.js`(전직 차림 배율 3 → 2), `tools/banner.py`, `tools/cards.py`, `docs/guide/퇴마사와-전직.md`, `docs/guide/출정-밖의-성장과-규칙.md`, `docs/guide/세계관과-흐름.md`, `docs/guide/시작과-조작.md`, `docs/기술-구조.md`, `README.md`, `LOG.md`, `docs/개발-과정.md`, `src/js/05_meta_save.js`(`GAME_VER`)
- 다시 만들기: `docs/img/char_*`·`charS_*`·`tier6_looks`·`qr_play`, 배너, 카드 5장, 에셋 도감

- [x] **1. 주소** — `fullcharge13.github.io` 7곳(README 3 · LOG 1 · `시작과-조작.md` 2 · `tools/cards.py` 1)을 `marcus30712.github.io`로. `grep -rn "fullcharge13.github.io" README.md LOG.md docs tools src`에 이번 설계서와 계획서만 남아야 함
- [x] **2. QR** — 새 주소로 만들고, 만든 그림을 다시 읽어 주소가 같은지 확인. 지금과 같은 222px
- [x] **3. 배너·카드** — 퇴마사 배율을 줄여(4 → 2, 견습 3 → 2) 서로 가리지 않게. 카드의 숫자(퇴마사 7·갈래 14·기술 84·막 15·요괴·곡·무기·보패·과업)를 게임에서 세어 맞는지 확인하고, 틀리면 고친 것을 보고
- [x] **4. 에셋 도감** — `python3 tools/assets.py` 뒤 픽셀이 같은 그림은 되돌리고, 바뀐 것이 퇴마사·전우치·견습·안내인과 과업 휘장뿐인지 확인
- [x] **5. 판 번호·기록** — `GAME_VER` 23.0 → `python3 build.py`. LOG 표 맨 위 줄과 새 절, `docs/개발-과정.md` 한 줄, 안내서 설정 설명

### 작업 7: 마지막 확인

- [x] **1. 같은 판인지** — v22.8 배포물(`git show fb6c3d4:index.html`)과 v23.0을 직업 일곱, 같은 씨앗·같은 조작으로 60초씩 돌려 처치 수·엽전·체력·요괴 자리·다음 난수가 똑같음
- [x] **2. 빠르기** — 같은 장면에서 v22.8과 번갈아 네 번씩: 한 장면 차이 ≤ 0.5ms
- [x] **3. 새 검토자** 한 명(읽기 전용)이 설계 일치 → 코드 품질 순서로 봄. 큰 판의 마지막에 새 눈으로 보는 것이 프로젝트의 순서이고, 그림 코드가 많아 놓친 실수의 값이 크기 때문이다. 중요한 지적은 시험 먼저 고침
- [x] **4. 전체 시험** — `bash tests/run_unit.sh`, 고친 곳의 브라우저 시험, `python3 build.py --check`, `grep -n VERIFY_LINE LOG.md`가 비어 있음
- [x] **5. 보고와 허락** — 전후 숫자, 화면 캡처, 못 해 본 것(실제 아이폰 등)을 알리고, 커밋·푸시를 팝업으로 여쭘

## 설계서와 맞춰 보기

| 설계서 | 작업 |
|---|---|
| §4.1 일곱 사람, §4.2 움직임 | 1 |
| §4.3 동작, §4.4 표 | 3 |
| §4.5 싸움터 | 2 (테두리 규칙은 1·3) |
| §4.6 옆에 서는 사람들 | 4 |
| §4.7 창과 그림 파일 | 2, 6 |
| §4.8 고증 | 1 (시안에 이미 반영), 코드 머리말에 출처 |
| §4.9 플레이 주소 | 6 |
| §4.10 문서·번역·라이선스 | 6, 7 |
| §6 시험 | 1~5, 7 |
| §7 다섯 가지 | 3(⑥⑧⑩), 4, 5 |
