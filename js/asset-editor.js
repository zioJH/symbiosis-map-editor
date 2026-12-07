import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { inspectGlb } from './asset-glb.js';

const elements = Object.fromEntries([...document.querySelectorAll('[id]')].map(node => [node.id, node]));
let mode = 'replace', catalog, preview, model, sequence = 0, busy = false;

function selected() {
  return catalog?.assets.find(entry => entry.id === elements.asset.value);
}
function setMode(next) {
  mode = next;
  const replacing = mode === 'replace';
  elements.replace.setAttribute('aria-pressed', replacing);
  elements.add.setAttribute('aria-pressed', !replacing);
  elements.target.hidden = !replacing;
  elements.newId.hidden = replacing;
  elements.id.disabled = replacing;
  elements.id.required = !replacing;
  elements.save.textContent = replacing ? '교체 저장' : '추가 저장';
  const entry = replacing ? selected() : null;
  elements.name.value = entry?.name ?? '';
  elements.category.value = entry?.category ?? 'prop';
  elements.collider.value = entry?.collider ?? 'none';
}
async function refresh(id) {
  const response = await fetch('./__asset');
  if (!response.ok) throw new Error('로컬 에셋 서버에서 편집기를 열어 주세요.');
  catalog = await response.json();
  elements.asset.replaceChildren(...catalog.assets.map(asset => new Option(asset.name + ' · ' + asset.id, asset.id)));
  if (id) elements.asset.value = id;
}
function createPreview() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0xdce9dd);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 10000);
  const controls = new OrbitControls(camera, renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc2cbbb, 2));
  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(4, 8, 6);
  scene.add(light);
  elements.viewport.prepend(renderer.domElement);
  const draw = () => renderer.render(scene, camera);
  controls.addEventListener('change', draw);
  new ResizeObserver(() => {
    const { clientWidth, clientHeight } = elements.viewport;
    if (!clientWidth || !clientHeight) return;
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight, false);
    draw();
  }).observe(elements.viewport);
  return { scene, camera, controls, draw };
}
function dispose(root) {
  root.traverse(node => {
    if (!node.isMesh) return;
    node.geometry.dispose();
    for (const material of [].concat(node.material)) {
      for (const item of Object.values(material)) if (item?.isTexture) item.dispose();
      material.dispose();
    }
  });
}
function clearModel() {
  if (model) {
    preview.scene.remove(model);
    dispose(model);
    preview.draw();
  }
  model = null;
  elements.empty.hidden = false;
  elements.stats.textContent = '';
}
let candidate;
elements.file.addEventListener('change', async () => {
  const token = ++sequence;
  clearModel();
  candidate = null;
  elements.save.disabled = true;
  const file = elements.file.files[0];
  if (!file) return;
  try {
    if (file.size > 32 * 1024 * 1024) throw new Error('32 MB 이하의 GLB를 선택해 주세요.');
    elements.status.textContent = '모델을 읽는 중…';
    const bytes = await file.arrayBuffer();
    inspectGlb(new Uint8Array(bytes));
    const gltf = await new GLTFLoader().parseAsync(bytes, '');
    if (token !== sequence) return dispose(gltf.scene);
    const root = gltf.scene;
    const box = new THREE.Box3().setFromObject(root, true);
    let tris = 0;
    root.traverse(node => {
      if (node.isMesh) tris += Math.floor((node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3);
    });
    const size = box.getSize(new THREE.Vector3());
    if (!tris || !Number.isFinite(size.length()) || !size.length()) {
      dispose(root);
      throw new Error('표시할 삼각형 메시가 없습니다.');
    }
    preview ??= createPreview();
    const { scene, camera, controls, draw } = preview;
    model = root;
    scene.add(root);
    box.getCenter(controls.target);
    camera.position.copy(controls.target).add(new THREE.Vector3(1, 0.65, 1).normalize().multiplyScalar(size.length() * 1.65));
    camera.near = size.length() / 1000;
    camera.far = size.length() * 100;
    camera.updateProjectionMatrix();
    controls.update();
    draw();
    elements.empty.hidden = true;
    elements.stats.textContent = '폭 ' + size.x.toFixed(2) + ' m · 깊이 ' + size.z.toFixed(2) + ' m · 높이 ' + size.y.toFixed(2) + ' m · 삼각형 ' + tris.toLocaleString('ko-KR') + '개';
    candidate = { file, tris, bounds: [...box.min, ...box.max] };
    elements.save.disabled = !catalog || busy;
    elements.status.textContent = file.name + ' · 저장할 수 있습니다.';
  } catch (error) {
    if (token === sequence) elements.status.textContent = error.message;
  }
});

elements.replace.onclick = () => setMode('replace');
elements.add.onclick = () => setMode('add');
elements.asset.onchange = () => setMode('replace');
elements.form.onsubmit = async event => {
  event.preventDefault();
  if (!candidate || !catalog || busy) return;
  const id = mode === 'replace' ? elements.asset.value : elements.id.value;
  const query = new URLSearchParams({
    id, mode, revision: catalog.revision, name: elements.name.value, category: elements.category.value,
    collider: elements.collider.value, tris: candidate.tris, bounds: JSON.stringify(candidate.bounds),
  });
  busy = true;
  for (const input of elements.form.elements) input.disabled = true;
  elements.replace.disabled = elements.add.disabled = true;
  elements.status.textContent = '저장 중…';
  try {
    const response = await fetch('./__asset?' + query, { method: 'POST', body: candidate.file });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    candidate = null;
    elements.file.value = '';
    elements.status.textContent = data.asset.name + ' 저장 완료. 맵 편집기나 게임을 새로 열어 확인하세요.';
    try { await refresh(id); }
    catch { catalog = null; elements.status.textContent += ' 목록을 다시 불러오려면 이 화면을 새로고침하세요.'; }
    setMode('replace');
  } catch (error) { elements.status.textContent = error.message; }
  finally {
    busy = false;
    for (const input of elements.form.elements) input.disabled = false;
    elements.replace.disabled = elements.add.disabled = false;
    elements.id.disabled = mode === 'replace';
    elements.save.disabled = !candidate || !catalog;
  }
};
try {
  await refresh();
  setMode('replace');
  elements.save.disabled = !candidate;
  elements.status.textContent = catalog.assets.length + '개 에셋을 불러왔습니다.';
} catch (error) { elements.status.textContent = error.message; }
