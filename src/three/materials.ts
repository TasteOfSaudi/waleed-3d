import * as THREE from 'three';
import { barkTex, crustTex, grainTex, gypsumTex, leafTex, mudTex, stoneTex, weaveTex } from './textures';

/**
 * World-space planar UVs: textures keep a constant physical scale on instanced, non-uniformly
 * scaled boxes (walls, towers), so stone courses never stretch.
 */
function worldMapped(mat: THREE.MeshStandardMaterial, scale: number) {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `#include <uv_vertex>
      #ifdef USE_MAP
        mat4 tpM = modelMatrix;
        #ifdef USE_INSTANCING
          tpM = modelMatrix * instanceMatrix;
        #endif
        vec3 tpP = (tpM * vec4(position, 1.0)).xyz;
        vec3 tpN = abs(normalize(mat3(tpM) * normal));
        vec2 tpUv = tpN.y > max(tpN.x, tpN.z) ? tpP.xz : (tpN.x > tpN.z ? tpP.zy : tpP.xy);
        vMapUv = tpUv * ${scale.toFixed(3)};
      #endif`,
    );
  };
  mat.customProgramCacheKey = () => 'wm' + scale;
  return mat;
}

type MatDef = { color: string; rough?: number; metal?: number; tex?: () => THREE.Texture; world?: number; side?: THREE.Side; emissive?: string; opacity?: number; physical?: Partial<THREE.MeshPhysicalMaterialParameters> };

