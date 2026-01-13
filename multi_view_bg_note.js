// 追加：背景用モデルの例
export const BG_PATHS = [
  './bg_bench.gltf',
  './bg_street_lamp.gltf',
  './bg_potted_plant.gltf',
  './bg_building_block.gltf'
];
// ロード例：
// for (let i=0;i<BG_PATHS.length;i++) { const g = await loadGLTF(BG_PATHS[i]); const root=g.scene; root.position.set( /* 好みの座標 */ ); scene.add(root); }
