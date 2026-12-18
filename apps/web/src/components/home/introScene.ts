import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * three.js scene behind HomeIntro: a sunny meadow. Sky with drifting clouds, rolling hills covered
 * in grass that moves in the wind, a large white "polywa." standing behind the first hill (its
 * full stop is an orange pellet), and a few big glossy plastic pellets resting in the grass in
 * front. Returns a cleanup function.
 */
export function startIntroScene(host: HTMLElement, opts: { progress: () => number; onReady: () => void }) {
  const calm = () => document.documentElement.classList.contains('calm-motion');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 640;
  const portrait = window.innerWidth / window.innerHeight < 0.8;

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 2 : 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 1s ease';
  host.prepend(canvas);

  const scene = new THREE.Scene();
  // Haze is the page background, so the scene can dissolve into the page on scroll.
  const PAGE = new THREE.Color('#F3F4F6');
  const fog = new THREE.Fog(PAGE, 30, 160);
  scene.fog = fog;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.45;

  const camera = new THREE.PerspectiveCamera(portrait ? 42 : 34, 1, 0.1, 600);

  // Light: high warm sun from the front left, blue sky fill, green bounce.
  const sunDir = new THREE.Vector3(-0.75, 0.6, 0.4).normalize();
  scene.add(new THREE.HemisphereLight('#bcd8f5', '#5f7f3a', 1.1));
  const sun = new THREE.DirectionalLight('#fff1dc', 2.6);
  sun.position.copy(sunDir).multiplyScalar(40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 100 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  scene.add(sun);

  // ---- Sky -----------------------------------------------------------------------------------
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { time: { value: 0 }, sunDir: { value: sunDir }, fade: { value: 0 }, page: { value: PAGE }, pageOut: { value: PAGE.clone().convertLinearToSRGB() } },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform float time; uniform vec3 sunDir; uniform float fade; uniform vec3 page; uniform vec3 pageOut; varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 6; i++){ v += a*noise(p); p = p*2.03 + 1.7; a *= 0.5; } return v; }
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, -0.2, 1.0);
        vec3 zenith = vec3(0.16, 0.36, 0.66);
        vec3 horizon = page;
        vec3 col = mix(horizon * 0.9, zenith, pow(max(h, 0.0), 0.35));
        float s = max(dot(d, normalize(sunDir)), 0.0);
        col += vec3(1.0, 0.9, 0.78) * (pow(s, 600.0) * 1.5 + pow(s, 12.0) * 0.12);
        if (d.y > 0.0) {
          vec2 uv = d.xz / (d.y + 0.18) * 0.9;
          uv += vec2(time * 0.012, time * 0.004);
          float c = fbm(uv * 1.3);
          float detail = fbm(uv * 4.0 + 3.0);
          float cover = smoothstep(0.58, 0.72, c + detail * 0.1);
          cover *= smoothstep(0.0, 0.16, d.y);
          float lit = smoothstep(0.35, 0.9, fbm(uv * 1.3 + vec2(0.06, 0.09)));
          vec3 cloud = mix(vec3(1.04, 1.04, 1.03), vec3(0.74, 0.77, 0.83), lit * 0.7);
          col = mix(col, cloud, cover * 0.95);
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, pageOut, fade);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), skyMat);
  sky.frustumCulled = false;
  scene.add(sky);

  // ---- Terrain -------------------------------------------------------------------------------
  const WORD_Z = -22;
  const ridge = (x: number) => 1.5 + 0.35 * Math.sin(x * 0.23 + 0.8) + 0.2 * Math.sin(x * 0.61);
  const height = (x: number, z: number) => {
    // First hill: a crest just in front of the word, falling away towards the camera.
    const crestZ = WORD_Z + 3.2;
    const front = ridge(x) * Math.exp(-(((z - crestZ) / (z > crestZ ? 6.5 : 3.2)) ** 2));
    // Gentle swells in the foreground and distant hills behind.
    const swell = 0.35 * Math.sin(x * 0.18 + z * 0.12) * Math.exp(-(((z - 4) / 8) ** 2));
    const far = z < WORD_Z - 4 ? (2.2 + 1.6 * Math.sin(x * 0.05 + 1.3) + 0.8 * Math.sin(x * 0.13)) * (1 - Math.exp(-((WORD_Z - 4 - z) / 14))) : 0;
    return front + swell + far - 0.4;
  };
  const groundGeo = new THREE.PlaneGeometry(260, 220, small ? 160 : 260, small ? 140 : 220);
  groundGeo.rotateX(-Math.PI / 2);
  groundGeo.translate(0, 0, -80);
  {
    const pos = groundGeo.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      pos.setY(i, height(x, z));
      const n = 0.5 + 0.5 * Math.sin(x * 0.7 + z * 0.4) * Math.sin(x * 0.23 - z * 0.9);
      c.setHSL(0.25 + n * 0.03, 0.38, 0.2 + n * 0.06);
      col.set([c.r, c.g, c.b], i * 3);
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    groundGeo.computeVertexNormals();
  }
  const groundMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  scene.add(ground);

  // ---- Grass ---------------------------------------------------------------------------------
  let seed = 9;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const BLADES = reduce ? 40000 : small ? 60000 : 170000;
  const bladeGeo = new THREE.PlaneGeometry(0.05, 1, 1, 4);
  bladeGeo.translate(0, 0.5, 0);
  {
    const p = bladeGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - p.getY(i) * 0.92));
  }
  const grassGeo = new THREE.InstancedBufferGeometry();
  grassGeo.index = bladeGeo.index;
  grassGeo.setAttribute('position', bladeGeo.attributes.position!);
  grassGeo.setAttribute('uv', bladeGeo.attributes.uv!);
  const offsets = new Float32Array(BLADES * 3);
  const extra = new Float32Array(BLADES * 3); // angle, height, shade
  for (let i = 0; i < BLADES; i++) {
    // Denser near the camera's view: a wedge widening with distance.
    const z = -20 + Math.pow(rnd(), 0.7) * 32;
    const spread = portrait ? 2 + (13 - z) * 0.3 : 3 + (13 - z) * 0.52;
    const x = (rnd() * 2 - 1) * spread;
    offsets.set([x, height(x, z) - 0.02, z], i * 3);
    extra.set([rnd() * Math.PI, 0.13 + rnd() * 0.17, rnd()], i * 3);
  }
  grassGeo.setAttribute('offset', new THREE.InstancedBufferAttribute(offsets, 3));
  grassGeo.setAttribute('extra', new THREE.InstancedBufferAttribute(extra, 3));
  grassGeo.instanceCount = BLADES;
  const grassMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { time: { value: 0 }, sunDir: { value: sunDir } }]),
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      attribute vec3 offset; attribute vec3 extra;
      uniform float time;
      varying float vH; varying float vShade; varying vec3 vN;
      void main() {
        vec3 p = position;
        p.y *= extra.y;
        float k = position.y * position.y;
        float w = sin(time * 1.3 + offset.x * 0.25 + offset.z * 0.35) * 0.6 + sin(time * 2.9 + offset.x * 1.7 + offset.z) * 0.25;
        float c = cos(extra.x), s = sin(extra.x);
        p = vec3(c * p.x, p.y, s * p.x);
        p.x += (0.12 + w * 0.22) * k * extra.y * 2.0;
        p.z += (0.06 + w * 0.08) * k * extra.y * 2.0;
        vec3 wp = p + offset;
        vH = position.y; vShade = extra.z;
        vN = normalize(vec3(-s, 0.6, c));
        vec4 mvPosition = modelViewMatrix * vec4(wp, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <fog_pars_fragment>
      uniform vec3 sunDir;
      varying float vH; varying float vShade; varying vec3 vN;
      void main() {
        vec3 base = mix(vec3(0.05, 0.12, 0.04), vec3(0.10, 0.20, 0.07), vShade);
        vec3 tip = mix(vec3(0.30, 0.46, 0.18), vec3(0.50, 0.60, 0.30), vShade);
        vec3 col = mix(base, tip, smoothstep(0.0, 1.0, vH));
        float l = 0.55 + 0.6 * abs(dot(normalize(vN), normalize(sunDir)));
        col *= l * (0.55 + 0.65 * vH);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.frustumCulled = false;
  scene.add(grass);

  // ---- Pellets in the grass -----------------------------------------------------------------
  const pelletGeo = (() => {
    const R = 0.5, H = 0.32, E = 0.16;
    const pts: THREE.Vector2[] = [new THREE.Vector2(0, -H)];
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI;
      pts.push(new THREE.Vector2(R - E + Math.cos(a) * E, (a < 0 ? -H + E : H - E) + Math.sin(a) * E));
      if (i === 5) pts.push(new THREE.Vector2(R, H - E));
    }
    pts.push(new THREE.Vector2(0, H));
    const g = new THREE.LatheGeometry(pts, 48);
    g.computeVertexNormals();
    return g;
  })();
  const orange = new THREE.MeshPhysicalMaterial({ color: '#F26B1D', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.3, sheenColor: new THREE.Color('#ffb27a') });
  const natural = new THREE.MeshPhysicalMaterial({ color: '#F4EEE2', roughness: 0.12, transmission: 0.55, thickness: 0.6, ior: 1.49, clearcoat: 1, clearcoatRoughness: 0.05, attenuationColor: new THREE.Color('#f3e3c4'), attenuationDistance: 1.2 });
  const ink = new THREE.MeshPhysicalMaterial({ color: '#1A1C20', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 });
  // [x, z, size, material, tilt]
  const placed: [number, number, number, THREE.Material, number][] = portrait
    ? [[-1.5, 6.4, 0.7, orange, 0.5], [1.6, 4.6, 0.5, natural, -0.4], [-0.6, 2.4, 0.36, ink, 0.9]]
    : [[-4.2, 6.2, 1.1, orange, 0.45], [4.0, 5.4, 0.9, natural, -0.35], [-0.9, 3.4, 0.5, ink, 0.9], [2.1, 1.6, 0.42, orange, -0.8], [-2.8, 0.6, 0.36, natural, 0.3]];
  const pellets: THREE.Mesh[] = [];
  for (const [x, z, s, m, tilt] of placed) {
    const mesh = new THREE.Mesh(pelletGeo, m);
    mesh.scale.setScalar(s);
    mesh.position.set(x, height(x, z) + 0.22 * s + 0.12, z);
    mesh.rotation.set(tilt, rnd() * 3, tilt * 0.4);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    pellets.push(mesh);
  }

  // ---- Wordmark ------------------------------------------------------------------------------
  const word = new THREE.Group();
  scene.add(word);
  const wordMat = new THREE.MeshPhysicalMaterial({ color: '#1B1E23', roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.25 });
  const wordW = 16;
  let wordReady = false;
  let disposed = false;
  let start = performance.now();
  fetch('/fonts/polywa-wordmark.typeface.json')
    .then((r) => r.json())
    .then((json) => {
      if (disposed) return;
      const font = new FontLoader().parse(json);
      const o = { font, size: 1, depth: 0.45, curveSegments: 12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.022, bevelSegments: 5 };
      const body = new TextGeometry('polywa', o);
      const dot = new TextGeometry('.', o);
      body.computeBoundingBox();
      dot.computeBoundingBox();
      const db = dot.boundingBox!;
      const adv = body.boundingBox!.max.x + 0.06;
      const total = adv + db.max.x;
      const s = wordW / total;
      body.translate(-total / 2, 0, -0.22);
      body.scale(s, s, s);
      dot.dispose();
      const a = new THREE.Mesh(body, wordMat);
      const d = (db.max.x - db.min.x) * s * 1.1;
      const b = new THREE.Mesh(pelletGeo, orange);
      b.scale.setScalar(d);
      b.rotation.set(Math.PI / 2 - 0.2, 0.3, 0);
      b.position.set((adv + (db.min.x + db.max.x) / 2 - total / 2) * s, ((db.min.y + db.max.y) / 2) * s + d * 0.1, 0);
      for (const m of [a, b]) {
        m.castShadow = true;
        m.receiveShadow = true;
        word.add(m);
      }
      wordReady = true;
      start = performance.now();
      canvas.style.opacity = '1';
      opts.onReady();
    })
    .catch(() => {});
  word.position.set(0, 0.2, WORD_Z);

  // ---- Camera framing ------------------------------------------------------------------------
  const CAM_Z = 12;
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // The word fills most of the width at its distance (built 16 wide, then scaled).
    const dist = CAM_Z - WORD_Z;
    const visW = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    word.scale.setScalar((visW * (portrait ? 0.7 : 0.52)) / wordW);
  };
  resize();
  window.addEventListener('resize', resize);

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  // ---- Loop ----------------------------------------------------------------------------------
  let raf = 0;
  let running = false;
  let clock = 0;
  let last = performance.now();
  const look = new THREE.Vector3();

  const frame = (now: number) => {
    raf = 0;
    if (disposed) return;
    const still = calm();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!still) clock += dt;
    const t = (now - start) / 1000;
    const ps = smooth(opts.progress());

    skyMat.uniforms.time!.value = clock;
    grassMat.uniforms.time!.value = clock;

    // Entrance: the word rises from behind the hill.
    const rise = !wordReady ? 0 : reduce || still ? 1 : easeOut(Math.min(1, t / 1.8));
    word.position.y = -7 + (portrait ? 8.6 : 8.3) * rise;

    pointer.sx += (pointer.x - pointer.sx) * 0.04;
    pointer.sy += (pointer.y - pointer.sy) * 0.04;
    const sway = still ? 0 : Math.sin(clock * 0.2) * 0.15;
    // Scroll: a slow rise and drift forward while the haze thickens to the page colour.
    camera.position.set(sway + pointer.sx * 0.6, (portrait ? 3.4 : 2.0) + ps * 3 - pointer.sy * 0.25, CAM_Z - ps * 8);
    look.set(0, (portrait ? 3.2 : 2.6) + ps * 2.5, WORD_Z);
    const haze = smooth(opts.progress() * 1.25);
    fog.near = 30 * (1 - haze) + 0.1;
    fog.far = 160 * (1 - haze) + 2;
    skyMat.uniforms.fade!.value = haze;
    camera.lookAt(look);

    for (const [i, m] of pellets.entries()) {
      if (!still) m.rotation.y += dt * 0.08 * (i % 2 ? 1 : -1);
    }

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
    const geos = new Set<THREE.BufferGeometry>([bladeGeo, grassGeo]);
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) geos.add(o.geometry);
    });
    for (const g of geos) g.dispose();
    for (const m of [skyMat, groundMat, grassMat, orange, natural, ink, wordMat]) m.dispose();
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
function easeOut(x: number) {
  return 1 - Math.pow(1 - x, 3);
}
