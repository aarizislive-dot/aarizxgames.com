// Cut The Lemon, playable in the hero.
// The lemon is a polygon with a texture. A swipe is a line; the line splits the polygon in two.
{
const hero = document.querySelector('.hero'), cv = document.getElementById('stage'), g = cv.getContext('2d');
const out = document.getElementById('score'), again = document.getElementById('again'), pitch = document.querySelector('.pitch');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lemon = new Image(), flyImg = new Image();
lemon.src = 'img/lemon.webp'; flyImg.src = 'img/fly.webp';

const WIN = 85;
let W = 0, H = 0, cx = 0, cy = 0, R = 0, poly = [], full = 1, flies = [], bits = [], drops = [], trail = [];
let cutPct = 0, shown = 0, cuts = 0, state = 'ready', level = 0, slosh = 0, last = 0, clock = 0, wob = 0, visible = true, flash = 0;

const area = p => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0]*p[i][1] - p[i][0]*p[j][1]; return Math.abs(a)/2 };
const mid = p => { let x = 0, y = 0, a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const k = p[j][0]*p[i][1] - p[i][0]*p[j][1]; a += k; x += (p[i][0]+p[j][0])*k; y += (p[i][1]+p[j][1])*k } return [x/(3*a), y/(3*a)] };
const inside = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1]) + p[i][0]) r = !r; return r };

function reset() {
  poly = Array.from({length: 90}, (_, i) => [Math.cos(i/90*Math.PI*2), Math.sin(i/90*Math.PI*2)]);
  full = area(poly); bits = []; trail = []; cutPct = 0; cuts = 0; state = 'ready';
  flies = [[-.3, -.18, .4], [.26, .2, 2.6]].map(([x, y, a]) => ({x, y, a, t: 0, gone: false, vx: 0, vy: 0}));
  out.textContent = 'Swipe across the lemon'; again.hidden = true;
}

function size() {
  const small = innerWidth <= 820;
  W = hero.clientWidth;
  if (small) {
    R = Math.min(W*.36, 190); cx = W/2;
    cy = pitch.offsetTop + pitch.offsetHeight + R + 34;
    hero.style.setProperty('--hh', cy + R + 215 + 'px');
  } else {
    H = hero.clientHeight; R = Math.min(W*.185, H*.31); cx = W*.765; cy = H*.42;
  }
  H = hero.clientHeight;
  const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = W*d; cv.height = H*d; g.setTransform(d, 0, 0, d, 0, 0);
  hero.style.setProperty('--lx', cx + 'px'); hero.style.setProperty('--ly', cy + 'px'); hero.style.setProperty('--lr', R + 'px');
}

// Where the segment a-b crosses the polygon outline.
function crossings(a, b) {
  const hits = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i+1) % poly.length];
    const rx = b[0]-a[0], ry = b[1]-a[1], sx = q[0]-p[0], sy = q[1]-p[1], den = rx*sy - ry*sx;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((p[0]-a[0])*sy - (p[1]-a[1])*sx)/den, u = ((p[0]-a[0])*ry - (p[1]-a[1])*rx)/den;
    if (t >= 0 && t <= 1 && u >= 0 && u < 1) hits.push({i, t, pt: [a[0]+rx*t, a[1]+ry*t]});
  }
  return hits.sort((m, n) => m.t - n.t);
}

