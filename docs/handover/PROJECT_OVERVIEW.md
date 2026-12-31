# PROJECT_OVERVIEW — Joseon-Exorcism-Game

> Claude → ChatGPT 개발환경 이전을 위한 인계 문서입니다. 작성일 2026-12-31.
> 조사 기준 커밋: `d10d45fbc942195833098187f6a9f206ce1b9040` (`main`, 2026-12-29T14:23:52Z). 이 커밋의 파일과 GitHub 기록, 그리고 이날 실제로 실행한 결과만 적었습니다.
> 확인하지 못한 것은 **미확인**, 실행하지 않은 것은 **NOT RUN**으로 적었습니다.
> **2027-01-01, v23.20을 올리며 고침**: 현재 판, 배포 방식, 이전 준비 상태, 파일과 브랜치의 수.

## 조선 진혼록 (朝鮮鎭魂錄) — 옛 이름 조선퇴마록

요괴가 들끓는 조선 팔도를 일곱 퇴마사가 걷는 **도트 그래픽 로그라이크 웹 게임**입니다. 《뱀파이어 서바이버즈》식 자동 전투 위에 조선의 직업·신령·요괴를 얹었습니다. 한국어와 간체 중국어를 지원합니다.

- **이름**: v23.13까지 「조선퇴마록」, v23.14부터 「조선 진혼록」. 옛 기록은 그때 이름 그대로 둡니다(LOG.md 머리말).
- **지금 들어 있는 것**(README): 퇴마사 7, 전직 갈래 14, 직업 기술 84, 15막(1부 10막 + 2부 5막), 요괴 99종, 막 보스 15·중간 보스 15, 무기 36, 보패 29, 과업 142, 배경음 31.
- **무료/완전판**: 제1~5막 무료, 완전판 코드를 넣으면 제15막까지(`src/js/05c_trial.js`, v23.3).
- 어둠 퇴마록과 Roguelike-Template의 **원본**입니다.

## 기본 정보

| 항목 | 내용 |
|---|---|
| 분류 | A. 게임 |
| 저장소 | https://github.com/Marcus30712/Joseon-Exorcism-Game (공개) |
| 서비스 주소 | https://marcus30712.github.io/Joseon-Exorcism-Game/ |
| 현재 판 | v23.20 (2027-01-01) |
| 기본 브랜치 | `main` |
| 조사 기준 커밋 | `d10d45fbc942195833098187f6a9f206ce1b9040` |
| 배포 방식 | 작업 브랜치 → PR → `main`에 합친 뒤, `gh-pages`를 `main`과 같은 커밋으로 맞춥니다. 사이트(GitHub Pages)는 `gh-pages`에서 나옵니다. 명령은 `HANDOVER_TO_CHATGPT.md`의 「사이트에 올리는 순서」. |
| 라이선스(요약) | PolyForm Noncommercial 1.0.0 (v22.8부터) / MIT (v22.7까지), 저작권 표기 Arthur |
| 파일 수 / 크기 | 2463개 / 38.8MB |
| 브랜치 / PR | 브랜치 38개 · PR 26개(합쳐짐 26, 열림 0) |
| 이전 준비 상태 | **PARTIAL — 일부 자료 또는 검증이 미완료** — 코드와 테스트는 안정적이지만 라이선스(PolyForm Noncommercial)와 출시 계획 사이의 정리가 남아 있습니다. |

## 기술 스택

- HTML/CSS/자바스크립트(프레임워크·외부 라이브러리 없음), Canvas 2D
- Python 3(빌드 `build.py`, 그림·배경음·카드뉴스 생성 도구)
- Node 22(단위 테스트 하네스)
- Playwright + Chromium/WebKit(브라우저 확인, 선택)
- Google Fonts(실행 중에 불러옴)
- GitHub Actions(단위 테스트), GitHub Pages(gh-pages 브랜치)

## 이 폴더의 문서

| 문서 | 내용 |
|---|---|
| `PROJECT_OVERVIEW.md` | 무엇인지, 어디에 있는지, 지금 어떤 상태인지 |
| `ARCHITECTURE.md` | 코드가 어떻게 짜여 있는지와 프로젝트 고유의 구조 |
| `REPOSITORY_MAP.md` | 폴더와 파일의 지도, 손대면 안 되는 생성물 |
| `FILE_INVENTORY.csv` | 전체 파일 목록(경로·유형·크기·역할·관리 메모) |
| `DEVELOPMENT_STATUS.md` | 끝난 일, 남은 일(이관 목록), GitHub 상태 |
| `TEST_REPORT.md` | 이번에 실제로 실행한 테스트와 결과 |
| `LICENSE_AND_ASSET_REPORT.md` | 라이선스와 에셋 출처 |
| `KNOWN_ISSUES.md` | 알려진 문제와 한계 |
| `NEXT_DEVELOPMENT_PLAN.md` | 다음에 할 일의 순서 |
| `HANDOVER_TO_CHATGPT.md` | ChatGPT가 가장 먼저 읽을 한 장 |

보안 점검 결과는 공개 저장소에 올리지 않고 소유자가 가진 통합 인계 묶음에만 두었습니다.
