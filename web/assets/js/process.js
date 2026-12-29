{
  // Process diagram: each step lights up in turn; choosing one stops the tour.
  const b = [...document.querySelectorAll('#ps button')],
    g = [...document.querySelectorAll('#proc [data-s]')];
  let n = -1,
    tour = !matchMedia('(prefers-reduced-motion:reduce)').matches,
    seen = false;
  const go = i => {
    n = i;
    b.forEach((e, k) => e.setAttribute('aria-pressed', k === i));
    g.forEach(e => e.classList.toggle('on', +e.dataset.s === i));
  };
  b.forEach(
    (e, i) =>
      (e.onclick = () => {
        tour = false;
        go(i);
      }),
  );
  go(0);
  const eye = new IntersectionObserver(e => (seen = e[0].isIntersecting));
  eye.observe(document.getElementById('proc'));
  setInterval(() => {
    if (tour && seen && !document.hidden) go((n + 1) % b.length);
  }, 2800);
}
