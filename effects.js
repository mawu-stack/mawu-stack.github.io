// Venom buttons
for (const b of $$('.venom')) {
  const drops = [[18, 30, -6, -14, 22], [42, 26, 4, -17, 17], [70, 28, 9, -13, 24], [88, 50, 17, -2, 20], [76, 72, 8, 15, 18], [48, 74, -5, 18, 25], [22, 70, -10, 13, 19], [10, 50, -16, 3, 21]];
  const i = document.createElement('i'); i.setAttribute('aria-hidden', 'true');
  i.innerHTML = drops.map(([x, y, dx, dy, s], n) => `<b style="--x:${x}%;--y:${y}%;--dx:${dx}px;--dy:${dy}px;--s:${s}px;--d:${n % 4 * 45}ms"></b>`).join(''); b.append(i);
}

// Spiral gallery: a helix that turns and climbs together, so the front card is always centred
{
  const box = $('#spiral'), rotor = $('#rotor'), els = $$('a', rotor), n = els.length, now = $('#now'), turn = 66;
  let pos = 0, goal = 0, from = null, moved = 0, last = -1, idle = 0;
  const wrap = d => ((d % n) + n * 1.5) % n - n / 2;
  const draw = () => {
    const r = Math.min(box.clientWidth * .38, 350), rise = box.clientHeight * .125;
    els.forEach((el, i) => {
      const d = wrap(i - pos), edge = Math.max(0, 1 - Math.max(0, Math.abs(d) - 3.6) / 1.2);
      el.style.transform = `translate3d(0,${d * rise}px,${-r}px) rotateY(${d * turn}deg) translateZ(${r}px)`; el.style.opacity = edge; el.style.visibility = edge ? 'visible' : 'hidden';
      const front = Math.abs(d) < 1.3; el.tabIndex = front ? 0 : -1; el.style.pointerEvents = front ? 'auto' : 'none'; el.style.filter = Math.abs(d) < .6 ? '' : 'brightness(.72)';
    });
    const k = ((Math.round(pos) % n) + n) % n; if (k !== last) { last = k; now.textContent = cards[k][1]; }
  };
  const go = d => { goal = Math.round(goal) + d; idle = performance.now(); if (still) { pos = goal; draw(); } };
  $('#next').onclick = () => go(1); $('#prev').onclick = () => go(-1);
  box.addEventListener('pointerdown', e => { from = [e.clientX, goal]; moved = 0; });
  addEventListener('pointermove', e => { if (!from) return; const d = e.clientX - from[0]; moved = Math.abs(d); if (moved > 4) box.classList.add('drag'); goal = from[1] - d / 150; idle = performance.now(); if (still) { pos = goal; draw(); } });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { if (!from) return; from = null; goal = Math.round(goal); box.classList.remove('drag'); if (still) { pos = goal; draw(); } });
  box.addEventListener('click', e => { if (moved > 8) e.preventDefault(); }, true);
  // Page scroll drives the helix: down spins it forward, up spins it back
  let y0 = scrollY, rest = 0;
  addEventListener('scroll', () => {
    const dy = scrollY - y0; y0 = scrollY; const r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || Math.abs(dy) > innerHeight * 1.5) return;
    goal += dy / (innerHeight * .2); idle = performance.now(); clearTimeout(rest); rest = setTimeout(() => { if (!from) goal = Math.round(goal); if (still) { pos = goal; draw(); } }, 220);
  }, { passive: true });
  now.setAttribute('aria-live', 'off'); draw();
  if (!still) loop(box, t => { if (!from && t - idle > 3200) { goal = Math.round(goal) + 1; idle = t; } pos += (goal - pos) * .11; draw(); });
}

