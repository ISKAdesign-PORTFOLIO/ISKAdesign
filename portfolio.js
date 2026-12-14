document.querySelectorAll('.btn-view').forEach(btn => {
  btn.addEventListener('click', () => {
    const type = btn.dataset.type;
    const src = btn.dataset.src;

    const modalImg = document.getElementById('modalImage');
    const modalVideo = document.getElementById('modalVideo');
    const modalVideoSource = document.getElementById('modalVideoSource');

    // reset
    modalImg.classList.add('d-none');
    modalVideo.classList.add('d-none');
    modalVideo.pause();

    if (type === 'image') {
      modalImg.src = src;
      modalImg.classList.remove('d-none');
    }

    if (type === 'video') {
      modalVideoSource.src = src;
      modalVideo.load();
      modalVideo.classList.remove('d-none');
    }
  });
});
const modal = document.getElementById('portfolioModal');

modal.addEventListener('hidden.bs.modal', () => {
  const video = document.getElementById('modalVideo');
  video.pause();
  video.currentTime = 0;
});

/* Subtelny efekt 3D dla kart portfolio */
(() => {
  const cards = Array.from(document.querySelectorAll('#portfolioCarousel .portfolio-card'));
  if (!cards.length) return;

  cards.forEach((card) => {
    const column = card.parentElement;
    const row = column && column.parentElement;
    const columns = row
      ? Array.from(row.children).filter((item) => item.querySelector('.portfolio-card'))
      : [];
    const position = columns.indexOf(column);

    if (position === 0) card.classList.add('coverflow-left');
    else if (position === 1) card.classList.add('coverflow-center');
    else if (position === 2) card.classList.add('coverflow-right');
  });

  const reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (reduceMotion || !finePointer) return;

  cards.forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;

      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 3.5;
      const rotateX = (0.5 - y) * 3;

      card.style.setProperty('--tilt-x', rotateX.toFixed(2) + 'deg');
      card.style.setProperty('--tilt-y', rotateY.toFixed(2) + 'deg');
    });

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
})();
