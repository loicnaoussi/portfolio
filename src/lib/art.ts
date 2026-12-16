/**
 * Deterministic decoration data (mosaic portrait, tile cloud, drifting tiles, panel art).
 * Rendered as plain elements by the components and positioned by the generated stylesheet
 * /art.css, so pages carry no inline style attributes (strict hash-based CSP).
 */

export const palette = {
  navy: '#14243A',
  royal: '#003E8F',
  sky: '#ADD0FF',
  gold: '#FFD482',
  amber: '#8F5E01',
  brown: '#4F3B15',
  ivory: '#F4F7FF',
} as const;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Which 32 px cells of the 576×832 portrait carry the subject (18 columns). */
const MASK =
  '........................####.............#.####...........########.........#########.........#########..........#########.........#########.........#########.........#########...#......########...#......########..........#########...#.....#############....##############..####################################################################.##################.#################.################################################.#.####...##.##.#.....##..................';
const COLS = 18;
export const TILE = 32;

export interface MosaicTile {
  x: number;
  y: number;
  sx: number;
  sy: number;
  r: number;
  k: number;
  d: number;
}

export const mosaic: MosaicTile[] = (() => {
  const rnd = rng(11);
  const out: MosaicTile[] = [];
  for (let i = 0; i < MASK.length; i++) {
    if (MASK[i] !== '#') continue;
    const r = Math.floor(i / COLS);
    const c = i % COLS;
    const dist = Math.hypot(c - 8.5, r - 10);
    out.push({
      x: c * TILE,
      y: r * TILE,
      sx: Math.round((rnd() - 0.5) * 1040),
      sy: Math.round((rnd() - 0.5) * 840),
      r: Math.round((rnd() - 0.5) * 240),
      k: +(0.25 + rnd() * 0.95).toFixed(2),
      d: +(0.25 + dist * 0.045 + rnd() * 0.25).toFixed(2),
    });
  }
  return out;
})();

const tileColors = [palette.gold, palette.sky, palette.royal, palette.amber, palette.ivory, palette.brown];

export const cloud = (() => {
  const rnd = rng(23);
  return Array.from({ length: 120 }, (_, i) => {
    const w = 8 + Math.round(rnd() * 34);
    return {
      left: +(34 + rnd() * 64).toFixed(1),
      top: +(2 + rnd() * 94).toFixed(1),
      w,
      h: Math.round(w * 0.66),
      color: tileColors[i % tileColors.length],
      o: +(0.25 + rnd() * 0.65).toFixed(2),
      z: Math.round(-2700 + rnd() * 2900),
    };
  });
})();

export const drift = (() => {
  const rnd = rng(37);
  return Array.from({ length: 26 }, (_, i) => {
    const w = 8 + Math.round(rnd() * 30);
    return {
      left: +(rnd() * 100).toFixed(1),
      top: +(rnd() * 100).toFixed(1),
      w,
      h: Math.round(w * 0.66),
      color: tileColors[i % tileColors.length],
      o: +(0.15 + rnd() * 0.4).toFixed(2),
      dx: Math.round((rnd() - 0.5) * 120),
      dy: Math.round((rnd() - 0.5) * 90),
      t: +(6 + rnd() * 8).toFixed(1),
      delay: +(rnd() * 6).toFixed(1),
    };
  });
})();

/** Floating card of each project in the 3D cloud: position and depth. */
export const cardSlots = [
  { left: 62, top: 300, w: 230, h: 150, z: -200 },
  { left: 80, top: 150, w: 170, h: 112, z: -720 },
  { left: 76, top: 560, w: 180, h: 104, z: -1240 },
  { left: 54, top: 620, w: 160, h: 96, z: -1760 },
  { left: 88, top: 400, w: 120, h: 120, z: -2280 },
];

export const ART_CELLS = 48;
const artPalettes: Record<string, string[]> = {
  royal: [palette.sky, palette.ivory, palette.navy, palette.gold],
  sky: [palette.navy, palette.royal, palette.ivory, palette.gold],
  brown: [palette.gold, palette.amber, palette.navy, palette.ivory],
  outline: [palette.gold, palette.sky, palette.royal, palette.brown],
  gold: [palette.navy, palette.royal, palette.ivory, palette.brown],
};

export const panelArt = (() => {
  const rnd = rng(53);
  return Object.fromEntries(
    Object.entries(artPalettes).map(([theme, colors]) => [
      theme,
      Array.from({ length: ART_CELLS }, () => ({
        color: colors[Math.floor(rnd() * colors.length)],
        d: +(rnd() * 3).toFixed(2),
      })),
    ]),
  );
})();

/** The generated stylesheet served at /art.css. */
export function artCss(): string {
  const css: string[] = [];
  mosaic.forEach((t, i) => {
    css.push(
      `.mt:nth-child(${i + 1}){left:${t.x}px;top:${t.y}px;background-position:-${t.x}px -${t.y}px;--sx:${t.sx}px;--sy:${t.sy}px;--r:${t.r}deg;--k:${t.k};--d:${t.d}s}`,
    );
  });
  cloud.forEach((t, i) => {
    css.push(
      `.ct:nth-child(${i + 1}){left:${t.left}%;top:${t.top}%;width:${t.w}px;height:${t.h}px;background:${t.color};--z:${t.z};--o:${t.o}}`,
    );
  });
  cardSlots.forEach((s, i) => {
    css.push(`.wcard:nth-child(${i + 1}){left:${s.left}%;top:${s.top}px;width:${s.w}px;height:${s.h}px;--z:${s.z}}`);
  });
  drift.forEach((t, i) => {
    css.push(
      `.drift:nth-child(${i + 1}){left:${t.left}%;top:${t.top}%;width:${t.w}px;height:${t.h}px;background:${t.color};opacity:${t.o};--dx:${t.dx}px;--dy:${t.dy}px;--t:${t.t}s;--d:-${t.delay}s}`,
    );
  });
  for (const [theme, cells] of Object.entries(panelArt)) {
    cells.forEach((c, i) => {
      css.push(`.art-${theme} .art-in span:nth-child(${i + 1}){background:${c.color};--d:${c.d}s}`);
    });
  }
  return css.join('\n');
}
