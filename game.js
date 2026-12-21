// ZOMBIE BLOCKS - game.js  (Three.js r128, classic script)
(function () {
'use strict';
const T = window.THREE;
let S = null, AC = null;
const PI = Math.PI, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
function rng(seed) { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }

/* ---------------- CSS / HUD ---------------- */
const CSS = `
#zbCanvas{position:fixed;inset:0;z-index:40;width:100%;height:100%;display:block}
#zbHud{position:fixed;inset:0;z-index:50;pointer-events:none;color:#f4f9f2;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;user-select:none;-webkit-user-select:none}
#zbHud .zg{background:rgba(255,255,255,.09);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,255,255,.25);border-radius:16px;box-shadow:0 6px 24px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.3)}
#zbCtl{position:absolute;inset:0;pointer-events:auto;touch-action:none}
#zbHurt{position:absolute;inset:0;background:radial-gradient(transparent 45%,rgba(190,0,0,.65));opacity:0;transition:opacity .3s}
#zbCross{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px}
#zbCross:before,#zbCross:after{content:"";position:absolute;background:rgba(255,255,255,.85);border-radius:2px}
#zbCross:before{left:8px;top:0;width:2px;height:18px}#zbCross:after{top:8px;left:0;height:2px;width:18px}
#zbCross.hit:before,#zbCross.hit:after{background:#ff4040}
#zbHp{position:absolute;left:calc(env(safe-area-inset-left) + 12px);top:calc(env(safe-area-inset-top) + 10px);width:min(210px,28vw);padding:8px 12px;font-size:13px;font-weight:700}
#zbHpBar{height:10px;border-radius:6px;background:rgba(0,0,0,.45);overflow:hidden;margin-top:5px}
#zbHpFill{height:100%;width:100%;background:linear-gradient(90deg,#d94040,#ff8a5c);transition:width .2s}
#zbKills{position:absolute;left:calc(env(safe-area-inset-left) + 12px);top:calc(env(safe-area-inset-top) + 74px);padding:6px 12px;font-size:13px;font-weight:700}
#zbClock{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 8px);padding:6px 20px;text-align:center}
#zbClock b{display:block;font-size:22px;letter-spacing:1px}#zbClock small{opacity:.8;font-size:12px}
#zbAmmo{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 10px);padding:6px 18px;font-weight:800;font-size:18px}
.gbtn{position:absolute;pointer-events:auto;display:flex;align-items:center;justify-content:center;font-weight:800;border-radius:50%;touch-action:none}
#zbFire{right:calc(env(safe-area-inset-right) + 4vw);bottom:12vh;width:22vh;height:22vh;font-size:18px;background:rgba(255,120,90,.22)!important}
#zbReload{right:calc(env(safe-area-inset-right) + 4vw + 25vh);bottom:7vh;width:14vh;height:14vh;font-size:13px}
#zbPause{right:calc(env(safe-area-inset-right) + 12px);top:calc(env(safe-area-inset-top) + 10px);width:46px;height:46px;font-size:18px}
#zbJoy{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;display:none;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#zbJoy i{position:absolute;left:35px;top:35px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.3);border:1px solid rgba(255,255,255,.5)}
#zbMenu{position:absolute;inset:0;display:none;align-items:center;justify-content:center;pointer-events:auto;background:rgba(5,12,8,.4);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
#zbMenu .panel{padding:22px 26px;min-width:min(340px,70vw);display:flex;flex-direction:column;gap:12px;text-align:center}
#zbMenu h2{margin:0;font-size:26px}#zbMenu p{margin:0;opacity:.85;line-height:1.5}
`;
function buildHud() {
  if (!document.getElementById('zbCss')) { const s = document.createElement('style'); s.id = 'zbCss'; s.textContent = CSS; document.head.appendChild(s); }
  const h = document.createElement('div'); h.id = 'zbHud';
  h.innerHTML = `<div id="zbCtl"></div><div id="zbHurt"></div><div id="zbCross"></div>
  <div id="zbHp" class="zg">❤️ เลือด<div id="zbHpBar"><div id="zbHpFill"></div></div></div>
  <div id="zbKills" class="zg"></div>
  <div id="zbClock" class="zg"><b id="zbTime">06:00</b><small id="zbDay"></small></div>
  <div id="zbAmmo" class="zg"></div>
  <div id="zbJoy"><i></i></div>
  <div class="gbtn zg" id="zbFire" data-act="fire">ยิง</div>
  <div class="gbtn zg" id="zbReload" data-act="reload">โหลด</div>
  <div class="gbtn zg" id="zbPause" data-act="pause">⏸</div>
  <div id="zbMenu"><div class="zg panel"></div></div>`;
  document.body.appendChild(h); S.hud = h;
  S.el = id => h.querySelector('#' + id);
}
function showMenu(title, text, btns) {
  const m = S.el('zbMenu'); m.style.display = 'flex'; S.paused = true; S.firing = false;
  const p = m.firstChild; p.innerHTML = `<h2>${title}</h2><p>${text}</p>`;
  btns.forEach(([label, fn]) => { const b = document.createElement('button'); b.textContent = label; b.onclick = fn; p.appendChild(b); });
}
function hideMenu() { S.el('zbMenu').style.display = 'none'; S.paused = false; }

/* ---------------- audio ---------------- */
function sfx(type) {
  if (!S || !S.cfg.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const v = S.cfg.sfx / 100 * 0.3, g = AC.createGain(); g.connect(AC.destination);
    if (type === 'shot') {
      const n = 5000, b = AC.createBuffer(1, n, 44100), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = AC.createBufferSource(); s.buffer = b; g.gain.value = v; s.connect(g); s.start();
    } else {
      const o = AC.createOscillator(); o.type = type === 'hurt' ? 'sawtooth' : 'square';
      o.frequency.value = type === 'hurt' ? 90 : 160; g.gain.setValueAtTime(v, AC.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + 0.25); o.connect(g); o.start(); o.stop(AC.currentTime + 0.25);
    }
  } catch (e) {}
}

/* ---------------- facade textures (broken windows, stains, cracks) ---------------- */
function facade(seed) {
  const r = rng(seed), W = 128, H = 192;
  const c = document.createElement('canvas'), e = document.createElement('canvas');
  c.width = e.width = W; c.height = e.height = H;
  const g = c.getContext('2d'), ge = e.getContext('2d');
  g.fillStyle = '#b9b5ac'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(30,25,20,' + (0.05 + r() * 0.13) + ')'; g.fillRect(r() * W, r() * H, 10 + r() * 40, 10 + r() * 60); }
  ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++) {
    const x = col * 32 + 6, y = row * 32 + 6, w = 20, h = 20, k = r();
    if (k < 0.18) {
      g.fillStyle = '#0b0d0f'; g.fillRect(x, y, w, h);
      g.strokeStyle = '#8c969c'; g.lineWidth = 1; g.beginPath();
      g.moveTo(x, y); g.lineTo(x + r() * w, y + r() * h * 0.6); g.moveTo(x + w, y); g.lineTo(x + w * 0.4, y + h * 0.5); g.stroke();
      if (r() < 0.6) { const gr = g.createLinearGradient(0, y - 14, 0, y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(10,8,6,.6)'); g.fillStyle = gr; g.fillRect(x - 3, y - 14, w + 6, 14); }
    } else if (k < 0.3) {
      g.fillStyle = '#7a6a45'; g.fillRect(x, y, w, h); ge.fillStyle = '#ffb347'; ge.fillRect(x, y, w, h);
    } else {
      g.fillStyle = r() < 0.5 ? '#2d343b' : '#3a444c'; g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, y, w, 4);
    }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 2, y + h, w + 4, 3);
  }
  g.strokeStyle = 'rgba(20,18,16,.65)'; g.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) { let px = r() * W, py = r() * H; g.beginPath(); g.moveTo(px, py); for (let j = 0; j < 5; j++) { px += (r() - 0.5) * 18; py += r() * 16; g.lineTo(px, py); } g.stroke(); }
  const t = new T.CanvasTexture(c), te = new T.CanvasTexture(e);
  [t, te].forEach(x => { x.wrapS = x.wrapT = T.RepeatWrapping; });
  return { t, te };
}
function wallBox(w, h, d, mat) {
  const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv;
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i; let u = uv.getX(k), v = uv.getY(k);
    if (f < 2) { u *= d / 8; v *= h / 12; } else if (f > 3) { u *= w / 8; v *= h / 12; } else { u *= w / 8; v *= d / 8; }
    uv.setXY(k, u, v);
  }
  return new T.Mesh(g, mat);
}

