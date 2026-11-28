/* Disclosures are an enhancement: all links remain usable if JavaScript is off. */
(() => {
  const phone = matchMedia('(max-width: 767px)');
  for (const header of document.querySelectorAll('[data-responsive-header]')) {
    const button = header.querySelector('[data-responsive-toggle]');
    const links = document.getElementById(button.getAttribute('aria-controls'));
    const close = (focus = false) => {
      if (button.getAttribute('aria-expanded') !== 'true') return;
      button.setAttribute('aria-expanded', 'false');
      if (focus) button.focus({ preventScroll: true });
    };
    header.dataset.menuReady = '';
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-expanded') === 'true') close();
      else {
        button.setAttribute('aria-expanded', 'true');
        links.querySelector('a')?.focus({ preventScroll: true });
      }
    });
    links.addEventListener('click', event => {
      if (event.target.closest('a')) close();
    });
    document.addEventListener('click', event => {
      if (!header.contains(event.target)) close();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && phone.matches && header.contains(document.activeElement) && button.getAttribute('aria-expanded') === 'true') {
        event.preventDefault();
        close(true);
      };
    });
    phone.addEventListener('change', event => {
      if (!event.matches) close();
    });
    window.addEventListener('hashchange', () => close());
  }
  const footer = document.querySelector('body:has(.research-notebook) > .portfolio-footer');
  if (footer) {
    const page = document.documentElement;
    const measureFooter = () => page.style.setProperty('--chapter-footer-height', `${footer.getBoundingClientRect().height}px`);
    measureFooter();
    if ('ResizeObserver' in window) new ResizeObserver(measureFooter).observe(footer);
    // Let fonts and responsive disclosures settle before picking a snap point.
    (document.fonts?.ready ?? Promise.resolve()).then(() => requestAnimationFrame(() => {
      page.dataset.chapterReady = '';
    }));

    // Native snap allows a gesture to overshoot into a long section. Finish
    // that transition at the heading, while keeping scrolling within it free.
    const chapters = [...document.querySelectorAll('main > section, main > .projects-chapter')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let settledY = window.scrollY;
    let entry = null;
    let idle;
    const clearEntry = () => { entry = null; clearTimeout(idle); };
    function rememberEntry(event) {
      if (!page.hasAttribute('data-chapter-ready') || motion.matches ||
          event.target.closest?.('dialog[open]') ||
          (event.type === 'wheel' && (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))) ||
          (event.type === 'touchmove' && event.touches.length !== 1)) return;
      entry ??= {
        y: settledY,
        next: chapters.find((chapter, i) => i > 0 && chapter.getBoundingClientRect().top + window.scrollY > settledY + 2)
      };
      clearTimeout(idle);
      // An input at the page edge may not produce a scrollend event.
      idle = setTimeout(() => { if (entry && window.scrollY === entry.y) clearEntry(); }, 350);
    }
    addEventListener('wheel', rememberEntry, {passive: true});
    addEventListener('touchmove', rememberEntry, {passive: true});
    addEventListener('hashchange', clearEntry);
    addEventListener('pointerdown', clearEntry, {passive: true});
    document.addEventListener('scrollend', () => {
      const start = entry;
      settledY = window.scrollY;
      clearEntry();
      if (!start?.next || motion.matches || window.scrollY <= start.y) return;
      if (start.next.getBoundingClientRect().top < -2) start.next.scrollIntoView({block:'start', behavior:'smooth'});
    });
  }
})();
