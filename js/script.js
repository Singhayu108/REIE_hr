/* REIS HR — interactions */
(function () {
  'use strict';

  // Year
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Sticky header + progress bar
  const header = document.getElementById('siteHeader');
  const progress = document.getElementById('headerProgress');
  const toTop = document.getElementById('toTop');
  const onScroll = () => {
    const s = window.scrollY;
    if (header) header.classList.toggle('scrolled', s > 8);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (s / h) * 100 : 0) + '%';
    }
    if (toTop) toTop.classList.toggle('show', s > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Mobile drawer
  const toggle = document.getElementById('navToggle');
  const drawer = document.getElementById('mobileDrawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
      drawer.setAttribute('aria-hidden', !open);
    });
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      drawer.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Counter animations
  const counters = document.querySelectorAll('.num[data-count]');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count, 10);
      const dur = 1600; const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.floor(eased * target).toLocaleString();
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString() + (el.nextElementSibling && /^\+/.test(el.nextElementSibling.textContent) ? '' : '');
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(c => cio.observe(c));

  // Magnetic + 3D tilt
  const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!mqMotion) {
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const yy = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${yy * 0.25}px)`;
      });
      btn.addEventListener('mouseleave', () => btn.style.transform = '');
    });
    document.querySelectorAll('.tilt').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const yy = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-yy * 5}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => card.style.transform = '');
    });
  }

  // Ripple
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const r = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(r.width, r.height);
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - r.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - r.top - size / 2) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });

  // Team bio modal
  const modal = document.getElementById('bioModal');
  if (modal) {
    const mName = document.getElementById('modalName');
    const mRole = document.getElementById('modalRole');
    const mDesc = document.getElementById('modalDesc');
    const mIni = document.getElementById('modalInitials');
    const mLinkedin = document.getElementById('modalLinkedin');
const mEmail = document.getElementById('modalEmail');

const open = (card) => {
mName.textContent = card.dataset.name;
mRole.textContent = card.dataset.role;
mDesc.textContent = card.dataset.desc;

mIni.textContent = card.dataset.name
.split(' ')
.map(word => word[0])
.join('');

mLinkedin.href = card.dataset.linkedin || '#';
mEmail.href = `mailto:${card.dataset.email || ''}`;

modal.classList.add('open');
modal.setAttribute('aria-hidden', 'false');
};

    const close = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); };
    document.querySelectorAll('.team-card').forEach(card => card.addEventListener('click', () => open(card)));
    modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  // Contact form
  const form = document.getElementById('contactForm');
  if (form) {
    const note = document.getElementById('formNote');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const required = ['name', 'company', 'email', 'message'];
      const missing = required.filter(k => !String(data.get(k) || '').trim());
      if (missing.length) {
        note.textContent = 'Please fill in your name, company, work email and message.';
        note.classList.add('error');
        return;
      }
      const email = String(data.get('email'));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        note.textContent = 'Please enter a valid work email address.';
        note.classList.add('error');
        return;
      }
      note.classList.remove('error');
      note.textContent = 'Thank you. A REIS HR partner will respond within one business day.';
      form.reset();
    });
  }
})();