/* ---------------- world ---------------- */
function buildWorld() {
  const r = rng(20261221), sc = S.scene = new T.Scene();
  sc.background = new T.Color(0x000000); sc.fog = new T.Fog(0x000000, 10, 120);
  const cam = S.cam = new T.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 600);
  cam.rotation.order = 'YXZ'; sc.add(cam);
  const ren = S.ren = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); ren.setSize(innerWidth, innerHeight);
  ren.domElement.id = 'zbCanvas'; document.body.appendChild(ren.domElement);

  S.hemi = new T.HemisphereLight(0xcfe3ff, 0x2a2a22, 0.8); sc.add(S.hemi);
  S.sun = new T.DirectionalLight(0xffffff, 1); sc.add(S.sun);
  S.fl = new T.SpotLight(0xfff2cc, 0, 45, 0.5, 0.5, 1.2);
  S.fl.position.set(0.2, -0.1, 0); S.fl.target.position.set(0, 0, -10); cam.add(S.fl); cam.add(S.fl.target);
  S.sunMesh = new T.Mesh(new T.SphereGeometry(14, 8, 8), new T.MeshBasicMaterial({ color: 0xfff1c0, fog: false }));
  S.moonMesh = new T.Mesh(new T.SphereGeometry(9, 8, 8), new T.MeshBasicMaterial({ color: 0xd8e4ff, fog: false }));
  sc.add(S.sunMesh, S.moonMesh);
  const sp = [], sr = rng(5);
  for (let i = 0; i < 260; i++) { const a = sr() * PI * 2, b = Math.acos(sr() * 0.95); sp.push(Math.sin(b) * Math.cos(a) * 480, Math.cos(b) * 480, Math.sin(b) * Math.sin(a) * 480); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  S.stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }));
  sc.add(S.stars);

  const lam = c => new T.MeshLambertMaterial({ color: c });
  const ground = new T.Mesh(new T.PlaneGeometry(900, 900), lam(0x1c221d)); ground.rotation.x = -PI / 2; sc.add(ground);

  // roads + lane dashes
  const roadM = lam(0x2a2d30), dashG = new T.BoxGeometry(0.4, 0.03, 3), dashes = [];
  const lines = [-120, -60, 0, 60, 120];
  lines.forEach(k => {
    const a = new T.Mesh(new T.BoxGeometry(14, 0.06, 310), roadM); a.position.set(k, 0.03, 0); sc.add(a);
    const b = new T.Mesh(new T.BoxGeometry(310, 0.06, 14), roadM); b.position.set(0, 0.03, k); sc.add(b);
    for (let p = -150; p < 150; p += 8) { dashes.push([k, p, 0]); dashes.push([p, k, 1]); }
  });
  const dm = new T.InstancedMesh(dashG, new T.MeshBasicMaterial({ color: 0xc9a227 }), dashes.length), o = new T.Object3D();
  dashes.forEach((d, i) => { o.position.set(d[0], 0.08, d[1]); o.rotation.y = d[2] ? PI / 2 : 0; o.updateMatrix(); dm.setMatrixAt(i, o.matrix); });
  sc.add(dm);

  // rubble (one instanced mesh)
  const RMAX = 2600; let rn = 0;
  const rub = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color: 0xffffff }), RMAX), rc = new T.Color();
  const rcols = [0x777570, 0x5e5a54, 0x8a7f72, 0x4d4a46, 0x6b5b4b];
  function rubble(x, y, z, sx, sy, sz, col, rx, ry, rz) {
    if (rn >= RMAX) return;
    o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); o.scale.set(sx, sy, sz); o.updateMatrix();
    rub.setMatrixAt(rn, o.matrix); rub.setColorAt(rn, rc.setHex(col)); rn++; o.scale.set(1, 1, 1);
  }

  // building materials
  const tints = [0xffffff, 0xd6c9b5, 0xb8c0c4, 0xc9b0a0], mats = [];
  for (let v = 0; v < 4; v++) { const f = facade(100 + v * 17); tints.forEach(t => mats.push(new T.MeshLambertMaterial({ map: f.t, emissiveMap: f.te, emissive: 0xffffff, emissiveIntensity: 0, color: t }))); }
  S.mats = mats;

  const C = S.C = []; // colliders
  function addC(x0, x1, z0, z1, h) { C.push({ x0, x1, z0, z1, h }); }
  function building(cx, cz, w, d, h) {
    const mat = mats[(r() * mats.length) | 0];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      let hh = (i + j === 0) ? h : h * (0.5 + r() * 0.5);
      if (i + j > 0 && r() < 0.22) hh = h * (0.22 + r() * 0.2);
      const m = wallBox(w / 2, hh, d / 2, mat), x = cx - w / 4 + i * w / 2, z = cz - d / 4 + j * d / 2;
      m.position.set(x, hh / 2, z); sc.add(m);
      for (let k = 0; k < 3; k++) rubble(x + (r() - .5) * w / 2, hh + 0.2, z + (r() - .5) * d / 2, 0.8 + r() * 2, 0.4 + r() * 1.2, 0.8 + r() * 2, rcols[(r() * 5) | 0], r() * .5, r() * 3, r() * .5);
      for (let k = 0; k < 2; k++) rubble(x + (r() - .5) * w / 2, hh + 1.2, z + (r() - .5) * d / 2, 0.12, 1.5 + r() * 3, 0.12, 0x2b2b2b, (r() - .5) * .5, 0, (r() - .5) * .5);
    }
    addC(cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2, h);
    for (let k = 0; k < 14; k++) {
      const a = r() * PI * 2, dist = 0.5 + r() * 4;
      rubble(cx + Math.cos(a) * (w / 2 + dist), 0.3 + r() * 0.4, cz + Math.sin(a) * (d / 2 + dist), 0.6 + r() * 1.8, 0.3 + r() * 1.0, 0.6 + r() * 1.8, rcols[(r() * 5) | 0], 0, r() * 3, 0);
    }
    const px = cx + (r() < .5 ? -1 : 1) * (w / 2 + 2), pz = cz + (r() - .5) * d;
    for (let k = 0; k < 6; k++) rubble(px + (r() - .5) * 3, 0.4 + k * 0.35, pz + (r() - .5) * 3, 2.2 - k * 0.25, 0.7, 2.2 - k * 0.25, rcols[(r() * 5) | 0], r() * .3, r() * 3, r() * .3);
    if (r() < 0.5) rubble(cx + (r() - .5) * w, 3, cz + d / 2 + 1.2, 0.4, 7, 5, 0x6a6a66, 0.6, 0, 0.1); // leaning slab
  }
  const walkM = lam(0x6a6d6a);
  [-90, -30, 30, 90].forEach(bx => [-90, -30, 30, 90].forEach(bz => {
    const sw = new T.Mesh(new T.BoxGeometry(46, 0.3, 46), walkM); sw.position.set(bx, 0.15, bz); sc.add(sw);
    if (r() < 0.55) {
      const w = 24 + r() * 16, d = 24 + r() * 16;
      building(bx + (r() - .5) * (42 - w), bz + (r() - .5) * (42 - d), w, d, 14 + r() * r() * 52);
    } else {
      const d = 24 + r() * 14;
      building(bx - 10.5, bz + (r() - .5) * (42 - d), 18 + r() * 2, d, 12 + r() * r() * 44);
      building(bx + 10.5, bz + (r() - .5) * (42 - d), 18 + r() * 2, d, 12 + r() * r() * 44);
    }
  }));
  rub.count = rn; rub.instanceMatrix.needsUpdate = true; if (rub.instanceColor) rub.instanceColor.needsUpdate = true; sc.add(rub);

  // street lights (instanced poles + bulbs)
  const poleM = new T.InstancedMesh(new T.BoxGeometry(0.35, 9, 0.35), lam(0x33363a), 30);
  S.bulbMat = new T.MeshBasicMaterial({ color: 0x444444 });
  const bulbM = new T.InstancedMesh(new T.BoxGeometry(1, 0.4, 1), S.bulbMat, 30); let li = 0;
  lines.forEach(ix => lines.forEach(iz => {
    if (r() > 0.6 || li >= 30 || (ix === 0 && iz === 0)) return;
    o.position.set(ix + 7.8, 4.5, iz + 7.8); o.rotation.set(0, 0, r() < 0.2 ? 0.25 : 0); o.updateMatrix(); poleM.setMatrixAt(li, o.matrix);
    o.position.set(ix + 7.8, r() < 0.3 ? -9 : 9.1, iz + 7.8); o.rotation.set(0, 0, 0); o.updateMatrix(); bulbM.setMatrixAt(li, o.matrix); li++;
  }));
  poleM.count = bulbM.count = li; sc.add(poleM, bulbM);

  // cars (wrecks)
  const carCols = [0x8a3b3b, 0x4f6272, 0xb8b6ae, 0xc9a227, 0x3a3f3a, 0x6a4a3a];
  const glass = lam(0x14191d), axle = lam(0x111111), tail = new T.MeshBasicMaterial({ color: 0x992222 }), head = new T.MeshBasicMaterial({ color: 0xd8d2a0 });
  for (let n = 0; n < 18; n++) {
    const alongX = r() < 0.5, k = lines[(r() * 5) | 0], p = (r() * 2 - 1) * 135, lane = (r() < .5 ? -1 : 1) * (2.5 + r() * 2.5);
    const x = alongX ? p : k + lane, z = alongX ? k + lane : p;
    if (Math.hypot(x, z) < 16) continue;
    const g = new T.Group(), bodyM = lam(carCols[(r() * 6) | 0]);
    const add = (geo, m, px, py, pz) => { const mesh = new T.Mesh(geo, m); mesh.position.set(px, py, pz); g.add(mesh); };
    add(new T.BoxGeometry(4.2, 0.9, 1.9), bodyM, 0, 0.8, 0);
    add(new T.BoxGeometry(2.2, 0.8, 1.7), glass, -0.2, 1.65, 0);
    add(new T.BoxGeometry(0.8, 0.8, 2.0), axle, 1.3, 0.4, 0); add(new T.BoxGeometry(0.8, 0.8, 2.0), axle, -1.3, 0.4, 0);
    add(new T.BoxGeometry(0.1, 0.2, 1.5), head, 2.12, 0.9, 0); add(new T.BoxGeometry(0.1, 0.2, 1.5), tail, -2.12, 0.9, 0);
    const wreck = r() < 0.35; g.rotation.y = (alongX ? 0 : PI / 2) + (r() < .5 ? 0 : PI) + (wreck ? (r() - .5) * 0.5 : 0);
    if (wreck) { g.rotation.z = (r() - .5) * 0.5; g.position.y = 0.2; }
    g.position.x = x; g.position.z = z; sc.add(g);
    const hx = alongX ? 2.3 : 1.1, hz = alongX ? 1.1 : 2.3; addC(x - hx, x + hx, z - hz, z + hz, 2.1);
  }
  S.env = { color: new T.Color(), day: 1 };
}

