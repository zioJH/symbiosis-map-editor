# 냥냥 빌리지 맵 편집기 (웹)

마우스로 마을 소품을 놓고·옮기고·돌리고·크기를 바꿔 `map-layout.json`을 만드는 편집 사이트입니다.
화면은 Three.js 웹 버전이고, 저장되는 파일은 Godot 게임(`godot/assets/web/map-layout.json`)이 그대로 읽는 형식입니다.

- 맵 기준: 팀 저장소 `widen-north-world-road` 브랜치, 커밋 `312ec06` (2026-12-07)
- 편집기 화면 코드: 12-01 웹 버전(`map-261201` `891c8cc`) + 저장·불러오기 보완

## 1. 켜기

### A. 웹 (GitHub Pages)
`https://<계정>.github.io/<저장소>/editor.html` 을 엽니다. Chrome 또는 Edge 권장.

- **💾 저장**: 처음 한 번 "다른 이름으로 저장" 창이 뜹니다. 저장소 폴더의 `godot/assets/web/map-layout.json`을 고르면 이후 Ctrl+S는 같은 파일에 덮어씁니다. (탭을 닫으면 다시 골라야 해요)
- **⬇ 내려받기**: 저장 창 없이 `map-layout.json`을 다운로드합니다. 다른 브라우저는 자동으로 이 방식으로 저장돼요.
- **📂 파일 불러오기**: 저장소의 `map-layout.json`을 열어 이어서 편집합니다.
- 저장하지 않은 편집은 브라우저에 자동 보관되고, 다음에 열면 "이어서 편집"을 물어봅니다.

### B. 내 PC (Windows)
`START_EDITOR.bat` 더블클릭 → 브라우저가 열립니다. 파이썬·Node 없이 PowerShell만으로 돌아갑니다.
저장하면 이 폴더의 `assets/map-layout.json`에 바로 쓰이고, 이전 파일은 `layout-backups/`에 남습니다.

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
| `editor.html` | 편집기 입구 (`index.html?edit=1`로 이동) |
| `index.html`, `js/`, `css/` | 웹 게임 + 편집기 (`js/map-editor.js`) |
| `assets/map-layout.json` | 편집하는 맵 |
| `assets/models/props/` | 소품 GLB + `catalog.json` |
| `assets/textures/` | 바닥 텍스처 |
| `tools/server.ps1`, `START_EDITOR.bat` | 로컬 저장 서버 (127.0.0.1 전용) |
| `tools/asset-editor.mjs`, `asset-editor.html` | 에셋 추가·교체 (Node 필요, 로컬 전용) |
| `layout-backups/` | 이전 맵 (`map-layout-261201-web.json`은 12-01 웹 맵) |

## 6. 새 에셋 넣기

GLB를 `assets/models/props/`에 넣고 `catalog.json`에 항목 추가 (`id, name, category, file, size, bbox, tris, collider, bytes, thumb`).
게임에 넣을 땐 저장소의 `godot/assets/web/models/props/`에도 같은 파일·항목을 넣고 Godot에서 가져오기.
