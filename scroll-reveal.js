/* Iska Design – subtelne animacje podczas przewijania */
(() => {
  'use strict';

  const initScrollReveal = () => {
    const groups = [
      { selector: '#about h2, #about p', stagger: false },
      { selector: '#services .section-title, #portfolio .section-title, #programs .section-title, #contact .contact-title', stagger: false },
      { selector: '#services .service-card', stagger: true },
      { selector: '#portfolio .portfolio-card', stagger: true },
      { selector: '#programs .program-icon', stagger: true },
      { selector: '#contact .contact-card', stagger: false }
    ];

    const elements = [];

    groups.forEach((group) => {
      const matches = document.querySelectorAll(group.selector);
      matches.forEach((element, index) => {
        element.classList.add('reveal-on-scroll');
        const delay = group.stagger ? (index % 3) * 100 : 0;
        element.style.setProperty('--reveal-delay', delay + 'ms');
        elements.push(element);
      });
    });

    const reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -35px 0px'
    });

    elements.forEach((element) => observer.observe(element));
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollReveal, { once: true });
  } else {
    initScrollReveal();
  }
})();
