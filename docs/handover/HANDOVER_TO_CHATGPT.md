# HANDOVER_TO_CHATGPT — Joseon-Exorcism-Game

> Claude → ChatGPT 개발환경 이전을 위한 인계 문서입니다. 작성일 2026-12-31.
> 조사 기준 커밋: `d10d45fbc942195833098187f6a9f206ce1b9040` (`main`, 2026-12-29T14:23:52Z). 이 커밋의 파일과 GitHub 기록, 그리고 이날 실제로 실행한 결과만 적었습니다.
> 확인하지 못한 것은 **미확인**, 실행하지 않은 것은 **NOT RUN**으로 적었습니다.
> **2027-01-01, v23.20을 올리며 고침**: 지금 판, 사이트에 올리는 순서, 아직 확인되지 않은 것.

## 30초 요약

- **무엇**: 조선 진혼록 (朝鮮鎭魂錄) — 옛 이름 조선퇴마록 — 조선을 무대로 한 도트 로그라이크 웹 게임(한국어·간체). 어둠 퇴마록과 템플릿의 원본
- **어디**: https://github.com/Marcus30712/Joseon-Exorcism-Game · https://marcus30712.github.io/Joseon-Exorcism-Game/
- **지금**: v23.20 (2027-01-01). 열린 PR·이슈 없음. 이 폴더는 v23.19.1(`d10d45f`)을 조사해 쓰고, 달라진 곳만 v23.20에 맞췄습니다.
- **상태**: PARTIAL — 일부 자료 또는 검증이 미완료
- **가장 급한 것**: 소유자와 라이선스·출시 방침 정리(가장 먼저)

## 먼저 읽을 것 (이 순서로)

1. 이 문서
2. `docs/기술-구조.md`
3. `tools/README.md`(빌드와 도구)
4. `README.md`의 「한눈에 보기」와 「출처와 라이선스」
5. `NOTICE.md`와 `LICENSE_AND_ASSET_REPORT.md`
6. `LOG.md` 맨 위 「한눈에 보기」 표에서 v23.x 줄

## 일을 시작하는 순서

1. `docs/기술-구조.md`와 `tools/README.md`를 읽는다
2. `bash tests/run_unit.sh`가 통과하는지 확인한다
3. `src/`만 고치고 `python3 build.py`
4. 화면 글을 고치면 간체 번역도 함께
5. 판을 올릴 때 `GAME_VER`와 LOG.md

## 사이트에 올리는 순서

소유자가 「푸시」를 승인한 뒤에만 합니다. 사이트는 `gh-pages` 브랜치에서 나오므로 `main`에 합치는 것만으로는 바뀌지 않습니다.

1. 작업 브랜치를 올리고 `main`으로 PR을 연다
2. PR의 `test` 검사(단위 테스트 전부)가 통과하면 병합 커밋으로 합친다
3. `gh-pages`를 `main`과 같은 커밋으로 맞춘다: `git fetch origin && git push origin origin/main:refs/heads/gh-pages`
4. 몇 분 뒤 https://marcus30712.github.io/Joseon-Exorcism-Game/version.json 의 판 번호와 실제 화면을 본다

문서만 바뀐 것은 3을 미뤄도 사이트가 그대로입니다.

## 꼭 지킬 것

- `index.html`을 직접 고치지 않는다
- LICENSE·NOTICE·LICENSE-MIT-v22.7.txt를 임의로 고치지 않는다
- 완전판 코드 원문을 어디에도 적지 않는다
- 옛 기록의 「조선퇴마록」 표기는 고치지 않는다(README 등 지금 화면에 보이는 곳은 `game_name` 테스트가 지킴)
- 커밋 히스토리를 다시 쓰지 않는다(MIT로 공개된 옛 판이 히스토리에 있음)

## 자주 쓰는 명령

```bash
bash tests/run_unit.sh                 # 단위 테스트 전부. build --check 포함
python3 build.py                       # src/ → index.html, sw.js, version.json
python3 build.py --check
python3 tests/browser/gpu_reset.py     # 그래픽 장치가 다시 시작돼도 그림이 남는지(Playwright 필요)
node tools/full_code.js <새 코드>      # 완전판 코드의 해시 바꾸기 — 코드 원문은 어디에도 적지 않는다
```

## 소유자와 일하는 방법

- 소유자는 프로그래머가 아닙니다. **한국어, 일상적인 말**로 설명하고, 기술 용어는 처음 나올 때 풀어 씁니다.
- 승인 단어는 둘입니다. **「커밋」** = 작업 브랜치에 저장까지. **「푸시」** = GitHub에 올리고 PR을 열어 `main`에 합쳐 사이트에 반영하는 것까지 한 번에. PR은 기록으로 남깁니다.
- 커밋, 푸시, 합치기, 배포, 삭제, 되돌릴 수 없는 일은 **하기 전에 묻습니다.** 승인 한 번은 한 가지 일에만 해당합니다.
- 브랜치 삭제, 커밋 히스토리 다시 쓰기, 강제 푸시는 하지 않습니다.
- 확인하지 않은 것을 「됐다」고 말하지 않습니다. 실행한 테스트와 문서에 적힌 기록을 구분해서 말합니다.

## 아직 확인되지 않은 것

- Required Notice: 확인 필요 — 저장소가 `Marcus30712`로 옮겨졌으나 고지의 주소는 그대로입니다. 저작권 고지라 이번에 고치지 않았습니다.
- 저작권자 표기: 미확인 — 같은 사람임을 밝힌 문서가 저장소 안에 없습니다
- 파생 프로젝트: 미확인 — 저작권자 본인이 한 일이라면 문제없을 수 있으나, 이 문서는 단정하지 않습니다. 소유자 확인이 필요합니다.
- 브라우저 스크립트와 WebKit(사파리 엔진): v23.20에서 모두 실행했습니다(`TEST_REPORT.md`)
- 실제 휴대폰(아이폰·안드로이드) 확인: NOT RUN

## 이 저장소 밖의 자료

8개 저장소를 함께 다루는 통합 문서(`MASTER_PROJECT_PLAN.md`, `CHATGPT_PROJECT_GUIDE.md`, `DEVELOPMENT_WORKFLOW.md`, `CROSS_PROJECT_DEPENDENCIES.md`, `GLOBAL_SECURITY_POLICY.md`, `GLOBAL_LICENSE_POLICY.md`, `CHATGPT_HANDOVER_CHECKLIST.md`, `CHATGPT_HANDOVER_SUMMARY.md`)는 소유자가 따로 가지고 있는 **통합 인계 묶음**에 있습니다.
