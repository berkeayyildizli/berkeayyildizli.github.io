/* Everything outside the landing scene: header state, current section, line drawings. */
(() => {
  const root = document.documentElement;
  const wrap = document.querySelector('.wrap');
  const stage = document.querySelector('.stage');

  const links = [...document.querySelectorAll('.top nav a')];
  const targets = links.map(a => document.querySelector(a.hash));
  const main = document.querySelector('main');

  function onScroll() {
    const mainTop = main.getBoundingClientRect().top;
    root.classList.toggle('past', mainTop < 74);
    /* While the about screen slides away, the header would sit on its text. */
    root.classList.toggle('between', mainTop >= 74 && mainTop < stage.clientHeight - 24);

    let current = -1;
    targets.forEach((t, i) => {
      if (t.getBoundingClientRect().top < innerHeight * 0.4) current = i;
    });
    if (scrollY + innerHeight > root.scrollHeight - 8) current = targets.length - 1;
    links.forEach((a, i) => {
      if (i === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* The work timeline: the line follows the reader, and each stop opens when the line gets there. */
  const line = document.querySelector('.timeline');
  const stops = [...line.querySelectorAll('.stop')];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let drawn = 0;
  function drawLine() {
    const box = line.getBoundingClientRect();
    const len = box.height - 16;
    const reach = still ? len : Math.max(0, Math.min(len, innerHeight * 0.66 - box.top - 16));
    drawn = Math.max(drawn, reach / len); /* it never undraws */
    line.style.setProperty('--len', len + 'px');
    line.style.setProperty('--drawn', drawn.toFixed(4));
    for (const s of stops) {
      if (!s.classList.contains('on') && s.offsetTop <= drawn * len + 4 && drawn > 0) {
        s.classList.add('on');
        s.querySelector('.ink').classList.add('drawn');
      }
    }
  }
  addEventListener('scroll', drawLine, { passive: true });
  addEventListener('resize', drawLine);
  addEventListener('langchange', drawLine);
  drawLine();

  const drawings = document.querySelectorAll('.ink:not(.stop .ink)');
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('drawn');
        seen.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    drawings.forEach(d => seen.observe(d));
  } else {
    drawings.forEach(d => d.classList.add('drawn'));
  }

  /* The about text sits on the second screen of the landing: bring it there when it gets focus. */
  document.querySelector('.about').addEventListener('focusin', () => {
    if (scrollY < innerHeight * 0.8 || scrollY > innerHeight * 1.2) {
      wrap.querySelector('#about').scrollIntoView();
    }
  });
})();
