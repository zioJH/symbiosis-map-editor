import { G, load, newGame, tick, save, loadIssue } from './game.js';
import { showRecovery } from './recovery.js';
import { preloadModelCat } from './model-cat.js';
import { preloadHumans } from './model-human.js';
import { loadMapLayout, setMapLayout, getMapLayout, placeAssetIds } from './map-layout.js';
import { preloadAssets } from './props.js';
import { loadLook, addLookToggle } from './look.js';
import { preloadNpcModels } from './npc-models.js';
import { MAP_ID } from './maps.js';

// Blender 고양이 모델을 먼저 불러옴(실패하면 기본 코드 고양이). ?cat=classic 이면 기존 고양이
const query = new URLSearchParams(location.search);
await loadLook();   // 비포/애프터 비교용 (look.js)
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
// 사람 캐릭터(집사·이웃)도 함께. ?human=classic 이면 예전 코드 아바타
await Promise.all([query.get('cat') !== 'classic' ? preloadModelCat() : null, query.get('human') !== 'classic' ? preloadHumans() : null, loadMapLayout().then(() => query.get('npc') !== 'classic' ? preloadNpcModels(getMapLayout().places?.neighbors?.slots?.length || 5) : null)]);
// 편집 모드(?edit=1): 이 사이트는 맵 편집기 전용이라 GitHub Pages 등 어느 주소에서든 열림.
// 저장 전 편집본(장소 모양을 바꾸면 새로고침하며 이어감 · 불러온 파일)이 있으면 그걸로
const editing = query.get('edit') === '1';
if (editing) { try { const draft = JSON.parse(sessionStorage.getItem('mapLayoutDraft:' + MAP_ID) || 'null'); if (draft?.layout) setMapLayout(draft.layout); } catch {} }
// 장소 모양(건물·울타리·쉼터)에 쓴 에셋은 월드를 만들기 전에 미리 불러옴
await preloadAssets(placeAssetIds(getMapLayout()));

async function start() {
  tick(); save();
  const { init, U } = await import('./ui.js');
  const development=['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).get('dev')==='1';
  init({development});
  if (local && !editing) addLookToggle();   // 예전 색 비교 버튼: 편집 모드에선 숨김
  if(development){window.__game = G;window.__ui = U;}
  // 맵 편집 모드: ?edit=1. 저장은 로컬 서버(tools/server.ps1)면 파일에 바로, 아니면 파일 저장 대화상자·내려받기
  if(editing){const {startEditor}=await import('./map-editor.js');startEditor(U.world);}
}
if (load()) await start();
else if (loadIssue) showRecovery(start);
else { newGame(); await start(); }
