# 도구 (v18.0~)

게임 소스는 `src/`에 있고, 배포물 `index.html`은 **만들어지는 파일**이다. `index.html`을 직접 고치지 말고 `src/`를 고친 뒤 다시 만든다.

| 명령 | 하는 일 |
|---|---|
| `python3 build.py` | `src/shell.html` + `src/js/*.js`(+ `src/i18n/zh/*.json` 간체 사전) → `index.html`, `sw.js` 캐시 이름과 `version.json`(v23.9 업데이트 확인)을 판 번호에 맞춤 |
| `python3 build.py --check` | 지금 `index.html`·`sw.js`·`version.json`이 `src/`로 만든 결과와 같은지(단위 시험 처음과 CI에서 자동으로 돈다) |
| `node tools/i18n_wrap.js` | 코드 속에 아직 `_t()`로 감싸지 않은 한국어 문구를 센다(0이어야 함). `--apply`는 자동으로 감싼다 |
| `python3 tools/i18n_extract.py` | 한글이 든 문자열을 모두 훑어 센다(표·감싼 문구 포함, 대략의 양 보기) |
| `python3 tools/i18n_keys.py` | 번역할 원문 전체(데이터 표·`_t` 열쇠·화면 틀 글)를 `docs/i18n/원문.json`으로(v18.1). `NODE_PATH`는 `i18n_wrap.js`와 같음 |
| `python3 tools/i18n_todo.py [영역] [--n N]` | 간체 사전(`src/i18n/zh/*.json`)에 아직 없는 원문을 영역별로 보인다 |
| `python3 tools/banner.py` | README 맨 위 그림 `docs/img/banner-<판>.png`(960×460)을 다시 만들고 README 주소도 바꾼다(v22.2, 판 번호 이름 v22.3). 퇴마사 일곱·견습 둘·막 보스 열다섯을 빌드된 `index.html`에서 뽑아 원형 대형으로, 제목 글씨는 `docs/img/banner_title.png`. 같은 게임이면 같은 그림. GitHub 휴대폰 앱이 같은 이름의 그림을 오래 기억해서 이름에 판 번호를 붙인다(`tools/readme_img.py`). 끝에 README가 더는 가리키지 않는 옛 그림 이름을 알려 준다 |
| `python3 tools/cards.py` | README 카드뉴스 `docs/img/card-01~07-<판>.png`(1620×1000) 일곱 장(v23.17부터, 앞에는 다섯)을 만들고 README 주소도 바꾼다(v22.2, 판 번호 이름 v22.3). 게임을 휴대폰 크기로 열어 무적으로 빨리 감으며(`tools/cards_ff.js`) 제4막 보스전·제11막 견습 레벨업 창·이야기 책장·수련 도장을 찍고, 퇴마사·견습·막 보스 그림을 뽑아 카드에 얹는다. 1분 남짓. 뒤에 글꼴 도우미 폴더를 주면 게임 글꼴 그대로 찍는다. 카드 글의 숫자는 손으로 적혀 있으니 게임이 바뀌면 함께 고친다 |
| `python3 tools/title_shot.py` | 안내서 「시작과 조작」의 그림 `docs/img/title-<판>.png`(시작 화면 둘과 설정 네 탭)과 `prep-<판>.png`(출정 준비 여섯 쪽, v23.10), 「세계관과 흐름」의 `story-<판>.png`(막 이야기 여섯, v23.13)를 찍고 안내서의 주소를 바꾼다(v23.9). 시작 화면 · 설정 · 출정 준비의 모습을 고치면 다시 만든다 |
| `python3 tools/app_icon.py` | 홈 화면 앱 아이콘 네 장 `docs/app/icon-*.png`을 그린다(v23.2.1, 파이썬에 처음부터 있는 것만 씀). `--check`는 지금 파일이 그린 것과 같은지. 그림을 고치면 `src/shell.html`·`manifest.webmanifest`·`sw.js`의 `?v=` 번호를 함께 올린다(`app_icon.test.js`가 셋이 같은지 본다) |
| `node tools/full_code.js <새 코드>` | 완전판 코드를 바꾼다(v23.3). `src/js/05c_trial.js`에 되돌려 읽을 수 없는 값만 적고, **코드 원문은 저장소·LOG·PR·커밋 글 어디에도 적지 않는다.** 바꾼 뒤 `python3 build.py`. 예전 코드로 열어 둔 기기도 새 코드를 다시 넣어야 한다 |
| `tools/split_once.py` | v18.0에서 한 번 쓴 나누기 도구(기록용, 다시 쓰지 않음) |
| `npx prettier@3.3.3 --write "src/js/*.js"` | 코드 모양 맞추기(v20.0, 설정 `.prettierrc.json`). 고친 뒤 `python3 build.py`. 문법 나무는 바뀌지 않는다 |