const defs = {
  // stone & earth
  stoneDark: { color: '#6f6559', rough: 0.95, tex: stoneTex, world: 1.4 },
  stoneWarm: { color: '#a08c74', rough: 0.95, tex: stoneTex, world: 1.4 },
  stoneGrey: { color: '#9c9890', rough: 0.95, tex: stoneTex, world: 1.6 },
  stoneOchre: { color: '#b69a72', rough: 0.95, tex: stoneTex, world: 1.2 },
  quartz: { color: '#f4f1ea', rough: 0.6 },
  mud: { color: '#c79e70', rough: 1, tex: mudTex, world: 0.9 },
  mudLight: { color: '#d8b98f', rough: 1, tex: mudTex, world: 0.9 },
  mudDark: { color: '#a77d55', rough: 1, tex: mudTex, world: 0.9 },
  mudRed: { color: '#b07a52', rough: 1, tex: mudTex, world: 0.9 },
  lime: { color: '#efe8da', rough: 0.85, tex: mudTex, world: 0.9 },
  gypsum: { color: '#efe9dd', rough: 0.8, tex: gypsumTex, world: 3.2 },
  sandstone: { color: '#c0714a', rough: 0.95, tex: grainTex, world: 1.5 },
  rock: { color: '#8c7a66', rough: 1, tex: grainTex, world: 1.3 },
  rockPale: { color: '#c9b79a', rough: 1, tex: grainTex, world: 1.3 },
  rockDark: { color: '#5d554c', rough: 1, tex: grainTex, world: 1.3 },
  // wood, openings and paint
  wood: { color: '#7a5233', rough: 0.85, tex: grainTex, world: 3 },
  woodDark: { color: '#4b3221', rough: 0.85, tex: grainTex, world: 3 },
  opening: { color: '#2a211b', rough: 1 },
  shutterGreen: { color: '#3f7a57', rough: 0.7 },
  shutterRed: { color: '#a8473a', rough: 0.7 },
  shutterBlue: { color: '#3b6fa0', rough: 0.7 },
  shutterYellow: { color: '#d4a33c', rough: 0.7 },
  tealPaint: { color: '#4f9db0', rough: 0.6 },
  // vegetation
  bark: { color: '#7d6448', rough: 1, tex: barkTex, world: 3.5 },
  frond: { color: '#5e7d3a', rough: 0.8, tex: leafTex, side: THREE.DoubleSide },
  frondDry: { color: '#a78a52', rough: 0.9, side: THREE.DoubleSide },
  leaf: { color: '#5d7f3d', rough: 0.9 },
  leafDark: { color: '#3f5f31', rough: 0.9 },
  leafOlive: { color: '#7f8a5c', rough: 0.9 },
  leafJuniper: { color: '#46613d', rough: 0.9 },
  shrubDry: { color: '#9c8f5f', rough: 1 },
  dates: { color: '#b4622a', rough: 0.6 },
  crop: { color: '#7da04a', rough: 0.9 },
  // sacred architecture (respectful, plain materials)
  marble: { color: '#f3f1ec', rough: 0.35 },
  marbleGrey: { color: '#d9d6cf', rough: 0.5 },
  kiswah: { color: '#121212', rough: 0.75 },
  gold: { color: '#c9a24a', rough: 0.35, metal: 0.85 },
  greenDome: { color: '#2f7d55', rough: 0.45, metal: 0.1 },
  domeSilver: { color: '#c8c8c4', rough: 0.35, metal: 0.6 },
  stoneLight: { color: '#d7cdbd', rough: 0.8, tex: stoneTex, world: 2.2 },
  // water
  water: { color: '#3fb2b8', rough: 0.08, physical: { transmission: 0.25, thickness: 0.4, transparent: true, opacity: 0.88, clearcoat: 1 } },
  // food
  clay: { color: '#a85d3b', rough: 0.7 },
  clayDark: { color: '#7b4128', rough: 0.75 },
  ceramic: { color: '#f1ece2', rough: 0.25 },
  stonePot: { color: '#3d3a37', rough: 0.85, tex: grainTex, world: 6 },
  metal: { color: '#cfd2d4', rough: 0.25, metal: 0.9 },
  woodBowl: { color: '#8a5a35', rough: 0.6, tex: grainTex, world: 5 },
  weave: { color: '#c9a46a', rough: 0.9, tex: weaveTex, world: 2.5 },
  rice: { color: '#f3eee2', rough: 0.55 },
  riceYellow: { color: '#e9c46a', rough: 0.55 },
  riceRed: { color: '#c8643c', rough: 0.55 },
  riceBrown: { color: '#9a6a3f', rough: 0.55 },
  riceCream: { color: '#f2ead6', rough: 0.4, physical: { sheen: 0.5, clearcoat: 0.15 } },
  meat: { color: '#6e3a22', rough: 0.6, tex: crustTex, world: 6 },
  meatLight: { color: '#9b5a35', rough: 0.55, tex: crustTex, world: 6 },
  chicken: { color: '#c7843f', rough: 0.4, tex: crustTex, world: 5, physical: { clearcoat: 0.4 } },
  dough: { color: '#d8b27a', rough: 0.75, tex: crustTex, world: 4 },
  doughPale: { color: '#e8cf9e', rough: 0.8, tex: crustTex, world: 4 },
  doughDark: { color: '#8a5a32', rough: 0.85, tex: crustTex, world: 3 },
  bread: { color: '#b98048', rough: 0.85, tex: crustTex, world: 2.2 },
  dateFruit: { color: '#4a2412', rough: 0.35, physical: { clearcoat: 0.6, clearcoatRoughness: 0.4 } },
  datePaste: { color: '#5b3219', rough: 0.6, tex: crustTex, world: 5 },
  honey: { color: '#c47a12', rough: 0.05, physical: { transmission: 0.35, thickness: 0.3, clearcoat: 1, transparent: true, opacity: 0.92 } },
  ghee: { color: '#e9b23a', rough: 0.05, physical: { clearcoat: 1, transmission: 0.15, thickness: 0.2 } },
  stewRed: { color: '#9c3a1c', rough: 0.2, physical: { clearcoat: 0.8 } },
  stewOrange: { color: '#b7582a', rough: 0.25, physical: { clearcoat: 0.7 } },
  broth: { color: '#a8662b', rough: 0.15, physical: { clearcoat: 0.9 } },
  sauceWhite: { color: '#ece6d6', rough: 0.35, physical: { clearcoat: 0.4 } },
  tomato: { color: '#c23a26', rough: 0.35 },
  zucchini: { color: '#6f8f3a', rough: 0.5 },
  zucchiniFlesh: { color: '#d8dba0', rough: 0.6 },
  potato: { color: '#e0c27a', rough: 0.6 },
  carrot: { color: '#e0762c', rough: 0.5 },
  okra: { color: '#4f7a2e', rough: 0.55 },
  pepperGreen: { color: '#3f8a2c', rough: 0.3, physical: { clearcoat: 0.6 } },
  pepperRed: { color: '#c22a1c', rough: 0.3, physical: { clearcoat: 0.6 } },
  pepperYellow: { color: '#e1b12c', rough: 0.3, physical: { clearcoat: 0.6 } },
  eggplant: { color: '#3a2440', rough: 0.3 },
  vineLeaf: { color: '#5b6a2e', rough: 0.6, tex: leafTex, world: 8 },
  lemon: { color: '#f0d64a', rough: 0.5 },
  lemonFlesh: { color: '#f6ea9a', rough: 0.4 },
  parsley: { color: '#3e7a2a', rough: 0.8 },
  onionFried: { color: '#7a4419', rough: 0.7 },
  fishSkin: { color: '#8a6a44', rough: 0.45, tex: crustTex, world: 7, physical: { clearcoat: 0.5 } },
  nuts: { color: '#d9b77a', rough: 0.6 },
  cardamom: { color: '#7f9a4a', rough: 0.7 },
  cookie: { color: '#c98d4a', rough: 0.75, tex: crustTex, world: 4 },
} satisfies Record<string, MatDef>;

export type MatKey = keyof typeof defs;
const built = new Map<string, THREE.Material>();

export function mat(key: MatKey): THREE.Material {
  const hit = built.get(key);
  if (hit) return hit;
  const d = defs[key] as MatDef;
  const params = {
    color: new THREE.Color(d.color),
    roughness: d.rough ?? 0.8,
    metalness: d.metal ?? 0,
    side: d.side ?? THREE.FrontSide,
    map: d.tex ? d.tex() : null,
  };
  const m = d.physical ? new THREE.MeshPhysicalMaterial({ ...params, ...d.physical }) : new THREE.MeshStandardMaterial(params);
  if (d.tex && d.world) worldMapped(m, d.world);
  built.set(key, m);
  return m;
}
