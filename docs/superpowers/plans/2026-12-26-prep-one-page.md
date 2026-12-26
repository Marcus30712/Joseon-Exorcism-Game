# v23.10 출정 준비 한 장 — 작업 계획

> **작업하는 쪽에게:** 작업 1부터 차례로, 이 대화에서 직접 한다(superpowers:executing-plans). 칸(`- [ ]`)으로 진행을 표시한다. 마지막에 새 검토자 한 번.

**목표:** 「출정 준비」가 어떤 화면에서도 한 장이고, 「출정」과 칸 여섯이 늘 제자리에 보인다.

**구조:** 이 화면을 그리는 코드를 `10_ui.js`에서 꺼내 새 파일 `10d_prep.js` 하나로 모은다. 무엇을 보일지는 자료(`prepBoard` · `prepList` · `prepHint`)로 만들고, `renderPrep`은 그것을 그리기만 한다(화면 없는 시험이 자료를 바로 본다). 한 장에 담는 것은 모양 규칙이 한다: 틀의 높이를 화면에 맞추고 고르는 곳만 안에서 밀린다.

**설계서:** `docs/superpowers/specs/2026-12-26-prep-one-page-design.md` (2026-12-26 사용자 확인)

**배울 것:** 어둠 퇴마록 v0.64의 `10_ui.js`(prepBoard~renderCursePrep), `tests/unit/prep_board.test.js`, `tests/browser/prep_fit.py` · `prep_wk.py`.

## 모든 작업에 걸리는 약속

- 규칙 · 값 · 저장 형식 · 게임 난수의 차례를 바꾸지 않는다. **같은 씨앗의 45판이 v23.9와 같아야 한다.**
- 어떤 화면에서도: 화면 1장, 「출정」 · 「돌아가기」 · 모든 칸이 보임, 칸을 바꿔도 단추가 움직이지 않음, 글이 칸 밖으로 나가지 않음, 누르는 것 높이 30점 이상.
- 고르는 곳이 안에서 밀려도 되는 화면은 높이 560점 아래로 세운 휴대폰과 320×568, 눕힌 667 · 568점 너비뿐이다. 그 밖은 0점.
- 화면 글을 더하거나 고치면 간체도 같이. 새 글은 `src/i18n/zh/90_prep.json`.
- 기존 시험이 보던 것은 줄이지 않는다. 이름표가 바뀐 곳만 고친다.
- `index.html`은 직접 고치지 않는다. 판 번호는 작업 5에서 `v23.10`으로 한 번만.
- 완전판 코드 원문은 저장소 · LOG · PR · 커밋 글 어디에도 적지 않는다.

## 파일

| 파일 | 하는 일 |
|---|---|
| 새로 `src/js/10d_prep.js` | 출정 준비 전부: 칸 · 카드 · 액운 줄 · 머리 그림 · 칸 그림 `PREP_ART` |
| 고침 `src/js/10_ui.js` | 옮긴 것을 뺀다. `diffChips`(시작 화면이 씀)와 두 번 누름 막기는 남긴다 |
| 고침 `src/shell.html` | `#prep`의 틀, 모양 규칙. 쓰지 않게 된 `.chips` · `.panel` · `.pae` 규칙은 뺀다 |
| 새로 `src/i18n/zh/90_prep.json` | 새 글의 간체 |
| 새로 `tests/unit/prep_board.test.js` · `tests/browser/prep_fit.py` · `prep_wk.py` | 아래 |
| 고침 `tools/assets_list.js` · `tools/title_shot.py` | 도감에 칸 그림 일곱, 안내서 그림에 출정 준비 |

## 이름

```js
const PREP_PAN = {mode, tale, skin, diff, curse, ks, pae, hyung}  // 열쇠 → 쪽의 이름표 'panMode' …
let prepTab = 'mode'          // 보고 있는 쪽. 저장하지 않는다
prepBoard() → [{k, n, v, list?, on, lock}]   // 지금 보이는 칸(여섯, 설화 출정이면 둘)
prepKeys()  → [k…]            // 열 수 있는 쪽 = 칸 + (옷이 둘이면) 'skin'
prepWho()   → {cid, A, skin, on} | null      // 머리 오른쪽의 그림. 고를 설화가 없으면 null
prepOpen(k)                   // 칸이나 차림을 누름
prepList(k) → [{id, n, d, note, pic, on, lit, off, go}]   // 그 쪽에서 고를 것. 'curse'는 열한 줄
prepHint(k) → 글              // 쪽 위의 한 줄('' 이면 없음)
prepWide(L) → 번호 | -1       // 홀수 장이면 글이 가장 긴 카드
prepHyungClear()              // 흉괘 모두 빼기
renderPrep()                  // prep·meta를 바로잡고(잠긴 설화, 받지 못한 정표, 없는 흉괘) 그린다
```

그대로 두는 이름: `openPrep` · `MODES` · `taleCards` · `skinChoices` · `setSkin` · `prepCardOk/Toggle/Clear/Rand` · `prepRandOk` · `hyungOpen` · `prepHyungOk/Toggle`. 없어지는 이름: `prepCardHead` · `prepHyungHead` · `renderTalePrep` · `renderHyungPrep`.