/* ---------------- sky / time of day ---------------- */
const KF = [[0, 0x070b16, .06], [5, 0x151d33, .1], [6, 0xf0a070, .5], [8, 0x9fc6d8, .95], [12, 0xaed4e4, 1], [16, 0xa8c8d0, .95], [18, 0xe39a66, .55], [19.5, 0x5a3a5a, .25], [21, 0x0a0e1c, .07], [24, 0x070b16, .06]];
const _a = new T.Color(), _b = new T.Color(), _dim = new T.Color(0x444444), _warm = new T.Color(0xffd27a);
function updateEnv() {
  const h = (S.min / 60) % 24; let i = 0;
  while (i < KF.length - 2 && h >= KF[i + 1][0]) i++;
  const A = KF[i], B = KF[i + 1], t = clamp((h - A[0]) / (B[0] - A[0]), 0, 1), E = S.env;
  E.color.copy(_a.setHex(A[1])).lerp(_b.setHex(B[1]), t); E.day = lerp(A[2], B[2], t);
  const d = E.day, n = clamp((0.6 - d) / 0.55, 0, 1), sc = S.scene, cp = S.cam.position;
  sc.background.copy(E.color); sc.fog.color.copy(E.color); sc.fog.far = 60 + d * 130; sc.fog.near = 6 + d * 24;
  S.hemi.intensity = 0.2 + d * 0.8; S.hemi.color.copy(E.color).lerp(_a.setHex(0xffffff), 0.35);
  const ang = (h - 6) / 12 * PI, sx = Math.cos(ang), sy = Math.sin(ang);
  if (sy > -0.15) { S.sun.position.set(sx * 100, Math.max(sy, 0.25) * 100, 30); S.sun.color.setHex(d > 0.7 ? 0xffffff : 0xffb070); S.sun.intensity = d * 1.15; }
  else { S.sun.position.set(-sx * 100, Math.max(-sy, 0.3) * 100, 30); S.sun.color.setHex(0x8fa6ff); S.sun.intensity = 0.22; }
  S.sunMesh.position.set(cp.x + sx * 380, cp.y + sy * 380, cp.z - 120); S.moonMesh.position.set(cp.x - sx * 380, cp.y - sy * 380, cp.z - 120);
  S.stars.position.copy(cp); S.stars.material.opacity = clamp(n * 1.3 - 0.2, 0, 1);
  S.mats.forEach(m => m.emissiveIntensity = n * 0.9);
  S.bulbMat.color.copy(_dim).lerp(_warm, n); S.fl.intensity = n * 2.2;
  return { h, n, d };
}

