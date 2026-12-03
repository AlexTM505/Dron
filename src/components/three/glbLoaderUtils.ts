import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

let sharedDracoLoader: DRACOLoader | null = null;
const ktx2LoadersByRenderer = new WeakMap<THREE.WebGLRenderer, KTX2Loader>();
const uploadedGlbBuffers = new Map<string, ArrayBuffer>();

export function registerGlbBuffer(url: string, buffer: ArrayBuffer): void {
  uploadedGlbBuffers.set(url, buffer);
}

export function unregisterGlbBuffer(url: string | null | undefined): void {
  if (url) {
    uploadedGlbBuffers.delete(url);
  }
}

export function loadGlbAsset(
  loader: GLTFLoader,
  url: string,
  onLoad: (gltf: GLTF) => void,
  onError: (err: unknown) => void
): void {
  const buffered = uploadedGlbBuffers.get(url);
  if (buffered) {
    try {
      // Pass a fresh copy so Draco/Meshopt worker transfers never detach the cached buffer
      loader.parse(buffered.slice(0), '', onLoad, onError);
    } catch (err) {
      onError(err);
    }
    return;
  }
  loader.load(url, onLoad, undefined, onError);
}

function getDracoLoader(): DRACOLoader {
  if (!sharedDracoLoader) {
    sharedDracoLoader = new DRACOLoader();
    sharedDracoLoader.setDecoderPath('/decoders/draco/');
  }
  return sharedDracoLoader;
}

function getKtx2Loader(gl: THREE.WebGLRenderer): KTX2Loader {
  let loader = ktx2LoadersByRenderer.get(gl);
  if (!loader) {
    loader = new KTX2Loader();
    loader.setTranscoderPath('/decoders/basis/');
    try {
      loader.detectSupport(gl);
    } catch {
      // Headless or restricted WebGL fallback
    }
    ktx2LoadersByRenderer.set(gl, loader);
  }
  return loader;
}

