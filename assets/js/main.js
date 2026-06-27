const body = document.body;
const menuToggle = document.querySelector('[data-menu-toggle]');
const mobilePanel = document.querySelector('[data-mobile-panel]');
const scrollLinks = document.querySelectorAll('[data-scroll-to]');
const railButtons = document.querySelectorAll('[data-rail-target]');
const sections = Array.from(document.querySelectorAll('[data-section]'));

const setMenuOpen = (isOpen) => {
  body.classList.toggle('nav-open', isOpen);

  if (menuToggle) {
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }
};

const closeMenu = () => setMenuOpen(false);

if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    setMenuOpen(!body.classList.contains('nav-open'));
  });
}

scrollLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href') || link.dataset.scrollTo;
    if (!targetId || !targetId.startsWith('#')) return;

    const target = document.querySelector(targetId);
    if (!target) return;

    event.preventDefault();
    closeMenu();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

const setActive = (id) => {
  railButtons.forEach((button) => {
    button.classList.toggle('is-active', button.dataset.railTarget === id);
  });

  document.querySelectorAll('[data-nav-target]').forEach((link) => {
    link.classList.toggle('is-active', link.dataset.navTarget === id);
  });
};

if (sections.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      if (id) setActive(id);
    });
  }, {
    rootMargin: '-30% 0px -45% 0px',
    threshold: [0.2, 0.45, 0.7]
  });

  sections.forEach((section) => observer.observe(section));
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

window.addEventListener('click', (event) => {
  if (!body.classList.contains('nav-open')) return;
  const nav = document.querySelector('.site-header');
  if (nav && nav.contains(event.target)) return;
  closeMenu();
});

const copyButtons = document.querySelectorAll('[data-copy-email]');

const copyText = async (value) => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);
  textarea.select();

  const copied = document.execCommand('copy');
  textarea.remove();

  if (!copied) {
    throw new Error('Copy command failed');
  }
};

copyButtons.forEach((button) => {
  const email = button.dataset.copyEmail;
  const label = button.querySelector('[data-copy-label]');
  const statusId = button.getAttribute('aria-describedby');
  const status = statusId ? document.getElementById(statusId) : null;
  const originalLabel = label?.textContent || 'Copy email address';
  let resetTimer;

  button.addEventListener('click', async () => {
    if (!email) return;

    window.clearTimeout(resetTimer);

    try {
      await copyText(email);
      button.classList.add('is-copied');
      if (label) label.textContent = 'Copied';
      if (status) status.textContent = 'Email address copied to your clipboard.';
    } catch {
      button.classList.remove('is-copied');
      if (label) label.textContent = 'Copy unavailable';
      if (status) status.textContent = `Copy failed. You can email ${email} directly.`;
    }

    resetTimer = window.setTimeout(() => {
      button.classList.remove('is-copied');
      if (label) label.textContent = originalLabel;
      if (status) status.textContent = '';
    }, 2400);
  });
});