/* ---------------- zombies ---------------- */
const SK = [0x7fa36a, 0x8aa77a, 0x6e8f60], SH = [0x5a4632, 0x44484c, 0x6a2e2e, 0x30363a], zm = {};
const ZG = { leg: new T.BoxGeometry(.28, .8, .28), torso: new T.BoxGeometry(.6, .75, .34), arm: new T.BoxGeometry(.2, .72, .2), head: new T.BoxGeometry(.4, .4, .4) };
const zmat = c => zm[c] || (zm[c] = new T.MeshLambertMaterial({ color: c }));
function makeZombie() {
  const sk = zmat(SK[(Math.random() * 3) | 0]), sh = zmat(SH[(Math.random() * 4) | 0]), pt = zmat(0x2d3035), g = new T.Group();
  const part = (geo, m, x, y, z, px, py, pz) => { const grp = new T.Group(); grp.position.set(px, py, pz); const mesh = new T.Mesh(geo, m); mesh.position.set(x, y, z); grp.add(mesh); g.add(grp); return { grp, mesh }; };
  const L = part(ZG.leg, pt, 0, -.4, 0, -.16, .8, 0), R = part(ZG.leg, pt, 0, -.4, 0, .16, .8, 0);
  part(ZG.torso, sh, 0, 0, 0, 0, 1.18, 0);
  const AL = part(ZG.arm, sk, 0, -.3, 0, -.4, 1.48, 0), AR = part(ZG.arm, sk, 0, -.3, 0, .4, 1.48, 0);
  const H = part(ZG.head, sk, 0, 0, 0, 0, 1.78, 0); H.mesh.userData.head = true;
  AL.grp.rotation.x = AR.grp.rotation.x = -1.4;
  const z = { g, L: L.grp, R: R.grp, AL: AL.grp, AR: AR.grp, hp: 3, dead: 0, ph: Math.random() * 6, atk: 0, spd: 1.8 + Math.random() * 0.5 };
  g.userData.z = z; return z;
}
function spawnZombie() {
  const lines = [-120, -60, 0, 60, 120];
  for (let t = 0; t < 8; t++) {
    const ax = Math.random() < 0.5, k = lines[(Math.random() * 5) | 0] + (Math.random() - .5) * 8, p = (Math.random() * 2 - 1) * 135;
    const x = ax ? p : k, zz = ax ? k : p, dist = Math.hypot(x - S.px, zz - S.pz);
    if (dist > 40 && dist < 125) { const z = makeZombie(); z.g.position.set(x, 0, zz); S.scene.add(z.g); S.zs.push(z); return; }
  }
}
function pushOut(p, rad) {
  for (const c of S.C) {
    const cx = clamp(p.x, c.x0, c.x1), cz = clamp(p.z, c.z0, c.z1), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= rad * rad) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (rad - d) / d; p.x += dx * k; p.z += dz * k; }
    else { const l = p.x - c.x0, rr = c.x1 - p.x, u = p.z - c.z0, dn = c.z1 - p.z, m = Math.min(l, rr, u, dn);
      if (m === l) p.x = c.x0 - rad; else if (m === rr) p.x = c.x1 + rad; else if (m === u) p.z = c.z0 - rad; else p.z = c.z1 + rad; }
  }
  p.x = clamp(p.x, -143, 143); p.z = clamp(p.z, -143, 143);
}
function rayBox(o, d, c) {
  const mn = [c.x0, 0, c.z0], mx = [c.x1, c.h, c.z1]; let t0 = 0, t1 = 1e9;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) { if (o[i] < mn[i] || o[i] > mx[i]) return 1e9; continue; }
    let a = (mn[i] - o[i]) / d[i], b = (mx[i] - o[i]) / d[i]; if (a > b) { const t = a; a = b; b = t; }
    t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return 1e9;
  }
  return t0;
}

