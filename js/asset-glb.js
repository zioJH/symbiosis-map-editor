export function inspectGlb(bytes) {
  const bad = () => { throw new Error('텍스처가 포함된 glTF 2.0 GLB 파일을 선택해 주세요.'); };
  if (bytes.byteLength < 20) bad();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const jsonLength = view.getUint32(12, true);
  if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2 ||
      view.getUint32(8, true) !== bytes.byteLength || view.getUint32(16, true) !== 0x4e4f534a ||
      jsonLength > bytes.byteLength - 20) bad();
  let model;
  try { model = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))); }
  catch { bad(); }
  if (model?.asset?.version !== '2.0' || !model.meshes?.length ||
      [...(model.buffers ?? []), ...(model.images ?? [])].some(item => 'uri' in item)) bad();
}
