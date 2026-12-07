# 냥냥 빌리지 맵 편집기 (Godot 게임 기반)

실제 게임(Godot 4.7 웹 빌드)에 편집 모드를 넣은 것이라, 플레이 화면과 똑같이 보이는 상태에서 소품을 옮깁니다.

- 편집기: https://ziojh.github.io/symbiosis-map-editor/ (주소에 `edit=1`이 자동으로 붙음)
- 기준 게임: `nogarinogarsia/symbiosis` `main` 커밋 `0204a17` (12-08)
- 저장 파일: 게임이 읽는 `godot/assets/web/map-layout.json` 형식 그대로

## 쓰는 법

| 동작 | 방법 |
| --- | --- |
| 소품 고르기 | 클릭 (노란 고리가 표시됨) |
| 옮기기 | 끌어서 놓기, 또는 왼쪽 패널의 x·z 숫자 |
| 회전 | `Q` / `E` (Shift로 5°씩), 패널의 ↺ ↻ |
| 크기 | `R` / `F` (Shift로 0.01씩), 패널의 ＋ － |
| 복제 / 삭제 | `Ctrl+D` / `Delete` |
| 소품 추가 | 패널 아래 목록에서 이름 클릭 → 화면 가운데에 놓임 |
| 화면 이동 | `WASD` · 방향키 · 오른쪽 버튼 드래그 |
| 확대·축소 | 마우스 휠, `[` `]` |
| 되돌리기 / 다시 | `Ctrl+Z` / `Ctrl+Y` |
| 저장 | `Ctrl+S` 또는 💾 버튼 → `map-layout.json` 내려받기 |
| 불러오기 | 📂 버튼으로 `map-layout.json` 선택 (장소·길까지 모두 반영되어 다시 뜸) |

저장 안 한 편집은 브라우저에 남아 있다가 다음에 열 때 자동으로 이어집니다. 원본으로 돌아가려면 패널의 "원본으로 되돌리기".

## 게임에 반영

내려받은 `map-layout.json`을 팀 저장소의 `godot/assets/web/map-layout.json` 자리에 넣고 커밋하면 됩니다. 숫자 표기(`0` ↔ `0.0`)만 다를 수 있고 값은 같습니다.

## 만든 방법

- 편집 모드 코드: 팀 저장소 `godot/scripts/editor/map_editor.gd` (새 파일) + `godot/scripts/main.gd`에 `edit=1`일 때 편집기를 띄우는 분기. 일반 플레이에는 영향이 없고, 편집 모드는 게임 저장 데이터를 건드리지 않습니다(메모리 저장소만 사용).
- 웹 내보내기: Godot 4.7.2 `--headless --export-release Web`, 그다음 `godot/web/make_pages.ps1`(팀의 `make_pages.py`와 같은 일을 하는 PowerShell 판, `-EditDefault`로 `edit=1` 자동 부여)로 .pck를 95MB 조각으로 나눠 이 저장소에 올림.
- 이 저장소는 결과물만 담습니다. 소스 변경은 로컬 팀 저장소 복제본(`C:\Users\user\Documents\symbiosis`)의 `map-editor` 브랜치에 있습니다.

## 아직 안 되는 것 (2차 예정)

- 장소(우리집·교배집·동물샵·도서관·이웃집) 옮기기, 길·광장·지형 편집. 불러오기로는 반영되지만 화면에서 직접 바꾸는 UI는 아직 없습니다.
- 모바일 터치 편집.
