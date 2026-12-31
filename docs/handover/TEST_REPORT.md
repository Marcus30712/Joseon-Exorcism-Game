# TEST_REPORT — Joseon-Exorcism-Game

> Claude → ChatGPT 개발환경 이전을 위한 인계 문서입니다. 작성일 2026-12-31.
> 조사 기준 커밋: `d10d45fbc942195833098187f6a9f206ce1b9040` (`main`, 2026-12-29T14:23:52Z). 이 커밋의 파일과 GitHub 기록, 그리고 이날 실제로 실행한 결과만 적었습니다.
> 확인하지 못한 것은 **미확인**, 실행하지 않은 것은 **NOT RUN**으로 적었습니다.

- **PASS**: 실제 실행 후 통과 · **FAIL**: 실제 실행 후 실패 · **BLOCKED**: 환경이나 의존성 문제로 실행 불가 · **NOT RUN**: 아직 실행하지 않음
- 아래 「이번 실행」 표는 모두 **2026-12-31에 실제로 실행한 결과**입니다. 저장소 문서(LOG.md 등)에 적힌 과거의 테스트 기록은 「문서상 기록」 절에 따로 두었습니다.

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

- 나머지 브라우저 스크립트 55개 (NOT RUN): 시간 제약. CI에서도 돌지 않음 → `python3 tests/browser/<이름>.py`
- gh-pages 반영 확인 (NOT RUN): 배포 절차가 문서에 없음. `main`과 `gh-pages`가 같은 커밋인 것만 확인
- WebKit(사파리 엔진) 확인 (BLOCKED): 이 환경에 Playwright WebKit이 설치돼 있지 않음. 설치 뒤 `*_wk.py`/`wk.py` 실행
- 실제 휴대폰(아이폰·안드로이드) 확인 (NOT RUN): 이 환경에 실제 기기가 없음. 소유자가 직접 확인

## CI(GitHub Actions) 최종 결과

| 작업 | 브랜치 | 계기 | 결과 | 커밋 | 시각(UTC) |
|---|---|---|---|---|---|
| test | gh-pages | push | success | d10d45f | 2026-12-29T14:23:58Z |
| pages build and deployment | gh-pages | dynamic | success | d10d45f | 2026-12-29T14:23:57Z |
| test | main | push | success | d10d45f | 2026-12-29T14:23:55Z |

CI는 `tests/run_unit.sh` 한 가지를 돌립니다(제한 15분). `main`과 `gh-pages` 양쪽에서 돕니다. `tests/browser/`는 CI에서 돌지 않습니다.

## 문서상 기록 (이번에 다시 확인하지 않은 과거 기록)

- LOG.md의 판마다 검증 기록(자동 플레이 수백 판 비교 등)이 있습니다. 이번에는 다시 실행하지 않았습니다.
