# 냥냥 빌리지 맵 편집기 (Godot 게임 기반)

실제 게임(Godot 4.7 웹 빌드)에 편집 모드를 넣은 것이라, 플레이 화면과 똑같이 보이는 상태에서 소품을 옮깁니다.

- 플레이(일반 게임, 수정한 맵 반영): https://ziojh.github.io/symbiosis-map-editor/ · 모바일 https://ziojh.github.io/symbiosis-map-editor/mobile/ (play/ 와 같은 빌드)
- 편집기: https://ziojh.github.io/symbiosis-map-editor/?edit=1 (주소에 `edit=1`을 붙여야 편집 모드)
- 플레이(편집기 없이 일반 게임, 수정한 맵 반영): https://ziojh.github.io/symbiosis-map-editor/play/ · 모바일 https://ziojh.github.io/symbiosis-map-editor/play/mobile/ (편집기와 같은 빌드 파일을 공유)
- 기준 게임: `nogarinogarsia/symbiosis` `main` 커밋 `f459fef` (12-08, NPC 등급·개발 패널·미니게임 갱신 포함)
- 저장 파일: 게임이 읽는 `godot/assets/web/map-layout.json` 형식 그대로

## 쓰는 법

| 동작 | 방법 |
| --- | --- |
| 모드 바꾸기 | 패널의 `1 소품` · `2 장소` · `3 길·광장` 버튼, 또는 숫자키 1·2·3 |
| 소품 고르기 | (소품 모드) 클릭 (노란 고리가 표시됨) |
| 옮기기 | 끌어서 놓기, 또는 왼쪽 패널의 x·z 숫자 |
| 회전 | `Q` / `E` (Shift로 5°씩), 패널의 ↺ ↻ |
| 크기 | `R` / `F` (Shift로 0.01씩), 패널의 ＋ － |
| 복제 / 삭제 | `Ctrl+D` / `Delete` |
| 소품 추가 | 패널 아래 목록에서 이름 클릭 → 화면 가운데에 놓임 |
| 화면 이동 | `WASD` · 방향키 · 오른쪽 버튼 드래그 |
| 확대·축소 | 마우스 휠, `[` `]` |
| 장소 옮기기 | (장소 모드) 파란·초록 둥근 표시를 끌어서 놓기. 우리집·이웃집은 마당 가로·세로, 집 회전도 패널에서 |
| 길·광장 | (길·광장 모드) 주황 점 = 곡선길의 점, 보라 점 = 광장. 끌어서 옮기기, 점 추가·삭제, 길 폭, 광장 반지름·바닥 종류, 새 길·새 광장 |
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

## 아직 안 되는 것

- 계단식 지형(terrain.lines)과 바닥 텍스처 편집. 파일을 불러오면 반영은 됩니다.
- 자유 모양 마당(poly) 윤곽 편집. 현재 맵은 쓰지 않습니다.
- 모바일 터치 편집.