/**
 * Legacy Sketchfab GLB support: `KHR_materials_pbrSpecularGlossiness` was removed from
 * Three.js core GLTFLoader in r149+, which causes older Sketchfab models to load as blank
 * untextured white. This lightweight plugin restores diffuseColor, diffuseTexture, and glossiness.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function createPbrSpecularGlossinessExtension(parser: any) {
  const EXT_NAME = 'KHR_materials_pbrSpecularGlossiness';
  return {
    name: EXT_NAME,
    getMaterialType(materialIndex: number) {
      const matDef = parser.json?.materials?.[materialIndex];
      if (matDef?.extensions?.[EXT_NAME]) {
        return THREE.MeshStandardMaterial;
      }
      return null;
    },
    extendMaterialParams(materialIndex: number, materialParams: Record<string, unknown>) {
      const matDef = parser.json?.materials?.[materialIndex];
      const ext = matDef?.extensions?.[EXT_NAME];
      if (!ext) return Promise.resolve();

      const pending: Promise<unknown>[] = [];
      const color = new THREE.Color(1, 1, 1);
      let opacity = 1;

      if (Array.isArray(ext.diffuseFactor)) {
        const d = ext.diffuseFactor;
        color.setRGB(d[0] ?? 1, d[1] ?? 1, d[2] ?? 1, THREE.LinearSRGBColorSpace);
        opacity = d[3] ?? 1;
      }
      materialParams.color = color;
      materialParams.opacity = opacity;
      materialParams.metalness = 0.25;
      materialParams.roughness =
        ext.glossinessFactor !== undefined
          ? THREE.MathUtils.clamp(1 - ext.glossinessFactor, 0.12, 0.95)
          : 0.48;

      if (ext.diffuseTexture !== undefined) {
        pending.push(
          parser.assignTexture(materialParams, 'map', ext.diffuseTexture, THREE.SRGBColorSpace)
        );
      }

      return Promise.all(pending);
    },
  };
}

export function createConfiguredGltfLoader(gl: THREE.WebGLRenderer): GLTFLoader {
  const loader = new GLTFLoader();
  loader.setDRACOLoader(getDracoLoader());
  loader.setKTX2Loader(getKtx2Loader(gl));
  loader.setMeshoptDecoder(MeshoptDecoder);
  loader.register((parser) => createPbrSpecularGlossinessExtension(parser));
  return loader;
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const key of Object.keys(mat)) {
          const val = (mat as unknown as Record<string, unknown>)[key];
          if (val instanceof THREE.Texture) {
            val.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

interface MeshBoundsEntry {
  mesh: THREE.Mesh;
  box: THREE.Box3;
  maxDim: number;
}

function collectValidMeshBounds(root: THREE.Object3D): MeshBoundsEntry[] {
  root.updateMatrixWorld(true);
  const entries: MeshBoundsEntry[] = [];
  const size = new THREE.Vector3();

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.visible) {
      if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
        (obj as THREE.SkinnedMesh).computeBoundingBox?.();
        (obj as THREE.SkinnedMesh).computeBoundingSphere?.();
      }
      const box = new THREE.Box3().setFromObject(obj);
      if (
        !box.isEmpty() &&
        Number.isFinite(box.min.x) &&
        Number.isFinite(box.min.y) &&
        Number.isFinite(box.min.z) &&
        Number.isFinite(box.max.x) &&
        Number.isFinite(box.max.y) &&
        Number.isFinite(box.max.z)
      ) {
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim > 0) {
          entries.push({ mesh: obj, box, maxDim });
        }
      }
    }
  });

  return entries;
}

function measureVisibleMeshBounds(
  root: THREE.Object3D,
  hideOutliers = false,
  ignoreOutliers = true
): THREE.Box3 {
  const entries = collectValidMeshBounds(root);
  const combined = new THREE.Box3();

  if (entries.length === 0) {
    combined.setFromObject(root);
    return combined;
  }

  // Filter out giant studio floor/dome outlier meshes (e.g. >12x median mesh size) for vehicles/drones
  if (ignoreOutliers && entries.length >= 3) {
    const sortedDims = [...entries].map((e) => e.maxDim).sort((a, b) => a - b);
    const medianDim = sortedDims[Math.floor(sortedDims.length / 2)] || 1;
    let includedCount = 0;

    for (const entry of entries) {
      if (entry.maxDim > medianDim * 12) {
        if (hideOutliers && entry.maxDim > medianDim * 20) {
          entry.mesh.visible = false;
        }
        continue;
      }
      combined.union(entry.box);
      includedCount++;
    }

    if (includedCount > 0 && !combined.isEmpty()) {
      return combined;
    }
  }

  for (const entry of entries) {
    combined.union(entry.box);
  }
  return combined;
}

function linearLuminance(c: THREE.Color): number {
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
}

function isNearAchromaticWhite(c: THREE.Color): boolean {
  const maxC = Math.max(c.r, c.g, c.b);
  const minC = Math.min(c.r, c.g, c.b);
  return maxC - minC <= 0.08 && linearLuminance(c) > 0.36;
}

function pickTacticalClayColor(partHint: string, meshIndex: number): number {
  if (/(rotor|prop|blade)/i.test(partHint)) return 0x26303d; // Dark carbon propellers
  if (/(motor|gimbal|cam|lens|skid|leg|gear|antenna|sensor|battery|pod)/i.test(partHint)) {
    return 0x475569; // Gunmetal hardware
  }
  if (/(arm|boom|wing|tail|stabilizer)/i.test(partHint)) {
    return 0x64748b; // Tactical mid-slate arms
  }
  // Subtle differentiation across unmarked clay body parts while staying lighter than motors/rotors
  const palette = [0x8896a6, 0x7a899c, 0x94a3b8, 0x6e7e91];
  return palette[meshIndex % palette.length];
}

function fixLoadedMaterial(
  mat: THREE.Material,
  hasVertexColors: boolean,
  partHint: string,
  meshIndex: number
): THREE.Material {
  if ('vertexColors' in mat && mat.vertexColors && !hasVertexColors) {
    mat.vertexColors = false;
  }

  // Ensure mirrored arms (`scale: [-1, 1, 1]`) and CAD exports always render from both sides
  mat.side = THREE.DoubleSide;
  mat.visible = true;
  mat.colorWrite = true;

  // Rescue accidental 0-opacity materials exported by FBX/OBJ -> GLB converters
  if (mat.transparent && mat.opacity <= 0.02) {
    mat.opacity = 1;
    mat.transparent = false;
  }
  if (mat.alphaTest >= 0.99) {
    mat.alphaTest = 0.5;
  }
  if (mat.transparent && mat.opacity >= 0.95) {
    mat.depthWrite = true;
  }

  // Convert unlit KHR_materials_unlit MeshBasicMaterial into lit MeshStandardMaterial so directional light & shadows shade 3D geometry
  if (mat instanceof THREE.MeshBasicMaterial) {
    if (mat.map && mat.map.colorSpace !== THREE.SRGBColorSpace) {
      mat.map.colorSpace = THREE.SRGBColorSpace;
      mat.map.needsUpdate = true;
    }

    const baseColor = mat.color ? mat.color.clone() : new THREE.Color(0x8896a6);
    if (!mat.map && !hasVertexColors) {
      if (isNearAchromaticWhite(baseColor)) {
        baseColor.setHex(pickTacticalClayColor(partHint, meshIndex));
      } else {
        const lum = linearLuminance(baseColor);
        if (lum > 0.65) {
          baseColor.multiplyScalar(0.65 / lum);
        }
      }
    }

    const lit = new THREE.MeshStandardMaterial({
      name: mat.name,
      map: mat.map ?? null,
      color: baseColor,
      roughness: 0.55,
      metalness: 0.2,
      envMapIntensity: mat.map ? 0.5 : 0.32,
      transparent: mat.transparent,
      opacity: mat.opacity,
      alphaTest: mat.alphaTest,
      vertexColors: hasVertexColors && mat.vertexColors,
      side: THREE.DoubleSide,
    });
    mat.dispose();
    return lit;
  }

  if (mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshPhysicalMaterial) {
    if (mat.map && mat.map.colorSpace !== THREE.SRGBColorSpace) {
      mat.map.colorSpace = THREE.SRGBColorSpace;
      mat.map.needsUpdate = true;
    }
    if (mat.emissiveMap && mat.emissiveMap.colorSpace !== THREE.SRGBColorSpace) {
      mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
      mat.emissiveMap.needsUpdate = true;
    }

    if (mat instanceof THREE.MeshPhysicalMaterial && mat.transmission > 0.4) {
      mat.transmission = 0.25;
      mat.opacity = Math.max(mat.opacity, 0.55);
    }

    // Cap IBL reflection so bright studio RoomEnvironment never washes out shadow sides flat white
    mat.envMapIntensity = Math.min(mat.envMapIntensity ?? 1, mat.map ? 0.55 : 0.32);

    if (mat.emissiveMap) {
      mat.emissiveIntensity = Math.min(mat.emissiveIntensity ?? 1, 1.0);
    } else if (mat.emissive && linearLuminance(mat.emissive) > 0.25) {
      // Unmapped bright emissives blow out meshes to flat self-illuminated white
      mat.emissiveIntensity = Math.min(mat.emissiveIntensity ?? 1, 0.08);
    }

    // Untextured clay/white CAD or missing-texture models: pull below ACES clipping threshold & separate parts
    if (!mat.map && !mat.vertexColors && mat.color) {
      if (isNearAchromaticWhite(mat.color)) {
        mat.color.setHex(pickTacticalClayColor(partHint, meshIndex));
        mat.roughness = Math.max(mat.roughness ?? 0.5, 0.5);
        mat.metalness = Math.min(mat.metalness ?? 0.2, 0.42);
      } else {
        const lum = linearLuminance(mat.color);
        if (lum > 0.65) {
          mat.color.multiplyScalar(0.65 / lum);
        }
      }
    }

    mat.needsUpdate = true;
    return mat;
  }

  if (mat instanceof THREE.MeshLambertMaterial || mat instanceof THREE.MeshPhongMaterial) {
    if (mat.map && mat.map.colorSpace !== THREE.SRGBColorSpace) {
      mat.map.colorSpace = THREE.SRGBColorSpace;
      mat.map.needsUpdate = true;
    }
    if (!mat.map && !mat.vertexColors) {
      if (isNearAchromaticWhite(mat.color)) {
        mat.color.setHex(pickTacticalClayColor(partHint, meshIndex));
      } else {
        const lum = linearLuminance(mat.color);
        if (lum > 0.65) {
          mat.color.multiplyScalar(0.65 / lum);
        }
      }
    }
    mat.needsUpdate = true;
  }

  return mat;
}

export interface NormalizedGlbResult {
  root: THREE.Group;
  rotors: THREE.Object3D[];
}

export interface SanitizeGlbOptions {
  ignoreOutliers?: boolean;
}

export function sanitizeAndNormalizeGlb(
  modelScene: THREE.Group,
  targetSpanM: number,
  pivotMode: 'center' | 'bottom-center',
  options: SanitizeGlbOptions = {}
): NormalizedGlbResult {
  const { ignoreOutliers = true } = options;
  const rotors: THREE.Object3D[] = [];
  const toRemove: THREE.Object3D[] = [];
  const allMeshes: THREE.Mesh[] = [];
  const materialUseCount = new Map<THREE.Material, number>();
  let visibleMeshCount = 0;

  modelScene.traverse((obj) => {
    if (obj instanceof THREE.Light || obj instanceof THREE.Camera) {
      toRemove.push(obj);
      return;
    }
    if (obj instanceof THREE.Mesh) {
      allMeshes.push(obj);
      if (obj.visible) visibleMeshCount++;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m) materialUseCount.set(m, (materialUseCount.get(m) ?? 0) + 1);
      }
    }
    if (/^(rotor|prop|blade)/i.test(obj.name) || /(rotor|propeller)_\d+/i.test(obj.name)) {
      rotors.push(obj);
    }
  });

  if (allMeshes.length > 0 && visibleMeshCount === 0) {
    for (const m of allMeshes) m.visible = true;
  }

  allMeshes.forEach((obj, meshIndex) => {
    obj.castShadow = true;
    obj.receiveShadow = true;
    obj.frustumCulled = false;

    if (obj.geometry) {
      const normAttr = obj.geometry.attributes.normal;
      let needsNormals = !normAttr;
      if (normAttr && normAttr.count > 0 && !Number.isFinite(normAttr.getX(0))) {
        needsNormals = true;
      }
      if (needsNormals) {
        obj.geometry.computeVertexNormals();
      }
    }

    const hasVertexColors = Boolean(obj.geometry?.attributes?.color);
    const parentName = obj.parent?.name ?? '';

    const fixSlot = (m: THREE.Material | undefined) => {
      if (!m) return m;
      const partHint = `${obj.name} ${parentName} ${m.name}`;
      const isUntexturedClay =
        !('map' in m && m.map) &&
        !hasVertexColors &&
        'color' in m &&
        m.color instanceof THREE.Color &&
        isNearAchromaticWhite(m.color);
      // Clone shared white-clay material per mesh so rotors, arms, and body receive distinct tactical shading
      const targetMat =
        isUntexturedClay && (materialUseCount.get(m) ?? 0) > 1 ? m.clone() : m;
      return fixLoadedMaterial(targetMat, hasVertexColors, partHint, meshIndex);
    };

    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map((m) => fixSlot(m) ?? m);
    } else if (obj.material) {
      obj.material = fixSlot(obj.material) ?? obj.material;
    }
  });

  for (const node of toRemove) {
    node.parent?.remove(node);
  }

  const innerWrapper = new THREE.Group();
  innerWrapper.add(modelScene);

  const initialBox = measureVisibleMeshBounds(innerWrapper, ignoreOutliers, ignoreOutliers);
  const rawSize = new THREE.Vector3();
  initialBox.getSize(rawSize);

  const horizSpan = Math.max(rawSize.x, rawSize.z, 0.001);
  const maxDim = Math.max(horizSpan, rawSize.y, 0.001);
  const normScale =
    rawSize.y > horizSpan * 2.2 ? targetSpanM / maxDim : targetSpanM / horizSpan;

  if (Number.isFinite(normScale) && normScale > 0) {
    innerWrapper.scale.setScalar(normScale);
  }

  const scaledBox = measureVisibleMeshBounds(innerWrapper, false, ignoreOutliers);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  let posY = pivotMode === 'bottom-center' ? -scaledBox.min.y : -scaledCenter.y;
  // Keep tall drone frames / landing skids from clipping below the H helipad (drone origin at y=0.42, pad top at 0.05)
  if (pivotMode === 'center') {
    const localMinY = scaledBox.min.y - scaledCenter.y;
    if (localMinY < -0.35) {
      posY += -0.35 - localMinY;
    }
  }

  innerWrapper.position.set(
    Number.isFinite(scaledCenter.x) ? -scaledCenter.x : 0,
    Number.isFinite(posY) ? posY : 0,
    Number.isFinite(scaledCenter.z) ? -scaledCenter.z : 0
  );

  const outerRoot = new THREE.Group();
  outerRoot.add(innerWrapper);
  outerRoot.updateMatrixWorld(true);

  return { root: outerRoot, rotors };
}

/**
 * Strips root-level .position / .scale keyframe tracks from an uploaded drone AnimationClip
 * so hovering/takeoff baked animations cannot teleport or scale the drone out of view.
 */
