# TEST_REPORT — Joseon-Exorcism-Game

> Claude → ChatGPT 개발환경 이전을 위한 인계 문서입니다. 작성일 2026-12-31.
> 조사 기준 커밋: `d10d45fbc942195833098187f6a9f206ce1b9040` (`main`, 2026-12-29T14:23:52Z). 이 커밋의 파일과 GitHub 기록, 그리고 이날 실제로 실행한 결과만 적었습니다.
> 확인하지 못한 것은 **미확인**, 실행하지 않은 것은 **NOT RUN**으로 적었습니다.
> **2027-01-01, v23.20을 올리며 고침**: 「v23.20에서 실행한 것」을 더함. 그 아래는 v23.19.1을 조사할 때의 기록 그대로입니다.
> **2027-01-01 최종 확인**: 확인 때의 `main`(`8a4fc50`, `gh-pages`와 같은 커밋)을 새로 받아 다시 확인했습니다. 「최종 확인」 절과 CI 표의 맨 위 세 줄을 더했습니다.

- **PASS**: 실제 실행 후 통과 · **FAIL**: 실제 실행 후 실패 · **BLOCKED**: 환경이나 의존성 문제로 실행 불가 · **NOT RUN**: 아직 실행하지 않음
- 아래 「이번 실행」 표(v23.19.1)는 모두 **2026-12-31에 실제로 실행한 결과**입니다. 저장소 문서(LOG.md 등)에 적힌 과거의 테스트 기록은 「문서상 기록」 절에 따로 두었습니다.

## v23.20에서 실행한 것 (2026-12-31, 올리기 전)

| 종류 | 테스트 | 실행 명령 | 결과 | 내용 |
|---|---|---|---|---|
| 빌드 | index.html이 src/와 같은지 | `python3 build.py --check` | **PASS** | |
| 단위 | 단위 테스트 전체 | `bash tests/run_unit.sh` | **PASS** | 「ALL PASS」, PASS 189줄 |
| 브라우저 | 화면 시험 51가지(Chromium) | `python3 tests/browser/<이름>.py` | **PASS** | `tests/browser/`의 62개 가운데 `vfx_scene`·`wk`·`i18n_scen`은 다른 시험이 쓰는 도우미 |
| 브라우저 | 사파리와 같은 엔진 6가지(WebKitGTK 2.52.6) | `xvfb-run -a python3.12 tests/browser/<이름>_wk.py …`(깔기와 쓰기는 `tests/browser/wk.py` 머리말) | **PASS** | |
| 브라우저 | 글이 옛 판과 같은지 | `python3 tests/browser/i18n_ko_same.py <v23.19.1.html> index.html` | 고친 글만 다름 | 92곳 중 12곳. 그 가운데 4곳은 같은 판끼리 견줘도 늘 걸림 |
| 브라우저 | 분위기 효과의 빠르기 | `python3 tests/browser/vfx_perf.py` | 기준 언저리에서 흔들림 | 기준 8ms. 번갈아 두 번 재어 v23.19.1 9.8 · 6.9ms, v23.20 8.9 · 8.3ms |
| 기기 | 실제 휴대폰(아이폰·안드로이드) 확인 | - | **NOT RUN** | 소유자가 직접 확인 |

몇 가지 시험(`prep_fit` · `tidy` · `shop_fit` · `trade_fit` 등)은 게임의 글꼴이 있어야 바르게 잽니다. 구글 글꼴에 닿지 않는 환경에서는 글꼴을 따로 넣어 주지 않으면 제목이 두 줄로 나와 실패합니다.

## 최종 확인 (2027-01-01, 인계 마감)

인계 문서를 처음 쓴 작업 창이 확인 때의 `main`(`8a4fc50` — v23.20, `gh-pages`와 같은 커밋)을 새로 받아, 2027-01-01(한국 시간)에 실제로 다시 돌린 결과입니다. v23.20을 만든 작업 창의 기록(`TEST_REPORT.md`의 「v23.20에서 실행한 것」)과는 따로 한 확인입니다. 환경: 리눅스 클라우드 작업 공간(CPU 2코어), Node v22.24.0, Python 3.13.18, Playwright Chromium 159, WebKit 없음.

