const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('reveal-pending');
        reveal.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });

  document.querySelectorAll('[data-reveal]').forEach(element => {
    if (element.getBoundingClientRect().top < innerHeight) return;
    element.classList.add('reveal-pending');
    reveal.observe(element);
  });
}

const grid = document.querySelector('.portfolio-grid');

if (grid) {
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...grid.querySelectorAll('[data-category]')];
  const status = document.querySelector('.portfolio-count');
  const dialog = document.querySelector('#photo-viewer');
  const photo = dialog.querySelector('img');
  const caption = dialog.querySelector('figcaption');
  const position = dialog.querySelector('.viewer-position');
  let visibleCards = cards;
  let selection = 0;
  let filterAnimation;

  document.querySelector('.portfolio-controls').hidden = false;
  status.hidden = false;

  function renderFilter(category) {
    visibleCards = cards.filter(card => category === 'all' || card.dataset.category === category);
    cards.forEach(card => { card.hidden = !visibleCards.includes(card); });
    status.textContent = `${visibleCards.length} images`;
  }

  filters.forEach(button => button.addEventListener('click', async () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    filterAnimation?.cancel();

    if (reducedMotion.matches || !grid.animate) {
      renderFilter(button.dataset.filter);
      return;
    }

    const fade = grid.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
    filterAnimation = fade;
    try {
      await fade.finished;
    } catch {
      return;
    }
    renderFilter(button.dataset.filter);
    fade.cancel();
    filterAnimation = grid.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
  }));

  function showPhoto(index) {
    selection = (index + visibleCards.length) % visibleCards.length;
    const card = visibleCards[selection];
    photo.src = card.querySelector('a').href;
    photo.alt = card.querySelector('img').alt;
    caption.textContent = card.querySelector('h2').textContent;
    position.textContent = `${selection + 1} / ${visibleCards.length}`;
    if (!reducedMotion.matches) photo.animate?.([{ opacity: 0 }, { opacity: 1 }], 200);
  }

  if (typeof dialog.showModal === 'function') {
    cards.forEach(card => card.querySelector('a').addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showPhoto(visibleCards.indexOf(card));
      dialog.showModal();
    }));
    dialog.querySelector('[data-prev]').addEventListener('click', () => showPhoto(selection - 1));
    dialog.querySelector('[data-next]').addEventListener('click', () => showPhoto(selection + 1));
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        showPhoto(selection + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
  }
}

const enquiry = document.querySelector('[data-enquiry]');
enquiry?.addEventListener('submit', event => {
  event.preventDefault();
  const value = id => enquiry.querySelector(`#${id}`).value;
  const message = `Hello D.G.M., my name is ${value('name')}. Phone: ${value('phone')}. Product: ${value('product')}. Enquiry: ${value('message')}`;
  window.open('https://wa.me/2347039029064?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
});
