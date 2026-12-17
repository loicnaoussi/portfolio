// Scroll-driven image sequence: the section is pinned while the frames play.
// Phones load every other frame; reduced motion and Save-Data keep the still image and the list.

const FRAMES = 160;
const section = document.querySelector<HTMLElement>('[data-seq]');
const canvas = document.querySelector<HTMLCanvasElement>('[data-seq-canvas]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

if (section && canvas && !reduced && !saveData) start(section, canvas);

function start(section: HTMLElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  section.classList.add('is-live');

  const step = innerWidth < 768 ? 2 : 1;
  const indices = Array.from({ length: Math.ceil(FRAMES / step) }, (_, i) => i * step);
  const images: (HTMLImageElement | undefined)[] = new Array(indices.length);
  const steps = [...section.querySelectorAll<HTMLElement>('[data-step]')];
  const pct = section.querySelector<HTMLElement>('[data-seq-pct]');
  const loader = section.querySelector<HTMLElement>('[data-seq-load]');
  const bar = section.querySelector<HTMLElement>('[data-seq-bar]');
  let loaded = 0;
  let current = -1;
  let queued = false;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    current = -1;
    render();
  };

  // Draw the frame "cover"-fitted to the canvas, like object-fit: cover.
  const draw = (img: HTMLImageElement) => {
    const { width: cw, height: ch } = canvas;
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    ctx.fillStyle = '#0d0d10';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  };

  const progress = () => {
    const total = section.offsetHeight - innerHeight;
    const y = -section.getBoundingClientRect().top;
    return Math.min(1, Math.max(0, y / Math.max(1, total)));
  };

  function render() {
    queued = false;
    const p = progress();
    const target = Math.round(p * (indices.length - 1));
    // Nearest frame that has arrived, so scrolling ahead of the download still shows something.
    let index = target;
    while (index > 0 && !images[index]?.complete) index--;
    const img = images[index];
    if (img?.complete && img.naturalWidth && index !== current) {
      draw(img);
      current = index;
    }
    const active = Math.min(steps.length - 1, Math.floor(p * steps.length));
    steps.forEach((el, i) => el.toggleAttribute('data-active', i === active));
    if (bar) bar.style.transform = `scaleX(${p})`;
  }

  const request = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(render);
    }
  };

  const load = () => {
    indices.forEach((frame, i) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        loaded++;
        if (pct) pct.textContent = String(Math.round((loaded / indices.length) * 100));
        if (loaded === indices.length) loader?.setAttribute('hidden', '');
        if (i === 0 || Math.abs(i - Math.round(progress() * (indices.length - 1))) < 3) request();
      };
      img.src = `/sequence/frame_${String(frame).padStart(3, '0')}.webp`;
      images[i] = img;
    });
  };

  // Start downloading only when the section is about to be reached.
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        load();
      }
    },
    { rootMargin: '150% 0px' },
  );
  io.observe(section);

  new ResizeObserver(resize).observe(canvas);
  addEventListener('scroll', request, { passive: true });
  resize();
}