/* ---------------- player actions ---------------- */
const ray = new T.Raycaster(), _v = new T.Vector3();
function shoot() {
  S.ammo--; S.fireCd = 0.15; S.kick = 1; S.pitch += 0.012; S.flashT = 0.05; sfx('shot');
  S.cam.getWorldDirection(_v); const org = [S.cam.position.x, S.cam.position.y, S.cam.position.z], dir = [_v.x, _v.y, _v.z];
  let wall = 90; for (const c of S.C) { const t = rayBox(org, dir, c); if (t < wall) wall = t; }
  ray.setFromCamera({ x: 0, y: 0 }, S.cam); ray.far = 90;
  const hits = ray.intersectObjects(S.zs.filter(z => !z.dead).map(z => z.g), true);
  if (hits.length && hits[0].distance < wall) {
    let ob = hits[0].object; while (ob && !ob.userData.z) ob = ob.parent;
    const z = ob.userData.z; z.hp -= hits[0].object.userData.head ? 3 : 1;
    z.g.position.x += _v.x * 0.35; z.g.position.z += _v.z * 0.35; sfx('hit');
    S.el('zbCross').classList.add('hit'); S.hitT = 0.12;
    if (z.hp <= 0) { z.dead = 0.001; S.kills++; S.reserve = Math.min(S.reserve + 3, 150); }
  }
  if (S.ammo <= 0) reload();
}
function reload() { if (S.reloading > 0 || S.ammo >= 12 || S.reserve <= 0) return; S.reloading = 1.4; }
function hurt(n) { S.hp -= n; S.hurtT = 1; S.el('zbHurt').style.opacity = 1; sfx('hurt'); }

