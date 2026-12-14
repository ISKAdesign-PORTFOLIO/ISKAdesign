/* Iska Design – karuzela 3D i niezawodny podgląd projektów */
(() => {
  'use strict';
  const carousel = document.getElementById('portfolioCarousel');
  if (!carousel) return;
  const oldInner = carousel.querySelector('.carousel-inner');
  if (!oldInner) return;

  const cards = Array.from(oldInner.querySelectorAll('.row > .col-md-4'))
    .filter((column) => column.querySelector('.portfolio-card'));
  if (!cards.length) return;

  const stage = document.createElement('div');
  stage.className = 'portfolio-3d-stage';
  stage.setAttribute('aria-label', 'Galeria projektów portfolio');
  cards.forEach((column, index) => {
    column.classList.add('portfolio-3d-item');
    column.dataset.index = String(index);
    column.dataset.position = 'hidden';
    stage.appendChild(column);
  });
  oldInner.replaceWith(stage);
  carousel.classList.remove('carousel', 'slide');
  carousel.removeAttribute('data-bs-ride');

  const previousButton = carousel.querySelector('.carousel-control-prev');
  const nextButton = carousel.querySelector('.carousel-control-next');
  if (previousButton) {
    previousButton.removeAttribute('data-bs-target');
    previousButton.removeAttribute('data-bs-slide');
    previousButton.setAttribute('aria-label', 'Poprzedni projekt');
  }
  if (nextButton) {
    nextButton.removeAttribute('data-bs-target');
    nextButton.removeAttribute('data-bs-slide');
    nextButton.setAttribute('aria-label', 'Następny projekt');
  }

  let activeIndex = 0;
  const total = cards.length;
  const positionNames = { 0: 'center', '-1': 'left', 1: 'right', '-2': 'far-left', 2: 'far-right' };

  function updateCarousel() {
    cards.forEach((column, index) => {
      let delta = index - activeIndex;
      if (delta > total / 2) delta -= total;
      if (delta < -total / 2) delta += total;
      const position = positionNames[delta] || 'hidden';
      column.dataset.position = position;
      column.setAttribute('aria-hidden', position === 'hidden' ? 'true' : 'false');
      column.inert = position === 'hidden';
      const video = column.querySelector('video');
      if (video) {
        if (position === 'hidden' || position === 'far-left' || position === 'far-right') video.pause();
        else {
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
        }
      }
    });
  }
  function goTo(index) {
    activeIndex = (index + total) % total;
    updateCarousel();
  }
  if (previousButton) previousButton.addEventListener('click', () => goTo(activeIndex - 1));
  if (nextButton) nextButton.addEventListener('click', () => goTo(activeIndex + 1));

  const hasHoverPointer = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hasHoverPointer) {
    cards.forEach((item) => {
      item.addEventListener('pointerenter', () => item.classList.add('is-hover-active'));
      item.addEventListener('pointerleave', () => item.classList.remove('is-hover-active'));
      item.addEventListener('focusin', () => item.classList.add('is-hover-active'));
      item.addEventListener('focusout', (event) => {
        if (!item.contains(event.relatedTarget)) item.classList.remove('is-hover-active');
      });
    });
    stage.addEventListener('pointerleave', () => cards.forEach((item) => item.classList.remove('is-hover-active')));
  }

  const modal = document.getElementById('portfolioModal');
  if (modal && modal.parentElement !== document.body) document.body.appendChild(modal);

  const modalImage = document.getElementById('modalImage');
  const modalVideo = document.getElementById('modalVideo');
  const modalVideoSource = document.getElementById('modalVideoSource');
  const closeButton = modal ? modal.querySelector('.modal-close') : null;
  let lastPreviewTrigger = null;

  function hidePreviewMedia() {
    if (modalImage) {
      modalImage.removeAttribute('src');
      modalImage.style.setProperty('display', 'none', 'important');
    }
    if (modalVideo) {
      modalVideo.pause();
      modalVideo.currentTime = 0;
      modalVideo.style.setProperty('display', 'none', 'important');
    }
    if (modalVideoSource) modalVideoSource.removeAttribute('src');
  }

  window.openPortfolioPreview = function (button) {
    if (!modal || !button) return false;
    const source = button.dataset.src;
    const type = button.dataset.type;
    if (!source || (type !== 'image' && type !== 'video')) return false;

    lastPreviewTrigger = button;
    hidePreviewMedia();

    if (type === 'image' && modalImage) {
      const card = button.closest('.portfolio-card');
      const thumbnail = card ? card.querySelector('img') : null;
      modalImage.src = source;
      modalImage.alt = thumbnail ? thumbnail.alt : 'Podgląd projektu portfolio';
      modalImage.classList.remove('d-none');
      modalImage.style.setProperty('display', 'block', 'important');
    } else if (type === 'video' && modalVideo && modalVideoSource) {
      modalVideoSource.src = source;
      modalVideo.load();
      modalVideo.classList.remove('d-none');
      modalVideo.style.setProperty('display', 'block', 'important');
    } else {
      return false;
    }

    modal.classList.add('show', 'portfolio-preview-open');
    modal.setAttribute('aria-hidden', 'false');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.style.setProperty('display', 'block', 'important');
    modal.style.setProperty('position', 'fixed', 'important');
    modal.style.setProperty('inset', '0', 'important');
    modal.style.setProperty('width', '100vw', 'important');
    modal.style.setProperty('height', '100vh', 'important');
    modal.style.setProperty('height', '100dvh', 'important');
    modal.style.setProperty('z-index', '99999', 'important');
    modal.style.setProperty('opacity', '1', 'important');
    modal.style.setProperty('visibility', 'visible', 'important');
    modal.style.setProperty('background', '#050407', 'important');
    modal.style.setProperty('overflow', 'hidden', 'important');

    const dialog = modal.querySelector('.modal-dialog');
    if (dialog) {
      dialog.style.setProperty('display', 'flex', 'important');
      dialog.style.setProperty('align-items', 'center', 'important');
      dialog.style.setProperty('justify-content', 'center', 'important');
      dialog.style.setProperty('width', '100vw', 'important');
      dialog.style.setProperty('max-width', 'none', 'important');
      dialog.style.setProperty('height', '100%', 'important');
      dialog.style.setProperty('margin', '0', 'important');
      dialog.style.setProperty('transform', 'none', 'important');
    }

    const content = modal.querySelector('.modal-content');
    if (content) {
      content.style.setProperty('display', 'flex', 'important');
      content.style.setProperty('align-items', 'center', 'important');
      content.style.setProperty('justify-content', 'center', 'important');
      content.style.setProperty('width', '100%', 'important');
      content.style.setProperty('height', '100%', 'important');
      content.style.setProperty('background', '#050407', 'important');
      content.style.setProperty('border', '0', 'important');
      content.style.setProperty('border-radius', '0', 'important');
    }

    const body = modal.querySelector('.modal-body');
    if (body) {
      body.style.setProperty('display', 'flex', 'important');
      body.style.setProperty('align-items', 'center', 'important');
      body.style.setProperty('justify-content', 'center', 'important');
      body.style.setProperty('width', '100%', 'important');
      body.style.setProperty('height', '100%', 'important');
      body.style.setProperty('padding', '0', 'important');
    }

    document.body.classList.add('portfolio-modal-open');
    document.body.style.overflow = 'hidden';
    if (closeButton) closeButton.focus();
    return false;
  };

  window.closePortfolioPreview = function (event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (!modal) return;
    modal.classList.remove('show', 'portfolio-preview-open');
    modal.setAttribute('aria-hidden', 'true');
    modal.style.removeProperty('display');
    modal.style.removeProperty('position');
    modal.style.removeProperty('inset');
    modal.style.removeProperty('width');
    modal.style.removeProperty('height');
    modal.style.removeProperty('z-index');
    modal.style.removeProperty('opacity');
    modal.style.removeProperty('visibility');
    modal.style.removeProperty('background');
    modal.style.removeProperty('overflow');

    const dialog = modal.querySelector('.modal-dialog');
    if (dialog) dialog.removeAttribute('style');
    const content = modal.querySelector('.modal-content');
    if (content) content.removeAttribute('style');
    const body = modal.querySelector('.modal-body');
    if (body) body.removeAttribute('style');

    hidePreviewMedia();
    document.body.classList.remove('portfolio-modal-open');
    document.body.style.removeProperty('overflow');
    cards.forEach((card) => card.classList.remove('is-touch-active'));
    if (lastPreviewTrigger) lastPreviewTrigger.focus({ preventScroll: true });
  };

  // Zdarzenia są przypinane z zewnętrznego pliku JS, a nie przez inline onclick.
  // Dzięki temu działają także przy polityce CSP blokującej handlery wpisane w HTML.
  stage.querySelectorAll('.btn-view').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      window.openPortfolioPreview(button);
    });
  });

  if (closeButton) {
    closeButton.addEventListener('click', (event) => {
      window.closePortfolioPreview(event);
    });
  }

  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) window.closePortfolioPreview(event);
    });
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal && modal.classList.contains('portfolio-preview-open')) {
      window.closePortfolioPreview(event);
    }
  });

  let touchStartX = null;
  stage.addEventListener('touchstart', (event) => {
    if (event.touches.length !== 1) return;
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });
  stage.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(distance) < 45) return;
    if (distance < 0) goTo(activeIndex + 1);
    else goTo(activeIndex - 1);
  }, { passive: true });

  updateCarousel();
})();