export function filterSafeDroneAnimationClip(
  clip: THREE.AnimationClip,
  rootNodeNames: Set<string>
): THREE.AnimationClip | null {
  const safeTracks = clip.tracks.filter((track) => {
    const dotIdx = track.name.lastIndexOf('.');
    const prop = dotIdx >= 0 ? track.name.slice(dotIdx + 1) : '';
    const nodeName = dotIdx >= 0 ? track.name.slice(0, dotIdx) : track.name;
    if (prop === 'scale') return false;
    if (
      prop === 'position' &&
      (rootNodeNames.has(nodeName) || /root|armature|scene|sketchfab/i.test(nodeName))
    ) {
      return false;
    }
    return true;
  });
  if (safeTracks.length === 0) return null;
  return new THREE.AnimationClip(clip.name, clip.duration, safeTracks, clip.blendMode);
}

export function cloneGlbForTargetInstance(
  templateRoot: THREE.Group,
  destroyed: boolean
): THREE.Group {
  const cloned = cloneSkeleton(templateRoot) as THREE.Group;
  cloned.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.frustumCulled = false;
      if (destroyed) {
        const wasArray = Array.isArray(obj.material);
        const mats: THREE.Material[] = wasArray ? obj.material : [obj.material];
        const darkened = mats.map((m) => {
          if (!m) return m;
          const copy = m.clone();
          if ('color' in copy && copy.color instanceof THREE.Color) {
            copy.color.multiplyScalar(0.25);
          }
          if ('roughness' in copy) {
            (copy as THREE.MeshStandardMaterial).roughness = 0.92;
          }
          return copy;
        });
        obj.material = wasArray ? darkened : darkened[0];
      }
    }
  });
  return cloned;
}