/* ---------------- input ---------------- */
function bindInput() {
  const h = S.hud, tm = {}, joy = S.el('zbJoy'), knob = joy.firstChild;
  const sens = () => 0.0015 + (S.cfg.sens || 50) * 0.00005;
  h.addEventListener('touchstart', e => {
    if (e.target.closest('#zbMenu')) return; e.preventDefault();
    for (const t of e.changedTouches) {
      const b = t.target.closest && t.target.closest('.gbtn');
      if (b) { const a = b.dataset.act; tm[t.identifier] = { a }; if (a === 'fire' && !S.paused) S.firing = true; else if (a === 'reload' && !S.paused) reload();
        else if (a === 'pause' && !S.dead) showMenu('พักเกม', 'เวลาในเกมหยุดอยู่', [['เล่นต่อ', hideMenu], ['กลับล็อบบี้', () => { const f = S.onExit; stop(); f && f(); }]]); continue; }
      if (S.paused) continue;
      if (t.clientX < innerWidth * 0.45 && !S.joyId) { S.joyId = t.identifier + 1; tm[t.identifier] = { a: 'joy', x0: t.clientX, y0: t.clientY }; joy.style.display = 'block'; joy.style.left = t.clientX + 'px'; joy.style.top = t.clientY + 'px'; }
      else tm[t.identifier] = { a: 'look', x: t.clientX, y: t.clientY };
    }
  }, { passive: false });
  h.addEventListener('touchmove', e => {
    if (e.target.closest('#zbMenu')) return; e.preventDefault();
    for (const t of e.changedTouches) {
      const m = tm[t.identifier]; if (!m || S.paused) continue;
      if (m.a === 'joy') { let dx = t.clientX - m.x0, dy = t.clientY - m.y0; const l = Math.hypot(dx, dy), mx = 55; if (l > mx) { dx *= mx / l; dy *= mx / l; }
        S.mv.x = dx / mx; S.mv.y = dy / mx; knob.style.transform = `translate(${dx}px,${dy}px)`; }
      else if (m.a === 'look') { S.yaw -= (t.clientX - m.x) * sens(); S.pitch = clamp(S.pitch - (t.clientY - m.y) * sens(), -1.3, 1.3); m.x = t.clientX; m.y = t.clientY; }
    }
  }, { passive: false });
  const end = e => {
    for (const t of e.changedTouches) {
      const m = tm[t.identifier]; if (!m) continue;
      if (m.a === 'fire') S.firing = false;
      if (m.a === 'joy') { S.joyId = 0; S.mv.x = S.mv.y = 0; joy.style.display = 'none'; knob.style.transform = ''; }
      delete tm[t.identifier];
    }
  };
  h.addEventListener('touchend', end); h.addEventListener('touchcancel', end);
  S.onResize = () => { S.ren.setSize(innerWidth, innerHeight); S.cam.aspect = innerWidth / innerHeight; S.cam.updateProjectionMatrix(); };
  window.addEventListener('resize', S.onResize);
}

