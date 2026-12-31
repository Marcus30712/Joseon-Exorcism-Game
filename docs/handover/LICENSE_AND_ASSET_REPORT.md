# LICENSE_AND_ASSET_REPORT — Joseon-Exorcism-Game

> Claude → ChatGPT 개발환경 이전을 위한 인계 문서입니다. 작성일 2026-12-31.
> 조사 기준 커밋: `d10d45fbc942195833098187f6a9f206ce1b9040` (`main`, 2026-12-29T14:23:52Z). 이 커밋의 파일과 GitHub 기록, 그리고 이날 실제로 실행한 결과만 적었습니다.
> 확인하지 못한 것은 **미확인**, 실행하지 않은 것은 **NOT RUN**으로 적었습니다.

이 문서는 **있는 그대로의 기록**입니다. 라이선스 파일과 저작권 고지는 이번 작업에서 하나도 고치지 않았습니다. 권리자가 확인되지 않거나 상업적 이용 허락이 분명하지 않은 것은 **미확인**으로 적었고, 가능하다고 단정하지 않았습니다. (법률 자문이 아닙니다.)

| 대상 | 내용 | 근거(저장소 안) | 상태 |
|---|---|---|---|
| v22.8부터의 저장소 전체(코드·글·도트 그림·소리·배경음) | PolyForm Noncommercial License 1.0.0 — 보기·공부·고치기·비상업 배포 가능, **판매 등 상업 이용 불가**(저작권자 허락 필요) | `LICENSE`, `NOTICE.md`, README 「출처와 라이선스」 | 확인 |
| v22.7까지(커밋 `fe28c14` 이전) | MIT License, 저작권 표기 「Arthur」 | `LICENSE-MIT-v22.7.txt`, `NOTICE.md` | 확인(이미 MIT로 공개된 판은 그 조건으로 남음) |
| Required Notice | `Copyright (c) 2026 Arthur (https://github.com/Fullcharge13/Joseon-Exorcism-Game)` — 주소가 옛 계정 | `NOTICE.md` | **확인 필요** — 저장소가 `Marcus30712`로 옮겨졌으나 고지의 주소는 그대로입니다. 저작권 고지라 이번에 고치지 않았습니다. |
| 저작권자 표기 | 「Arthur」. 어둠 퇴마록·Roguelike-Template은 「Marcus30712」, CX 2회차는 「Marcus Shim」 | 각 저장소 LICENSE | **미확인** — 같은 사람임을 밝힌 문서가 저장소 안에 없습니다 |
| 파생 프로젝트 | 어둠 퇴마록(v22.8에서 복사), Roguelike-Template(이 게임에서 뼈대를 옮김)은 PolyForm NC가 적용된 판에서 나왔고 각각 All rights reserved로 표기됨 | 어둠 퇴마록 `NOTICE.md`·`LOG.md`, Roguelike-Template `LOG.md`·`CLAUDE.md` | **미확인** — 저작권자 본인이 한 일이라면 문제없을 수 있으나, 이 문서는 단정하지 않습니다. 소유자 확인이 필요합니다. |
| 글꼴 | Song Myung, Gowun Dodum, Silkscreen, Noto Serif SC, Noto Sans SC — 저장소에 없고 Google Fonts에서 불러옴 | `NOTICE.md` | 확인(개별 글꼴 라이선스 전문은 확인하지 않음) |
| 요괴·설화 출처 | README 「출처와 라이선스」, `docs/specs/2026-12-03-요괴-출처-정리.md`(한국민족문화대백과사전 등) | 해당 문서 | 확인(문서 기준) |
| mankidev/codixel (MIT) | 생각만 빌려 새로 씀. 코드·그림은 가져오지 않음 | README | 확인(문서 기준) |
| 게임 이름·로고 | 라이선스가 허락하는 대상이 아님 | `NOTICE.md` | 확인 |
| 상업적 이용·재배포 | 제3자는 불가. 저작권자 본인의 상업 출시는 라이선스가 막지 않지만, 공개 저장소의 PolyForm NC 조건과 출시 방침을 함께 정리해야 함 | `LICENSE` | 소유자 결정 필요 |

## 소유자 확인이 필요한 것

- **Required Notice** — 확인 필요 — 저장소가 `Marcus30712`로 옮겨졌으나 고지의 주소는 그대로입니다. 저작권 고지라 이번에 고치지 않았습니다.
- **저작권자 표기** — 미확인 — 같은 사람임을 밝힌 문서가 저장소 안에 없습니다
- **파생 프로젝트** — 미확인 — 저작권자 본인이 한 일이라면 문제없을 수 있으나, 이 문서는 단정하지 않습니다. 소유자 확인이 필요합니다.
- **상업적 이용·재배포** — 소유자 결정 필요

## 지킬 것

- LICENSE · NOTICE · 저작권 고지를 임의로 바꾸지 않는다.
- 외부 라이브러리·글꼴·그림·음원·데이터를 새로 넣을 때는 출처와 라이선스를 이 문서와 README에 함께 적는다.
- 다른 저장소의 코드를 가져올 때는 그 저장소의 조건을 먼저 확인한다(통합 문서 `GLOBAL_LICENSE_POLICY.md`).
