(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sticky nav state
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 10);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Demo-only social links: stay on page
  $$('[data-demo-link]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }));

  // Scroll reveal
  const io = new IntersectionObserver((entries, o) => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); o.unobserve(en.target); }
  }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));

  // Animated stats
  const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : String(n);
  const countObs = new IntersectionObserver((entries, o) => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = fmt(end) + suf; return o.unobserve(el); }
    const t0 = performance.now(), dur = 1600;
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(end * eased)) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick); o.unobserve(el);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => countObs.observe(el));

  // FAQ accordion
  $$('.faq button').forEach(btn => btn.addEventListener('click', () => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    const open = btn.getAttribute('aria-expanded') === 'true';
    $$('.faq button').forEach(b => { b.setAttribute('aria-expanded', 'false'); document.getElementById(b.getAttribute('aria-controls')).hidden = true; });
    if (!open) { btn.setAttribute('aria-expanded', 'true'); panel.hidden = false; }
  }));

  // Demo forms (trial + newsletter): validation only, nothing is sent or stored
  $$('form[data-demo]').forEach(form => {
    const input = $('input', form), msg = $('.msg', form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
      input.setAttribute('aria-invalid', !ok);
      msg.className = 'msg ' + (ok ? 'ok' : 'err');
      msg.textContent = ok ? 'Demo only: no account was created and your email was not saved.' : 'Enter a valid email address, like name@company.com.';
      if (ok) form.reset(); else input.focus();
    });
  });
})();
