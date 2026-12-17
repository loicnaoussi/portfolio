// Page chrome: Yaoundé clock, mobile menu, header state and reveal-on-scroll.

// Yaoundé is on West Africa Time (UTC+1, no daylight saving): Africa/Douala.
const clockFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Douala',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});
const clocks = document.querySelectorAll<HTMLTimeElement>('[data-clock]');
const tick = () => {
  const now = clockFormat.format(new Date());
  clocks.forEach((c) => (c.textContent = now));
};
tick();
setInterval(tick, 1000);

// Mobile menu: a button that opens the navigation as a full-screen panel.
const header = document.querySelector<HTMLElement>('[data-hdr]');
const menuButton = document.querySelector<HTMLButtonElement>('[data-menu]');
const setMenu = (open: boolean) => {
  if (!header || !menuButton) return;
  header.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  document.documentElement.classList.toggle('no-scroll', open);
};
menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
document.querySelectorAll('[data-nav-link]').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header?.classList.contains('is-open')) {
    setMenu(false);
    menuButton?.focus();
  }
});
matchMedia('(min-width: 961px)').addEventListener('change', (e) => e.matches && setMenu(false));

// Header gets a background once the page has scrolled.
const onScroll = () => header?.classList.toggle('is-scrolled', scrollY > 24);
onScroll();
addEventListener('scroll', onScroll, { passive: true });

// Reveal on scroll. Only what is below the fold at load is hidden first, so nothing flashes,
// and nothing is hidden at all for people who prefer reduced motion.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  for (const el of document.querySelectorAll<HTMLElement>('.rv')) {
    if (el.getBoundingClientRect().top > innerHeight) {
      el.classList.add('rv-wait');
      io.observe(el);
    }
  }
}
