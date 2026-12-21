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
#zbAmmo{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + min(10vh,54px) + 18px);padding:5px 16px;font-weight:800;font-size:16px;white-space:nowrap}
.gbtn{position:absolute;pointer-events:auto;display:flex;align-items:center;justify-content:center;font-weight:800;border-radius:50%;touch-action:none}
#zbFire{right:calc(env(safe-area-inset-right) + 4vw);bottom:12vh;width:22vh;height:22vh;font-size:18px;background:rgba(255,120,90,.22)!important}
#zbReload{right:calc(env(safe-area-inset-right) + 4vw + 25vh);bottom:7vh;width:14vh;height:14vh;font-size:13px}
#zbPause{right:calc(env(safe-area-inset-right) + 12px);top:calc(env(safe-area-inset-top) + 10px);width:46px;height:46px;font-size:18px}
#zbJoy{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;display:none;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#zbJoy i{position:absolute;left:35px;top:35px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.3);border:1px solid rgba(255,255,255,.5)}
#zbMenu{position:absolute;inset:0;display:none;align-items:center;justify-content:center;pointer-events:auto;background:rgba(5,12,8,.4);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
#zbMenu .panel{padding:22px 26px;min-width:min(340px,70vw);display:flex;flex-direction:column;gap:12px;text-align:center}
#zbMenu h2{margin:0;font-size:26px}#zbMenu p{margin:0;opacity:.85;line-height:1.5}
#zbBar{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 8px);display:flex;gap:6px}
#zbHud .hbs{pointer-events:auto;position:relative;width:min(10vh,54px);height:min(10vh,54px);display:flex;align-items:center;justify-content:center;font-size:min(5.4vh,26px);border-radius:10px;touch-action:none;transition:transform .12s,background .12s}
#zbHud .hbs.on{border-color:#fff;background:rgba(255,255,255,.3);transform:translateY(-5px) scale(1.1)}
#zbHud .hbs.em{opacity:.3}
.hbs .k{position:absolute;left:4px;top:1px;font-size:10px;opacity:.7;font-weight:700}
.hbs .ct{position:absolute;right:4px;bottom:1px;font-size:12px;font-weight:800;text-shadow:0 1px 2px #000}
#zbToast{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 66px);padding:6px 16px;font-size:13px;font-weight:700;opacity:0;transition:opacity .3s;white-space:nowrap}
`;
function buildHud() {
  if (!document.getElementById('zbCss')) { const s = document.createElement('style'); s.id = 'zbCss'; s.textContent = CSS; document.head.appendChild(s); }
  const h = document.createElement('div'); h.id = 'zbHud';
  h.innerHTML = `<div id="zbCtl"></div><div id="zbHurt"></div><div id="zbCross"></div>
  <div id="zbHp" class="zg">❤️ เลือด<div id="zbHpBar"><div id="zbHpFill"></div></div></div>
  <div id="zbKills" class="zg"></div>
  <div id="zbClock" class="zg"><b id="zbTime">06:00</b><small id="zbDay"></small></div>
  <div id="zbAmmo" class="zg"></div>
  <div id="zbToast" class="zg"></div>
  <div id="zbBar"></div>
  <div id="zbJoy"><i></i></div>
  <div class="gbtn zg" id="zbFire" data-act="fire">ยิง</div>
  <div class="gbtn zg" id="zbReload" data-act="reload">โหลด</div>
  <div class="gbtn zg" id="zbPause" data-act="pause">⏸</div>
  <div id="zbMenu"><div class="zg panel"></div></div>`;
  document.body.appendChild(h); S.hud = h;
  S.el = id => h.querySelector('#' + id);
  const bar = S.el('zbBar');
  SLOTS.forEach((sl, i) => { const d = document.createElement('div'); d.className = 'hbs zg' + (sl[0] ? '' : ' em'); d.dataset.act = 'slot'; d.dataset.i = i;
    d.innerHTML = `<span class="k">${i + 1}</span>${sl[0]}<span class="ct"></span>`; bar.appendChild(d); });
  S.bs = [...bar.children]; S.cts = S.bs.map(b => b.querySelector('.ct'));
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
  S.bulbMat.color.copy(_dim).lerp(_warm, n); S.fl.intensity = S.torch ? n * 2.2 : 0;
  return { h, n, d };
}

/* ---------------- zombies ---------------- */
const SK = [0x7fa36a, 0x8aa77a, 0x6e8f60], SH = [0x5a4632, 0x44484c, 0x6a2e2e, 0x30363a], zm = {}, hm = {}, tm2 = {};
function atlas(geo, faces) { const uv = geo.attributes.uv; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setX(k, (faces.includes(f) ? 0.5 : 0) + uv.getX(k) * 0.5); } return geo; }
const ZG = { leg: new T.BoxGeometry(.28, .8, .28), torso: atlas(new T.BoxGeometry(.6, .75, .34), [4, 5]), arm: new T.BoxGeometry(.2, .72, .2), head: atlas(new T.BoxGeometry(.4, .4, .4), [4]) };
let ZT = null;
function ztex() {
  if (ZT) return ZT;
  const mk = () => { const c = document.createElement('canvas'); c.width = 64; c.height = 32; return c; };
  const hc = mk(), he = mk(), tc = mk(), h = hc.getContext('2d'), e = he.getContext('2d'), t = tc.getContext('2d');
  h.fillStyle = '#fff'; h.fillRect(0, 0, 64, 32); e.fillStyle = '#000'; e.fillRect(0, 0, 64, 32);
  h.fillStyle = '#b8b8b8'; h.fillRect(32, 9, 3, 15); h.fillRect(61, 9, 3, 15);          // แก้มตอบ
  h.fillStyle = '#3a2a1a'; h.fillRect(32, 0, 32, 5);                                      // ผม
  h.fillStyle = '#140808'; h.fillRect(38, 11, 7, 6); h.fillRect(51, 11, 7, 6);            // เบ้าตา
  h.fillStyle = '#9a9a9a'; h.fillRect(46, 16, 4, 4);                                      // จมูก
  h.fillStyle = '#2a0707'; h.fillRect(40, 22, 16, 6);                                     // ปาก
  h.fillStyle = '#e8e8d8'; [41, 45, 49, 53].forEach(x => h.fillRect(x, 22, 2, 2)); [43, 47, 51].forEach(x => h.fillRect(x, 26, 2, 2));
  h.fillStyle = '#7a1414'; h.fillRect(44, 28, 3, 4); h.fillRect(52, 27, 2, 3); h.fillRect(39, 7, 2, 4); // เลือด
  h.fillStyle = '#6a3a3a'; for (let i = 0; i < 9; i++) h.fillRect(54 - i, 6 + i, 2, 1);   // แผลเป็น
  e.fillStyle = '#ff2a2a'; e.fillRect(40, 13, 3, 3); e.fillRect(53, 13, 3, 3);            // ตาแดงเรืองแสง
  t.fillStyle = '#fff'; t.fillRect(0, 0, 64, 32);
  t.fillStyle = '#7d2020'; t.fillRect(36, 6, 9, 8); t.fillRect(50, 14, 8, 10); t.fillRect(42, 18, 5, 5);
  t.fillStyle = '#3a3a3a'; t.fillRect(38, 4, 1, 10); t.fillRect(54, 2, 1, 8); t.fillRect(45, 12, 6, 1);
  t.fillStyle = '#8f8f8f'; for (let x = 32; x < 64; x += 4) t.fillRect(x, 28, 3, 4);       // ชายเสื้อขาด
  const tex = c => { const x = new T.CanvasTexture(c); x.magFilter = x.minFilter = T.NearestFilter; x.generateMipmaps = false; return x; };
  return (ZT = { h: tex(hc), he: tex(he), t: tex(tc) });
}
const zmat = c => zm[c] || (zm[c] = new T.MeshLambertMaterial({ color: c }));
const hmat = c => hm[c] || (hm[c] = new T.MeshLambertMaterial({ color: c, map: ztex().h, emissive: 0xffffff, emissiveMap: ztex().he }));
const tmat = c => tm2[c] || (tm2[c] = new T.MeshLambertMaterial({ color: c, map: ztex().t }));
function makeZombie() {
  const sc = SK[(Math.random() * 3) | 0], sk = zmat(sc), hd = hmat(sc), sh = tmat(SH[(Math.random() * 4) | 0]), pt = zmat(0x2d3035);
  const g = new T.Group(), up = new T.Group(); up.position.y = 0.8; g.add(up);
  const limb = (geo, m, par, px, py, pz, ox, oy, oz) => { const grp = new T.Group(); grp.position.set(px, py, pz); const mesh = new T.Mesh(geo, m); mesh.position.set(ox, oy, oz); grp.add(mesh); par.add(grp); return { grp, mesh }; };
  const L = limb(ZG.leg, pt, g, -.16, .8, 0, 0, -.4, 0), R = limb(ZG.leg, pt, g, .16, .8, 0, 0, -.4, 0);
  limb(ZG.torso, sh, up, 0, .38, 0, 0, 0, 0);
  const AL = limb(ZG.arm, sk, up, -.4, .68, 0, 0, -.3, 0), AR = limb(ZG.arm, sk, up, .4, .68, 0, 0, -.3, 0);
  const H = limb(ZG.head, hd, up, 0, .78, 0, 0, .2, 0); H.mesh.userData.head = true;
  const z = { g, up, L: L.grp, R: R.grp, AL: AL.grp, AR: AR.grp, H: H.grp, hp: 3, dead: 0, ph: Math.random() * 6, atk: 0, spd: 1.8 + Math.random() * 0.5, limp: Math.random() < 0.35, lean: 0.2 + Math.random() * 0.15 };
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
    if (z.hp <= 0) killZ(z);
  }
  if (S.ammo <= 0) reload();
}
function reload() { if (S.slot !== 0 || S.reloading > 0 || S.ammo >= 12 || S.reserve <= 0) return; S.reloading = 1.4; }
const SLOTS = [['🔫'], ['🔪'], ['🩹'], ['🔦'], ['']];
function selectSlot(i) {
  if (!SLOTS[i][0] || S.slot === i) return;
  S.slot = i; S.reloading = 0; S.firing = false; S.swing = 0; S.fireCd = 0.15;
  S.el('zbFire').textContent = ['ยิง', 'ฟัน', 'ใช้', 'สลับ'][i]; S.el('zbReload').style.opacity = i === 0 ? 1 : 0.35;
}
function toast(t) { const e = S.el('zbToast'); e.textContent = t; e.style.opacity = 1; S.toastT = 1.6; }
const PKG = new T.BoxGeometry(.5, .35, .4), PKX1 = new T.BoxGeometry(.3, .03, .08), PKX2 = new T.BoxGeometry(.08, .03, .3), PKR = new T.MeshBasicMaterial({ color: 0xd62828 });
const PKM = { med: new T.MeshLambertMaterial({ color: 0xf2f2f2, emissive: 0x555555 }), ammo: new T.MeshLambertMaterial({ color: 0xc9a227, emissive: 0x554400 }) };
function drop(x, z) {
  if (Math.random() > 0.4 || S.pk.length >= 12) return;
  const med = Math.random() < 0.45, g = new T.Group(); g.add(new T.Mesh(PKG, med ? PKM.med : PKM.ammo));
  if (med) { const a = new T.Mesh(PKX1, PKR), b = new T.Mesh(PKX2, PKR); a.position.y = b.position.y = 0.19; g.add(a, b); }
  g.position.set(x, 0.5, z); S.scene.add(g); S.pk.push({ g, med, t: 0 });
}
function killZ(z) { z.dead = 0.001; S.kills++; S.reserve = Math.min(S.reserve + 3, 150); drop(z.g.position.x, z.g.position.z); }
function melee() {
  S.fireCd = 0.5; S.swing = 1; sfx('hit');
  const fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw); let best = null, bd = 2.6;
  for (const z of S.zs) { if (z.dead) continue; const dx = z.g.position.x - S.px, dz = z.g.position.z - S.pz, d = Math.hypot(dx, dz); if (d < bd && (dx * fx + dz * fz) / d > 0.45) { bd = d; best = z; } }
  if (best) { best.hp -= 2; best.g.position.x += fx * 0.6; best.g.position.z += fz * 0.6; S.el('zbCross').classList.add('hit'); S.hitT = 0.12; if (best.hp <= 0) killZ(best); }
}
function useItem() {
  if (S.slot === 0) { if (S.ammo > 0) shoot(); else reload(); }
  else if (S.slot === 1) melee();
  else if (S.slot === 2) {
    if (S.med > 0 && S.hp < 100) { S.med--; S.hp = Math.min(100, S.hp + 40); S.fireCd = 1; toast('🩹 ฟื้นเลือด +40'); }
    else { S.fireCd = 0.5; toast(S.med > 0 ? 'เลือดเต็มอยู่แล้ว' : 'ไม่มีชุดปฐมพยาบาล'); }
  } else if (S.slot === 3) { S.torch = !S.torch; S.fireCd = 0.4; toast(S.torch ? '🔦 เปิดไฟฉาย' : '🔦 ปิดไฟฉาย'); }
}
function hurt(n) { S.hp -= n; S.hurtT = 1; S.el('zbHurt').style.opacity = 1; sfx('hurt'); }

/* ---------------- input ---------------- */
function bindInput() {
  const h = S.hud, tm = {}, joy = S.el('zbJoy'), knob = joy.firstChild;
  const sens = () => 0.0015 + (S.cfg.sens || 50) * 0.00005;
  h.addEventListener('touchstart', e => {
    if (e.target.closest('#zbMenu')) return; e.preventDefault();
    for (const t of e.changedTouches) {
      const b = t.target.closest && t.target.closest('.gbtn,.hbs');
      if (b) { const a = b.dataset.act; tm[t.identifier] = { a }; if (a === 'fire' && !S.paused) S.firing = true; else if (a === 'reload' && !S.paused) reload(); else if (a === 'slot' && !S.paused) selectSlot(+b.dataset.i);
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
  S.swing = Math.max(0, S.swing - dt * 4);
  S.models.forEach((m, i) => m.visible = i === S.slot);
  const M = S.models[S.slot], bb = M.userData.b;
  M.position.set(bb[0] - S.swing * 0.25, bb[1], bb[2] + S.kick * 0.08); M.rotation.set(S.kick * 0.15 + (S.reloading > 0 ? 0.6 : 0), 0, -S.swing * 1.1);
  S.muzzle.visible = S.slot === 0 && S.flashT > 0;
  if (S.reloading > 0) { S.reloading -= dt; if (S.reloading <= 0) { const n = Math.min(12 - S.ammo, S.reserve); S.ammo += n; S.reserve -= n; } }
  else if (S.firing && S.fireCd <= 0) useItem();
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
    let df = Math.atan2(dx, dz) - g.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); g.rotation.y += df * Math.min(1, dt * 6);
    const spd = z.spd + env.n * 1.1, att = d <= 1.2;
    if (!att) { const q = { x: g.position.x + dx / d * spd * dt, z: g.position.z + dz / d * spd * dt }; pushOut(q, 0.45); g.position.x = q.x; g.position.z = q.z; }
    else { z.atk -= dt; if (z.atk <= 0) { z.atk = 0.9; hurt(10); } }
    z.ph += dt * spd * 3.2; const s = Math.sin(z.ph);
    z.up.rotation.x = z.lean + env.n * 0.15 + Math.abs(s) * 0.05; z.up.rotation.z = s * 0.07 * (z.limp ? 1.6 : 1);
    z.H.rotation.x = 0.3 + Math.sin(z.ph * 0.5) * 0.08; z.H.rotation.z = Math.cos(z.ph * 0.5) * 0.18;
    z.L.rotation.x = z.limp ? s * 0.3 - 0.1 : s * 0.6; z.R.rotation.x = -s * 0.6;
    if (att) { const sw = Math.sin(z.ph * 2.5); z.AL.rotation.x = -1.9 + sw * 0.5; z.AR.rotation.x = -1.9 - sw * 0.5; }
    else { z.AL.rotation.x = -1.35 + s * 0.15; z.AR.rotation.x = -1.0 - s * 0.15; }
    z.AL.rotation.z = 0.12; z.AR.rotation.z = -0.12; g.position.y = Math.abs(s) * 0.05;
  }
  // pickups
  for (let i = S.pk.length - 1; i >= 0; i--) {
    const k = S.pk[i]; k.t += dt; k.g.rotation.y += dt * 2; k.g.position.y = 0.5 + Math.sin(k.t * 3) * 0.1;
    if (Math.hypot(k.g.position.x - S.px, k.g.position.z - S.pz) < 1.7) {
      if (k.med) { if (S.med >= 5) continue; S.med++; toast('🩹 ได้ชุดปฐมพยาบาล'); } else { S.reserve = Math.min(S.reserve + 12, 150); toast('🔫 กระสุน +12'); }
      S.scene.remove(k.g); S.pk.splice(i, 1);
    } else if (k.t > 70) { S.scene.remove(k.g); S.pk.splice(i, 1); }
  }
  if (S.toastT > 0) { S.toastT -= dt; if (S.toastT <= 0) S.el('zbToast').style.opacity = 0; }
  // HUD
  const hh = Math.floor(env.h), mm = Math.floor(S.min % 60), key = hh * 60 + mm;
  if (key !== S.lastKey) { S.lastKey = key; S.day = Math.floor(S.min / 1440) + 1;
    S.el('zbTime').textContent = (env.d > 0.35 ? '☀️ ' : '🌙 ') + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    S.el('zbDay').textContent = 'วันที่ ' + S.day; }
  S.el('zbHpFill').style.width = Math.max(0, S.hp) + '%';
  S.el('zbKills').textContent = '🧟 ฆ่าแล้ว ' + S.kills;
  S.el('zbAmmo').textContent = S.slot === 0 ? (S.reloading > 0 ? 'กำลังโหลด...' : '🔫 ' + S.ammo + ' / ' + S.reserve) : S.slot === 1 ? '🔪 มีด' : S.slot === 2 ? '🩹 ชุดปฐมพยาบาล x' + S.med : '🔦 ไฟฉาย ' + (S.torch ? 'เปิด' : 'ปิด');
  S.bs.forEach((b, i) => b.classList.toggle('on', i === S.slot)); S.cts[0].textContent = S.ammo; S.cts[2].textContent = S.med || '';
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
    hurtT: 0, hitT: 0, flashT: 0, kick: 0, lastKey: -1, px: 0, pz: 0, slot: 0, med: 2, torch: true, swing: 0, pk: [], toastT: 0 };
  buildWorld(); buildHud(); bindInput();
  const bx = (w, h, d, c, x, y, z, basic) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), basic ? new T.MeshBasicMaterial({ color: c }) : new T.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); return m; };
  const mdl = (b, ...parts) => { const g = new T.Group(); g.add(...parts); g.userData.b = b; S.cam.add(g); return g; };
  S.muzzle = bx(0.14, 0.14, 0.05, 0xffd36a, 0, 0.01, -0.26, true); S.muzzle.visible = false;
  S.models = [
    mdl([0.2, -0.2, -0.55], bx(0.07, 0.1, 0.4, 0x23272b, 0, 0, 0), bx(0.07, 0.16, 0.09, 0x1a1d20, 0, -0.12, 0.12), bx(0.1, 0.1, 0.12, 0xd9a77a, 0, -0.14, 0.14), S.muzzle),
    mdl([0.24, -0.24, -0.5], bx(0.025, 0.09, 0.34, 0xcfd4d8, 0, 0, -0.1), bx(0.05, 0.06, 0.14, 0x4a2f1c, 0, 0, 0.12), bx(0.1, 0.1, 0.1, 0xd9a77a, 0, -0.02, 0.14)),
    mdl([0.2, -0.2, -0.5], bx(0.22, 0.16, 0.14, 0xf2f2f2, 0, 0, 0), bx(0.1, 0.03, 0.01, 0xd62828, 0, 0, 0.076, true), bx(0.03, 0.1, 0.01, 0xd62828, 0, 0, 0.076, true), bx(0.1, 0.1, 0.1, 0xd9a77a, 0.08, -0.1, 0.05)),
    mdl([0.22, -0.2, -0.5], bx(0.07, 0.07, 0.3, 0x2b2f33, 0, 0, 0), bx(0.1, 0.1, 0.08, 0x555a60, 0, 0, -0.18), bx(0.07, 0.07, 0.02, 0xfff2b0, 0, 0, -0.225, true), bx(0.1, 0.1, 0.1, 0xd9a77a, 0, -0.08, 0.1))
  ];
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
