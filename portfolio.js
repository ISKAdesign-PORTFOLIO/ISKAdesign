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

  function openPreview(button) {
    if (!modal) return false;
    const type = button.dataset.type;
    const source = button.dataset.src;
    if (!source) {
      console.error('Portfolio: przycisk ZOBACZ nie ma adresu data-src.');
      return false;
    }
    const card = button.closest('.portfolio-card');
    const cardImage = card ? card.querySelector('img') : null;
    if (modalImage) {
      modalImage.classList.add('d-none');
      modalImage.removeAttribute('src');
    }
    if (modalVideo) {
      modalVideo.pause();
      modalVideo.classList.add('d-none');
    }
    if (type === 'image' && modalImage) {
      modalImage.src = source;
      modalImage.alt = cardImage ? cardImage.alt : 'Podgląd projektu portfolio';
      modalImage.classList.remove('d-none');
    } else if (type === 'video' && modalVideo && modalVideoSource) {
      modalVideoSource.src = source;
      modalVideo.load();
      modalVideo.classList.remove('d-none');
    } else {
      console.error('Portfolio: nieobsługiwany typ podglądu:', type);
      return false;
    }
    modal.classList.add('show', 'portfolio-preview-open');
    modal.style.display = 'block';
    modal.style.opacity = '1';
    modal.style.visibility = 'visible';
    modal.style.zIndex = '3000';
    modal.setAttribute('aria-hidden', 'false');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    document.body.classList.add('portfolio-modal-open');
    if (closeButton) closeButton.focus();
    return true;
  }

  function closePreview() {
    if (!modal) return;
    modal.classList.remove('show', 'portfolio-preview-open');
    modal.style.display = '';
    modal.style.opacity = '';
    modal.style.visibility = '';
    modal.style.zIndex = '';
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('portfolio-modal-open');
    if (modalVideo) {
      modalVideo.pause();
      modalVideo.currentTime = 0;
      if (modalVideoSource) modalVideoSource.removeAttribute('src');
      modalVideo.load();
    }
    cards.forEach((card) => card.classList.remove('is-touch-active'));
  }

  // Obsługa w fazie capture: działa również wtedy, gdy inny skrypt
  // zatrzymuje propagację kliknięcia wewnątrz karuzeli.
  document.addEventListener('click', (event) => {
    let target = event.target;
    if (target && target.nodeType !== 1) target = target.parentElement;
    const button = target && target.closest ? target.closest('.btn-view') : null;
    if (!button || !stage.contains(button)) return;
    try {
      // Gdy pełnoekranowy podgląd otworzy się poprawnie, zatrzymaj nawigację.
      // W razie błędu pozostaw natywny link jako działanie awaryjne.
      if (openPreview(button)) {
        event.preventDefault();
        event.stopPropagation();
      }
    } catch (error) {
      console.error('Portfolio: nie udało się otworzyć podglądu; używam linku do pliku.', error);
    }
  }, true);

  if (closeButton) {
    closeButton.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      closePreview();
    });
  }
  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closePreview();
    });
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal && modal.classList.contains('portfolio-preview-open')) {
      closePreview();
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
