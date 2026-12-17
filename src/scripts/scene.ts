// Hero 3D scene: a glossy lime blob inside a shell of coloured particles, two orbits and floating
// shapes, as on the original site. three.js is loaded only after the page is idle, the scene is
// lighter on phones, pauses when out of view, and is skipped for reduced motion or without WebGL.

import type * as THREE_NS from 'three';

const canvas = document.querySelector<HTMLCanvasElement>('[data-scene]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const hasWebGL = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
};

if (canvas && !reduced && hasWebGL()) {
  const go = () => import('three').then((THREE) => start(THREE, canvas));
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 });
  else setTimeout(go, 300);
}

/** Heights of the five shapes on phones, top to bottom, clear of the headline. */
const NARROW_Y = [3.7, 0.6, -1.6, -3.4, -4.4];
const PALETTE = [0xc6ff3d, 0xff7a45, 0x7cc4ff, 0xc9a7ff, 0xff5fa2, 0xf4f1ea];

function start(THREE: typeof THREE_NS, canvas: HTMLCanvasElement) {
  const small = innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 4, 6);
  scene.add(key);
  const rim = new THREE.PointLight(0xff7a45, 30, 20);
  rim.position.set(-4, -2, 3);
  scene.add(rim);

  // The core group sits right of the headline on wide screens, behind it on phones.
  const core = new THREE.Group();
  scene.add(core);

  // Blob: an icosphere whose vertices are pushed along their normal by moving waves.
  const blobGeo = new THREE.IcosahedronGeometry(1.55, small ? 20 : 48);
  const base = blobGeo.attributes.position.array.slice() as Float32Array;
  const blob = new THREE.Mesh(
    blobGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0x8fc81e,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      emissive: 0x1d2b0a,
    }),
  );
  core.add(blob);

  // Particle shell: square points, like the confetti of the original hero.
  const count = small ? 900 : 2600;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const r = 3 + (Math.random() - 0.5) * 0.35;
    const s = Math.sqrt(1 - u * u);
    pos.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3);
    c.setHex(PALETTE[i % PALETTE.length]);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const shellGeo = new THREE.BufferGeometry();
  shellGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  shellGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const shell = new THREE.Points(
    shellGeo,
    new THREE.PointsMaterial({ size: small ? 0.07 : 0.055, vertexColors: true, transparent: true, opacity: 0.9 }),
  );
  core.add(shell);

  // Two thin orbits and a small light travelling on the first one.
  const orbit = (radius: number, color: number, rx: number, rz: number) => {
    const m = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.012, 8, 220),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 }),
    );
    m.rotation.set(rx, 0, rz);
    core.add(m);
    return m;
  };
  const orbitA = orbit(4.1, 0xc6ff3d, 1.25, 0.35);
  orbit(4.6, 0x8a4b2a, 1.4, -0.75);
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfff6c2 }));
  orbitA.add(spark);

  // Floating shapes around the headline.
  const flat = (color: number) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.45 });
  const shapes = [
    { mesh: new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 0), flat(0xff6a2b)), at: [-5.2, 2.6, -1] },
    { mesh: new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), flat(0xf2e9df)), at: [5.4, 3, -1] },
    { mesh: new THREE.Mesh(new THREE.TorusKnotGeometry(0.42, 0.14, 90, 12), flat(0x5aa9e6)), at: [5.3, -0.9, 0] },
    { mesh: new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), flat(0xb07ee8)), at: [-5, -2.8, 0] },
    { mesh: new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 0.45, 4), flat(0x9bd11e)), at: [0.6, -3.6, -1] },
  ];
  for (const s of shapes) scene.add(s.mesh);
  // Resting height of each shape, set by layout() for the current screen.
  const baseY = shapes.map((s) => s.at[1]);

  let width = 0;
  let height = 0;
  const layout = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const wide = camera.aspect > 1.1;
    if (wide) {
      // Behind the portrait card, which sits in the right quarter of the screen.
      const halfW = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
      core.position.set(halfW * 0.52, 0.1, 0);
      core.scale.setScalar(1);
      const squeeze = Math.min(1, camera.aspect / 1.6);
      for (const s of shapes) {
        s.mesh.position.set(s.at[0] * squeeze, s.at[1], s.at[2]);
        baseY[shapes.indexOf(s)] = s.at[1];
        s.mesh.scale.setScalar(1);
      }
    } else {
      // Phones: the text fills the screen, so the scene moves to the top-right corner and the
      // shapes to the edges, half out of frame, to keep the headline and the text readable.
      const half = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
      core.position.set(half * 0.55, 3, 0);
      core.scale.setScalar(0.5);
      shapes.forEach((s, i) => {
        s.mesh.position.set(s.at[0] < 0 ? -half * 1.02 : half * 1.02, NARROW_Y[i], s.at[2]);
        baseY[i] = NARROW_Y[i];
        s.mesh.scale.setScalar(0.7);
      });
    }
  };
  new ResizeObserver(layout).observe(canvas);
  layout();

  // Pointer parallax (desktop only).
  const pointer = { x: 0, y: 0 };
  if (!small) {
    addEventListener(
      'pointermove',
      (e) => {
        pointer.x = (e.clientX / innerWidth) * 2 - 1;
        pointer.y = (e.clientY / innerHeight) * 2 - 1;
      },
      { passive: true },
    );
  }

  // Run only while the hero is on screen and the tab is visible.
  let visible = true;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) loop();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => !document.hidden && loop());

  const positions = blobGeo.attributes.position;
  const v = new THREE.Vector3();
  const t0 = performance.now();
  let running = false;

  function frame() {
    if (!visible || document.hidden) {
      running = false;
      return;
    }
    requestAnimationFrame(frame);
    const t = (performance.now() - t0) / 1000;

    for (let i = 0; i < positions.count; i++) {
      v.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]).normalize();
      const wave = 0.13 * Math.sin(v.x * 2.6 + t * 0.9) + 0.1 * Math.sin(v.y * 3.1 + t * 1.15) + 0.08 * Math.sin(v.z * 2.2 + t * 0.7);
      v.multiplyScalar(1.55 * (1 + wave));
      positions.setXYZ(i, v.x, v.y, v.z);
    }
    positions.needsUpdate = true;
    blobGeo.computeVertexNormals();

    shell.rotation.y = t * 0.06;
    shell.rotation.x = Math.sin(t * 0.2) * 0.1;
    const a = t * 0.55;
    spark.position.set(Math.cos(a) * 4.1, Math.sin(a) * 4.1, 0);
    shapes.forEach((s, i) => {
      s.mesh.rotation.x = t * (0.25 + i * 0.05);
      s.mesh.rotation.y = t * (0.3 + i * 0.04);
      s.mesh.position.y = baseY[i] + Math.sin(t * 0.8 + i) * 0.18;
    });

    core.rotation.y += (pointer.x * 0.25 - core.rotation.y) * 0.04;
    core.rotation.x += (pointer.y * 0.15 - core.rotation.x) * 0.04;

    renderer.render(scene, camera);
  }

  function loop() {
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  }
  loop();
  canvas.classList.add('is-ready');
}
