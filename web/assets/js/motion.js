{
  // Motion on About, Projects and News. Everything is complete and readable without it, and it is off for reduced motion.
  const rm = matchMedia('(prefers-reduced-motion:reduce)'),
    $ = q => [...document.querySelectorAll(q)];
  const stk = document.querySelector('.stk'),
    cards = [...stk.children],
    st = document.querySelector('.st'),
    steps = [...st.children],
    par = document.querySelector('.par');
  cards.forEach((c, i) => c.style.setProperty('--i', i));
  // Cards are pinned on top of each other only when each one fits the screen, so no text is hidden.
  const fit = () => {
    if (!stk.offsetHeight) return;
    const top = innerWidth > 860 ? 160 : 104;
    stk.classList.toggle('pin', !rm.matches && cards.every(c => c.offsetHeight + top < innerHeight));
  };
  const cl = x => Math.min(1, Math.max(0, x));
  let raf = 0;
  const upd = () => {
    raf = 0;
    if (rm.matches) return;
    if (stk.offsetHeight) {
      const pin = stk.classList.contains('pin'),
        r = cards.map(c => c.getBoundingClientRect());
      cards.forEach((c, i) => {
        c.querySelector('img').style.transform =
          `translateY(${-10.7 * cl((innerHeight - r[i].top) / (innerHeight + r[i].height))}%)`;
        const n = r[i + 1],
          k = pin && n ? cl(1 - (n.top - r[i].top) / Math.max(1, c.offsetHeight)) : 0;
        c.style.scale = 1 - 0.05 * k;
      });
      const b = st.getBoundingClientRect(),
        p =
          scrollY + innerHeight > document.documentElement.scrollHeight - 8
            ? 1
            : cl((innerHeight * 0.82 - b.top) / (b.height + innerHeight * 0.12));
      steps.forEach((e, i) => e.classList.toggle('on', p > (i + 0.15) / steps.length));
    }
    if (par.offsetHeight) {
      const y = par.parentElement.getBoundingClientRect().top;
      par.style.transform = `translateY(${cl(-y / 900) * 60}px) scale(${1 + cl(-y / 900) * 0.06})`;
    }
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(upd);
  };
  const count = e => {
    const to = +e.dataset.n,
      from = to > 1000 ? to - 60 : 0,
      t0 = performance.now(),
      d = 1300,
      go = t => {
        const k = cl((t - t0) / d);
        e.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(go);
      };
    requestAnimationFrame(go);
  };
  if (!rm.matches) {
    st.classList.add('fl');
    const big = document.querySelector('.bigg');
    big.classList.add('dr');
    const rv = $('.view:not([data-v=contact]) :is(.jobs>li,.job,.sk>div,.nu>li,.pr>li,.split>figure,.sec)');
    rv.forEach(e => {
      e.classList.add('rv');
      e.style.setProperty('--d', Math.min(3, [...e.parentElement.children].indexOf(e)) * 0.09 + 's');
    });
    const io = new IntersectionObserver(
      es =>
        es.forEach(x => {
          if (!x.isIntersecting) return;
          io.unobserve(x.target);
          x.target.classList.add('in2');
          const b = x.target.querySelector('b[data-n]');
          if (b) count(b);
        }),
      { threshold: 0.12 },
    );
    [...rv, big].forEach(e => io.observe(e));
  }
  rm.addEventListener('change', () => {
    if (!rm.matches) return;
    stk.classList.remove('pin');
    st.classList.remove('fl');
    $('.rv').forEach(e => e.classList.remove('rv'));
    $('.dr').forEach(e => e.classList.remove('dr'));
    cards.forEach(c => {
      c.style.scale = '';
      c.querySelector('img').style.transform = '';
    });
    par.style.transform = '';
  });
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => {
    fit();
    kick();
  });
  new ResizeObserver(() => {
    fit();
    kick();
  }).observe(stk);
  new ResizeObserver(kick).observe(par);
  // News: streams of water and gas behind the heading.
  const cv = document.getElementById('wav'),
    c = cv.getContext('2d');
  let W = 0,
    H = 0,
    D = 1,
    wf = 0;
  const wave = t => {
    c.setTransform(D, 0, 0, D, 0, 0);
    c.clearRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    c.lineWidth = 1.1;
    const N = 46,
      T = t / 1000;
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1),
        g = k < 0.5;
      c.strokeStyle = g
        ? `rgba(255,${(185 + 40 * k) | 0},60,${0.16 + 0.42 * k})`
        : `rgba(${(70 + 60 * (1 - k)) | 0},160,255,${0.16 + 0.42 * (1 - k) * 1.4})`;
      c.beginPath();
      for (let x = -10; x <= W + 16; x += 14) {
        const u = x / Math.max(W, 700),
          e = 0.18 + 0.82 * Math.pow(Math.abs(u - 0.42) * 1.5, 1.3);
        const y =
          H * 0.42 +
          (k - 0.5) * H * 0.82 * Math.min(1.1, e) +
          Math.sin(u * 5 + T * 0.5 + k * 2.2) * 22 +
          Math.sin(u * 11 - T * 0.8 + k * 5) * 9;
        x < 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
    for (let i = 0; i < 34; i++) {
      const k = ((i * 7) % 46) / 45,
        u = (i * 0.137 + T * (0.03 + (i % 5) * 0.012)) % 1.05,
        x = u * Math.max(W, 700),
        e = 0.18 + 0.82 * Math.pow(Math.abs(u - 0.42) * 1.5, 1.3),
        y =
          H * 0.42 +
          (k - 0.5) * H * 0.82 * Math.min(1.1, e) +
          Math.sin(u * 5 + T * 0.5 + k * 2.2) * 22 +
          Math.sin(u * 11 - T * 0.8 + k * 5) * 9;
      c.fillStyle = k < 0.5 ? '#ffe29a' : '#c4e2ff';
      c.beginPath();
      c.arc(x, y, 1.9, 0, 7);
      c.fill();
    }
  };
  const loop = t => {
    wf = 0;
    if (!W || document.hidden) return;
    wave(t);
    if (!rm.matches && cv.getBoundingClientRect().bottom > 0) wf = requestAnimationFrame(loop);
  };
  const run = () => {
    if (!wf) wf = requestAnimationFrame(loop);
  };
  new ResizeObserver(() => {
    W = cv.clientWidth;
    H = cv.clientHeight;
    D = Math.min(2, devicePixelRatio || 1);
    cv.width = W * D;
    cv.height = H * D;
    run();
  }).observe(cv);
  document.addEventListener('visibilitychange', run);
  addEventListener('scroll', run, { passive: true });
}
