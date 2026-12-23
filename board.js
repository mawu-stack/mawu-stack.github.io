// Matchday Tactics board: pick a formation, drag anyone, and the board draws the run
{
  const sec = $('#matchday'), plane = $('#pitch>div'), team = $('#team'), runs = $('#runs'), PW = 650, PH = 450;
  const shapes = { '4-3-3': [4, 3, 3], '4-4-2': [4, 4, 2], '4-2-3-1': [4, 2, 3, 1], '3-5-2': [3, 5, 2] };
  const slots = lines => { const out = [[52, 225]]; lines.forEach((n, i) => { const x = 145 + i * 355 / (lines.length - 1); for (let k = 0; k < n; k++) { const y = n === 1 ? 225 : 225 + (k / (n - 1) - .5) * (n > 3 ? 310 : 210 + (i === lines.length - 1 && n === 3 ? 90 : 0)); out.push([x + (n > 2 && (k === 0 || k === n - 1) ? 18 : 0), y]); } }); return out; };
  let shape = '4-3-3', rivals = false, held = null;
  const men = [...slots(shapes[shape]).map(([x, y], i) => ({ n: i + 1, side: 0, x, y })), ...slots([4, 4, 2]).map(([x, y], i) => ({ n: i + 1, side: 1, x: PW - x * .93, y })), { ball: true, side: 2, x: 325, y: 225 }];
  for (const m of men) { m.hx = m.x; m.hy = m.y; }
  team.innerHTML = men.map((m, i) => `<g class="man s${m.side}" data-i="${i}" tabindex="0" role="button" aria-label="${m.ball ? 'Ball' : (m.side ? 'Opponent ' : 'Player ') + m.n}. Drag or use arrow keys to move.">${m.ball ? '<circle r="26" fill="transparent"/><circle r="12" fill="#fff" stroke="#17130b" stroke-width="4"/><circle r="4" fill="#17130b"/>' : `<circle r="22" fill="${m.side ? '#2a2af0' : m.n === 1 ? '#ffd21f' : '#ff4a26'}" stroke="#17130b" stroke-width="4"/><text y="5.5" fill="${m.side ? '#fff' : '#17130b'}">${m.n}</text>`}</g>`).join('');
  const nodes = $$('.man', team);
  const draw = () => {
    men.forEach((m, i) => { nodes[i].style.transform = `translate(${m.x}px,${m.y}px)`; const off = m.side === 1 && !rivals; nodes[i].style.display = off ? 'none' : ''; });
    runs.innerHTML = men.map(m => { if (m.side === 1 && !rivals) return ''; const dx = m.x - m.hx, dy = m.y - m.hy, l = Math.hypot(dx, dy), a = Math.atan2(dy, dx) * 57.3, s = `<ellipse cx="${m.x}" cy="${m.y}" rx="${m.ball ? 10 : 19}" ry="${m.ball ? 8 : 15}" fill="#0b5a2d"/>`; return (l > 26 ? `<path d="M${m.hx} ${m.hy}L${m.x} ${m.y}" stroke="${['#ffd21f', '#fff', '#fff'][m.side]}" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 13"/><circle cx="${m.hx}" cy="${m.hy}" r="9" fill="none" stroke="${m.side ? '#fff' : '#ffd21f'}" stroke-width="4"/><path d="M-13-11 9 0-13 11z" fill="${m.side ? '#fff' : '#ffd21f'}" transform="translate(${m.x - dx / l * 36} ${m.y - dy / l * 36}) rotate(${a})"/>` : '') + s; }).join('');
  };
  // Screen point to pitch point, through the 3D tilt: invert the square-to-quad projection of the four corner markers
  const locate = (px, py) => {
    const [a, b, d, e] = $$('.mk', plane).map(m => { const r = m.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); // tl, tr, br, bl
    const sx = a[0] - b[0] + d[0] - e[0], sy = a[1] - b[1] + d[1] - e[1], x1 = b[0] - d[0], x2 = e[0] - d[0], y1 = b[1] - d[1], y2 = e[1] - d[1], q = x1 * y2 - x2 * y1, G = (sx * y2 - x2 * sy) / q, K = (x1 * sy - sx * y1) / q;
    const A = b[0] - a[0] + G * b[0], B = e[0] - a[0] + K * e[0], C = a[0], D = b[1] - a[1] + G * b[1], E = e[1] - a[1] + K * e[1], F = a[1];
    const u = (E - F * K) * px + (C * K - B) * py + (B * F - C * E), v = (F * G - D) * px + (A - C * G) * py + (C * D - A * F), w = (D * K - E * G) * px + (B * G - A * K) * py + (A * E - B * D); return [u / w * PW, v / w * PH];
  };
  const put = (m, x, y) => { m.x = Math.min(PW - 24, Math.max(24, x)); m.y = Math.min(PH - 24, Math.max(24, y)); draw(); };
  nodes.forEach((el, i) => {
    el.addEventListener('pointerdown', e => { e.preventDefault(); const p = locate(e.clientX, e.clientY), m = men[i]; held = { m, el, dx: m.x - p[0], dy: m.y - p[1] }; el.setPointerCapture(e.pointerId); el.classList.add('held'); el.focus({ preventScroll: true }); });
    el.addEventListener('pointermove', e => { if (held?.el !== el) return; const p = locate(e.clientX, e.clientY); put(held.m, p[0] + held.dx, p[1] + held.dy); });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { held = null; el.classList.remove('held'); });
    el.addEventListener('keydown', e => { const k = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key]; if (k) { e.preventDefault(); put(men[i], men[i].x + k[0], men[i].y + k[1]); } });
  });
  const home = () => { slots(shapes[shape]).forEach(([x, y], i) => { men[i].hx = x; men[i].hy = y; }); for (const m of men) { m.x = m.hx; m.y = m.hy; } draw(); $$('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === shape)); };
  $('#forms').insertAdjacentHTML('afterbegin', Object.keys(shapes).map(f => `<button class="chip" data-f="${f}">${f}</button>`).join(''));
  for (const b of $$('[data-f]')) b.onclick = () => { shape = b.dataset.f; home(); };
  $('#rivals').onclick = e => { rivals = !rivals; e.currentTarget.setAttribute('aria-pressed', rivals); draw(); }; $('#again').onclick = home;
  if (!still) sec.addEventListener('pointermove', e => { if (held || e.pointerType !== 'mouse') return; const r = sec.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; plane.style.transform = `rotateX(${42 - y * 16}deg) rotateY(${x * 12}deg) rotateZ(${-10 + x * 8}deg)`; });
  home(); const w = men[10]; w.x += 62; w.y -= 58; men[1].x += 120; draw(); // opens with two runs already drawn
}