이름표(id): 칸 `ptab-<열쇠>`, 카드 `mode-normal` · `tale-woochi` · `skin-jjok` · `diff-easy` · `curse-0` · `ks-none` · `pae-gilil` · `hyung-gosin`, 단추 `prepBack` · `goBtn` · `paeNone` · `paeRand` · `hyungNone`.

## 눈여겨볼 것 (설계서가 말하지 않은, 사람이 실제로 부딪힐 일)

1. **설화 출정을 고른 채 닫았다가 다시 열기**: 마지막에 본 쪽이 없어진 칸이면 첫 칸으로 간다. → 작업 1
2. **「설화 출정」을 빠르게 두 번 누르기**: 둘째 누름이 그 자리에 새로 나온 설화를 고르면 안 된다. → 작업 3
3. **고르는 곳을 내려 둔 채 카드를 고르기**: 다시 그려도 내려 둔 자리가 그대로여야 한다. 칸을 바꾸면 맨 위부터. → 작업 3
4. **화면을 돌리거나 주소창이 나타나기**: 다시 열지 않아도 한 장이고, 「더 있음」 표시가 맞아야 한다. → 작업 3
5. **옛 저장에 남은 값**(잠긴 패 · 못 받은 정표 · 열린 단계보다 높은 액운 · 완전판이 아닌데 골라 둔 설화): 그대로 출정하지 않는다. → 작업 1

---

### 작업 1: 칸과 고를 것의 규칙

**파일:** 새로 `src/js/10d_prep.js`, `tests/unit/prep_board.test.js`. 고침 `src/js/10_ui.js`, `src/shell.html`(틀), `tests/unit/{cards_three,tale_prep,trial}.test.js`

**넘겨줌:** 위 「이름」 전부.

- [ ] **1. 실패하는 시험 `prep_board`**. 보는 것:
  - 처음 하는 사람: `prepBoard().map(x=>x.k)` = `mode,diff,curse,ks,pae,hyung`, 값 `출정 · 보통 · 잠김 · 없음 · 0/3 · 잠김`, `on`은 모두 거짓, `lock`은 curse와 hyung만
  - 모두 연 사람: 액운 7 · 정표 도술 부채 · 패 셋 · 흉괘 하나 → 값과 `on`, `list`에 고른 이름
  - 설화 출정: 칸 둘(`mode,tale`), 값은 고른 설화 이름. 열린 설화가 없으면 `없음` · `lock` · 「출정」 잠김
  - `prepKeys`에 `skin`은 옷이 둘 이상이고 설화 출정이 아닐 때만. `prepWho`는 설화에서 그 설화의 퇴마사
  - `prepOpen('pae')` → `prepTab`이 바뀜, 없는 쪽(`prepOpen('skin')`인데 옷이 하나)은 무시, 설화로 바꾼 뒤 `renderPrep` → 첫 칸
  - `prepList('mode')[1].go()` → 설화 출정이 되고 `prepTab==='tale'`. `prepList('curse')`: 열한 줄, 4를 고르면 1~3이 `lit`, `curseMax`보다 높은 줄은 `off`, 줄 끝 글 `+60%`
  - `prepList('ks')`: 없음 + 여섯. 받지 못한 것은 이름 `???` · `off`. 받은 것은 `note`가 준 사람 이름
  - `prepList('pae')`: 열한 장, 셋을 고르면 나머지 `off`, 잠긴 것은 `???`. `prepList('hyung')`: 닫혔으면 모두 `???` · `off`
  - 무료 플레이면 `prepList('mode')`의 `note`에 안내, 완전판이면 `''`
  - 옛 저장: 액운 9인데 `curseMax` 4 → 4, 잠긴 패 · 못 받은 정표 · 없는 흉괘 · 잠긴 설화가 빠짐
  - `prepWide`: 짝수 −1, 홀수면 가장 긴 것(한글 1, 그 밖 0.6으로 셈)
- [ ] **2. 돌려서 실패를 봄**: `node tests/harness.js index.html tests/unit/prep_board.test.js` → `FAIL`(prepBoard 없음)
- [ ] **3. `10d_prep.js`를 만들고 `10_ui.js`에서 옮긴 것을 뺀다. `shell.html`의 `#prep`을 새 틀로**
- [ ] **4. 통과를 봄.** 이어서 `cards_three`(「3/3」은 `prepBoard()`의 값으로) · `tale_prep` · `trial`(안내는 `prepList('mode')`의 `note`로)을 새 이름에 맞춤
- [ ] **5. 커밋**

### 작업 2: 모습 — 세 가지 짜임과 칸 그림

**파일:** 고침 `src/shell.html`(모양 규칙), `src/js/10d_prep.js`(`PREP_ART`). 새로 `tests/browser/prep_fit.py`

