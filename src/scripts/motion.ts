/**
 * Progressive enhancement: the page is complete without this script.
 * It only adds motion (reveal, mosaic assembly, cursor trail, 3D fly-through) and the live clock.
 * Nothing runs for people who ask for reduced motion, except the clock and the work panel switch.
 */

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const wide = matchMedia('(min-width: 901px)');

/* ---------- live Yaoundé clock ---------- */
function startClock() {
  const el = document.querySelector<HTMLTimeElement>('[data-clock]');
  if (!el) return;
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Douala', hour: '2-digit', minute: '2-digit', hour12: false });
  const tick = () => {
    el.textContent = fmt.format(new Date());
  };
  tick();
  setInterval(tick, 30_000);
}

/* ---------- letter-by-letter titles: delays set through CSSOM (CSP-safe) ---------- */
function splitDelays() {
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    const [base, step] = (el.dataset.split ?? '0,0.03').split(',').map(Number);
    el.querySelectorAll<HTMLElement>('.ch').forEach((c, i) => c.style.setProperty('--d', `${(base + i * step).toFixed(3)}s`));
  });
}

/* ---------- reveal on scroll ---------- */
function reveal() {
  const els = document.querySelectorAll('.io');
  if (!('IntersectionObserver' in window)) {
    els.forEach((e) => e.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );
  els.forEach((e) => io.observe(e));
}

/* ---------- cursor trail, dot, mosaic parallax ---------- */
function pointerEffects(mosaic: HTMLElement | null) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'trail');
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', '#FFD482');
  path.setAttribute('stroke-opacity', '0.75');
  path.setAttribute('stroke-width', '2');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  const dot = document.createElement('div');
  dot.className = 'cdot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.append(svg, dot);

  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const glow = document.querySelector<HTMLElement>('[data-glow]');
  const pts: [number, number][] = [];
  let tx = -100;
  let ty = -100;
  let moved = false;

  addEventListener(
    'mousemove',
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      moved = true;
      dot.classList.add('on');
      const target = e.target as Element | null;
      dot.classList.toggle('big', !!target?.closest?.('a, button'));
      if (hero && mosaic) {
        const r = hero.getBoundingClientRect();
        if (e.clientY < r.bottom) {
          mosaic.style.setProperty('--mx', ((e.clientX / innerWidth - 0.5) * 36).toFixed(2));
          mosaic.style.setProperty('--my', (((e.clientY - r.top) / r.height - 0.5) * 28).toFixed(2));
          if (glow) {
            glow.style.left = `${e.clientX - r.left}px`;
            glow.style.top = `${e.clientY - r.top}px`;
          }
        }
      }
    },
    { passive: true },
  );

  const N = 26;
  const frame = () => {
    if (moved) {
      pts.unshift([tx, ty]);
      if (pts.length > N) pts.pop();
      for (let i = 1; i < pts.length; i++) {
        pts[i][0] += (pts[i - 1][0] - pts[i][0]) * 0.35;
        pts[i][1] += (pts[i - 1][1] - pts[i][1]) * 0.35;
      }
      if (pts.length > 2) {
        let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i][0] + pts[i + 1][0]) / 2;
          const my = (pts[i][1] + pts[i + 1][1]) / 2;
          d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
        }
        path.setAttribute('d', d);
      }
      dot.style.transform = `translate3d(${tx}px,${ty}px,0)`;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* ---------- work fly-through + panels ---------- */
function work() {
  const section = document.querySelector<HTMLElement>('[data-work]');
  const stage = document.querySelector<HTMLElement>('[data-stage]');
  if (!section || !stage) return;
  const panels = [...section.querySelectorAll<HTMLElement>('[data-panel]')];
  const cards = [...section.querySelectorAll<HTMLElement>('[data-card]')];
  const n = section.querySelector('[data-count-n]');
  const title = section.querySelector('[data-count-title]');
  const k = section.querySelector('[data-count-k]');
  let active = -1;
  const layout = () => root.classList.toggle('fly', wide.matches);
  layout();

  /** On wide screens only the active panel is shown, so hide the others from assistive tech too.
   * On small screens every panel is a visible list item and stays reachable. */
  const setActive = (a: number) => {
    active = a;
    panels.forEach((p, i) => {
      const on = i === a;
      p.classList.toggle('on', on);
      const hidden = wide.matches && !on;
      p.toggleAttribute('inert', hidden);
      if (hidden) p.setAttribute('aria-hidden', 'true');
      else p.removeAttribute('aria-hidden');
    });
    cards.forEach((c, i) => c.classList.toggle('on', i === a));
    const h = panels[a]?.querySelector('h2')?.textContent ?? '';
    if (n) n.textContent = String(a + 1).padStart(2, '0');
    if (title) title.textContent = h;
    if (k) k.textContent = String(a + 1);
  };

  const onScroll = () => {
    const r = section.getBoundingClientRect();
    const span = r.height - stage.offsetHeight;
    const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    stage.style.setProperty('--p', p.toFixed(4));
    const a = wide.matches ? Math.min(panels.length - 1, Math.floor(p * panels.length)) : 0;
    if (a !== active) setActive(a);
  };
  addEventListener('scroll', onScroll, { passive: true });
  wide.addEventListener('change', () => {
    layout();
    setActive(Math.max(active, 0));
  });
  onScroll();
}

/* ---------- journey line ---------- */
function journeyLine() {
  const list = document.querySelector<HTMLElement>('[data-jlist]');
  if (!list) return;
  const onScroll = () => {
    const r = list.getBoundingClientRect();
    const jp = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
    list.style.setProperty('--jp', jp.toFixed(3));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

startClock();
work();
if (!reduce) {
  root.classList.add('ready');
  splitDelays();
  reveal();
  journeyLine();
  const mosaic = document.querySelector<HTMLElement>('[data-mosaic]');
  if (mosaic) {
    setTimeout(() => mosaic.classList.add('go'), 150);
    setTimeout(() => mosaic.classList.add('done'), 3600);
  }
  if (finePointer) pointerEffects(mosaic);
}
