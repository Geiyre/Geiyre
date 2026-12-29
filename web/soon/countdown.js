{
  // Countdown to 2027 in Norwegian time, then a full-screen animation in which the light forms the year.
  const END = Date.UTC(2026, 11, 31, 23),
    box = document.getElementById('cd'),
    b = [...box.querySelectorAll('b')],
    rm = matchMedia('(prefers-reduced-motion:reduce)');
  const HNY = { en: 'Happy New Year!', no: 'Godt nytt år!', so: 'Sannad wanaagsan!' };
  let playing = false,
    done = false;
  const mem = k => {
    try {
      if (k) sessionStorage.setItem('geiyre-2027', '1');
      return sessionStorage.getItem('geiyre-2027');
    } catch (e) {
      return null;
    }
  };
  const over = () => {
    document.documentElement.classList.add('y27');
  };
  // lead: seconds of counting down (10, 9, 8 …) before the year appears.
  const play = (lead, host) => {
    if (!host && (playing || rm.matches)) return;
    const bx = host || document.createElement('div');
    if (!host) {
      playing = true;
      bx.className = 'yy';
      bx.innerHTML =
        '<canvas aria-hidden="true"></canvas><p role="status"></p><button type="button" aria-label="Close">×</button>';
      document.body.append(bx);
    }
    const cv = bx.querySelector('canvas'),
      c = cv.getContext('2d'),
      W = host ? bx.clientWidth : innerWidth,
      H = host ? bx.clientHeight : innerHeight,
      D = Math.min(devicePixelRatio || 1, W < 700 ? 1.6 : 1.5);
    cv.width = W * D;
    cv.height = H * D;
    const dots = (txt, size, n) => {
      const o = document.createElement('canvas'),
        k = o.getContext('2d');
      o.width = W;
      o.height = H;
      k.font = `800 ${size}px Archivo,Arial,sans-serif`;
      k.textAlign = 'center';
      k.textBaseline = 'middle';
      k.fillText(txt, W / 2, H * 0.46);
      const d = k.getImageData(0, 0, W, H).data,
        s = [];
      const g = Math.max(2, Math.round(size / 70));
      for (let y = 0; y < H; y += g)
        for (let x = 0; x < W; x += g)
          if (d[(y * W + x) * 4 + 3] > 120) s.push([x + Math.random() * g, y + Math.random() * g]);
      for (let i = s.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [s[i], s[j]] = [s[j], s[i]];
      }
      return Array.from({ length: n }, (_, i) => s[i % s.length]);
    };
    const N = W < 700 ? 1500 : 2600,
      size = Math.min(W * 0.37, H * 0.5),
      T = dots('2027', size, N);
    const cxm = W / 2,
      cym = H * 0.46;
    const P = T.map(([x, y], i) => {
      const a = Math.random() * 6.283,
        r = Math.hypot(W, H) * (0.55 + Math.random() * 0.3);
      return {
        tx: x,
        ty: y,
        a,
        r,
        sp: 1.6 + Math.random() * 2.2,
        d: Math.random() * 0.9,
        z: 0.6 + Math.random() * 1.1,
        g: ((x - cxm) / size) * 0.45 + (Math.random() - 0.5) * 0.35 > 0,
        f: Math.random() * 6.3,
        ea: Math.random() * 6.283,
        ev: 60 + Math.random() * 380,
      };
    });
    const S = [];
    let nx = 2.9;
    const boom = t => {
      const x = W * (0.12 + Math.random() * 0.76),
        y = H * (0.1 + Math.random() * 0.5),
        n = W < 700 ? 46 : 80,
        h = Math.random() < 0.5,
        v = H * (0.16 + Math.random() * 0.16);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + Math.random() * 0.1,
          q = v * (0.55 + Math.random() * 0.5);
        S.push({
          x,
          y,
          vx: Math.cos(a) * q,
          vy: Math.sin(a) * q,
          t,
          l: 1.1 + Math.random() * 0.9,
          c: Math.random() < 0.15 ? '#ffffff' : h ? '#ffc928' : '#5fb0ff',
        });
      }
    };
    const E = x => (x < 0 ? 0 : x > 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10));
    let t0 = performance.now(),
      raf,
      shown = false;
    const LEN = 10.5;
    const end = () => {
      cancelAnimationFrame(raf);
      if (host) return;
      bx.classList.add('off');
      setTimeout(() => bx.remove(), 700);
      playing = false;
      removeEventListener('keydown', esc);
    };
    const esc = e => {
      if (e.key === 'Escape') end();
    };
    if (!host) {
      addEventListener('keydown', esc);
      bx.querySelector('button').onclick = end;
    }
    const fr = now => {
      const u = (now - t0) / 1000,
        t = u - lead;
      c.setTransform(D, 0, 0, D, 0, 0);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = t < 0 ? '#040916' : 'rgba(4,9,22,.34)';
      c.fillRect(0, 0, W, H);
      if (t < 0) {
        const n = Math.ceil(-t),
          k = -t % 1 || 1,
          s = Math.min(W * 0.6, H * 0.62) * (1 + 0.22 * (1 - k));
        c.globalAlpha = Math.min(1, k * 2.2);
        const g = c.createLinearGradient(W / 2 - s / 2, cym + s / 3, W / 2 + s / 2, cym - s / 3);
        g.addColorStop(0.25, '#fff');
        g.addColorStop(0.6, '#8cc2ff');
        g.addColorStop(1, '#ffc928');
        c.fillStyle = g;
        c.font = `800 ${s}px Archivo,Arial,sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(n, W / 2, cym);
        c.lineWidth = 5;
        c.strokeStyle = '#ffc928';
        c.beginPath();
        c.arc(W / 2, cym - s * 0.03, s * 0.62, -Math.PI / 2, -Math.PI / 2 + 6.283 * k);
        c.stroke();
        c.globalAlpha = 1;
      } else {
        c.globalCompositeOperation = 'lighter';
        if (t < 0.5) {
          const g = c.createRadialGradient(W / 2, cym, 0, W / 2, cym, W * 0.8);
          g.addColorStop(0, `rgba(255,236,190,${0.9 * (1 - t * 2)})`);
          g.addColorStop(1, 'rgba(80,150,255,0)');
          c.fillStyle = g;
          c.fillRect(0, 0, W, H);
        }
        if (t > 2.6 && (host || t < 6)) {
          const g = c.createRadialGradient(W / 2, cym, 0, W / 2, cym, size * 1.5);
          const a = 0.16 * E((t - 2.6) / 0.8) * (host ? 1 : E((6.6 - t) / 1));
          g.addColorStop(0, `rgba(90,150,255,${a})`);
          g.addColorStop(1, 'rgba(20,50,140,0)');
          c.fillStyle = g;
          c.fillRect(0, 0, W, H);
        }
        const out = host ? 0 : E((t - 8) / 2.2);
        for (const col of [0, 1]) {
          c.fillStyle = col ? '#ffbf2e' : '#4aa3ff';
          c.beginPath();
          for (const p of P) {
            if (p.g != col) continue;
            const k = E((t - p.d) / 2),
              a = p.a + (1 - k) * p.sp * 2 + t * 0.15 * (1 - k),
              r = p.r * (1 - k);
            let x = p.tx * k + (cxm + Math.cos(a) * r) * (1 - k),
              y = p.ty * k + (cym + Math.sin(a) * r * 0.8) * (1 - k);
            if (k === 1) {
              x += Math.sin(t * 2.2 + p.f) * 0.9;
              y += Math.cos(t * 1.9 + p.f) * 0.9;
            }
            if (out) {
              x += Math.cos(p.ea) * p.ev * out;
              y += Math.sin(p.ea) * p.ev * out + 90 * out * out;
            }
            const s =
              p.z * (1 + 0.5 * Math.sin(t * 5 + p.f)) * (1 - out) * (W < 700 ? 0.95 : 1.25) +
              0.35 * (1 - out);
            c.moveTo(x + s, y);
            c.arc(x, y, s, 0, 6.283);
          }
          c.fill();
        }
        if (t > nx && (host || t < 8.6)) {
          boom(t);
          nx = t + (t < 9 ? 0.28 : 1.1) + Math.random() * (t < 9 ? 0.42 : 1.4);
        }
        for (let i = S.length - 1; i >= 0; i--) {
          const s = S[i],
            q = (t - s.t) / s.l;
          if (q >= 1) {
            S.splice(i, 1);
            continue;
          }
          const e = 1 - Math.pow(1 - q, 2.4);
          c.globalAlpha = (1 - q) * (q > 0.6 ? 0.5 + 0.5 * Math.random() : 1);
          c.fillStyle = s.c;
          c.beginPath();
          c.arc(s.x + s.vx * e, s.y + s.vy * e + H * 0.09 * q * q, 1.9 * (1 - q * 0.6), 0, 6.283);
          c.fill();
        }
        c.globalAlpha = 1;
        if (t > 2.4 && !shown) {
          shown = true;
          const p = bx.querySelector('p');
          if (!host) p.textContent = HNY[document.documentElement.lang] || HNY.en;
          p.classList.add('on');
        }
        if (host) {
          raf = requestAnimationFrame(fr);
          return;
        }
        if (t > 8.4) bx.querySelector('p').className = '';
        if (t > LEN) {
          end();
          return;
        }
      }
      raf = requestAnimationFrame(fr);
    };
    const go = () => {
      t0 = performance.now();
      if (host && rm.matches) {
        t0 -= 5e3;
        fr(performance.now());
        cancelAnimationFrame(raf);
        return;
      }
      raf = requestAnimationFrame(fr);
    };
    go();
    return end;
  };
  const tick = () => {
    const l = END - Date.now();
    if (l <= 0) {
      if (!done) {
        done = true;
        over();
        if (!mem() && Date.now() < END + 31 * 864e5) {
          mem(1);
          play(0);
        }
      }
      return;
    }
    const s = Math.ceil(l / 1000);
    [(s / 86400) | 0, ((s / 3600) | 0) % 24, ((s / 60) | 0) % 60, s % 60].forEach((v, i) => {
      const x = i ? String(v).padStart(2, '0') : String(v);
      if (b[i].textContent !== x) b[i].textContent = x;
    });
    if (l <= 10000 && !playing && !mem()) {
      mem(1);
      play(l / 1000);
    }
    setTimeout(tick, Math.min(1000, (l % 1000) + 15));
  };
  tick();
  // The 2027 screen further down starts by itself when it scrolls into view, and starts again the next time.
  const y7 = document.getElementById('y7');
  let stop = null,
    w0 = 0;
  const off = () => {
    if (stop) {
      stop();
      stop = null;
      y7.querySelector('p').classList.remove('on');
    }
  };
  const on = () => {
    off();
    w0 = y7.clientWidth;
    const c = y7.querySelector('canvas');
    c.getContext('2d').clearRect(0, 0, c.width, c.height);
    stop = play(0, y7);
  };
  new IntersectionObserver(
    es => {
      const e = es[es.length - 1];
      if (e.intersectionRatio >= 0.45) {
        if (!stop) on();
      } else if (e.intersectionRatio < 0.03) off();
    },
    { threshold: [0, 0.03, 0.45] },
  ).observe(y7);
  addEventListener('resize', () => {
    if (stop && Math.abs(y7.clientWidth - w0) > 2) on();
  });
  rm.addEventListener('change', () => {
    if (stop) on();
  });
}
