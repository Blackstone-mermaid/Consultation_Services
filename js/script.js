/* Tilvane Studio: vanilla JavaScript, no dependencies */
(() => {
  'use strict';

  /* ---------- SETTINGS (edit these) ---------- */
  const CONFIG = {
    tallyUrl: 'https://tally.so/embed/o9o1oV?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1'
  };

  const PROJECTS = {
    quiet: { title: 'Operations Reset', tag: 'Operations · Case study', image: 'quiet', text: 'A regional services firm was drowning in admin work. We mapped every recurring process, cut handoffs and automation candidates, and took internal admin time down by a third within two quarters.', materials: 'Outcome: ~33% less internal admin time; documented SOPs; weekly ops review rhythm.' },
    work: { title: 'Growth Planning', tag: 'Strategy · Case study', image: 'work', text: 'A founder-led business wanted a plan that would survive contact with reality. We rebuilt the model on unit economics and cohort data, stress-tested three scenarios, and left the team a plan they could run without us.', materials: 'Deliverables: 5-year strategic plan, pricing model, quarterly milestones.' },
    urban: { title: 'Organisation Design', tag: 'Organisation · Case study', image: 'urban', text: 'Decisions at a 40-person company all ended at the founder. We re-cut roles and reporting lines, defined decision rights, and trained team leads — without adding a single management layer.', materials: 'Outcome: decision cycle halved; founder hours on operations down 60%.' }
  };

  /* ---------- DEMO FALLBACK: used only when no Tally form is connected.
     Submissions are kept in sessionStorage and vanish when the tab closes.
     Replace CONFIG.tallyUrl with a real form to actually receive inquiries. */
  const DEFAULTS = { inquiries: [] };
  const KEY = 'tilvane-demo';
  const db = (() => {
    const fresh = JSON.parse(JSON.stringify(DEFAULTS));
    try { return Object.assign(fresh, JSON.parse(sessionStorage.getItem(KEY))); }
    catch { return fresh; }
  })();
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(db)); } catch { /* storage blocked: memory only */ } };

  /* ---------- Helpers ---------- */
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wait = ms => new Promise(done => setTimeout(done, ms));

  let toastTimer;
  function toast(message) {
    const el = $('.toast');
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 3500);
  }

  /* ---------- Page transitions ---------- */
  const veil = $('.veil');
  function goTo(url) {
    if (calm) { location.href = url; return; }
    veil.classList.add('is-leaving');
    setTimeout(() => { location.href = url; }, 550);
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!/^index\.html/.test(link.getAttribute('href'))) return;
    e.preventDefault();
    goTo(link.href);
  });
  // Back button can restore a page with the veil still down
  addEventListener('pageshow', e => { if (e.persisted) veil.classList.remove('is-leaving'); });

  const accountLink = $('[data-account]');
  const year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  const header = $('.header'), menuBtn = $('.menu-btn'), nav = $('.nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    $('.menu-label').textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    $$('main, footer').forEach(el => { el.inert = open; });
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });
    matchMedia('(min-width: 1001px)').addEventListener('change', () => setMenu(false));
  }

  /* ---------- Scroll: progress bar, hiding header, parallax, active link ---------- */
  if (header) {
    const bar = $('.progress'), heroImg = $('.hero-media img');
    const links = $$('.nav ul a[href^="#"]');
    let last = 0, ticking = false;
    const update = () => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      header.classList.toggle('is-hidden', y > last && y > 300 && !nav.classList.contains('is-open'));
      if (!calm && y < innerHeight * 1.5) heroImg.style.setProperty('--shift', `${Math.max(-y * .08, -heroImg.parentElement.offsetHeight * .11)}px`);
      let current = 'home';
      $$('main > section').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) current = s.id; });
      links.forEach(a => a.hash === '#' + current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      last = y; ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('is-in'));

  /* ---------- Services accordion ---------- */
  $$('.service button').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.service'), open = !item.classList.contains('is-open');
    $$('.service').forEach(s => { s.classList.remove('is-open'); $('button', s).setAttribute('aria-expanded', 'false'); });
    item.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open);
  }));

  /* ---------- Microinteractions: magnetic buttons and "View" cursor ---------- */
  if (finePointer && !calm) {
    $$('.btn').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', `${(e.clientX - r.left - r.width / 2) * .1}px`);
        btn.style.setProperty('--my', `${(e.clientY - r.top - r.height / 2) * .2}px`);
      });
      btn.addEventListener('pointerleave', () => { btn.style.removeProperty('--mx'); btn.style.removeProperty('--my'); });
    });
    const cursor = $('.cursor');
    if (cursor) $$('.frame').forEach(frame => {
      frame.addEventListener('pointermove', e => { cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; cursor.classList.add('is-on'); });
      frame.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
      frame.addEventListener('click', () => cursor.classList.remove('is-on'));
    });
  }

  /* ---------- Project dialog ---------- */
  const modal = $('.modal');
  if (modal) {
    $$('[data-project]').forEach(btn => btn.addEventListener('click', () => {
      const p = PROJECTS[btn.dataset.project];
      const img = $('img', modal);
      img.src = `assets/images/${p.image}.jpg`;
      img.alt = $('img', btn).alt;
      $('.tag', modal).textContent = p.tag;
      $('h2', modal).textContent = p.title;
      $('.modal-text', modal).textContent = p.text;
      $('.modal-materials', modal).textContent = p.materials;
      modal.showModal();
    }));
    $('.modal-close', modal).addEventListener('click', () => modal.close());
    $('[data-close]', modal).addEventListener('click', () => modal.close());
    modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  }

  $$('[data-demo]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    toast(`${a.dataset.demo} is a demo link. Add your real profile address.`);
  }));

  /* ---------- Validation (shared by all forms) ---------- */
  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  function problem(input) {
    const v = input.value.trim();
    const label = input.labels[0].textContent.replace(/ \(.*\)/, '').toLowerCase();
    if (input.validity.badInput) return 'Enter a complete date.';
    if (!v) return input.required ? `Please ${input.tagName === 'SELECT' || input.type === 'date' ? 'choose a' : 'enter your'} ${label}.` : '';
    if (input.name === 'name' && v.length < 2) return 'Enter at least 2 characters.';
    if (input.type === 'email' && !validEmail(v)) return 'Enter an email like name@example.com.';
    if (input.type === 'tel' && !(/^[+\d\s()-]+$/.test(v) && v.replace(/\D/g, '').length >= 7 && v.replace(/\D/g, '').length <= 15)) return 'Enter a phone number with 7 to 15 digits.';
    if (input.type === 'date' && v < today()) return 'Choose today or a later date.';
    if (input.name === 'message' && v.length < 20) return 'Please write at least 20 characters.';
    if (input.id === 'up-password' && !(input.value.length >= 8 && /\d/.test(input.value) && /[a-z]/i.test(input.value))) return 'Use 8 or more characters with letters and a number.';
    return '';
  }

  function check(input) {
    const message = problem(input), field = input.closest('.field'), error = $('.error', field);
    field.classList.toggle('is-invalid', !!message);
    field.classList.toggle('is-valid', !message && !!input.value.trim());
    input.setAttribute('aria-invalid', !!message);
    input.setAttribute('aria-describedby', error.id);
    error.textContent = message;
    return !message;
  }

  function setupForm(form, onValid) {
    const inputs = $$('input, select, textarea', form);
    const status = $('.status', form), button = $('[type="submit"]', form);
    inputs.forEach(input => {
      input.addEventListener('blur', () => { if (input.value) check(input); });
      input.addEventListener('input', () => {
        status.textContent = '';
        if (input.closest('.field').classList.contains('is-invalid')) check(input);
      });
    });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      status.textContent = '';
      const bad = inputs.filter(i => !check(i));
      if (bad.length) { bad[0].focus(); return; }
      button.classList.add('is-loading');
      button.disabled = true;
      await wait(600);                       // short pause so the loading state is visible
      status.textContent = onValid(Object.fromEntries(new FormData(form)), form) || '';
      button.classList.remove('is-loading');
      button.disabled = false;
    });
  }

  function resetForm(form) {
    form.reset();
    $$('.field', form).forEach(f => f.classList.remove('is-valid', 'is-invalid'));
  }

  /* ---------- Booking form ---------- */
  const booking = $('#booking-form');
  if (booking) {
    if (CONFIG.tallyUrl) {
      const frame = document.createElement('iframe');
      frame.src = CONFIG.tallyUrl;
      frame.title = 'Consultation booking form';
      frame.loading = 'lazy';
      $('#tally-slot').append(frame);
      $('#tally-slot').hidden = false;
      booking.hidden = true;
      $('#demo-notice').hidden = true;
    }
    $('#date').min = today();
    const count = $('.count');
    $('#message').addEventListener('input', e => { count.textContent = `${e.target.value.length} / 800`; });

    setupForm(booking, data => {
      db.inquiries.push(data);
      save();
      resetForm(booking);
      count.textContent = '0 / 800';
      return 'Demo check passed. Your inquiry was NOT sent to anyone. A test copy is saved in this browser tab.';
    });
  }

  /* ---------- Client intake form ---------- */
})();
