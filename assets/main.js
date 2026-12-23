(() => {
  'use strict';
  const nav = document.getElementById('nav');
  const menu = document.querySelector('.menu-toggle');
  if (nav && menu) {
    const close = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
    menu.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }
  const buttons = Array.from(document.querySelectorAll('[data-panel]'));
  const figures = Array.from(document.querySelectorAll('[data-content]'));
  const select = name => {
    buttons.forEach(b => {
      const active = b.dataset.panel === name;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    figures.forEach(f => {
      const active = f.dataset.content === name;
      f.hidden = !active;
      f.classList.toggle('shown', active);
    });
  };
  if (buttons.length && figures.length) {
    buttons.forEach(b => b.addEventListener('click', () => select(b.dataset.panel)));
    select(buttons[0].dataset.panel);
  }
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px 30px 0px' });
    document.documentElement.classList.add('js');
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
})();