/* ---------------- main loop ---------------- */
function loop(now) {
  if (!S) return;
  S.raf = requestAnimationFrame(loop);
  const dt = Math.min((now - S.last) / 1000, 0.05); S.last = now;
  if (!S.paused) update(dt);
  S.ren.render(S.scene, S.cam);
}
function update(dt) {
  S.min += dt; S.t += dt; // 1 real second = 1 game minute  ->  24 real minutes = 1 game day
  const env = updateEnv(), cam = S.cam;
  // player
  const sp = 6 * Math.min(1, Math.hypot(S.mv.x, S.mv.y)), fw = -S.mv.y, rt = S.mv.x, sy = Math.sin(S.yaw), cy = Math.cos(S.yaw);
  const P = { x: S.px, z: S.pz };
  const l = Math.hypot(S.mv.x, S.mv.y) || 1;
  P.x += ((-sy) * fw + cy * rt) / l * sp * dt; P.z += ((-cy) * fw + (-sy) * rt) / l * sp * dt;
  pushOut(P, 0.5); S.px = P.x; S.pz = P.z;
  const bob = sp > 0.5 ? Math.sin(S.t * 10) * 0.05 : 0;
  cam.position.set(S.px, 1.65 + bob, S.pz); cam.rotation.set(S.pitch, S.yaw, 0);
  // gun
  S.fireCd -= dt; S.kick = Math.max(0, S.kick - dt * 8); S.flashT -= dt;
  S.gun.position.z = -0.5 + S.kick * 0.08; S.gun.rotation.x = S.kick * 0.15; S.muzzle.visible = S.flashT > 0;
  if (S.reloading > 0) { S.reloading -= dt; S.gun.rotation.x = 0.6; if (S.reloading <= 0) { const n = Math.min(12 - S.ammo, S.reserve); S.ammo += n; S.reserve -= n; } }
  else if (S.firing && S.fireCd <= 0 && S.ammo > 0) shoot();
  if (S.hitT > 0) { S.hitT -= dt; if (S.hitT <= 0) S.el('zbCross').classList.remove('hit'); }
  if (S.hurtT > 0) { S.hurtT -= dt; if (S.hurtT <= 0) S.el('zbHurt').style.opacity = 0; }
  // zombies (more + faster at night)
  const target = Math.round(10 + S.day * 2 + env.n * 16);
  S.spawnCd -= dt; if (S.spawnCd <= 0 && S.zs.filter(z => !z.dead).length < target) { spawnZombie(); S.spawnCd = 1.3 - env.n * 0.6; }
  for (let i = S.zs.length - 1; i >= 0; i--) {
    const z = S.zs[i], g = z.g;
    if (z.dead) { z.dead += dt; g.rotation.x = -Math.min(z.dead * 4, 1) * PI / 2; g.position.y = Math.min(z.dead * 4, 1) * 0.25; if (z.dead > 3) { S.scene.remove(g); S.zs.splice(i, 1); } continue; }
    const dx = S.px - g.position.x, dz = S.pz - g.position.z, d = Math.hypot(dx, dz);
    if (d > 150) { S.scene.remove(g); S.zs.splice(i, 1); continue; }
    g.rotation.y = Math.atan2(dx, dz);
    const spd = z.spd + env.n * 1.1;
    if (d > 1.2) { const q = { x: g.position.x + dx / d * spd * dt, z: g.position.z + dz / d * spd * dt }; pushOut(q, 0.45); g.position.x = q.x; g.position.z = q.z; }
    else { z.atk -= dt; if (z.atk <= 0) { z.atk = 0.9; hurt(10); } }
    z.ph += dt * spd * 3.2; const s = Math.sin(z.ph);
    z.L.rotation.x = s * 0.6; z.R.rotation.x = -s * 0.6; z.AL.rotation.x = -1.4 + s * 0.12; z.AR.rotation.x = -1.4 - s * 0.12;
  }
  // HUD
  const hh = Math.floor(env.h), mm = Math.floor(S.min % 60), key = hh * 60 + mm;
  if (key !== S.lastKey) { S.lastKey = key; S.day = Math.floor(S.min / 1440) + 1;
    S.el('zbTime').textContent = (env.d > 0.35 ? '☀️ ' : '🌙 ') + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    S.el('zbDay').textContent = 'วันที่ ' + S.day; }
  S.el('zbHpFill').style.width = Math.max(0, S.hp) + '%';
  S.el('zbKills').textContent = '🧟 ฆ่าแล้ว ' + S.kills;
  S.el('zbAmmo').textContent = S.reloading > 0 ? 'กำลังโหลด...' : S.ammo + ' / ' + S.reserve;
  if (S.hp <= 0 && !S.dead) {
    S.dead = true; const days = Math.floor((S.min - 360) / 1440), hrs = Math.floor(((S.min - 360) % 1440) / 60);
    showMenu('คุณตายแล้ว 💀', `รอดชีวิต ${days} วัน ${hrs} ชั่วโมง<br>ฆ่าซอมบี้ ${S.kills} ตัว`,
      [['เล่นใหม่', () => { const f = S.onExit; stop(); start(f); }], ['กลับล็อบบี้', () => { const f = S.onExit; stop(); f && f(); }]]);
  }
}

