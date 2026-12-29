{
  // Contact: a topic button starts the message; snow falls over the picture while the page is open.
  const x = document.getElementById('f-text'),
    tp = [...document.querySelectorAll('.ch')];
  tp.forEach(
    b =>
      (b.onclick = () => {
        const old = tp
          .flatMap(o => [o.dataset.en, o.dataset.no, o.dataset.so])
          .find(v => v && x.value.startsWith(v + ': '));
        x.value = b.textContent + ': ' + (old ? x.value.slice(old.length + 2) : x.value);
        x.focus();
        x.setSelectionRange(x.value.length, x.value.length);
      }),
  );
  const cv = document.getElementById('sno'),
    c = cv.getContext('2d'),
    rm = matchMedia('(prefers-reduced-motion:reduce)');
  let W = 0,
    H = 0,
    raf = 0,
    last = 0;
  const fl = Array.from({ length: 90 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: 0.3 + Math.random() * 0.7,
    p: Math.random() * 6.3,
  }));
  const go = t => {
    raf = 0;
    if (!W || rm.matches || document.hidden) {
      last = 0;
      return;
    }
    const dt = Math.min(60, last ? t - last : 16) / 1000;
    last = t;
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#fff';
    fl.forEach(f => {
      f.y += dt * (0.03 + 0.05 * f.z);
      if (f.y > 1.02) {
        f.y = -0.02;
        f.x = Math.random();
      }
      c.globalAlpha = 0.25 + 0.5 * f.z;
      c.beginPath();
      c.arc((f.x + Math.sin(t / 1700 + f.p) * 0.012) * W, f.y * H, 0.7 + 1.7 * f.z, 0, 7);
      c.fill();
    });
    raf = requestAnimationFrame(go);
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(go);
  };
  new ResizeObserver(() => {
    W = cv.width = cv.clientWidth;
    H = cv.height = cv.clientHeight;
    kick();
  }).observe(cv);
  document.addEventListener('visibilitychange', kick);
  rm.addEventListener('change', () => {
    c.clearRect(0, 0, W, H);
    kick();
  });
}
