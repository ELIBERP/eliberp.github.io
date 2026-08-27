// photography.js — filter tabs + lightbox

// ---- FILTER ----
const filterBtns = document.querySelectorAll('.filter-btn');
const photoItems = document.querySelectorAll('.photo-item');

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    photoItems.forEach((item) => {
      const show = filter === 'all' || item.dataset.category === filter;
      item.classList.toggle('hidden', !show);
    });
  });
});

// ---- LIGHTBOX ----
const lightbox     = document.getElementById('lightbox');
const lbImg        = document.getElementById('lightbox-img');
const lbCaption    = document.getElementById('lightbox-caption');
const lbClose      = document.getElementById('lightbox-close');
const lbPrev       = document.getElementById('lightbox-prev');
const lbNext       = document.getElementById('lightbox-next');

let currentIndex = 0;
let visibleItems = [];

function getVisible() {
  return [...photoItems].filter((i) => !i.classList.contains('hidden'));
}

function openLightbox(index) {
  visibleItems = getVisible();
  currentIndex = index;
  showImage(currentIndex);
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function showImage(index) {
  const item  = visibleItems[index];
  const img   = item.querySelector('img');
  const title = item.querySelector('.photo-title')?.textContent || '';
  const meta  = item.querySelector('.photo-meta')?.textContent || '';

  lbImg.src        = img.src;
  lbImg.alt        = img.alt;
  lbCaption.textContent = [title, meta].filter(Boolean).join(' — ');
}

photoItems.forEach((item, i) => {
  item.addEventListener('click', () => {
    visibleItems = getVisible();
    const visIdx = visibleItems.indexOf(item);
    openLightbox(visIdx);
  });
});

lbClose.addEventListener('click', closeLightbox);

lbPrev.addEventListener('click', () => {
  currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
  showImage(currentIndex);
});

lbNext.addEventListener('click', () => {
  currentIndex = (currentIndex + 1) % visibleItems.length;
  showImage(currentIndex);
});

// Keyboard nav
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')      closeLightbox();
  if (e.key === 'ArrowLeft')  { currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length; showImage(currentIndex); }
  if (e.key === 'ArrowRight') { currentIndex = (currentIndex + 1) % visibleItems.length; showImage(currentIndex); }
});

// Click outside image to close
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