const sharedGlbTemplateCache = new Map<string, Promise<THREE.Group>>();

export function loadCachedGlbTemplate(
  url: string,
  targetSpanM: number,
  pivotMode: 'center' | 'bottom-center',
  gl: THREE.WebGLRenderer,
  options: SanitizeGlbOptions = {}
): Promise<THREE.Group> {
  const ignoreOutliers = options.ignoreOutliers ?? true;
  const cacheKey = `${url}::${targetSpanM}::${pivotMode}::${ignoreOutliers ? '1' : '0'}`;
  const existing = sharedGlbTemplateCache.get(cacheKey);
  if (existing) return existing;

  const promise = new Promise<THREE.Group>((resolve, reject) => {
    const loader = createConfiguredGltfLoader(gl);
    loadGlbAsset(
      loader,
      url,
      (gltf) => {
        const { root } = sanitizeAndNormalizeGlb(gltf.scene, targetSpanM, pivotMode, options);
        resolve(root);
      },
      (err) => {
        sharedGlbTemplateCache.delete(cacheKey);
        reject(err);
      }
    );
  });

  sharedGlbTemplateCache.set(cacheKey, promise);
  return promise;
}

export function evictInactiveBlobTemplates(activeUrls: (string | null | undefined)[]): void {
  const activeSet = new Set(activeUrls.filter((u): u is string => Boolean(u)));
  for (const [k, promise] of sharedGlbTemplateCache.entries()) {
    const urlPart = k.split('::')[0];
    if (urlPart.startsWith('blob:') && !activeSet.has(urlPart)) {
      void promise.then((grp) => disposeObject3D(grp)).catch(() => {});
      sharedGlbTemplateCache.delete(k);
    }
  }
}
