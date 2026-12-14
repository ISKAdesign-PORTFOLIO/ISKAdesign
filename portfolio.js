/* Iska Design – podgląd prac i przygotowanie sceny 3D portfolio */
(() => {
  'use strict';

  // Podgląd pełnego projektu w oknie modalnym.
  document.querySelectorAll('.btn-view').forEach((button) => {
    button.addEventListener('click', () => {
      const type = button.dataset.type;
      const src = button.dataset.src;
      const modalImage = document.getElementById('modalImage');
      const modalVideo = document.getElementById('modalVideo');
      const modalVideoSource = document.getElementById('modalVideoSource');

      if (!modalImage || !modalVideo || !modalVideoSource) return;

      modalImage.classList.add('d-none');
      modalVideo.classList.add('d-none');
      modalVideo.pause();

      if (type === 'image') {
        modalImage.src = src;
        modalImage.classList.remove('d-none');
      }

      if (type === 'video') {
        modalVideoSource.src = src;
        modalVideo.load();
        modalVideo.classList.remove('d-none');
      }
    });
  });

  const modal = document.getElementById('portfolioModal');
  if (modal) {
    modal.addEventListener('hidden.bs.modal', () => {
      const video = document.getElementById('modalVideo');
      if (!video) return;
      video.pause();
      video.currentTime = 0;
    });
  }

  // Każdy rząd zawiera trzy prace: lewą, centralną i prawą.
  // Klasy określają ich głębię w scenie coverflow.
  const cards = Array.from(document.querySelectorAll('#portfolioCarousel .portfolio-card'));

  cards.forEach((card) => {
    const column = card.parentElement;
    const row = column && column.parentElement;
    const columns = row
      ? Array.from(row.children).filter((element) => element.querySelector('.portfolio-card'))
      : [];
    const position = columns.indexOf(column);

    card.classList.remove('coverflow-left', 'coverflow-center', 'coverflow-right');

    if (position === 0) card.classList.add('coverflow-left');
    else if (position === 1) card.classList.add('coverflow-center');
    else if (position === 2) card.classList.add('coverflow-right');

    // Rozmyta kopia obrazu wypełnia tło ramki, a oryginał pozostaje
    // w całości widoczny dzięki object-fit: contain.
    const image = card.querySelector('img');
    if (image) {
      const source = image.currentSrc || image.src;
      card.style.setProperty('--portfolio-card-bg', 'url("' + source + '")');
      card.classList.add('portfolio-card--image');
    }
  });
})();
