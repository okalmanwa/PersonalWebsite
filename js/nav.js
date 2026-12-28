(() => {
  const nav = document.getElementById('site-nav');
  const burger = document.getElementById('nav-burger');
  const menu = document.getElementById('nav-menu');
  if (!nav || !burger || !menu) return;

  const measureMenu = () => menu.style.setProperty('--menu-h', `${menu.scrollHeight}px`);

  const setOpen = (open) => {
    if (open) measureMenu();
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  burger.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  menu.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link || !nav.classList.contains('open')) return;

    // closing pulls the page up by the menu's height, so aim same-page jumps
    // at where the section will be once the menu is gone
    const samePage = link.pathname === window.location.pathname;
    const target = samePage && link.hash && document.getElementById(link.hash.slice(1));
    if (target && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
      e.preventDefault();
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const top =
        target.getBoundingClientRect().top + window.scrollY - menu.offsetHeight - margin;
      if (window.location.hash !== link.hash) history.pushState(null, '', link.hash);
      window.scrollTo({ top });
    }
    setOpen(false);
  });
  window.addEventListener('resize', () => {
    if (nav.classList.contains('open')) measureMenu();
  }, { passive: true });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  // reading progress hairline
  const progress = document.createElement('span');
  progress.className = 'nav-progress';
  progress.setAttribute('aria-hidden', 'true');
  nav.appendChild(progress);
  let ticking = false;
  const setProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(setProgress);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', setProgress, { passive: true });
  setProgress();

  const path = window.location.pathname;
  const onHome = path === '/' || path === '/index.html';
  if (!onHome) return;

  const sectionHrefs = ['/', '/#research', '/#teaching'];
  const anchors = new Map(
    sectionHrefs
      .map((href) => {
        const a = menu.querySelector(`a[href="${href}"]`);
        return a ? [href, a] : null;
      })
      .filter(Boolean)
  );

  const setSectionActive = (href) => {
    anchors.forEach((a, h) => {
      if (href === h) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  };

  const updateSectionNav = () => {
    const offset = nav.offsetHeight + 32;
    const research = document.getElementById('research');
    const teaching = document.getElementById('teaching');
    const researchTop = research?.getBoundingClientRect().top ?? Infinity;
    const teachingTop = teaching?.getBoundingClientRect().top ?? Infinity;

    if (teachingTop <= offset) setSectionActive('/#teaching');
    else if (researchTop <= offset) setSectionActive('/#research');
    else setSectionActive('/');
  };

  updateSectionNav();
  window.addEventListener('scroll', updateSectionNav, { passive: true });
  window.addEventListener('resize', updateSectionNav, { passive: true });
})();
