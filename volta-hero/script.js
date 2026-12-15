(() => {
  const navbar = document.getElementById('navbar');
  const hero = document.getElementById('hero');
  const video = document.getElementById('hero-video');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let heroInView = true;

  const tryPlay = () => {
    if (!video || reducedMotionQuery.matches) return;
    if (document.hidden || !heroInView) return;
    video.muted = true;
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  };

  const pauseVideo = () => {
    if (!video || video.paused) return;
    video.pause();
  };

  const applyMotionPreference = () => {
    if (!video) return;
    if (reducedMotionQuery.matches) {
      video.removeAttribute('autoplay');
      video.pause();
      try {
        video.currentTime = 0;
      } catch (_) {}
    } else {
      tryPlay();
    }
  };

  // Sticky glass navbar state on scroll
  const onScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu toggle
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.hidden = isOpen;
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
      });
    });
  }

  // Pause video when tab is hidden
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseVideo();
    else tryPlay();
  });

  // Pause video when hero scrolls off-screen
  if (hero && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        heroInView = entries[0].isIntersecting;
        if (heroInView) tryPlay();
        else pauseVideo();
      },
      { threshold: 0.05 }
    );
    observer.observe(hero);
  }

  // React to live reduced-motion setting changes
  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', applyMotionPreference);
  }

  // Ensure video plays on load (or stays on frame 0 for reduced motion)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyMotionPreference);
  } else {
    applyMotionPreference();
  }
})();
