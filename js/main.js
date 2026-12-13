/* LONGSHOTS Studios: site behaviour */
const STUDIO = {
  email: 'longshots911@gmail.com',
  phone: '+234 813 334 5776',
  whatsapp: '2348133345776',
  instagram: 'longshots__',
  city: 'Abuja, Nigeria',
};

const page = document.body.dataset.page || '';
const links = [['index.html', 'Home', 'home'], ['work.html', 'Work', 'work'], ['services.html', 'Services', 'services'], ['about.html', 'About', 'about']];

// ---------- shared header ----------
const dark = document.body.classList.contains('on-dark');
document.querySelector('[data-header]').outerHTML = `
<header class="site-header">
  <div class="wrap">
    <a class="logo" href="index.html" aria-label="LONGSHOTS Studios home"><img src="img/logo/longshots_old_${dark ? 'white' : 'black'}.png" alt="LONGSHOTS" width="176" height="48"></a>
    <button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-nav"><span></span><span></span><span></span></button>
    <nav class="nav" id="site-nav" aria-label="Main">
      <ul>${links.map(([href, label, id]) => `<li><a href="${href}"${id === page ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul>
      <a class="btn" href="contact.html">Plan your coverage</a>
    </nav>
  </div>
</header>`;

// ---------- shared footer ----------
document.querySelector('[data-footer]').outerHTML = `
<footer class="site-footer">
  <div class="wrap">
    <div class="top">
      <div><img src="img/logo/longshots_old_paper.png" alt="LONGSHOTS Studios Ltd" width="220" height="60"><p>Photographs and films of conferences, corporate events, weddings and portraits. Based in Abuja, working across Nigeria and worldwide.</p></div>
      <div><h4>Studio</h4><ul>${links.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li><a href="contact.html">Contact</a></li></ul></div>
      <div><h4>Services</h4><ul><li><a href="services.html#events">Event coverage</a></li><li><a href="services.html#portraits">Portraits</a></li><li><a href="services.html#films">Films</a></li><li><a href="services.html#personal">Personal sessions</a></li></ul></div>
      <div><h4>Contact</h4><ul><li><a href="mailto:${STUDIO.email}">${STUDIO.email}</a></li><li><a href="tel:${STUDIO.phone.replace(/\s/g, '')}">${STUDIO.phone}</a></li><li><a href="https://instagram.com/${STUDIO.instagram}" rel="noopener">@${STUDIO.instagram}</a></li><li><a href="contact.html">${STUDIO.city}</a></li></ul></div>
    </div>
    <div class="bottom"><span>© ${new Date().getFullYear()} LONGSHOTS Studios Ltd</span><span>Based in Abuja · Working across Nigeria and worldwide</span></div>
  </div>
</footer>`;

// ---------- WhatsApp button (every page) ----------
const waText = encodeURIComponent("Hello LONGSHOTS, I'd like to book coverage for my event.");
document.body.insertAdjacentHTML('beforeend', `<a class="wa" href="https://wa.me/${STUDIO.whatsapp}?text=${waText}" target="_blank" rel="noopener" aria-label="Chat with LONGSHOTS on WhatsApp"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#25D366" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3z"/><path fill="#fff" d="M22.6 18.9c-.4-.2-2.1-1-2.4-1.1-.3-.1-.6-.2-.8.2-.2.4-.9 1.1-1.1 1.3-.2.2-.4.3-.8.1-.4-.2-1.5-.6-2.9-1.8-1.1-1-1.8-2.1-2-2.5-.2-.4 0-.6.2-.8l.6-.7c.2-.2.3-.4.4-.6.1-.2.1-.5 0-.7l-1.1-2.6c-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-1 .5-.3.4-1.3 1.2-1.3 3s1.3 3.5 1.5 3.7c.2.2 2.6 3.9 6.2 5.5 2.2.9 3 1 4.1.8.7-.1 2.1-.9 2.4-1.7.3-.8.3-1.5.2-1.7-.1-.1-.3-.2-.7-.4z"/></svg><span>WhatsApp us</span></a>`);

// ---------- showreel: play while on screen, unless reduced motion ----------
const reel = document.querySelector('.reel__video');
if (reel && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => { e.isIntersecting ? reel.play().catch(() => {}) : reel.pause(); }, { threshold: 0.4 }).observe(reel);
}

// ---------- mobile menu ----------
const toggle = document.querySelector('.menu-toggle');
toggle.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) toggle.click(); });

// ---------- booking form → opens an email to the studio ----------
const form = document.querySelector('form.booking');
if (form) {
  const status = form.querySelector('.form-status');
  form.addEventListener('submit', e => {
    e.preventDefault();
    status.className = 'form-status'; status.textContent = '';
    if (!form.checkValidity()) {
      const bad = form.querySelector(':invalid');
      status.classList.add('error');
      status.textContent = 'Please fill in your name, a valid email and what you would like to shoot.';
      bad && bad.focus();
      return;
    }
    const d = new FormData(form);
    const lines = [
      `Name: ${d.get('name')}`, `Organisation: ${d.get('org') || '-'}`, `Email: ${d.get('email')}`, `Phone: ${d.get('phone') || '-'}`,
      `Service: ${d.getAll('service').join(', ') || '-'}`, `Date: ${d.get('date') || 'Flexible'}`,
      `Location: ${d.get('location') || '-'}`, `Budget: ${d.get('budget') || '-'}`, '', d.get('message') || '',
    ];
    const subject = `Shoot enquiry: ${d.get('name')}`;
    location.href = `mailto:${STUDIO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    status.classList.add('ok');
    status.textContent = 'Your email app is opening with your enquiry. Press send and we will reply within one working day.';
  });
}

// fill studio details into the contact page
document.querySelectorAll('[data-studio]').forEach(el => {
  const k = el.dataset.studio, v = STUDIO[k];
  if (k === 'email') { el.href = `mailto:${v}`; el.textContent = v; }
  else if (k === 'phone') { el.href = `tel:${v.replace(/\s/g, '')}`; el.textContent = v; }
  else if (k === 'whatsapp') { el.href = `https://wa.me/${v}`; }
  else if (k === 'instagram') { el.href = `https://instagram.com/${v}`; el.textContent = '@' + v; }
  else el.textContent = v;
});
