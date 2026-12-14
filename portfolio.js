/* Iska Design – prawdziwa karuzela 3D i czysty podgląd prac */
(() => {
  'use strict';

  const carousel = document.getElementById('portfolioCarousel');
  if (!carousel) return;

  const oldInner = carousel.querySelector('.carousel-inner');
  if (!oldInner) return;

  // Zbierz wszystkie prace z dotychczasowych slajdów Bootstrapa.
  const cards = Array.from(oldInner.querySelectorAll('.row > .col-md-4'))
    .filter((column) => column.querySelector('.portfolio-card'));

  if (!cards.length) return;

  // Utwórz jedną scenę 3D. Każda praca jest osobną kartą w karuzeli.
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

  // Wyłącz sterowanie karuzelą Bootstrapa – strzałki obsługuje scena 3D.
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

  const positionNames = {
    0: 'center',
    '-1': 'left',
    1: 'right',
    '-2': 'far-left',
    2: 'far-right'
  };

  function updateCarousel() {
    cards.forEach((column, index) => {
      let delta = index - activeIndex;

      // Wyznacz najkrótszy kierunek w karuzeli zapętlonej.
      if (delta > total / 2) delta -= total;
      if (delta < -total / 2) delta += total;

      const position = positionNames[delta] || 'hidden';
      column.dataset.position = position;
      column.setAttribute('aria-hidden', position === 'hidden' ? 'true' : 'false');
      column.inert = position === 'hidden';

      const video = column.querySelector('video');
      if (video) {
        if (position === 'hidden' || position === 'far-left' || position === 'far-right') {
          video.pause();
        } else {
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {});
          }
        }
      }
    });
  }

  function goTo(index) {
    activeIndex = (index + total) % total;
    updateCarousel();
  }

  if (previousButton) {
    previousButton.addEventListener('click', () => goTo(activeIndex - 1));
  }

  if (nextButton) {
    nextButton.addEventListener('click', () => goTo(activeIndex + 1));
  }

  // Kliknięcie bocznej karty przenosi ją na środek.
  // Na ekranach dotykowych pierwsze dotknięcie pokazuje przycisk ZOBACZ.
  const hasHoverPointer = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Steruj widocznością przycisku bezpośrednio zdarzeniami myszy.
  // Dzięki temu ZOBACZ nie zależy od kapryśnego :hover w transformowanej scenie 3D.
  if (hasHoverPointer) {
    cards.forEach((item) => {
      item.addEventListener('pointerenter', () => {
        item.classList.add('is-hover-active');
      });
      item.addEventListener('pointerleave', () => {
        item.classList.remove('is-hover-active');
      });
      item.addEventListener('focusin', () => {
        item.classList.add('is-hover-active');
      });
      item.addEventListener('focusout', (event) => {
        if (!item.contains(event.relatedTarget)) {
          item.classList.remove('is-hover-active');
        }
      });
    });

    stage.addEventListener('pointerleave', () => {
      cards.forEach((item) => item.classList.remove('is-hover-active'));
    });
  }

  stage.addEventListener('click', (event) => {
    if (event.target.closest('.btn-view')) return;

    const item = event.target.closest('.portfolio-3d-item');
    if (!item) return;

    if (!hasHoverPointer) {
      cards.forEach((card) => card.classList.toggle('is-touch-active', card === item));
    }

    const index = Number(item.dataset.index);
    if (Number.isInteger(index)) goTo(index);
  });

  // Obsługa gestu przesunięcia na ekranach dotykowych.
  let touchStartX = null;

  stage.addEventListener('touchstart', (event) => {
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

  // Otwieranie pełnowymiarowego, ostrego oryginału w oknie podglądu.
  const modal = document.getElementById('portfolioModal');

  // Modal trafia bezpośrednio do body, aby żaden kontener sekcji
  // nie przycinał podglądu fullscreen.
  if (modal && modal.parentElement !== document.body) {
    document.body.appendChild(modal);
  }

  const modalImage = document.getElementById('modalImage');
  const modalVideo = document.getElementById('modalVideo');
  const modalVideoSource = document.getElementById('modalVideoSource');

  stage.querySelectorAll('.btn-view').forEach((button) => {
    button.addEventListener('click', () => {
      const type = button.dataset.type;
      const source = button.dataset.src;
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
      }

      if (type === 'video' && modalVideo && modalVideoSource) {
        modalVideoSource.src = source;
        modalVideo.load();
        modalVideo.classList.remove('d-none');
      }
    });
  });

  if (modal) {
    modal.addEventListener('show.bs.modal', () => {
      document.body.classList.add('portfolio-modal-open');
    });

    modal.addEventListener('hidden.bs.modal', () => {
      document.body.classList.remove('portfolio-modal-open');

      if (modalVideo) {
        modalVideo.pause();
        modalVideo.currentTime = 0;
      }

      // Po zamknięciu podglądu wracamy do tej samej karty karuzeli.
      cards.forEach((card) => card.classList.remove('is-touch-active'));
    });
  }

  updateCarousel();
})();