/* ---------------- start / stop ---------------- */
function start(onExit) {
  if (S) stop();
  S = { onExit, cfg: window.GAME_CONFIG || { sfx: 80, music: 60, sens: 50 }, paused: false, dead: false, yaw: 0, pitch: 0, mv: { x: 0, y: 0 }, joyId: 0,
    firing: false, fireCd: 0, ammo: 12, reserve: 48, reloading: 0, hp: 100, kills: 0, min: 360, /* เริ่ม 06:00 */ day: 1, zs: [], spawnCd: 0, t: 0,
    hurtT: 0, hitT: 0, flashT: 0, kick: 0, lastKey: -1, px: 0, pz: 0 };
  buildWorld(); buildHud(); bindInput();
  const gun = S.gun = new T.Group(), gm = new T.MeshLambertMaterial({ color: 0x23272b });
  const b1 = new T.Mesh(new T.BoxGeometry(0.09, 0.11, 0.55), gm), b2 = new T.Mesh(new T.BoxGeometry(0.08, 0.2, 0.1), gm); b2.position.set(0, -0.13, 0.15);
  S.muzzle = new T.Mesh(new T.BoxGeometry(0.16, 0.16, 0.06), new T.MeshBasicMaterial({ color: 0xffd36a })); S.muzzle.position.z = -0.32; S.muzzle.visible = false;
  gun.add(b1, b2, S.muzzle); gun.position.set(0.24, -0.24, -0.5); S.cam.add(gun);
  S.last = performance.now(); S.raf = requestAnimationFrame(loop);
}
function stop() {
  if (!S) return;
  cancelAnimationFrame(S.raf); window.removeEventListener('resize', S.onResize);
  if (S.hud) S.hud.remove();
  if (S.ren) { S.ren.dispose(); S.ren.domElement.remove(); }
  S = null;
}
window.ZB = { start, stop };
})();