function trySlice(a, b) {
  const h = crossings(a, b);
  if (h.length < 2) return false;
  let [m, n] = [h[0], h[h.length-1]];
  if (Math.hypot(m.pt[0]-n.pt[0], m.pt[1]-n.pt[1]) < .08) return false;
  const dx = n.pt[0]-m.pt[0], dy = n.pt[1]-m.pt[1], len = Math.hypot(dx, dy);
  const hitFly = flies.find(f => { const t = ((f.x-m.pt[0])*dx + (f.y-m.pt[1])*dy)/(len*len); return t > 0 && t < 1 && Math.abs((f.x-m.pt[0])*dy - (f.y-m.pt[1])*dx)/len < .075 });
  if (m.i > n.i) [m, n] = [n, m];
  const A = [m.pt, ...poly.slice(m.i+1, n.i+1), n.pt], B = [n.pt, ...poly.slice(n.i+1), ...poly.slice(0, m.i+1), m.pt];
  const count = p => flies.filter(f => inside(p, f.x, f.y)).length, ca = count(A), cb = count(B);
  const keepA = ca !== cb ? ca > cb : area(A) > area(B);
  const keep = keepA ? A : B, drop = keepA ? B : A, c = mid(drop), k = mid(keep);
  const push = Math.hypot(c[0]-k[0], c[1]-k[1]) || 1;
  bits.push({p: drop.map(q => [q[0]-c[0], q[1]-c[1]]), o: c, x: cx+c[0]*R, y: cy+c[1]*R, vx: (c[0]-k[0])/push*150, vy: (c[1]-k[1])/push*90 - 150, r: 0, vr: (c[0]-k[0])*2.2});
  for (let i = 0; i < 16; i++) { const t = Math.random(), s = Math.random()*2-1; drops.push({x: cx+(m.pt[0]+(n.pt[0]-m.pt[0])*t)*R, y: cy+(m.pt[1]+(n.pt[1]-m.pt[1])*t)*R, vx: s*190, vy: -Math.random()*260, s: 3+Math.random()*7}) }
  poly = keep; cuts++; wob = 1; flash = 1;
  cutPct = Math.round((1 - area(poly)/full)*100);
  for (const f of flies) if (!inside(poly, f.x, f.y)) { f.x = k[0]; f.y = k[1] }
  if (hitFly) end(false, hitFly); else if (cutPct >= WIN) end(true); else state = 'playing';
  return true;
}

function end(win, fly) {
  state = 'over';
  out.textContent = win ? `You win in ${cuts} ${cuts === 1 ? 'cut' : 'cuts'}` : 'You cut a fly';
  again.hidden = false;
  if (win) for (let i = 0; i < 46; i++) { const a = Math.random()*7, v = 200+Math.random()*520; drops.push({x: cx, y: cy, vx: Math.cos(a)*v, vy: Math.sin(a)*v - 260, s: 4+Math.random()*10}) }
  for (const f of flies) if (win || f === fly) { f.gone = true; f.vx = (Math.random()-.5)*1.4; f.vy = win ? -1.5 : -.6; f.dead = !win }
}

// Pointer: keep the start of the current stroke, cut as soon as it has gone in one side and out the other.
let from = null;
const at = e => { const b = hero.getBoundingClientRect(); return [(e.clientX-b.left-cx)/R, (e.clientY-b.top-cy)/R] };
hero.addEventListener('pointerdown', e => {
  if (e.target.closest('a,button')) return;
  from = at(e); trail = [{x: from[0], y: from[1], t: clock}];
  if (e.pointerType === 'mouse') hero.setPointerCapture(e.pointerId);
});
hero.addEventListener('pointermove', e => {
  if (!from) return;
  const p = at(e);
  trail.push({x: p[0], y: p[1], t: clock});
  if (state === 'over') return;
  if (inside(poly, from[0], from[1])) { if (!inside(poly, p[0], p[1])) from = p; return }
  if (!inside(poly, p[0], p[1]) && trySlice(from, p)) from = p;
});
hero.addEventListener('mousedown', e => { if (!e.target.closest('a,button')) e.preventDefault() });
const lift = () => { from = null };
hero.addEventListener('pointerup', lift); hero.addEventListener('pointercancel', lift);
again.addEventListener('click', reset);

const outline = (p, s) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x*s, y*s) : g.moveTo(x*s, y*s)); g.closePath() };

