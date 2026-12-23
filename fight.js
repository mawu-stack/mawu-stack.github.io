// Titan Clash: a real frame of gameplay. Clicking dithers it and blows it apart, then it pulls itself back together.
{
  const cv = $('#boom'), c = cv.getContext('2d'), W = 1600, H = 800, INK = '#17130b', ease = v => v * v * (3 - 2 * v);
  const pic = new Image();
  // Dither explosion
  const BW = 300, BH = 150, bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], LONG = 2200; let bits = [], t0 = -1, ox = 0, oy = 0;
  const tiny = document.createElement('canvas'); tiny.width = BW; tiny.height = BH; const q = tiny.getContext('2d', { willReadFrequently: true });
  const show = () => { if (cv.width !== W) { cv.width = W; cv.height = H; } c.drawImage(pic, 0, 0, W, H); };
  const blast = (x, y) => {
    if (still || t0 >= 0 || !pic.naturalWidth) return; ox = x * BW; oy = y * BH; q.drawImage(pic, 0, 0, BW, BH); const d = q.getImageData(0, 0, BW, BH).data, hot = ['#ffd21f', '#ff4a26', '#fff', '#ffd21f']; bits = [];
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { const i = (y * BW + x) * 4, l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255; if (l * 1.15 + .12 > (bayer[y % 4 * 4 + x % 4] + .5) / 16) { const r = Math.random(), dx = x - ox, dy = y - oy, n = Math.hypot(dx, dy) + 1, f = (26 + 95 * r) * (1 - Math.min(.75, n / 420)); bits.push({ x, y, w: n / 480, vx: dx / n * f, vy: dy / n * f - 10 * r, hot: hot[r * 4 | 0], c: `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` }); } }
    cv.width = BW; cv.height = BH; t0 = performance.now(); requestAnimationFrame(burst);
  };
  const burst = t => {
    const p = (t - t0) / LONG; if (p >= 1) { t0 = -1; show(); return; } c.fillStyle = INK; c.fillRect(0, 0, BW, BH);
    for (const b of bits) { const s = b.w * .45, v = Math.min(1, Math.max(0, (p - s) / (1 - s))), k = v <= 0 ? 0 : v < .35 ? 1 - Math.pow(1 - v / .35, 3) : 1 - ease((v - .35) / .65); c.fillStyle = k > .12 ? b.hot : b.c; const z = k > .5 ? 2 : 1; c.fillRect(b.x + b.vx * k | 0, b.y + b.vy * k + 22 * k * v | 0, z, z); }
    requestAnimationFrame(burst);
  };
  pic.onload = () => { show(); const once = new IntersectionObserver(e => { if (e[0].isIntersecting) { once.disconnect(); setTimeout(() => blast(.44, .3), 900); } }, { threshold: .8 }); once.observe(cv); };
  pic.src = 'img/titan-fight.jpg';
  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(); blast((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
  cv.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blast(.5, .5); } });
}
