// Hero: one 3D computer drawn twice per frame. Left of the slider it is closed on cobalt; right of it, exploded on yellow.
{
  const stage = $('#stage'), split = $('#split'), grip = $('#grip'), capl = $('#capl');
  let cut = .26, view;
  const place = v => { cut = Math.min(1, Math.max(0, v)); split.value = cut * 100; grip.style.left = cut * 100 + '%'; capl.style.opacity = cut > .2 ? 1 : 0; stage.style.background = `linear-gradient(90deg,var(--cob) 0 ${cut * 100}%,var(--yel) ${cut * 100}%)`; view?.(); };
  let held = false, touched = false;
  const at = e => { const r = stage.getBoundingClientRect(); place((e.clientX - r.left) / r.width); };
  stage.addEventListener('pointerdown', e => { if (e.target.closest('a')) return; held = touched = true; stage.setPointerCapture(e.pointerId); at(e); });
  stage.addEventListener('pointermove', e => held && at(e));
  for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => held = false);
  $('#shut').addEventListener('click', () => { touched = true; place(1); });
  split.addEventListener('input', () => { touched = true; place(split.value / 100); });

  try {
    const T = THREE, gl = new T.WebGLRenderer({ canvas: $('#pc'), antialias: true, alpha: false });
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.autoClear = false;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 100), pc = new T.Group(); scene.add(pc);
    scene.add(new T.HemisphereLight(0xffffff, 0xf3dfa8, .7)); const sun = new T.DirectionalLight(0xffffff, .42); sun.position.set(4, 9, 7); scene.add(sun);
    const mats = {}, mat = c => mats[c] ||= new T.MeshLambertMaterial({ color: c }), line = new T.LineBasicMaterial({ color: 0x17130b });
    const add = (g, geo, c, x, y, z, edges = true) => { const m = new T.Mesh(geo, mat(c)); m.position.set(x, y, z); if (edges) m.add(new T.LineSegments(new T.EdgesGeometry(geo, 30), line)); g.add(m); return m; };
    const box = (g, w, h, d, c, x = 0, y = 0, z = 0) => add(g, new T.BoxGeometry(w, h, d), c, x, y, z);
    const disc = (g, r, d, c, x = 0, y = 0, z = 0, n = 32) => { const m = add(g, new T.CylinderGeometry(r, r, d, n), c, x, y, z); m.rotation.x = Math.PI / 2; return m; };
    const spin = [];
    const blades = (g, r, x, y, z, c = '#ffffff') => { const h = new T.Group(); h.position.set(x, y, z); for (let i = 0; i < 7; i++) { const b = new T.Mesh(new T.BoxGeometry(r * .9, r * .34, .03), mat(c)); const a = new T.Group(); a.rotation.z = i * Math.PI * 2 / 7; b.position.x = r * .5; b.rotation.x = .5; a.add(b); h.add(a); } disc(h, r * .26, .1, '#ff4a26'); g.add(h); spin.push(h); };
    const items = {}, piece = (k, home, away, make) => { const g = new T.Group(); make(g); pc.add(g); items[k] = { g, home, away }; };

    // x: back to front, y: up, z: towards the open side
    const cream = '#fff4d6', shade = '#e8d5a4';
    piece('shell', [0, 0, 0], [-.2, 0, -1.9], g => { box(g, 3, .1, 1.5, cream, 0, 1.55, 0); box(g, 3, .1, 1.5, shade, 0, -1.55, 0); box(g, .1, 3, 1.5, shade, -1.45, 0, 0); box(g, 2.9, 3, .08, cream, 0, 0, -.71); for (const x of [-1.2, 1.2]) box(g, .4, .14, 1.3, '#17130b', x, -1.67, 0); });
    piece('front', [1.52, 0, 0], [2.75, .1, -.9], g => { box(g, .14, 3.2, 1.5, cream); for (const y of [1.15, .8]) box(g, .06, .26, 1.1, shade, .09, y, 0); const b = add(g, new T.CylinderGeometry(.15, .15, .08, 24), '#ff4a26', .1, .25, .4); b.rotation.z = Math.PI / 2; for (let i = 0; i < 5; i++) box(g, .04, .07, 1, '#17130b', .09, -.55 - i * .17, 0); });
    piece('side', [0, 0, .75], [-1.5, .75, -3.3], g => { box(g, 3, 3.1, .08, cream); for (let i = 0; i < 5; i++) box(g, .9, .07, .03, '#17130b', -.6, .9 - i * .17, .05); });
    piece('board', [-.25, .3, -.55], [-.35, .35, -.4], g => { box(g, 2.2, 2.2, .08, '#2a2af0'); box(g, .62, .62, .12, '#cdbcff', -.15, .45, .08); box(g, .38, .38, .1, '#17130b', -.15, .45, .15); for (let i = 0; i < 3; i++) box(g, 1.2, .08, .1, '#ffffff', -.3, -.25 - i * .28, .08); box(g, .28, .7, .3, '#cdbcff', -.92, .7, .17); for (let i = 0; i < 4; i++) { const c = add(g, new T.CylinderGeometry(.07, .07, .2, 14), '#ff4a26', .85, -.2 - i * .22, .13); c.rotation.x = Math.PI / 2; } });
    piece('ram', [.42, .75, -.2], [.85, 1.75, .5], g => { for (const x of [0, .2]) { box(g, .06, 1.05, .34, '#ff4a26', x); for (let i = 0; i < 4; i++) box(g, .03, .16, .2, '#17130b', x + .04, -.36 + i * .24, .02); } });
    piece('gpu', [-.1, -.1, .1], [.55, -.05, 2.15], g => { box(g, 1.9, .24, .72, '#17130b'); box(g, 1.9, .06, .72, '#cdbcff', 0, .15, 0); for (const x of [-.48, .48]) { const f = new T.Group(); f.position.set(x, .2, 0); f.rotation.x = -Math.PI / 2; g.add(f); disc(f, .31, .04, '#ffffff'); blades(f, .28, 0, 0, .05, '#2a2af0'); } });
    piece('sound', [-.4, -.42, .05], [-1.75, -.95, 1.3], g => { box(g, 1.1, .06, .55, '#ff8a3d'); box(g, .3, .1, .26, '#17130b', .1, .08, 0); for (let i = 0; i < 3; i++) box(g, .1, .12, .12, ['#2a2af0', '#ffffff', '#ff4a26'][i], -.5, .08, -.18 + i * .18); });
    piece('net', [-.4, -.68, .05], [-.05, -1.45, 1.25], g => { box(g, 1.1, .06, .55, '#ff7ab8'); box(g, .26, .1, .26, '#17130b', .15, .08, 0); box(g, .26, .24, .28, '#ffffff', -.42, .14, .05); });
    piece('disk', [1.02, -.45, 0], [2.05, -.35, 1.1], g => { box(g, .62, .22, .95, '#cdbcff'); box(g, .46, .02, .6, '#ffffff', 0, .12, .08); disc(g, .12, .03, '#17130b', 0, 0, .49); });
    piece('fan', [-1.25, .85, 0], [-2.05, 1.6, .3], g => { const r = new T.Group(); r.rotation.y = Math.PI / 2; g.add(r); box(r, .95, .95, .18, '#17130b'); disc(r, .43, .2, '#ffffff'); blades(r, .4, 0, 0, .12, '#2a2af0'); blades(r, .4, 0, 0, -.12, '#2a2af0'); });
    piece('psu', [-.85, -1.17, 0], [1.95, -1.55, 1.3], g => { box(g, 1.05, .62, 1.1, '#6d5cf0'); disc(g, .25, .04, '#17130b', .12, 0, .56); blades(g, .22, .12, 0, .59); box(g, .24, .2, .04, '#ffd21f', -.36, .1, .56); });

    const labels = $$('.part').map(el => ({ el, k: el.dataset.k, w: $(`#wires line[data-k=${el.dataset.k}]`) })), v = new T.Vector3();
    let W = 0, H = 0, open = still ? 1 : 0, t0 = 0;
    const size = () => { W = stage.clientWidth; H = stage.clientHeight; gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); view?.(); };
    const pose = (k, bob) => { for (const n in items) { const { g, home, away } = items[n]; for (let i = 0; i < 3; i++) g.position.setComponent(i, home[i] + (away[i] - home[i]) * k); g.position.y += bob ? Math.sin(bob / 1100 + n.length * 1.7 + n.charCodeAt(0)) * .045 * k : 0; } };
    const pass = (x, w, bg) => { gl.setScissor(x, 0, w, H); gl.setClearColor(bg); gl.clear(); gl.render(scene, cam); };
    view = (t = 0) => {
      if (!W) return;
      const far = Math.max(14.6, 15.4 / Math.min(1.1, cam.aspect));
      cam.position.set(far * .36, far * .3, far * .88); cam.lookAt(.1, -.12, .4); pc.rotation.y = still ? 0 : Math.sin(t / 3800) * .07;
      gl.setScissorTest(true); const x = cut * W;
      if (x > 0) { pose(0, 0); pass(0, x, '#2a2af0'); }
      pose(open, t); pass(x, W - x, '#ffd21f'); pc.updateMatrixWorld(true);
      const small = W < 560, boxes = [];
      for (const { el, k, w } of labels) {
        items[k].g.getWorldPosition(v).project(cam); const px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H, ew = el.offsetWidth, eh = el.offsetHeight, s = small ? .62 : 1;
        const lx = Math.min(W - ew - 10, Math.max(10, px + parts[k][3] * s - ew / 2)); let ly = Math.min(H - eh - 56, Math.max(10, py + parts[k][4] * s - eh / 2));
        for (const b of boxes) if (lx < b[0] + b[2] + 6 && lx + ew + 6 > b[0] && ly < b[1] + eh + 6 && ly + eh + 6 > b[1]) ly = parts[k][4] < 0 && b[1] - eh - 8 > 4 ? b[1] - eh - 8 : b[1] + eh + 8;
        boxes.push([lx, ly, ew]); const off = px < x + 6 || lx < x - 4 || open < .9;
        el.classList.toggle('off', off); el.tabIndex = off ? -1 : 0; el.style.transform = `translate(${lx}px,${ly}px)`; w.style.opacity = off ? 0 : 1;
        w.setAttribute('x1', px); w.setAttribute('y1', py); w.setAttribute('x2', lx + ew / 2); w.setAttribute('y2', ly + eh / 2);
      }
    };
    const sized = new ResizeObserver(size); sized.observe(stage); size();
    if (still) view(); else loop(stage, t => {
      t0 ||= t; const p = Math.min(1, Math.max(0, (t - t0 - 350) / 1500)); open = p < 1 ? 1 - Math.pow(1 - p, 4) : 1;
      if (!touched && p < 1) place(1 - (1 - .06) * open); spin.forEach(s => s.rotation.z += .05); view(t);
    });
  } catch (err) { // No WebGL: the labels still work as a plain list
    $('#pc').remove(); $('#grip').hidden = true; $$('.cap').forEach(c => c.hidden = true); stage.style.cssText = 'background:var(--cob);cursor:auto;display:grid;place-items:center'; $('#parts').style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;padding:24px;max-width:520px'; $$('.part').forEach(p => p.style.position = 'static');
  }
}
