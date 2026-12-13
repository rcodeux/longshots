/* LONGSHOTS: the six worlds on the home page.
   One master GSAP timeline per change, after the perfume-site timing:
   type out 0.6 s, frames slide 1.2 s with a 0.5 s overlap, type in 0.8 s, about 5 s per world. */
(() => {
  const root = document.querySelector('.worlds');
  if (!root || !window.gsap) return;
  const q = s => [...root.querySelectorAll(s)];
  const bgs = q('.wbg'), words = q('.worlds__words span'), frames = q('.wframe'), copies = q('.wcopy');
  const dots = q('.worlds__dots button'), bar = root.querySelector('.worlds__progress i');
  const playBtn = root.querySelector('[data-w="play"]');
  const live = root.querySelector('.worlds__live');
  const n = frames.length, HOLD = 5;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, busy = false, playing = !reduced, progress, pending = null;

  // first world on, the rest waiting off-stage
  gsap.set([bgs, words, frames, copies], { autoAlpha: 0, visibility: 'visible' });
  gsap.set([bgs[0], words[0], frames[0], copies[0]], { autoAlpha: 1 });
  copies.forEach((c, k) => c.setAttribute('aria-hidden', k ? 'true' : 'false'));

  const setDots = k => dots.forEach((d, j) => d.setAttribute('aria-current', j === k ? 'true' : 'false'));
  const setPlay = () => {
    playBtn.setAttribute('aria-label', playing ? 'Pause the slideshow' : 'Play the slideshow');
    playBtn.setAttribute('aria-pressed', playing ? 'false' : 'true');
    playBtn.querySelector('.i-pause').style.display = playing ? '' : 'none';
    playBtn.querySelector('.i-play').style.display = playing ? 'none' : '';
  };
  const runBar = () => {
    progress && progress.kill();
    gsap.set(bar, { scaleX: 0 });
    if (!playing) return;
    progress = gsap.to(bar, { scaleX: 1, duration: HOLD, ease: 'none', onComplete: () => go(i + 1, 1) });
  };

  // images: load and decode the next world while the current one is on screen,
  // so no transition waits for a download or a decode (that caused the first-change lag)
  const imgsOf = k => [bgs[k], frames[k]].flatMap(el => [...el.querySelectorAll('img')]);
  const decoded = new Map();
  const warm = k => {
    k = (k + n) % n;
    if (!decoded.has(k)) decoded.set(k, Promise.all(imgsOf(k).map(img => { img.loading = 'eager'; return img.decode ? img.decode().catch(() => {}) : Promise.resolve(); })));
    return decoded.get(k);
  };
  const ready = k => Promise.race([warm(k), new Promise(r => setTimeout(r, 600))]);
  const idle = window.requestIdleCallback || (cb => setTimeout(cb, 200));
  warm(0); warm(1);
  addEventListener('load', () => idle(() => { for (let k = 2; k < n; k++) warm(k); }));

  function go(to, dir) {
    if (busy) { pending = [to, dir]; return; }
    to = (to + n) % n;
    if (to === i) return;
    dir = dir || (to > i ? 1 : -1);
    busy = true;
    const from = i; i = to;
    setDots(to);
    copies.forEach((c, k) => c.setAttribute('aria-hidden', k === to ? 'false' : 'true'));
    if (live) live.textContent = `${to + 1} of ${n}: ${copies[to].querySelector('.wcopy__name').textContent}`;
    progress && progress.kill(); gsap.set(bar, { scaleX: 0 });
    ready(to).then(() => { run(from, to, dir); warm(to + 1); });
  }

  function run(from, to, dir) {
    const tl = gsap.timeline({ onComplete: () => { gsap.set([frames[from], words[from]], { xPercent: 0, scale: 1 }); busy = false; if (pending) { const [t, d] = pending; pending = null; go(t, d); } else runBar(); } });
    if (reduced) {
      tl.to([bgs[from], words[from], frames[from], copies[from]], { autoAlpha: 0, duration: .3 }, 0)
        .to([bgs[to], words[to], frames[to], copies[to]], { autoAlpha: 1, duration: .3 }, 0);
      return;
    }
    const D = 1.2, O = .5;
    tl.to(copies[from], { y: -24, autoAlpha: 0, duration: .6, ease: 'power2.in' }, 0)
      .to(frames[from], { xPercent: -45 * dir, scale: .92, autoAlpha: 0, duration: D, ease: 'power3.inOut' }, 0)
      .to(words[from], { xPercent: -18 * dir, autoAlpha: 0, duration: D, ease: 'power3.inOut' }, 0)
      .to(bgs[from], { autoAlpha: 0, duration: D + .4, ease: 'power2.inOut' }, .15)
      .fromTo(bgs[to], { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: D + .4, ease: 'power2.inOut' }, .15)
      .fromTo(frames[to], { xPercent: 45 * dir, scale: .92, autoAlpha: 0 }, { xPercent: 0, scale: 1, autoAlpha: 1, duration: D, ease: 'expo.out' }, D - O)
      .fromTo(words[to], { xPercent: 18 * dir, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: D, ease: 'power3.out' }, D - O)
      .fromTo(copies[to], { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .8, ease: 'expo.out' }, D - O + .2);
  }

  dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
  root.querySelector('[data-w="prev"]').addEventListener('click', () => go(i - 1, -1));
  root.querySelector('[data-w="next"]').addEventListener('click', () => go(i + 1, 1));
  playBtn.addEventListener('click', () => { playing = !playing; setPlay(); runBar(); });
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { go(i + 1, 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { go(i - 1, -1); e.preventDefault(); }
  });
  // swipe, never the mouse wheel: the page always scrolls normally
  let x0 = null, y0 = 0;
  root.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
  root.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  // rest while the tab is hidden or the opening is off screen
  document.addEventListener('visibilitychange', () => { if (!progress) return; document.hidden ? progress.pause() : playing && progress.resume(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (!progress) return; e.isIntersecting ? playing && progress.resume() : progress.pause(); }).observe(root);

  setDots(0); setPlay(); runBar();
})();