- `i18n_wrap.js`는 `@babel/parser`·`@babel/traverse` 7.25.6이 필요하다(배포물에는 들어가지 않음): `npm i --prefix /tmp/i18n @babel/parser@7.25.6 @babel/traverse@7.25.6` 뒤 `NODE_PATH=/tmp/i18n/node_modules node tools/i18n_wrap.js`.
- 번역 함수 이름이 `_t`인 까닭: 코드 곳곳에 `t`라는 지역 변수(시간·과업)가 있어 `t`로 하면 가려진다(v18.0에서 실제로 겪음).
- 문구 규칙: `_t('원문 {이름}', {이름: 값})`, 한국어 조사는 `{이름:을}`·`{이름:으로}`·`{이름:이}`·`{이름:은}`·`{이름:과}`. 데이터 표(대문자 이름의 표)는 감싸지 않는다(언어를 바꾸면 `applyLang()`이 사전으로 덧씌움). 자세한 설계는 `docs/specs/2026-10-24-다국어.md`.
- 코드 모양(v20.0): Prettier가 한 줄을 여러 줄로 나누면 같은 줄에 붙인 `//i18n-skip`이 문구에서 떨어질 수 있다. 정렬 뒤 `node tools/i18n_wrap.js`의 「감쌀 곳」 수가 그대로인지 보고, 늘었으면 그 문구가 있는 줄에 `//i18n-skip`을 붙이거나 그 문장 앞에 `// prettier-ignore`를 둔다.
- 판 번호(v20.0.1~): `src/js/05_meta_save.js`의 `GAME_VER` 한 곳만 고친다. `build.py`가 `sw.js`의 캐시 이름(`joseon-<판>`)을 맞추고, 잊으면 `--check`가 실패한다. `docs/개발-과정.md`의 버전 표는 손으로 적는다(v20.2 문서 정리 때 README에서 옮김).
- 난수(v20.1~): 판에 영향을 주는 난수는 `rand()`·`rnd(a,b)`, 그리기 함수·소리·`G.fx`/`G.gfx`/`VFXS`에 넣는 값은 `vrand()`·`vrnd(a,b)`. `Math.random()`을 새로 쓰지 않는다. 섞이면 `tests/unit/rng_det.test.js`(같은 씨앗 → 그리기·빠르기·fps가 달라도 같은 판)가 실패한다.
- 시험에서 `frame(t)`를 직접 부를 때는 먼저 `last=t`로 게임 시계를 맞춘다(v20.2.1 시험 고침). 안 맞추면 첫 장면이 게임을 불러온 뒤 흐른 실제 시간을 0.25초까지 따라잡아, 느린 기계(CI)에서 결과가 달라진다. 설화 시험 도우미(`tests/lib/tale_helpers.js`)는 시계를 맞추고 씨앗도 고정한다.
- 진행(v20.3~): 게임 상태는 `update(1/60)` 안에서만 바꾼다. `frame()`은 장면 길이를 `stepAcc`에 모아 1/60초마다 진행하고, 진행이 없는 장면은 그리기만 한다. `frame()`에서 장면 길이(`dt`)로 게임 상태를 바꾸면 `frame_only_update`·`rng_det`가 실패한다. 창은 진행 때만 열린다(선택지가 판 난수를 쓰므로).