| 종류 | 테스트 | 실행 명령 | 결과 | 내용 |
|---|---|---|---|---|
| 빌드 | index.html이 src/와 같은지 | `python3 build.py --check` | **PASS** | 「PASS build --check v23.20 2a6c106cfc15」 |
| 단위 | 단위 테스트 전체(실행 명령 188개) | `bash tests/run_unit.sh` | **PASS** | 188개 모두 종료 코드 0. PASS 188줄 · FAIL 0줄(빌드 확인까지 PASS 189줄 — v23.20 작업 창의 기록과 같음). 작업 공간이 도중에 다시 시작돼, `tests/run_unit.sh`가 돌리는 명령을 같은 차례 · 같은 환경 값으로 하나씩 돌려 끊긴 자리에서 이었습니다. 새 `fix_2320` · `guide_docs`가 들어 있습니다 |
| 브라우저 | 그래픽 오류 뒤 되살리기 | `python3 tests/browser/gpu_reset.py` | **PASS** | 「ALL PASS」(그래픽 장치를 세 번 거듭 죽여도 그림이 그대로) |
| 브라우저 | 무료/완전판 | `python3 tests/browser/trial.py` | **PASS** | 「PASS trial」 |
| 브라우저 | 저장 파일 내보내기·가져오기 | `python3 tests/browser/save_file.py` | **PASS** | 내보내기 → 가져오기 왕복 · 엉뚱한 파일 · 아이폰 사파리 안내 · 휴대폰·PC 넘침 0 |
| 브라우저 | 새 판 알림 | `python3 tests/browser/update.py` | **PASS** | 「PASS update」 |
| 브라우저 | 판 도중 한국어↔간체 전환 | `python3 tests/browser/i18n_switch.py` | **PASS** | 본편·설화 · 휴대폰·PC |
| 브라우저 | v23.20에서 고친 화면(새 테스트) | `python3 tests/browser/fix_2320.py` | **PASS** | 「PASS fix_2320 (막 이름 150 · 정지 화면 28 · 방향 표시 … · 맨 위부터 · 기록관, 모두 2495번)」. 글꼴 도우미 없이 실행. 찍힌 화면(정지 화면 · 기록관 · 방향 표지)을 눈으로 확인 |
| 브라우저(보조) | 웹 주소로 열었을 때의 콘솔 오류 | - | **PASS** | 저장소 밖의 점검용 스크립트로 `http://127.0.0.1`에서 열어 시작 화면과 20초 싸움을 봄: 판 번호 v23.20, 콘솔·페이지 오류 0, 실패한 요청 0 |
| CI | `main`과 `gh-pages`(`8a4fc50`) | - | **PASS** | GitHub Actions `test`가 두 브랜치에서 성공(2026-12-31T20:07:56Z · 20:08:05Z 시작) |
| 배포 | `gh-pages` 반영과 사이트의 판 번호 | - | **PASS** | `gh-pages`가 `main`과 같은 커밋이고, 사이트의 `version.json`이 v23.20(2027-01-01 확인). `pages build and deployment` 성공 |
| 브라우저 | 나머지 브라우저 스크립트 56개(도우미 셋 포함) | `python3 tests/browser/<이름>.py` | **NOT RUN** | 이 창에서는 돌리지 않았습니다. v23.20 작업 창이 모두 돌린 기록이 `TEST_REPORT.md`의 「v23.20에서 실행한 것」에 있습니다 |
| 브라우저 | WebKit(사파리 엔진) | - | **BLOCKED** | 이 환경에 WebKit이 없습니다. v23.20 작업 창은 WebKitGTK로 여섯 가지를 통과로 기록했습니다 |
| 기기 | 실제 휴대폰(아이폰·안드로이드) | - | **NOT RUN** | 소유자가 직접 확인 |

합계: PASS 11 · NOT RUN 2 · BLOCKED 1

실패는 없습니다. 실행 기록 원본은 통합 인계 묶음의 `test-logs/final_joseon_*` · `final_browser_joseon_*`에 있습니다.

## 실행 환경

