# 냥냥 빌리지 맵 편집기 (웹)

마우스로 마을 소품을 놓고·옮기고·돌리고·크기를 바꿔 `map-layout.json`을 만드는 편집 사이트입니다.
화면은 Three.js 웹 버전이고, 저장되는 파일은 Godot 게임(`godot/assets/web/map-layout.json`)이 그대로 읽는 형식입니다.

편집기 화면 코드는 `cookiepobi/symbiosis` `map-261201` 브랜치(`79c3969`, 12-06)의 웹 코드에 저장·불러오기·맵 선택을 더한 것입니다.

## 0. 맵 세 개

| 맵 (`?map=`) | 출처 | 데이터 위치 | 반영할 곳 |
|---|---|---|---|
| `road` 북쪽 길 넓힌 맵 | `nogarinogarsia/symbiosis` · `zioJH/symbiosis-preview` `widen-north-world-road` `312ec06` (12-07) | `assets/maps/road/` | 그 브랜치의 `godot/assets/web/map-layout.json` |
| `main` 팀 정식 맵 | `nogarinogarsia/symbiosis` `main` `0204a17` (12-08, 맵은 93b4bb1) · 플레이 nogarinogarsia.github.io/symbiosis/play/?exhibition=1 | `assets/maps/main/` | `main`의 `godot/assets/web/map-layout.json` |
| `christmas` 크리스마스 맵 | `cookiepobi/symbiosis` `godot-christmas-npc-261205` `ed524ad` (12-06) · 플레이 cookiepobi.github.io/symbiosis/play/?theme=christmas | `assets/maps/christmas/` + `assets/themes/christmas/` | 그 브랜치의 `godot/assets/web/map-layout.json` |

각 맵 폴더에 `map-layout.json`(배치)과 `catalog.json`(그 빌드의 소품 목록)이 있고, 모델 파일은 `assets/models/props/`를 함께 씁니다.
크리스마스 맵은 `assets/themes/christmas/files.json`에 적힌 파일만 테마(눈 덮인) 버전으로 바꿔 끼우고, `props-extra.json`의 눈사람 고양이 같은 추가 소품은 배치 파일에 없어서 **편집기에서 선택되지 않습니다** (Godot도 같은 방식).

## 1. 켜기

### A. 웹 (GitHub Pages)
`https://<계정>.github.io/<저장소>/editor.html` 에서 맵을 고릅니다. 편집기 왼쪽 위 "맵" 선택으로도 바꿀 수 있어요. Chrome 또는 Edge 권장.

- **💾 저장**: 처음 한 번 "다른 이름으로 저장" 창이 뜹니다. 저장소 폴더의 `godot/assets/web/map-layout.json`을 고르면 이후 Ctrl+S는 같은 파일에 덮어씁니다. (탭을 닫으면 다시 골라야 해요)
- **⬇ 내려받기**: 저장 창 없이 `map-layout.json`을 다운로드합니다. 다른 브라우저는 자동으로 이 방식으로 저장돼요.
- **📂 파일 불러오기**: 저장소의 `map-layout.json`을 열어 이어서 편집합니다.
- 저장하지 않은 편집은 브라우저에 자동 보관되고, 다음에 열면 "이어서 편집"을 물어봅니다.

### B. 내 PC (Windows)
`START_EDITOR.bat` 더블클릭 → 브라우저가 열립니다. 파이썬·Node 없이 PowerShell만으로 돌아갑니다.
저장하면 이 폴더의 `assets/maps/<맵>/map-layout.json`에 바로 쓰이고, 이전 파일은 `layout-backups/`에 남습니다.

## 2. 조작

| 동작 | 방법 |
|---|---|
| 놓기 | 왼쪽 "배경 에셋"에서 고른 뒤 땅 클릭 (Esc/우클릭으로 끝) |
| 옮기기 | 끌기 (Shift: 1칸 단위) |
| 회전 | Q / E (15°), 또는 패널의 슬라이더 |
| 크기 | - / = 키, 주황 손잡이 끌기, 또는 패널 숫자 |
| 삭제 / 복제 | Delete / Ctrl+D |
| 되돌리기 | Ctrl+Z / Ctrl+Shift+Z |
| 화면 | 빈 땅 끌기 · WASD · 휠 |
| 저장 | Ctrl+S |

장소(우리집·교배집·동물샵·도서관·이웃집·시작 위치)는 옮기기만 됩니다.

## 3. 게임에 반영

1. 저장한 `map-layout.json`을 저장소의 `godot/assets/web/map-layout.json`에 넣습니다. (최신 브랜치에서, 다른 사람이 고친 게 있으면 덮어쓰지 말고 비교)
2. Godot 4.7에서 `godot/project.godot` 열고 F5로 확인.
3. 웹 내보내기 → `play/` 갱신 → push는 사용자가 말할 때만.

저장 형식은 원본과 같은 2칸 들여쓰기이며 값은 그대로입니다. 단 파이썬이 쓴 `1.0` 같은 수는 `1`로 저장되어 diff에 그 줄이 나타날 수 있어요(값은 같음).

## 4. 알아 둘 점

- 화면은 웹 버전이라 Godot 최종 모습과 조금 다릅니다. 위치·회전·크기는 그대로 반영되지만 길·계단 모양은 Godot에서 확인하세요.
- 카탈로그에 없는 에셋(아직 모델 파일이 없는 것)은 화면에 보이지 않지만, 저장할 때 **지워지지 않고 그대로 보존**됩니다.
- 열면 보이는 경고(입간판 → 교배집 입구 등)는 원래 맵 상태입니다.
- 에셋 색·채도 보정은 없습니다(원본 그대로).

## 5. 폴더

| 경로 | 내용 |
|---|---|
| `editor.html` | 맵 고르는 입구. `editor-road.html`·`editor-main.html`·`editor-christmas.html`은 바로 가기 |
| `index.html`, `js/`, `css/` | 웹 게임 + 편집기 (`js/map-editor.js`, 맵 목록은 `js/maps.js`) |
| `assets/maps/<맵>/` | 편집하는 맵 `map-layout.json` + 그 빌드의 `catalog.json` |
| `assets/models/props/` | 소품 GLB (세 맵 공용, 12-07 카탈로그 61종 + 크리스마스용 `grandma_tea_set_261206`) |
| `assets/themes/christmas/` | 크리스마스 테마 모델·텍스처·캐릭터, `files.json`, `props-extra.json` |
| `assets/textures/` | 바닥 텍스처 |
| `tools/server.ps1`, `START_EDITOR.bat` | 로컬 저장 서버 (127.0.0.1 전용) |
| `tools/asset-editor.mjs`, `asset-editor.html` | 에셋 추가·교체 (Node 필요, 로컬 전용) |
| `layout-backups/` | 이전 맵 (`map-layout-261201-web.json`은 12-01 웹 맵) |

## 6. 새 에셋 넣기

GLB를 `assets/models/props/`에 넣고 `catalog.json`에 항목 추가 (`id, name, category, file, size, bbox, tris, collider, bytes, thumb`).
게임에 넣을 땐 저장소의 `godot/assets/web/models/props/`에도 같은 파일·항목을 넣고 Godot에서 가져오기.
