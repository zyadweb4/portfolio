// The 3D background shared by every page: a white "paper" topographic map of Egypt
// with contour lines, survey points and a pin at each project site.
import * as THREE from 'three';
import { LOCS } from './data.js?v=9';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BG = 0xffffff;

/* ---------- height field (CPU, shared by mesh, points and pins) ---------- */
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
function fbm(x, y) { let s = 0, a = .5, f = 1; for (let i = 0; i < 5; i++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= .5; } return s; }
const lonLatToXZ = (lon, lat) => [(lon - 32) * 120, -(lat - 29) * 120];
function coastX(z) { return 238 + (z - 209) * 0.28 + (fbm(z * 0.02, 3.1) - .5) * 40; }
export function heightAt(x, z) {
  const n = fbm(x * 0.008 + 10, z * 0.008);
  const r = 1 - Math.abs(fbm(x * 0.012 - 4, z * 0.012 + 7) * 2 - 1);
  const mountains = clamp((x + 60) / 260, 0, 1);
  let h = 4 + n * 28 + r * r * 70 * mountains;
  const nileX = -96 + (z + 100) * 0.2;
  h -= 26 * Math.exp(-((x - nileX) ** 2) / 900);
  const dc = coastX(z) - x;
  if (dc < 40) h = lerp(-18, h, clamp(dc / 40, 0, 1) ** 1.4);
  if (dc < 0) h = -18 + dc * 0.15;
  const dn = z + 330 - (fbm(x * 0.02, 9) - .5) * 30;
  if (dn < 30) h = lerp(-18, h, clamp(dn / 30, 0, 1));
  return h;
}