Ubuntu 24.04.5 (리눅스 클라우드 작업 공간, CPU 2코어 · 메모리 7GB) · Node v22.24.0 · Python 3.13.18 · npm 10.9.9 · Playwright 1.63.0 + Chromium(Chrome for Testing 159) · WebKit 없음 · 실제 휴대폰 없음

대상: 커밋 `d10d45fbc942195833098187f6a9f206ce1b9040` (조사용 사본, 수정 없음)

## 이번 실행

| 종류 | 테스트 | 실행 명령 | 결과 | 내용 |
|---|---|---|---|---|
| 빌드 | index.html이 src/와 같은지 | `python3 build.py --check` | **PASS** | 단위 테스트 실행의 첫 단계로 포함 |
| 단위 | 단위 테스트 전체(187개 실행 단위) | `bash tests/run_unit.sh` | **PASS** | 「ALL PASS」, PASS 187줄, 1,458초(약 24분 — 다른 테스트와 함께 돌려 느림) |
| 브라우저 | 그래픽 오류 뒤 되살리기 | `python3 tests/browser/gpu_reset.py` | **PASS** | 「ALL PASS」 |
| 브라우저 | 무료/완전판 | `python3 tests/browser/trial.py` | **PASS** |  |
| 브라우저 | 저장 파일 내보내기·가져오기 | `python3 tests/browser/save_file.py` | **PASS** |  |
| 브라우저 | 새 판 알림 | `python3 tests/browser/update.py` | **PASS** |  |
| 브라우저 | 판 도중 한국어↔간체 전환 | `python3 tests/browser/i18n_switch.py` | **PASS** |  |
| 브라우저 | 나머지 브라우저 스크립트 55개 | `python3 tests/browser/<이름>.py` | **NOT RUN** | 시간 제약. CI에서도 돌지 않음 |
| 배포 | gh-pages 반영 확인 | - | **NOT RUN** | 배포 절차가 문서에 없음. `main`과 `gh-pages`가 같은 커밋인 것만 확인 |
| 브라우저 | WebKit(사파리 엔진) 확인 | - | **BLOCKED** | 이 환경에 Playwright WebKit이 설치돼 있지 않음. 설치 뒤 `*_wk.py`/`wk.py` 실행 |
| 기기 | 실제 휴대폰(아이폰·안드로이드) 확인 | - | **NOT RUN** | 이 환경에 실제 기기가 없음. 소유자가 직접 확인 |

합계: PASS 7 · NOT RUN 3 · BLOCKED 1

## 실패와 오류

이번 실행에서 실패한 테스트는 없습니다.

## 실행하지 못한 것과 후속 실행 방법

- 나머지 브라우저 스크립트 55개와 WebKit(사파리 엔진): v23.20에서 실행함(위의 표)
- gh-pages 반영: 순서는 `HANDOVER_TO_CHATGPT.md`의 「사이트에 올리는 순서」
- 실제 휴대폰(아이폰·안드로이드) 확인 (NOT RUN): 이 환경에 실제 기기가 없음. 소유자가 직접 확인

## CI(GitHub Actions) 최종 결과

| 작업 | 브랜치 | 계기 | 결과 | 커밋 | 시각(UTC) |
|---|---|---|---|---|---|
| test | gh-pages | push | success | 8a4fc50 | 2026-12-31T20:08:05Z |
| pages build and deployment | gh-pages | dynamic | success | 8a4fc50 | 2026-12-31T20:08:04Z |
| test | main | push | success | 8a4fc50 | 2026-12-31T20:07:56Z |
| test | gh-pages | push | success | d10d45f | 2026-12-29T14:23:58Z |
| pages build and deployment | gh-pages | dynamic | success | d10d45f | 2026-12-29T14:23:57Z |
| test | main | push | success | d10d45f | 2026-12-29T14:23:55Z |

CI는 `tests/run_unit.sh` 한 가지를 돌립니다(제한 15분). `main`과 `gh-pages` 양쪽에서 돕니다. `tests/browser/`는 CI에서 돌지 않습니다.

## 문서상 기록 (이번에 다시 확인하지 않은 과거 기록)

- LOG.md의 판마다 검증 기록(자동 플레이 수백 판 비교 등)이 있습니다. 이번에는 다시 실행하지 않았습니다.