function draw(now) {
  requestAnimationFrame(draw);
  if (!visible) { last = now; return }
  const dt = Math.min((now-last)/1000 || 0, .033); last = now; clock += dt;
  g.clearRect(0, 0, W, H);

  // Lemon
  wob *= Math.pow(.004, dt);
  const s = 1 + Math.sin(clock*34)*.018*wob, tilt = calm ? 0 : Math.sin(clock*.9)*.03*(state === 'ready' ? 1 : 0);
  g.save(); g.translate(cx, cy); g.rotate(tilt); g.scale(s, 2-s);
  if (lemon.complete) {
    g.save(); g.translate(0, R*.045); outline(poly, R); g.fillStyle = '#c98a00'; g.fill(); g.restore();
    g.save(); outline(poly, R); g.clip(); g.drawImage(lemon, -R, -R, R*2, R*2); g.restore();
  }
  for (const f of flies) {
    if (f.gone) { f.x += f.vx*dt; f.y += f.vy*dt; if (f.dead) { f.vy += 4*dt; f.a += 7*dt } }
    else {
      f.t -= dt; if (f.t < 0) { f.t = .5 + Math.random()*1.2; f.turn = (Math.random()-.5)*4 }
      f.a += (f.turn || 0)*dt;
      const v = (calm ? .06 : .2)*dt, nx = f.x + Math.cos(f.a)*v, ny = f.y + Math.sin(f.a)*v;
      if (inside(poly, f.x+Math.cos(f.a)*.1, f.y+Math.sin(f.a)*.1)) { f.x = nx; f.y = ny } else f.a += 3.2*dt + .05;
    }
    const w = R*.21, h = w*160/135;
    g.save(); g.translate(f.x*R, f.y*R); g.rotate(f.a + Math.PI/2); g.drawImage(flyImg, -w/2, -h/2, w, h); g.restore();
  }
  g.restore();

  // Hint stroke before the first cut
  if (state === 'ready' && !from) {
    const t = calm ? .6 : (clock % 2.4)/1.5;
    if (t < 1.25) {
      const a = [-1.22, .52], b = [1.22, .74], e = Math.min(1, t), u = Math.max(0, t-.4);
      g.strokeStyle = '#0b1033'; g.lineCap = 'round'; g.lineWidth = 7; g.globalAlpha = Math.min(1, (1.25-t)*4);
      g.beginPath(); g.moveTo(cx+(a[0]+(b[0]-a[0])*u)*R, cy+(a[1]+(b[1]-a[1])*u)*R); g.lineTo(cx+(a[0]+(b[0]-a[0])*e)*R, cy+(a[1]+(b[1]-a[1])*e)*R); g.stroke(); g.globalAlpha = 1;
    }
  }

  // Juice line: the top of the yellow section, rising with every cut
  const rise = Math.min(H*.085, 76), base = 34;
  level += ((cutPct/100)*rise - level)*Math.min(1, dt*3); slosh *= Math.pow(.25, dt);
  const top = H - base - level, amp = calm ? 0 : 7 + slosh*13;
  const surf = x => top + Math.sin(x*.0085 + clock*1.5)*amp + Math.sin(x*.019 - clock*2.1)*amp*.45;

  // Falling pieces and drops
  for (const b of bits) {
    b.vy += 1500*dt; b.x += b.vx*dt; b.y += b.vy*dt; b.r += b.vr*dt;
    g.save(); g.translate(b.x, b.y); g.rotate(b.r); outline(b.p, R); g.clip(); g.drawImage(lemon, (-1-b.o[0])*R, (-1-b.o[1])*R, R*2, R*2); g.restore();
    if (!b.wet && b.y > surf(b.x)) { b.wet = true; slosh = Math.min(1.4, slosh+.7); for (let i = 0; i < 14; i++) drops.push({x: b.x+(Math.random()-.5)*R*.8, y: top, vx: (Math.random()-.5)*380, vy: -200-Math.random()*420, s: 4+Math.random()*9}) }
  }
  bits = bits.filter(b => b.y < H + R*2);
  g.fillStyle = '#ffe11a';
  for (const d of drops) { d.vy += 1300*dt; d.x += d.vx*dt; d.y += d.vy*dt; g.beginPath(); g.arc(d.x, d.y, d.s, 0, 7); g.fill() }
  drops = drops.filter(d => d.y < H + 20);
  g.beginPath(); g.moveTo(0, H+1); for (let x = 0; x <= W+12; x += 12) g.lineTo(x, surf(x)); g.lineTo(W+12, H+1); g.closePath(); g.fill();

  // Blade trail
  trail = trail.filter(p => clock - p.t < .16);
  if (trail.length > 1) {
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#0b1033';
    for (let i = 1; i < trail.length; i++) { g.lineWidth = 11*i/trail.length; g.beginPath(); g.moveTo(cx+trail[i-1].x*R, cy+trail[i-1].y*R); g.lineTo(cx+trail[i].x*R, cy+trail[i].y*R); g.stroke() }
  }

  shown += (cutPct-shown)*Math.min(1, dt*9);
  if (state === 'playing') { const t = Math.round(shown) + '% cut'; if (out.textContent !== t) out.textContent = t }
}

new ResizeObserver(size).observe(pitch); addEventListener('resize', size);
new IntersectionObserver(es => { visible = es.at(-1).isIntersecting }).observe(hero);
document.fonts?.ready.then(size);
reset(); size(); requestAnimationFrame(draw);
window.__lemon = {get state() { return {state, cutPct, cuts, cx, cy, R, flies: flies.map(f => [f.x, f.y])} }};
}
