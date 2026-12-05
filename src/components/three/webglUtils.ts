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

  // Weathered dark concrete surface
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Outer bevelled safety curb
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(256, 256, 212, 0, Math.PI * 2);
  ctx.stroke();

  // Inner dashed ring
  ctx.strokeStyle = '#14b8a6';
  ctx.lineWidth = 5;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.arc(256, 256, 170, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Cardinal alignment ticks (N/E/S/W)
  ctx.fillStyle = '#e2e8f0';
  for (let a = 0; a < 4; a++) {
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate((a * Math.PI) / 2);
    ctx.fillRect(-5, -206, 10, 22);
    ctx.restore();
  }

  // 'H' Heliport / UAV pad mark with subtle shadow
  ctx.fillStyle = 'rgba(15,23,42,0.35)';
  ctx.fillRect(169, 149, 34, 220);
  ctx.fillRect(315, 149, 34, 220);
  ctx.fillRect(169, 241, 180, 36);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(166, 146, 34, 220);
  ctx.fillRect(312, 146, 34, 220);
  ctx.fillRect(166, 238, 180, 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

export function createGroundShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.55)');
  grad.addColorStop(0.45, 'rgba(15, 23, 42, 0.28)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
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

  // Base light architectural stone / urban sidewalk ground
  ctx.fillStyle = '#dbe3ec';
  ctx.fillRect(0, 0, size, size);

  // Subtle aggregate micro-speckle on urban concrete
  for (let i = 0; i < 4500; i++) {
    const x = (i * 193) % size;
    const y = (i * 317) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(100,116,139,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Architectural stone paving joints inside city blocks
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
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

  // Landscaped park lawns with multi-tone grass & gravel paths
  const parkZones: [number, number, number, number][] = [
    [-30, -8, 14, 5],
    [16, -8, 14, 5],
    [-30, -33, 14, 5],
    [16, -33, 14, 5],
    [-30, 26, 14, 6],
    [16, 26, 14, 6],
  ];
  for (const [x, z, w, d] of parkZones) {
    const px = toPx(x);
    const pz = toPx(z);
    const pw = pxLen(w);
    const pd = pxLen(d);
    const grassGrad = ctx.createLinearGradient(px, pz, px + pw, pz + pd);
    grassGrad.addColorStop(0, '#86efac');
    grassGrad.addColorStop(0.5, '#6ee7b7');
    grassGrad.addColorStop(1, '#4ade80');
    ctx.fillStyle = grassGrad;
    ctx.fillRect(px, pz, pw, pd);

    // Subtle stone footpath down middle of park strip
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.fillRect(px + 2, pz + pd * 0.44, pw - 4, pd * 0.14);

    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, pz, pw, pd);
  }

  // Asphalt boulevards with curbs, lane tire-wear shading, and road markings
  const drawRoadWithMarkings = (
    axis: 'x' | 'z',
    centerM: number,
    widthM: number,
    isMainBoulevard: boolean
  ) => {
    const half = widthM / 2;
    // Raised concrete curb / sidewalk border
    ctx.fillStyle = '#cbd5e1';
    if (axis === 'x') {
      ctx.fillRect(toPx(centerM - half - 1.5), 0, pxLen(widthM + 3.0), size);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(toPx(centerM - half - 0.18), 0, pxLen(0.18), size);
      ctx.fillRect(toPx(centerM + half), 0, pxLen(0.18), size);
    } else {
      ctx.fillRect(0, toPx(centerM - half - 1.5), size, pxLen(widthM + 3.0));
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, toPx(centerM - half - 0.18), size, pxLen(0.18));
      ctx.fillRect(0, toPx(centerM + half), size, pxLen(0.18));
    }

    // Dark weathered asphalt surface
    ctx.fillStyle = '#3b4758';
    if (axis === 'x') {
      ctx.fillRect(toPx(centerM - half), 0, pxLen(widthM), size);
      // Subtle lane tire-wear shading
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.fillRect(toPx(centerM - half * 0.62), 0, pxLen(widthM * 0.24), size);
      ctx.fillRect(toPx(centerM + half * 0.38), 0, pxLen(widthM * 0.24), size);
    } else {
      ctx.fillRect(0, toPx(centerM - half), size, pxLen(widthM));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.fillRect(0, toPx(centerM - half * 0.62), size, pxLen(widthM * 0.24));
      ctx.fillRect(0, toPx(centerM + half * 0.38), size, pxLen(widthM * 0.24));
    }

    // Center line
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

  drawRoadWithMarkings('x', -36, 7, false);
  drawRoadWithMarkings('x', 36, 7, false);
  drawRoadWithMarkings('z', -36, 7, false);
  drawRoadWithMarkings('z', 36, 7, false);

  drawRoadWithMarkings('x', 0, 8.5, true);
  drawRoadWithMarkings('z', 0, 8.5, true);

  // Asphalt aggregate speckle across roadways
  ctx.fillStyle = 'rgba(241, 245, 249, 0.08)';
  for (let i = 0; i < 2500; i++) {
    const rx = (i * 151) % size;
    const ry = (i * 271) % size;
    ctx.fillRect(rx, ry, 1.5, 1.5);
  }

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

  // Central Civic Drone Plaza at (0,0) with radial paver rings
  const plazaGrad = ctx.createRadialGradient(
    toPx(0),
    toPx(0),
    pxLen(2.5),
    toPx(0),
    toPx(0),
    pxLen(8.2)
  );
  plazaGrad.addColorStop(0, '#cbd5e1');
  plazaGrad.addColorStop(0.7, '#e2e8f0');
  plazaGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = plazaGrad;
  ctx.beginPath();
  ctx.arc(toPx(0), toPx(0), pxLen(8.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(toPx(0), toPx(0), pxLen(5.6), 0, Math.PI * 2);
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
    ctx.fillStyle = '#0f2744';
    ctx.fillRect(0, 0, 256, 512);
    for (let y = 10; y < 502; y += 26) {
      for (let x = 8; x < 248; x += 26) {
        const lit = (x * 7 + y * 13) % 5 === 0;
        const paneGrad = ctx.createLinearGradient(x, y, x + 20, y + 18);
        if (lit) {
          paneGrad.addColorStop(0, '#e0f2fe');
          paneGrad.addColorStop(0.6, '#7dd3fc');
          paneGrad.addColorStop(1, '#38bdf8');
        } else {
          paneGrad.addColorStop(0, '#38bdf8');
          paneGrad.addColorStop(0.55, '#0369a1');
          paneGrad.addColorStop(1, '#0c4a6e');
        }
        ctx.fillStyle = paneGrad;
        ctx.fillRect(x, y, 20, 18);
        // Specular sky glare streak
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(x + 2, y + 2, 7, 3);
      }
    }
    // Dark anodized spandrels & vertical mullions
    ctx.fillStyle = '#334155';
    for (let y = 0; y < 512; y += 26) {
      ctx.fillRect(0, y, 256, 6);
    }
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    for (let x = 0; x < 256; x += 52) {
      ctx.fillRect(x, 0, 3, 512);
    }
  } else if (variant === 'modern-slate') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 256, 512);
    for (let y = 12; y < 500; y += 30) {
      for (let x = 10; x < 246; x += 34) {
        const warm = (x + y) % 3 === 0;
        const winGrad = ctx.createLinearGradient(x, y, x, y + 20);
        if (warm) {
          winGrad.addColorStop(0, '#fef3c7');
          winGrad.addColorStop(1, '#f59e0b');
        } else {
          winGrad.addColorStop(0, '#93c5fd');
          winGrad.addColorStop(1, '#1d4ed8');
        }
        ctx.globalAlpha = warm ? 0.85 : 0.65;
        ctx.fillStyle = winGrad;
        ctx.fillRect(x, y, 26, 20);
        ctx.globalAlpha = 1;
      }
    }
    ctx.fillStyle = '#475569';
    for (let y = 0; y < 512; y += 30) {
      ctx.fillRect(0, y, 256, 8);
    }
  } else {
    // Limestone civic / residential facade with stone grain and recessed glass
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(148,163,184,0.18)' : 'rgba(255,255,255,0.25)';
      ctx.fillRect((i * 41) % 256, (i * 89) % 512, 2, 2);
    }
    for (let y = 16; y < 496; y += 36) {
      for (let x = 14; x < 242; x += 34) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x, y, 22, 22);
        const wGrad = ctx.createLinearGradient(x + 2, y + 2, x + 20, y + 20);
        wGrad.addColorStop(0, '#7dd3fc');
        wGrad.addColorStop(1, '#0c4a6e');
        ctx.fillStyle = wGrad;
        ctx.fillRect(x + 2, y + 2, 18, 18);
        // Window sill shadow
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(x - 1, y + 22, 24, 3);
      }
    }
    ctx.fillStyle = '#cbd5e1';
    for (let y = 0; y < 512; y += 36) {
      ctx.fillRect(0, y, 256, 6);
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
    const startMs = performance.now();
    const poll = () => {
      let signaled = !sync;
      if (sync) {
        gl.flush();
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        signaled = status !== gl.UNSIGNALED;
      }
      if (!signaled && performance.now() - startMs < 42) {
        registerHandle(window.setTimeout(poll, 4));
      } else {
        if (sync) gl.deleteSync(sync);
        registerHandle(window.setTimeout(cb, 16));
      }
    };
    registerHandle(window.setTimeout(poll, 8));
  } else {
    registerHandle(window.setTimeout(cb, 16));
  }
}
