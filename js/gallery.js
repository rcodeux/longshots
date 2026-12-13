/* LONGSHOTS: open gallery photographs large, with arrows and Escape */
(() => {
  const links = [...document.querySelectorAll('[data-lightbox]')], box = document.querySelector('.lightbox');
  if (!links.length || !box || !box.showModal) return;
  const im = box.querySelector('img'); let i = 0;
  const show = k => { i = (k + links.length) % links.length; const t = links[i].querySelector('img'); im.src = links[i].href; im.alt = t.alt; };
  links.forEach((a, k) => a.addEventListener('click', e => { e.preventDefault(); show(k); box.showModal(); }));
  box.querySelector('.lb-prev').addEventListener('click', () => show(i - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(i + 1));
  box.querySelector('.lb-close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box || e.target.tagName === 'FIGURE') box.close(); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
  box.addEventListener('close', () => links[i].focus());
})();
