// Runs before the 3D code arrives, so the intro is the right way round from the first frame.
(function () {
  var root = document.getElementById('root'), touch = /[?&]touch/.test(location.search) || matchMedia('(pointer:coarse)').matches;
  document.body.classList.toggle('touch', touch);
  function fit() {
    var w = innerWidth, h = innerHeight, rot = touch && h > w * 1.05, W = rot ? h : w, H = rot ? w : touch ? h : Math.min(h, w / 1.6), s = root.style;
    s.width = W + 'px'; s.height = H + 'px'; s.top = (rot ? 0 : Math.round((h - H) / 2)) + 'px'; s.transformOrigin = '0 0'; s.transform = rot ? 'rotate(90deg) translateY(-' + H + 'px)' : 'none';
    s.setProperty('--u', Math.max(5.2, Math.min(13, W / 100, H / 52)) + 'px'); s.setProperty('--W', W + 'px'); s.setProperty('--H', H + 'px'); root.classList.toggle('rot', rot);
    return { W: W, H: H, rot: rot };
  }
  window.fitRoot = fit; fit(); addEventListener('resize', fit); window.bootAt = performance.now();
})();