// Liquid distortion on the AniRecall screen
if (!still) try {
  const box = $('#liquid'), cv = $('canvas', box), img = $('img', box), gl = cv.getContext('webgl', { alpha: false }), N = 14;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 u;uniform sampler2D s;uniform vec3 d[${N}];uniform float a;
  void main(){vec2 o=vec2(0);float g=0.;for(int i=0;i<${N};i++){float t=d[i].z;if(t<1.){vec2 q=u-d[i].xy;q.x*=a;float l=length(q),w=t*.42,k=exp(-pow((l-w)*13.,2.))*(1.-t)*(1.-t);o+=normalize(q+1e-4)*k*sin((l-w)*46.)*.055;g+=k*.10;}}
  vec2 c=clamp(vec2(u.x,1.-u.y)+o*vec2(1,-1),0.,1.);gl_FragColor=vec4(texture2D(s,clamp(c+o*.25,0.,1.)).r,texture2D(s,c).g,texture2D(s,clamp(c-o*.25,0.,1.)).b,1)+vec4(g*vec3(1.,.55,.3),0.);}`));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 0; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const drops = Array.from({ length: N }, () => [0, 0, -9999]); let at = 0, lx = 0, ly = 0, auto = 0;
  const drop = (x, y, t) => { drops[at++ % N] = [x, y, t]; };
  box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height; if (Math.hypot(x - lx, y - ly) > .05) { drop(x, y, performance.now()); lx = x; ly = y; auto = performance.now(); } });
  const begin = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    loop(box, t => {
      const w = Math.round(box.clientWidth * Math.min(devicePixelRatio, 2)), h = Math.round(box.clientHeight * Math.min(devicePixelRatio, 2)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      if (t - auto > 2600) { auto = t; drop(.2 + Math.random() * .6, .25 + Math.random() * .5, t); }
      gl.uniform1f(gl.getUniformLocation(pr, 'a'), w / h); gl.uniform3fv(gl.getUniformLocation(pr, 'd'), drops.flatMap(d => [d[0], d[1], Math.min(1, Math.max(0, (t - d[2]) / 1700))])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
  };
  img.complete && img.naturalWidth ? begin() : img.addEventListener('load', begin);
} catch { $('#liquid canvas').remove(); }

// Basket Hoops loads only when asked
$('#play').onclick = () => { const f = document.createElement('iframe'); f.src = 'hoops/index.html'; f.title = 'Basket Hoops game'; $('#game').replaceChildren(f); f.focus(); };

// Lab accordion: hover or press to open
{
  const all = $$('#acc>div'), open = el => all.forEach(d => { d.classList.toggle('on', d === el); $('button', d).setAttribute('aria-expanded', d === el); });
  for (const d of all) { $('button', d).onclick = () => open(d); d.addEventListener('pointerenter', e => e.pointerType === 'mouse' && open(d)); }
}

// ASCII packet flood
{
  const pre = $('#ascii'), C = innerWidth < 700 ? 58 : 100, R = innerWidth < 700 ? 18 : 20, wall = C * .66 | 0, server = C - 13; let mode = 2, bits = [], sparks = [], last = 0, seen = 0;
  const art = ['._________.', '| [=====] |', '| [=====] |', '| [=====] |', '|  o o o  |', '|_________|'];
  const step = () => {
    const calm = 2, bad = mode ? 13 : 0; for (let i = 0; i < calm + bad; i++) if (Math.random() < .55) bits.push({ x: 0, y: Math.random() * R | 0, v: i < calm ? .9 + Math.random() * .5 : 1.4 + Math.random() * 1.8, bad: i >= calm, miss: Math.random() < .135 });
    bits = bits.filter(b => { const was = b.x; b.x += b.v; if (b.x > wall - 8) b.y += Math.sign(R / 2 - b.y) * (Math.random() < .28 ? 1 : 0); if (mode === 2 && b.bad && !b.miss && was < wall && b.x >= wall) { sparks.push({ x: wall - 1, y: b.y, n: 4 }); return false; } return b.x < server; });
    sparks = sparks.filter(s => (s.x -= 1, --s.n > 0));
  };
  const draw = () => {
    const g = Array.from({ length: R }, () => Array(C).fill(' ')), put = (x, y, ch) => { x |= 0; y |= 0; if (g[y]?.[x]) g[y][x] = ch; };
    for (const b of bits) { put(b.x, b.y, b.bad ? '#' : 'o'); if (!b.bad) put(b.x - 1, b.y, '.'); }
    if (mode === 2) for (let y = 0; y < R; y++) put(wall, y, '|'); for (const s of sparks) put(s.x, s.y, '*x+.'[s.n]);
    const hurt = mode === 1, sy = (R - art.length) / 2 | 0; art.forEach((l, i) => [...(hurt && i > 0 && i < 4 ? '| [ERR ' + '/-\\'[seen % 3] + ']  |' : l)].slice(0, 11).forEach((ch, j) => put(server + 1 + j, sy + i, ch)));
    pre.textContent = g.map(r => r.join('')).join('\n');
  };
  const fit = () => { pre.style.fontSize = Math.min(17, pre.clientWidth / C / .605) + 'px'; }; const fitted = new ResizeObserver(fit); fitted.observe(pre.parentElement); fit();
  const warm = () => { for (let i = 0; i < 80; i++) step(); draw(); }; warm();
  for (const b of $$('[data-m]')) b.onclick = () => { mode = +b.dataset.m; $$('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (still) warm(); };
  if (!still) loop(pre, t => { if (t - last > 70) { last = t; seen++; step(); draw(); } });
}

// Particle portrait. To use a photo, add img/portrait.jpg (plain light background) and set PHOTO to its path.
{
  const PHOTO = '', cv = $('#portrait'), c = cv.getContext('2d'); let dots = [], S = 0, mx = -999, my = -999;
  const build = src => {
    const n = 150, o = document.createElement('canvas'); o.width = o.height = n; const k = o.getContext('2d', { willReadFrequently: true }); k.fillStyle = '#fff'; k.fillRect(0, 0, n, n); k.fillStyle = '#000';
    if (src) { const m = Math.min(src.naturalWidth, src.naturalHeight); k.drawImage(src, (src.naturalWidth - m) / 2, 0, m, m, 0, 0, n, n); } else { k.font = '900 92px Anybody,"Arial Black",sans-serif'; k.fontStretch = 'expanded'; k.textAlign = 'center'; const w = k.measureText('MK').width; k.translate(75, 108); k.scale(142 / w, 142 / w > 1.2 ? 1.2 : 142 / w); k.fillText('MK', 0, 0); }
    const d = k.getImageData(0, 0, n, n).data; dots = [];
    for (let y = 0; y < n; y += 1.5) for (let x = 0; x < n; x += 1.5) { const i = ((y | 0) * n + (x | 0)) * 4, dark = 1 - (d[i] + d[i + 1] + d[i + 2]) / 765; if (dark > .12 && Math.random() < dark + .1) dots.push({ hx: x / n, hy: y / n, x: Math.random(), y: Math.random(), vx: 0, vy: 0, s: .7 + dark * Math.random() * 1.5, c: (x + y * .7 + Math.random() * 40) / n < .95 ? '#2a2af0' : Math.random() < .3 ? '#17130b' : '#ff4a26' }); }
    for (let i = 0; i < 260; i++) { const a = Math.random() * 6.28, r = .3 + Math.random() * .2; dots.push({ hx: .5 + Math.cos(a) * r, hy: .5 + Math.sin(a) * r * .8, x: .5, y: .5, vx: 0, vy: 0, s: 1, c: '#17130b' }); }
    if (still) { dots.forEach(p => { p.x = p.hx; p.y = p.hy; }); draw(0); }
  };
  const draw = t => {
    const r = Math.min(devicePixelRatio, 2), w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } S = Math.min(w, h); const ox = (w - S) / 2, oy = (h - S) / 2, q = S / 560; c.clearRect(0, 0, w, h);
    for (const p of dots) {
      if (!still) { const dx = p.x - mx, dy = p.y - my, l = dx * dx + dy * dy; if (l < .018) { const f = (.018 - l) * 1.1; p.vx += dx * f * 6; p.vy += dy * f * 6; } p.vx = (p.vx + (p.hx + Math.sin(t / 900 + p.hy * 14) * .003 - p.x) * .022) * .88; p.vy = (p.vy + (p.hy - p.y) * .022) * .88; p.x += p.vx; p.y += p.vy; }
      c.fillStyle = p.c; const s = p.s * 2.1 * q; c.fillRect(ox + p.x * S, oy + p.y * S, s, s);
    }
  };
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(), s = Math.min(r.width, r.height); mx = (e.clientX - r.left - (r.width - s) / 2) / s; my = (e.clientY - r.top - (r.height - s) / 2) / s; }); cv.addEventListener('pointerleave', () => mx = my = -999);
  if (PHOTO) { const im = new Image(); im.onload = () => build(im); im.src = PHOTO; } else (document.fonts?.load('900 92px Anybody') || Promise.resolve()).then(() => build(), () => build());
  if (!still) loop(cv, draw);
}

// 60-second version. A link ending in #quick opens it directly.
{
  const d = $('#quick'), open = () => { if (!d.open) d.showModal(); d.scrollTop = 0; }, clear = () => { if (location.hash === '#quick') try { history.replaceState(null, '', '#top'); } catch {} };
  for (const b of $$('[data-quick]')) b.addEventListener('click', open);
  $('#qclose').onclick = () => d.close(); d.addEventListener('close', clear);
  $('a[href="#resume"]', d).addEventListener('click', () => d.close());
  const route = () => { if (location.hash === '#quick') open(); }; addEventListener('hashchange', route); route();
}
