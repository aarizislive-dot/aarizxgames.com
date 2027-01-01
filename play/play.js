// Loads the game's files ahead of time, then opens it over the whole screen.
{
const G = window.GAME, $ = id => document.getElementById(id);
const start = $('start'), label = start.querySelector('span'), bar = start.querySelector('u'), mb = $('mb'), box = $('box'), ask = $('ask');
const touch = matchMedia('(hover:none)').matches;
let got = 0, left = G.files.length, going = false, want = false, frame = null;

const show = () => { const k = G.total ? Math.min(1, got/G.total) : 1; bar.style.transform = `scaleX(${left ? k : 1})`; if (left && going) mb.textContent = `Loading ${Math.round(k*100)}%`; else if (!left) mb.textContent = 'Ready' };
async function fetchOne([f, size]) {
  let n = 0;
  try {
    const r = await fetch(f), rd = r.body.getReader();
    for (;;) { const {done, value} = await rd.read(); if (done) break; const add = Math.min(value.length, size - n); n += add; got += add; show() }
  } catch {}
  got += size - n; left--; show(); if (!left && want) open();
}
function load() { if (going) return; going = true; const q = [...G.files]; const next = async () => { while (q.length) await fetchOne(q.shift()) }; for (let i = 0; i < 4; i++) next(); if (!left) show(); else show() }
if (!navigator.connection?.saveData) load();

function open() {
  if (frame) return;
  want = false; label.textContent = 'Play';
  frame = document.createElement('iframe'); frame.src = 'game.html'; frame.allow = 'autoplay; fullscreen; vibrate'; frame.title = document.title;
  frame.onload = () => frame.contentWindow.focus();
  box.prepend(frame); box.hidden = false; document.body.style.overflow = 'hidden';
}
start.addEventListener('click', async () => {
  if (touch) try { await document.documentElement.requestFullscreen({navigationUI: 'hide'}); if (G.land) await screen.orientation.lock('landscape') } catch {}
  load();
  if (left) { want = true; label.textContent = 'Loading' } else open();
});
function close() { frame?.remove(); frame = null; box.hidden = true; ask.hidden = true; document.body.style.overflow = ''; try { screen.orientation.unlock() } catch {} if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); start.focus() }
$('out').addEventListener('click', () => { ask.hidden = false; $('stay').focus() });
$('stay').addEventListener('click', () => { ask.hidden = true; frame?.contentWindow.focus() });
$('go').addEventListener('click', close);
}
