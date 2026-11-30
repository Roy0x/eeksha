(() => {
  'use strict';
  const target = document.querySelector('#next');
  if (!target) return;
  const section = document.createElement('section');
  section.className = 'section demo-preview';
  section.id = 'demo';
  section.innerHTML = `<div class="wrap"><span class="kicker">Interactive synthetic demo</span><h2>Explore an inspectable semantic 3D sample.</h2><p class="lead">This browser-only scene is generated for demonstration. It is not field data, a model prediction, an accuracy benchmark, or evidence of robot safety.</p><div class="demo-grid"><div class="demo-card"><canvas id="cloud" role="img" aria-label="Interactive synthetic 3D point cloud showing soil, crop and weed points"></canvas><div class="demo-controls"><button type="button" id="reset">Reset view</button><label><input type="checkbox" id="soil" checked> Soil</label><label><input type="checkbox" id="crop" checked> Crop</label><label><input type="checkbox" id="weed" checked> Weed</label></div></div><aside class="demo-card"><span class="eyebrow">Synthetic data only</span><p><strong id="points">—</strong> displayed points</p><p>Three simulated semantic categories and locally generated geometry. No uploads, tracking, or backend connection.</p></aside></div></div>`;
  target.before(section);
  const css = document.createElement('style');
  css.textContent = `.demo-preview{background:#eef3ec}.demo-grid{display:grid;grid-template-columns:1.35fr .65fr;gap:17px;margin-top:30px}.demo-card{background:#102c27;color:#f6f8f3;border:1px solid #467065;border-radius:9px;padding:20px}.demo-card canvas{display:block;width:100%;height:360px;border-radius:7px;background:radial-gradient(circle at 50% 35%,#183128,#08120e);touch-action:none;cursor:grab}.demo-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:13px;font-size:14px}.demo-controls button{background:#a5dfc1;color:#0c2922;border:0;border-radius:6px;padding:8px 12px;font-weight:700}@media(max-width:850px){.demo-grid{grid-template-columns:1fr}}`;
  document.head.append(css);
  const canvas = document.querySelector('#cloud'), ctx = canvas.getContext('2d');
  let yaw = -.45, pitch = .65, drag = false, lastX = 0, lastY = 0;
  const points = [];
  for (let y = 3; y < 90; y += 2) for (let x = 0; x < 120; x += 2) {
    const crop = ((x - 38) ** 2 / 400 + (y - 41) ** 2 / 784) < 1;
    const weed = ((x - 83) ** 2 / 144 + (y - 54) ** 2 / 256) < 1;
    const cls = crop ? 'crop' : weed ? 'weed' : 'soil';
    const z = crop ? .95 : weed ? 1.05 : 1.25;
    points.push({x: (x - 59.5) / 110 * z, y: (y - 44.5) / 110 * z, z: z - 1.12, cls});
  }
  document.querySelector('#points').textContent = points.length.toLocaleString();
  const colors = {soil: '#ba8e67', crop: '#7ade9f', weed: '#e6d16c'};
  function render() {
    const rect = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr)), height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.clearRect(0, 0, width, height);
    const scale = Math.min(width, height) * .83, sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    const visible = points.filter(p => document.querySelector('#' + p.cls).checked).map(p => {
      const xx = p.x * cy + p.z * sy, zz = -p.x * sy + p.z * cy, yy = p.y * cp - zz * sp, depth = p.y * sp + zz * cp, perspective = 2.3 / (2.3 + depth);
      return {x: width / 2 + xx * scale * perspective, y: height / 2 + yy * scale * perspective, depth, cls: p.cls};
    }).sort((a, b) => b.depth - a.depth);
    for (const p of visible) { ctx.fillStyle = colors[p.cls]; ctx.globalAlpha = .86; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.15, dpr * 1.4), 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  canvas.addEventListener('pointerdown', e => { drag = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; yaw += (e.clientX - lastX) * .009; pitch = Math.min(1.45, Math.max(-1.45, pitch + (e.clientY - lastY) * .009)); lastX = e.clientX; lastY = e.clientY; render(); });
  canvas.addEventListener('pointerup', () => { drag = false; });
  canvas.addEventListener('pointercancel', () => { drag = false; });
  document.querySelector('#reset').addEventListener('click', () => { yaw = -.45; pitch = .65; render(); });
  ['soil', 'crop', 'weed'].forEach(id => document.querySelector('#' + id).addEventListener('change', render));
  addEventListener('resize', render); render();
})();
