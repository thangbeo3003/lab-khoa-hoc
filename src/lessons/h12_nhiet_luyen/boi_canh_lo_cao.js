import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const ASSETS = new URL('../../../assets/models/h12_nhiet_luyen/', import.meta.url);
let loading;

async function loadTexture(file, colorSpace = T.NoColorSpace) {
  const texture = await new T.TextureLoader().loadAsync(new URL(file, ASSETS).href);
  texture.colorSpace = colorSpace;
  texture.wrapS = T.RepeatWrapping;
  return texture;
}

export function loadCanhLoCao() {
  return loading ??= Promise.all([
    new GLTFLoader().loadAsync(new URL('boi_canh_lo_cao.glb', ASSETS).href),
    loadTexture('troi_kloofendal.webp', T.SRGBColorSpace),
    loadTexture('gray_rocks_diffuse.webp', T.SRGBColorSpace),
    loadTexture('gray_rocks_nor_gl.webp'),
    loadTexture('gray_rocks_rough.webp'),
  ]).then(([{ scene }, sky, map, normalMap, roughnessMap]) => {
    if (['Terrain', 'Yard', 'TreesNear', 'RailPitFloor'].some((name) => !scene.getObjectByName(name))) {
      throw new Error('Thiếu mặt đất, sân, cụm cây hoặc nền đường ray trong cảnh lò cao.');
    }
    scene.name = 'BoicanhNgoaiTroi';
    for (const part of scene.children) {
      part.traverse((mesh) => {
        if (!mesh.isMesh) return;
        mesh.receiveShadow = true;
        mesh.castShadow = part.name === 'TreesNear';
      });
    }
    for (const texture of [map, normalMap, roughnessMap]) {
      texture.wrapT = T.RepeatWrapping;
      texture.anisotropy = 4;
    }
    return { landscape: scene, sky, stone: { map, normalMap, roughnessMap } };
  }).catch((error) => {
    loading = undefined;
    throw error;
  });
}

const vertexShader = `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    // Giữ trời ở xa vô cực khi xoay, lia hoặc thu phóng.
    gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  }
`;

const fragmentShader = `
  varying vec3 vDirection;
  uniform sampler2D panorama;
  uniform float drift;

  void main() {
    vec3 d = normalize(vDirection);
    float u = atan(d.z, d.x) * .159154943 + .435 + drift;
    float v = .5 + max(-.02, asin(d.y)) * .318309886 + .064;
    gl_FragColor = vec4(texture2D(panorama, vec2(u, v)).rgb, 1.0);
    #include <colorspace_fragment>
  }
`;

export function datTroiNgoai(stage, [x, z], panorama) {
  const drift = { value: 0 };
  const sky = new T.Mesh(new T.SphereGeometry(80, 32, 16), new T.ShaderMaterial({
    side: T.BackSide, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { panorama: { value: panorama }, drift }, vertexShader, fragmentShader,
  }));
  sky.name = 'TroiMay';
  sky.renderOrder = -1000;
  sky.frustumCulled = false;
  sky.raycast = () => {};
  stage.scene.add(sky);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.onFrame((dt) => { drift.value = (drift.value + dt * .00025) % 1; });
  }
  const sunlight = stage.scene.children.find((item) => item.isDirectionalLight);
  const ambient = stage.scene.children.find((item) => item.isHemisphereLight);
  if (sunlight) {
    // Góc chiếu theo vị trí mặt trời trong panorama đã xoay cho sa bàn.
    sunlight.position.set(x + 9, 12, z + 14);
    sunlight.target.position.set(x, 0, z);
    stage.scene.add(sunlight.target);
    sunlight.intensity = 3.15;
    sunlight.color.set('#fff3df');
  }
  if (ambient) {
    ambient.intensity = 1.03;
    ambient.color.set('#eef7ff');
    ambient.groundColor.set('#b6b7a1');
  }
}
