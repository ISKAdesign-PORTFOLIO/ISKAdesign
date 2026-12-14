/* Iska Design – karuzela 3D coverflow i podgląd pełnoekranowy */
(() => {
  'use strict';

  const carousel = document.getElementById('portfolioCarousel');
  if (!carousel) return;

  const oldInner = carousel.querySelector('.carousel-inner');
  const modal = document.getElementById('portfolioModal');
  if (!oldInner || !modal) return;

  const modalImage = document.getElementById('modalImage');
  const modalVideo = document.getElementById('modalVideo');
  const modalVideoSource = document.getElementById('modalVideoSource');

  const items = Array.from(oldInner.querySelectorAll('.row > .col-md-4'))
    .filter((item) => item.querySelector('.portfolio-card'));

  if (!items.length) return;

  // Modal musi być poza sceną 3D, żeby perspektywa i warstwy kart
  // nie ograniczały jego rozmiaru ani nie przykrywały przycisku zamykania.
  if (modal.parentElement !== document.body) {
    document.body.appendChild(modal);
  }

  // Zbuduj scenę z istniejących kart. Nie zmieniamy zawartości projektów.
  const stage = document.createElement('div');
  stage.className = 'portfolio-3d-stage';
  stage.setAttribute('role', 'region');
  stage.setAttribute('aria-label', 'Karuzela projektów portfolio');
  stage.setAttribute('aria-roledescription', 'karuzela');
  stage.tabIndex = 0;

  let activeIndex = 0;
  const total = items.length;
  const canHover = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function openPreview(button) {
    const type = button.dataset.type;
    const source = button.dataset.src;
    if (!source) return;

    modalImage.classList.add('d-none');
    modalVideo.classList.add('d-none');
    modalVideo.pause();

    if (type === 'image') {
      modalImage.src = source;
      modalImage.alt = button.closest('.portfolio-card')?.querySelector('img')?.alt || 'Podgląd projektu';
      modalImage.classList.remove('d-none');
      modalVideoSource.removeAttribute('src');
      modalVideo.load();
    } else if (type === 'video') {
      modalVideoSource.src = source;
      modalVideo.load();
      modalVideo.classList.remove('d-none');
    } else {
      return;
    }

    if (window.bootstrap && window.bootstrap.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(modal).show();
    }
  }

  items.forEach((item, index) => {
    item.classList.add('portfolio-3d-item');
    item.dataset.index = String(index);
    item.dataset.position = 'hidden';

    // Dwie długie plansze (logo szkoły i Wings) mają w karuzeli
    // pokazywać wykadrowany, centralny fragment. Pełny plik pozostaje
    // przypisany do data-src przycisku i otwiera się dopiero w podglądzie.
    const thumbnail = item.querySelector('.portfolio-card img');
    if (thumbnail) {
      const thumbnailPath = (thumbnail.getAttribute('src') || '').split('?')[0];
      const isCenterCropThumbnail =
        /(?:^|\/)logo_szkola_milanowek\.jpg$/i.test(thumbnailPath) ||
        /(?:^|\/)wings_mockup\.jpg$/i.test(thumbnailPath);

      if (isCenterCropThumbnail) {
        item.classList.add('portfolio-3d-item--center-crop');
      } else {
        // Pozostałe pionowe miniatury zachowują cały projekt na miękkim tle.
        const detectThumbnailShape = () => {
          if (!thumbnail.naturalWidth || !thumbnail.naturalHeight) return;
          if (thumbnail.naturalHeight > thumbnail.naturalWidth) {
            item.classList.add('portfolio-3d-item--portrait');
            const card = item.querySelector('.portfolio-card');
            if (card) {
              const imageUrl = thumbnail.currentSrc || thumbnail.src;
              card.style.setProperty('--portfolio-thumbnail-bg', 'url("' + imageUrl + '")');
            }
          }
        };
        if (thumbnail.complete) detectThumbnailShape();
        else thumbnail.addEventListener('load', detectThumbnailShape, { once: true });
      }
    }

    const button = item.querySelector('.btn-view');
    if (button) {
      // Podglądem sterujemy jawnie – bez podwójnego uruchamiania
      // modala przez Bootstrap Data API.
      button.removeAttribute('data-bs-toggle');
      button.removeAttribute('data-bs-target');
      button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        openPreview(button);
      });
    }

    if (canHover) {
      item.addEventListener('pointerenter', () => {
        if (item.dataset.position === 'center') item.classList.add('is-hover-active');
      });
      item.addEventListener('pointerleave', () => {
        item.classList.remove('is-hover-active');
      });
      item.addEventListener('focusin', () => {
        if (item.dataset.position === 'center') item.classList.add('is-hover-active');
      });
      item.addEventListener('focusout', (event) => {
        if (!item.contains(event.relatedTarget)) item.classList.remove('is-hover-active');
      });
    }

    stage.appendChild(item);
  });

  // Usuwamy stary mechanizm Bootstrap Carousel; strzałki sterują teraz sceną.
  oldInner.replaceWith(stage);
  carousel.classList.remove('carousel', 'slide');
  carousel.removeAttribute('data-bs-ride');

  const previousButton = carousel.querySelector('.carousel-control-prev');
  const nextButton = carousel.querySelector('.carousel-control-next');

  if (previousButton) {
    previousButton.removeAttribute('data-bs-target');
    previousButton.removeAttribute('data-bs-slide');
    previousButton.setAttribute('aria-label', 'Poprzedni projekt');
    previousButton.addEventListener('click', (event) => {
      event.preventDefault();
      goTo(activeIndex - 1);
    });
  }

  if (nextButton) {
    nextButton.removeAttribute('data-bs-target');
    nextButton.removeAttribute('data-bs-slide');
    nextButton.setAttribute('aria-label', 'Następny projekt');
    nextButton.addEventListener('click', (event) => {
      event.preventDefault();
      goTo(activeIndex + 1);
    });
  }

  function render() {
    items.forEach((item, index) => {
      let delta = index - activeIndex;
      if (delta > total / 2) delta -= total;
      if (delta < -total / 2) delta += total;

      const position = delta === 0 ? 'center'
        : delta === -1 ? 'left'
        : delta === 1 ? 'right'
        : 'hidden';

      item.dataset.position = position;
      item.setAttribute('aria-hidden', position === 'hidden' ? 'true' : 'false');
      item.inert = position === 'hidden';

      if (position !== 'center') {
        item.classList.remove('is-hover-active', 'is-touch-active');
      } else if (canHover && item.matches(':hover')) {
        item.classList.add('is-hover-active');
      }

      const video = item.querySelector('video');
      if (video) {
        if (position === 'hidden') {
          video.pause();
        } else {
          const play = video.play();
          if (play && typeof play.catch === 'function') play.catch(() => {});
        }
      }
    });
  }

  function goTo(index) {
    activeIndex = (index + total) % total;
    render();
  }

  // Klik bocznej karty przenosi ją na środek.
  // Na dotyku pierwsze tapnięcie środkowej karty odsłania przycisk.
  stage.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : event.target.parentElement;
    if (!target || target.closest('.btn-view')) return;

    const item = target.closest('.portfolio-3d-item');
    if (!item || !stage.contains(item)) return;

    const index = Number(item.dataset.index);
    if (!Number.isInteger(index)) return;

    if (item.dataset.position === 'center') {
      item.classList.add('is-touch-active');
    } else {
      goTo(index);
    }
  });

  // Przesuwanie karuzeli palcem.
  let touchStartX = null;
  stage.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  stage.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(distance) < 50) return;
    goTo(activeIndex + (distance < 0 ? 1 : -1));
  }, { passive: true });

  stage.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  });

  modal.addEventListener('hidden.bs.modal', () => {
    modalVideo.pause();
    modalVideo.currentTime = 0;
    modalVideoSource.removeAttribute('src');
    modalVideo.load();
  });

  render();
})();
