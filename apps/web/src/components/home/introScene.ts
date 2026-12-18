import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** three.js scene behind HomeIntro. Returns a cleanup function. */
export function startIntroScene(host: HTMLElement, opts: { progress: () => number; onReady: () => void }) {
  const calm = () => document.documentElement.classList.contains('calm-motion');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 640;
  // Phones in portrait: the word spans the width, so the heap runs down towards the camera to fill
  // the screen and the pellets are drawn larger.
  const portrait = window.innerWidth / window.innerHeight < 0.8;
  const PS = portrait ? 1.8 : 1;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 2 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .8s ease';
  host.prepend(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);

  // Soft studio light: a big key from the upper left with soft shadows, sky fill, warm rim.
  scene.add(new THREE.HemisphereLight('#ffffff', '#d8d0c4', 0.9));
  const key = new THREE.DirectionalLight('#fff6ec', 2.4);
  key.position.set(-4, 16, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 9, bottom: portrait ? -10 : -6, near: 1, far: 40 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight('#ffd2b0', 0.9);
  rim.position.set(8, 5, -6);
  scene.add(rim);

  const floorMat = new THREE.ShadowMaterial({ opacity: 0.2 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---- Pellet heap --------------------------------------------------------------------------
  const WORD_W = 10;
  const heapH = (x: number, z: number) =>
    0.85 * Math.exp(-(((x - 1.6) / 2.2) ** 2) - (((z - 1.0) / 1.0) ** 2)) +
    0.6 * Math.exp(-(((x + 3.6) / 2.0) ** 2) - (((z - 0.8) / 1.0) ** 2)) +
    0.22 * Math.exp(-(((z - 0.9) / 1.2) ** 2)) * Math.exp(-((x / 7.5) ** 6)) +
    (portrait ? 1.0 * Math.exp(-(((z - 3.5) / 3.2) ** 2) - ((x / 5) ** 2)) : 0);

  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const kinds = [
    new THREE.MeshPhysicalMaterial({ color: '#F26B1D', roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.12 }),
    new THREE.MeshPhysicalMaterial({ color: '#C9480A', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }),
    new THREE.MeshPhysicalMaterial({ color: '#F1ECE1', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') }),
    new THREE.MeshPhysicalMaterial({ color: '#1B1D21', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }),
  ];
  const kindWeights = [0.34, 0.14, 0.28, 0.24];
  const pickKind = () => {
    let r = rnd();
    for (let k = 0; k < kindWeights.length; k++) if ((r -= kindWeights[k]!) <= 0) return k;
    return 0;
  };
  // A pellet: a short rounded cylinder (lentil-like when seen from the side).
  const pelletGeo = (() => {
    const R = 0.078, H = 0.05, E = 0.026; // radius, half height, edge rounding
    const pts: THREE.Vector2[] = [new THREE.Vector2(0, -H)];
    for (let i = 0; i <= 6; i++) {
      const a = -Math.PI / 2 + (i / 6) * Math.PI;
      pts.push(new THREE.Vector2(R - E + Math.cos(a) * E, (a < 0 ? -H + E : H - E) + Math.sin(a) * E));
      if (i === 3) pts.push(new THREE.Vector2(R, H - E));
    }
    pts.push(new THREE.Vector2(0, H));
    const g = new THREE.LatheGeometry(pts, 18);
    g.computeVertexNormals();
    return g;
  })();

  type P = { kind: number; idx: number; pos: THREE.Vector3; rot: THREE.Euler; scale: number; delay: number; burst: THREE.Vector3; spin: THREE.Vector3 };
  const HEAP = portrait ? 3200 : small ? 2400 : 4200;
  const STREAM = reduce ? 0 : small ? 50 : 90;
  const heap: P[] = [];
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < HEAP; i++) {
    // Sample the footprint, keeping most pellets where the heap is.
    let x = 0, z = 0, h = 0;
    for (let tries = 0; tries < 6; tries++) {
      x = (rnd() * 2 - 1) * 7.6;
      z = -0.9 + rnd() * (portrait ? 11 : 3.9);
      h = heapH(x, z);
      if (rnd() < 0.08 + h) break;
    }
    const y = Math.max(0.06, h - rnd() * 0.1);
    const kind = pickKind();
    const pos = new THREE.Vector3(x, y, z);
    const out = pos.clone().sub(new THREE.Vector3(0, -2, -1.5)).normalize();
    heap.push({
      kind, idx: counts[kind]!++, pos,
      rot: new THREE.Euler(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI),
      scale: (0.85 + rnd() * 0.35) * PS,
      delay: (y / 1.4) * 0.8 + rnd() * 0.55,
      burst: out.multiplyScalar(5 + rnd() * 7).add(new THREE.Vector3(0, 2 + rnd() * 4, 2 + rnd() * 3)),
      spin: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(8),
    });
  }
  type S = { kind: number; idx: number; pos: THREE.Vector3; vy: number; rot: THREE.Euler; spin: THREE.Vector3; land: number; wait: number };
  const stream: S[] = [];
  const spawn = (s: S, first: boolean) => {
    const x = 1.6 + (rnd() + rnd() + rnd() - 1.5) * 0.7;
    const z = 0.9 + (rnd() - 0.5) * 0.6;
    s.pos.set(x, first ? 4 + rnd() * 10 : 9 + rnd() * 3, z);
    s.vy = 0;
    s.land = heapH(x, z);
    s.wait = first ? 0 : rnd() * 0.4;
  };
  for (let i = 0; i < STREAM; i++) {
    const kind = pickKind();
    const s: S = { kind, idx: counts[kind]!++, pos: new THREE.Vector3(), vy: 0, rot: new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6), spin: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(10), land: 0, wait: 0 };
    spawn(s, true);
    stream.push(s);
  }
  const meshes = kinds.map((m, k) => {
    const mesh = new THREE.InstancedMesh(pelletGeo, m, Math.max(1, counts[k]!));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  });

  // ---- Wordmark -----------------------------------------------------------------------------
  const word = new THREE.Group();
  scene.add(word);
  const inkMat = new THREE.MeshPhysicalMaterial({ color: '#16191D', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  const dotMat = new THREE.MeshPhysicalMaterial({ color: '#F26B1D', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  let wordReady = false;
  fetch('/fonts/polywa-wordmark.typeface.json')
    .then((r) => r.json())
    .then((json) => {
      if (disposed) return;
      const font = new FontLoader().parse(json);
      const opts = { font, size: 1, depth: 0.32, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 4 };
      const body = new TextGeometry('polywa', opts);
      const dot = new TextGeometry('.', opts);
      body.computeBoundingBox();
      dot.computeBoundingBox();
      const db = dot.boundingBox!;
      const adv = body.boundingBox!.max.x + 0.06;
      const total = adv + db.max.x;
      const s = WORD_W / total;
      body.translate(-total / 2, 0, -0.16);
      body.scale(s, s, s);
      const a = new THREE.Mesh(body, inkMat);
      // The full stop is one big pellet, standing face to the camera.
      const d = (db.max.x - db.min.x) * s * 1.0;
      const b = new THREE.Mesh(pelletGeo, dotMat);
      b.scale.setScalar(d / 0.156);
      b.rotation.set(Math.PI / 2 - 0.25, 0.35, 0);
      b.position.set((adv + (db.min.x + db.max.x) / 2 - total / 2) * s, ((db.min.y + db.max.y) / 2) * s + d * 0.12, 0.1);
      dot.dispose();
      for (const m of [a, b]) {
        m.castShadow = true;
        m.receiveShadow = true;
        word.add(m);
      }
      // Sit the word a little into the heap.
      word.position.set(0, 0.42, 0);
      wordReady = true;
      start = performance.now();
      canvas.style.opacity = '1';
      onReadyOnce();
    })
    .catch(() => {});
  let readyFired = false;
  const onReadyOnce = () => {
    if (!readyFired) {
      readyFired = true;
      opts.onReady();
    }
  };

  // ---- Camera framing -----------------------------------------------------------------------
  const target = new THREE.Vector3(0, 1.3, 0);
  let baseDist = 14;
  let pitch = 0.12;
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const fit = camera.aspect < 1 ? 0.96 : 0.84;
    baseDist = WORD_W / (fit * 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
    pitch = camera.aspect < 0.8 ? 0.5 : 0.13;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  // ---- Loop ---------------------------------------------------------------------------------
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const sc = new THREE.Vector3();
  const e = new THREE.Euler();
  let start = performance.now();
  let last = performance.now();
  let disposed = false;
  let raf = 0;
  let running = false;

  const frame = (now: number) => {
    raf = 0;
    if (disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const still = calm();
    const t = (now - start) / 1000;
    const p = opts.progress();
    const pe = p * p;

    // Camera: slow sway + pointer parallax, then a dolly in and down as the page scrolls.
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;
    const sway = still ? 0 : Math.sin(t * 0.25) * 0.25;
    const dist = baseDist * (1 - 0.5 * smooth(p));
    const ph = pitch + 0.35 * smooth(p);
    camera.position.set(sway + pointer.sx * 0.9, target.y + Math.sin(ph) * dist - pointer.sy * 0.4, Math.cos(ph) * dist);
    camera.lookAt(target.x, target.y - 0.4 * smooth(p), target.z);

    word.rotation.x = -0.5 * pe;
    word.position.y = 0.42 + 1.2 * pe;
    word.position.z = -2.5 * pe;

    // Heap: pellets drop in once, then burst apart with the scroll.
    for (const pl of heap) {
      const local = reduce || still ? 1 : Math.min(1, Math.max(0, (t - pl.delay) / 0.7));
      if (local <= 0) {
        m4.makeScale(0, 0, 0);
      } else {
        const fall = (1 - local) * (1 - local);
        v.copy(pl.pos);
        v.y += fall * 6;
        if (pe > 0 && !reduce) v.addScaledVector(pl.burst, pe);
        e.set(pl.rot.x + pl.spin.x * pe, pl.rot.y + pl.spin.y * pe + fall * 3, pl.rot.z + pl.spin.z * pe);
        q.setFromEuler(e);
        sc.setScalar(pl.scale);
        m4.compose(v, q, sc);
      }
      meshes[pl.kind]!.setMatrixAt(pl.idx, m4);
    }
    // Pour: a thin stream keeps falling onto the heap.
    for (const s of stream) {
      if (still || !wordReady) {
        m4.makeScale(0, 0, 0);
      } else {
        if (s.wait > 0) {
          s.wait -= dt;
        } else {
          s.vy -= 9.8 * 0.55 * dt;
          s.pos.y += s.vy * dt;
          s.rot.x += s.spin.x * dt;
          s.rot.y += s.spin.y * dt;
        }
        if (s.pos.y <= s.land) spawn(s, false);
        q.setFromEuler(s.rot);
        v.copy(s.pos);
        if (pe > 0) v.y += pe * 6;
        sc.setScalar(s.wait > 0 ? 0 : PS);
        m4.compose(v, q, sc);
      }
      meshes[s.kind]!.setMatrixAt(s.idx, m4);
    }
    for (const m of meshes) m.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
    schedule();
  };
  const visible = () => host.style.visibility !== 'hidden' && document.visibilityState === 'visible';
  const schedule = () => {
    if (disposed || raf) return;
    if (!visible()) {
      running = false;
      return;
    }
    running = true;
    raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (!running) {
      last = performance.now();
      schedule();
    }
  };
  window.addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  schedule();

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('scroll', wake);
    document.removeEventListener('visibilitychange', wake);
    const geos = new Set<THREE.BufferGeometry>();
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) geos.add(o.geometry);
    });
    for (const g of geos) g.dispose();
    for (const m of [...kinds, inkMat, dotMat, floorMat]) m.dispose();
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
    canvas.remove();
  };
}

function smooth(x: number) {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}
