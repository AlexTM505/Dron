import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
}

export function createRoomEnvTexture(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return tex;
}

export function createGroundGridTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

export function createLandingPadTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 512, 512);

  // Outer safety ring
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();

  // Inner dashed ring
  ctx.strokeStyle = '#14b8a6';
  ctx.lineWidth = 6;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.arc(256, 256, 170, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 'H' Heliport / UAV pad mark
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(166, 146, 34, 220);
  ctx.fillRect(312, 146, 34, 220);
  ctx.fillRect(166, 238, 180, 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

export function createCityMapGroundTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Map 160m x 160m world (-80..+80) to 0..1024 px
  const toPx = (meters: number) => ((meters + 80) / 160) * size;
  const pxLen = (meters: number) => (meters / 160) * size;

  // Base light concrete / urban ground
  ctx.fillStyle = '#dde5ee';
  ctx.fillRect(0, 0, size, size);

  // Subtle urban paving grid inside blocks
  ctx.strokeStyle = '#cfd9e6';
  ctx.lineWidth = 1;
  for (let m = -80; m <= 80; m += 4) {
    const p = toPx(m);
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Green city park strips & landscaped medians
  const parkZones: [number, number, number, number][] = [
    [-30, -8, 14, 5],
    [16, -8, 14, 5],
    [-30, -33, 14, 5],
    [16, -33, 14, 5],
    [-30, 26, 14, 6],
    [16, 26, 14, 6],
  ];
  ctx.fillStyle = '#bbf7d0';
  for (const [x, z, w, d] of parkZones) {
    ctx.fillRect(toPx(x), toPx(z), pxLen(w), pxLen(d));
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 2;
    ctx.strokeRect(toPx(x), toPx(z), pxLen(w), pxLen(d));
  }

  // Sidewalks along main corridors
  const drawRoadWithMarkings = (
    axis: 'x' | 'z',
    centerM: number,
    widthM: number,
    isMainBoulevard: boolean
  ) => {
    const half = widthM / 2;
    // Concrete curb / sidewalk
    ctx.fillStyle = '#cbd5e1';
    if (axis === 'x') {
      ctx.fillRect(toPx(centerM - half - 1.4), 0, pxLen(widthM + 2.8), size);
    } else {
      ctx.fillRect(0, toPx(centerM - half - 1.4), size, pxLen(widthM + 2.8));
    }

    // Asphalt surface
    ctx.fillStyle = '#475569';
    if (axis === 'x') {
      ctx.fillRect(toPx(centerM - half), 0, pxLen(widthM), size);
    } else {
      ctx.fillRect(0, toPx(centerM - half), size, pxLen(widthM));
    }

    // Center line (double amber on main boulevards, dashed white on secondary avenues)
    ctx.save();
    if (isMainBoulevard) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      const off = pxLen(0.28);
      if (axis === 'x') {
        ctx.beginPath();
        ctx.moveTo(toPx(centerM) - off, 0);
        ctx.lineTo(toPx(centerM) - off, size);
        ctx.moveTo(toPx(centerM) + off, 0);
        ctx.lineTo(toPx(centerM) + off, size);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, toPx(centerM) - off);
        ctx.lineTo(size, toPx(centerM) - off);
        ctx.moveTo(0, toPx(centerM) + off);
        ctx.lineTo(size, toPx(centerM) + off);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      if (axis === 'x') {
        ctx.moveTo(toPx(centerM), 0);
        ctx.lineTo(toPx(centerM), size);
      } else {
        ctx.moveTo(0, toPx(centerM));
        ctx.lineTo(size, toPx(centerM));
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  // Secondary ring avenues (at +-36m and +-62m)
  drawRoadWithMarkings('x', -36, 7, false);
  drawRoadWithMarkings('x', 36, 7, false);
  drawRoadWithMarkings('z', -36, 7, false);
  drawRoadWithMarkings('z', 36, 7, false);

  // Main central boulevards
  drawRoadWithMarkings('x', 0, 8.5, true);
  drawRoadWithMarkings('z', 0, 8.5, true);

  // Zebra crosswalks around major intersections
  const intersections: [number, number][] = [
    [0, -36],
    [0, 36],
    [-36, 0],
    [36, 0],
    [-36, -36],
    [36, -36],
    [-36, 36],
    [36, 36],
    [0, -10],
    [0, 10],
    [-10, 0],
    [10, 0],
  ];
  ctx.fillStyle = '#f8fafc';
  for (const [ix, iz] of intersections) {
    for (let s = -3; s <= 3; s += 1.2) {
      ctx.fillRect(toPx(ix + s - 0.35), toPx(iz - 0.9), pxLen(0.7), pxLen(1.8));
    }
  }

  // Central Civic Drone Plaza at (0,0)
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(toPx(0), toPx(0), pxLen(8.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

export function createBuildingFacadeTexture(
  renderer: THREE.WebGLRenderer,
  variant: 'glass-blue' | 'modern-slate' | 'limestone'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'glass-blue') {
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, 0, 256, 512);
    for (let y = 12; y < 500; y += 28) {
      for (let x = 10; x < 246; x += 28) {
        const lit = (x * 7 + y * 13) % 5 === 0;
        ctx.fillStyle = lit ? '#bae6fd' : '#38bdf8';
        ctx.globalAlpha = lit ? 0.85 : 0.45;
        ctx.fillRect(x, y, 20, 18);
      }
    }
    ctx.globalAlpha = 1;
    // Horizontal concrete spandrels
    ctx.fillStyle = '#64748b';
    for (let y = 0; y < 512; y += 28) {
      ctx.fillRect(0, y, 256, 6);
    }
  } else if (variant === 'modern-slate') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 256, 512);
    for (let y = 14; y < 498; y += 32) {
      for (let x = 12; x < 244; x += 36) {
        const warm = (x + y) % 3 === 0;
        ctx.fillStyle = warm ? '#fef3c7' : '#93c5fd';
        ctx.globalAlpha = warm ? 0.72 : 0.55;
        ctx.fillRect(x, y, 26, 20);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#475569';
    for (let y = 0; y < 512; y += 32) {
      ctx.fillRect(0, y, 256, 8);
    }
  } else {
    // Limestone civic / residential facade
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 256, 512);
    for (let y = 16; y < 496; y += 36) {
      for (let x = 14; x < 242; x += 34) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x, y, 22, 22);
        ctx.fillStyle = '#38bdf8';
        ctx.globalAlpha = 0.35;
        ctx.fillRect(x + 2, y + 2, 18, 18);
        ctx.globalAlpha = 1;
      }
    }
    ctx.fillStyle = '#cbd5e1';
    for (let y = 0; y < 512; y += 36) {
      ctx.fillRect(0, y, 256, 7);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

export function createDjiShellTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Fine matte storm-titanium polymer grain
  ctx.fillStyle = '#64748b';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const n = ((x * 37 + y * 17) % 13) - 6;
      const v = Math.max(85, Math.min(120, 102 + n));
      ctx.fillStyle = `rgb(${v}, ${v + 8}, ${v + 18})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Precision aerospace panel seams & micro vent grooves
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 216, 216);
  ctx.beginPath();
  ctx.moveTo(20, 128);
  ctx.lineTo(236, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

export function createCarbonBladeTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 128, 128);

  // Subtle 2x2 twill carbon weave
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      ctx.fillStyle = (x + y) % 16 === 0 ? '#1e293b' : '#0b1220';
      ctx.fillRect(x, y, 7, 7);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerHandle: (id: number) => void
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (status === gl.UNSIGNALED) {
        registerHandle(window.setTimeout(poll, 5));
      } else {
        if (sync) gl.deleteSync(sync);
        registerHandle(window.setTimeout(cb, 80));
      }
    };
    registerHandle(window.setTimeout(poll, 5));
  } else {
    registerHandle(window.setTimeout(cb, 80));
  }
}
