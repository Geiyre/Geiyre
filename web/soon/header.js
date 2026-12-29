{
  const f = () => document.documentElement.classList.toggle('sc', scrollY > innerHeight * 0.12);
  addEventListener('scroll', f, { passive: true });
  f();
}
