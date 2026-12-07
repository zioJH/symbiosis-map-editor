// 편집할 수 있는 맵 목록. ?map=<id> 로 고름 (없으면 road).
// 각 맵은 assets/maps/<id>/map-layout.json(배치) + catalog.json(그 빌드의 소품 목록)을 쓰고, 모델 파일은 assets/models/props/ 를 함께 씀.
// theme 이 있으면 assets/themes/<theme>/files.json 에 적힌 파일만 테마 폴더 것으로 바꿔 끼움 (look.js)
export const MAPS = {
  road: {
    label: '북쪽 길 넓힌 맵',
    note: '팀 저장소 widen-north-world-road 브랜치 · 커밋 312ec06 (12-07) · 미리보기 ziojh.github.io/symbiosis-preview/play/',
    dir: 'maps/road/', theme: '',
    target: 'godot/assets/web/map-layout.json (widen-north-world-road)',
  },
  main: {
    label: '팀 정식 맵',
    note: '팀 저장소 main · 커밋 0204a17 (12-08) · 플레이 nogarinogarsia.github.io/symbiosis/play/?exhibition=1',
    dir: 'maps/main/', theme: '',
    target: 'godot/assets/web/map-layout.json (main)',
  },
  christmas: {
    label: '크리스마스 맵',
    note: 'cookiepobi/symbiosis godot-christmas-npc-261205 · 커밋 ed524ad (12-06) · 플레이 cookiepobi.github.io/symbiosis/play/?theme=christmas',
    dir: 'maps/christmas/', theme: 'christmas',
    target: 'godot/assets/web/map-layout.json (godot-christmas-npc-261205)',
  },
};
export const DEFAULT_MAP = 'road';
const q = new URLSearchParams(location.search);
export const MAP_ID = MAPS[q.get('map')] ? q.get('map') : DEFAULT_MAP;
export const MAP = MAPS[MAP_ID];
/* assets/ 기준 상대 경로 → 절대 주소 */
export const mapAsset = rel => new URL('../assets/' + MAP.dir + rel, import.meta.url).href;