- [ ] **1. 실패하는 시험 `prep_fit`**: 서른 가지 화면(320×568 · 360×560 · 360×640 · 360×740 · 375×553 · 375×667 · 390×664 · 390×844 · 412×915 · 430×740 · 430×932 · 600×960 · 568×320 · 667×331 · 667×375 · 740×360 · 812×325 · 844×340 · 844×390 · 932×430 · 768×1024 · 820×1180 · 1024×600 · 1024×768 · 1100×500 · 1280×600 · 1280×720 · 1366×657 · 1421×618 · 1920×1080) × 한국어 · 간체 × (처음 · 모두 연 · 원정 · 설화) × 모든 쪽에서 「약속」의 여섯 가지. 카메라 자리가 있는 아이폰 여덟 가지도. 칸 값이 가장 긴 것(방울 한 쌍, 퇴마 원정, 패 셋의 가장 긴 이름)으로
  - `prep_board`에 더함: `PREP_ART` 일곱이 16×16 안에만 그리고, 저마다 40칸 이상 · 6색 이상, 어두운 바탕(#14101c)과 한지(#ece2c8) 둘 다에서 테두리가 보임(바깥 칸의 밝기 차)
- [ ] **2. 실패를 봄** → **3. 모양 규칙과 그림** → **4. 통과를 봄** → **5. 찍어서 눈으로 봄**(시안과 나란히) → **6. 커밋**

### 작업 3: 실제로 눌러 보기

**파일:** `tests/browser/prep_fit.py`에 더함, 새로 `tests/browser/prep_wk.py`(사파리 엔진). 고침 `tests/browser/{cards_three,hyung_prep,tale_flow,trial}.py`

- [ ] **1. 실패하는 시험**: 손가락 누름으로
  - 칸마다 하나씩 고르고 「출정」 → `G`의 난이도 · 액운 · 패 · 흉괘 · 방식이 고른 그대로, 정표는 `meta.hub.ks`
  - 「설화 출정」을 0.12초 사이로 두 번 → 설화 목록이 열리고 고른 설화는 처음 그대로
  - 375×553에서 점괘 패를 끝까지 밀고 맨 아래 카드를 고름 → 밀린 자리 그대로, 고른 표시. 칸을 바꾸면 맨 위
  - 「더 있음」 표시(`.more`)는 밀 것이 남았을 때만. 화면을 눕혔다 세워도 한 장
  - 차림: 그림 단추 → 옷 고름 → 머리 그림이 바뀌고 `meta.tale.skin`에 남음
- [ ] **2. 실패를 봄** → **3. 고침**(`prepOpen`이 누름 막기의 시계를 다시 맞춤, 밀린 자리 지키기) → **4. 통과를 봄**
- [ ] **5. 기존 브라우저 시험 넷을 새 이름표로**(칸을 먼저 누름). 보는 것은 그대로
- [ ] **6. `prep_wk`**: 사파리 엔진에서 일곱 가지 화면(390×664 · 390×844 · 375×667 · 360×640 · 844×390 · 844×340 · 1280×720) × 두 언어 × 모든 쪽. 같은 여섯 가지
- [ ] **7. 커밋**

### 작업 4: 글과 간체

**파일:** 새로 `src/i18n/zh/90_prep.json`. 고침 `src/js/10d_prep.js`, 도움말(`10_ui.js`)에서 이 화면의 자리를 말하는 곳이 있으면 그곳

- [ ] **1.** `python3 build.py` → `python3 tools/i18n_keys.py` → `python3 tools/i18n_todo.py`로 빠진 글 뽑기 → 간체 넣기 → 다시 빌드
- [ ] **2.** 쓰지 않게 된 글을 사전에서 뺀다(`tools/i18n_keys.py`가 알려 주는 것)
- [ ] **3.** 단위 `i18n_cover`, 브라우저 `i18n_zh_flow` 통과. 간체 화면을 찍어서 눈으로 봄 → **4. 커밋**

### 작업 5: 기록 · 안내서 · 판 번호

- [ ] `GAME_VER = 'v23.10'` → 빌드. `LOG.md`(표 한 줄 + 절), `docs/개발-과정.md`(표 · 파일 목록), `docs/기술-구조.md`, `docs/guide/시작과-조작.md`(「출정 준비」 절과 그림), `세계관과-흐름.md`의 표, 그림 도감에 칸 그림 일곱(`assets_list.js`와 그 시험), `tools/README.md`에 새 시험
- [ ] **커밋**

### 작업 6: 마지막 확인

- [ ] 단위 전부 한 번, 같은 씨앗 45판을 v23.9와 견줌, 얼린 사본에서 브라우저 시험 전부 한 번
- [ ] 시안과 실제 화면을 나란히 찍어서 봄. 못 해 본 것(실제 아이폰 · 안드로이드)을 적음
- [ ] 새 검토자 한 번: 설계서대로인가 → 버그. 지적은 시험 먼저 고침
- [ ] LOG에 결과를 채우고 커밋. 사용자에게 완성된 화면을 보이고 「푸시」를 따로 여쭙는다