export function createWorld({ canvas, labelsEl, mobile = false }) {
  const locPos = {};
  for (const k in LOCS) {
    const [x, z] = lonLatToXZ(LOCS[k].lon, LOCS[k].lat);
    locPos[k] = new THREE.Vector3(x, Math.max(heightAt(x, z), 1), z);
  }
  const dpr = Math.min(devicePixelRatio, 1.75);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(dpr);
  renderer.setSize(innerWidth, innerHeight);
  renderer.setClearColor(BG, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 1, 3000);
  const uniforms = {
    uTime: { value: 0 },
    uFocus: { value: new THREE.Vector3() },
    uFogColor: { value: new THREE.Color(BG) },
    uAccent: { value: new THREE.Color(0xff7a2e) },
  };

  // terrain
  const SEG = mobile ? 160 : 300;
  const geo = new THREE.PlaneGeometry(900, 900, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
  scene.add(new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec3 vPos; varying float vDist;
      void main(){ vPos = position; vec4 mv = modelViewMatrix * vec4(position,1.); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uFocus; uniform vec3 uFogColor; uniform vec3 uAccent;
      varying vec3 vPos; varying float vDist;
      float lineAA(float v){ float w = fwidth(v); return 1. - smoothstep(0., w*1.3, abs(fract(v-.5)-.5)); }
      void main(){
        float h = vPos.y;
        vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
        float diff = clamp(dot(n, normalize(vec3(.4,.8,.3))), 0., 1.);
        vec3 col = mix(vec3(1.), vec3(.955,.95,.945), smoothstep(10.,80.,h));
        col *= .93 + .08*diff;
        if(h < 0.){ col = mix(vec3(.90,.93,.95), vec3(.96,.97,.98), smoothstep(-20.,0.,h)); }
        // contours: thin charcoal every 4m, orange index line every 20m
        float minor = lineAA(h/4.);
        float major = lineAA(h/20.);
        vec3 orange = uAccent;
        if(h > 0.){
          col = mix(col, vec3(.55,.52,.5), minor*.32);
          col = mix(col, orange, major*.85);
        }
        float g = max(lineAA(vPos.x/50.), lineAA(vPos.z/50.));
        col = mix(col, vec3(.80,.79,.78), g*.35);
        float d = distance(vPos.xz, uFocus.xz);
        float ring = exp(-pow(mod(d - uTime*40., 160.) - 4., 2.) / 10.) * smoothstep(320., 0., d);
        col = mix(col, orange, ring*.6);
        col = mix(col, orange, smoothstep(26.,0.,d)*.18);
        float fog = 1. - exp(-pow(vDist*.0022, 2.));
        gl_FragColor = vec4(mix(col, uFogColor, fog), 1.);
      }`,
  })));

  // water
  const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vPos; varying float vDist; void main(){ vPos=position; vec4 mv=modelViewMatrix*vec4(position,1.); vDist=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uTime; uniform vec3 uFogColor; varying vec3 vPos; varying float vDist;
      void main(){
        float w = sin(vPos.x*.05 + uTime*.8)*sin(vPos.z*.06 - uTime*.6);
        vec3 col = vec3(.91,.94,.965) + vec3(1.)*smoothstep(.75,1.,w)*.4;
        float fog = 1. - exp(-pow(vDist*.0022, 2.));
        gl_FragColor = vec4(mix(col, uFogColor, fog), .92);
      }`,
  }));
  water.position.y = -1.5;
  scene.add(water);

  // survey points
  {
    const N = mobile ? 3500 : 9000;
    const arr = new Float32Array(N * 3), rnd = new Float32Array(N);
    const keys = Object.keys(locPos);
    let i = 0, tries = 0;
    while (i < N && tries < N * 6) {
      tries++;
      let x, z;
      if (Math.random() < .5) {
        const p = locPos[keys[Math.floor(Math.random() * keys.length)]];
        const a = Math.random() * Math.PI * 2, r = Math.pow(Math.random(), .6) * 45;
        x = p.x + Math.cos(a) * r; z = p.z + Math.sin(a) * r;
      } else { x = (Math.random() - .5) * 860; z = (Math.random() - .5) * 860; }
      const h = heightAt(x, z);
      if (h < .5) continue;
      arr[i * 3] = x; arr[i * 3 + 1] = h + 1.2; arr[i * 3 + 2] = z; rnd[i] = Math.random(); i++;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    g.setAttribute('aR', new THREE.BufferAttribute(rnd, 1));
    scene.add(new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false,
      vertexShader: `attribute float aR; uniform float uTime; varying float vA;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
          float tw = .5+.5*sin(uTime*2. + aR*40.);
          vA = (.3 + .7*tw) * smoothstep(900., 150., -mv.z);
          gl_PointSize = (1.4 + aR*2.2) * (260. / -mv.z) * ${dpr.toFixed(2)}; }`,
      fragmentShader: `uniform vec3 uAccent; varying float vA; void main(){ float d = length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor = vec4(uAccent, vA*.8*(1.-d*2.)); }`,
    })));
  }

  // pins
  const pins = {};
  for (const k in locPos) {
    const grp = new THREE.Group(); grp.position.copy(locPos[k]);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x1f1b17, transparent: true, opacity: .55, depthWrite: false });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 70, 8, 1, true), beamMat);
    beam.position.y = 35; grp.add(beam);
    const head = new THREE.Mesh(new THREE.OctahedronGeometry(3.2), new THREE.MeshBasicMaterial({ color: 0xff7a2e }));
    head.position.y = 72; grp.add(head);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff7a2e, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(5, 6.2, 48).rotateX(-Math.PI / 2), ringMat);
    ring.position.y = 1.5; grp.add(ring);
    scene.add(grp);
    let el = null;
    if (labelsEl) {
      el = document.createElement('div');
      el.className = 'pin-label';
      el.innerHTML = `${LOCS[k].name}<small>${LOCS[k].sub}</small>`;
      labelsEl.appendChild(el);
    }
    pins[k] = { grp, head, ring, ringMat, el, hot: 0 };
  }

  const camPos = new THREE.Vector3(40, 230, 470), camTgt = new THREE.Vector3(0, 0, 40);
  const tmp = new THREE.Vector3();
  const cHot = new THREE.Color(0xe8671a), cCold = new THREE.Color(0xff7a2e);
  function setAccent(hex) {
    cCold.set(hex); cHot.set(hex).multiplyScalar(.85); uniforms.uAccent.value.set(hex);
    for (const k in pins) pins[k].ringMat.color.set(hex);
  }
  setAccent(getComputedStyle(document.documentElement).getPropertyValue('--o').trim() || '#ff7a2e');
  addEventListener('themechange', e => setAccent(e.detail));

  function update(t, dt, { wantPos, wantTgt, hot = null, showLabels = true }) {
    const k = 1 - Math.pow(.0015, dt);
    camPos.lerp(wantPos, k * .9); camTgt.lerp(wantTgt, k * .9);
    camera.position.copy(camPos); camera.lookAt(camTgt);
    uniforms.uTime.value = t;
    uniforms.uFocus.value.lerp(hot ? locPos[hot] : camTgt, k);
    for (const key in pins) {
      const pn = pins[key];
      pn.hot = lerp(pn.hot, key === hot ? 1 : 0, k * 1.5);
      const s = 1 + ((t * .8 + key.length * .3) % 1) * 3;
      pn.ring.scale.setScalar(s); pn.ringMat.opacity = (1 - (s - 1) / 3) * .8;
      pn.head.rotation.y = t * 1.5;
      pn.head.material.color.copy(cCold).lerp(cHot, pn.hot);
      pn.grp.scale.setScalar(1 + pn.hot * .5);
      if (!pn.el) continue;
      tmp.copy(pn.grp.position); tmp.y += 80 + pn.hot * 40; tmp.project(camera);
      const vis = showLabels && tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05;
      pn.el.style.transform = `translate(${(tmp.x + 1) / 2 * innerWidth}px, ${(1 - tmp.y) / 2 * innerHeight}px) translate(-50%,-130%)`;
      pn.el.classList.toggle('vis', vis);
      pn.el.classList.toggle('hot', vis && key === hot);
    }
    renderer.render(scene, camera);
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  return { locPos, camera, camPos, camTgt, update, V: (x, y, z) => new THREE.Vector3(x, y, z) };
}
