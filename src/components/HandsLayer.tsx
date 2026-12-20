import React, { memo, useEffect, useRef } from 'react';
import { FINGER_META, getKeyDefinition } from '../data/keyboard';
import { keyCenter } from './keyGeometry';

const INK = '#233046';

interface Finger {
  id: string;
  home: string;
  color: string;
  /** ゆびの つけね */
  base: [number, number];
  width: number;
}

const MIRROR = 1076;
const left: Finger[] = [
  { id: 'left-pinky', home: 'a', color: FINGER_META['left-pinky'].color, base: [142, 424], width: 40 },
  { id: 'left-ring', home: 's', color: FINGER_META['left-ring'].color, base: [204, 398], width: 44 },
  { id: 'left-middle', home: 'd', color: FINGER_META['left-middle'].color, base: [268, 392], width: 46 },
  { id: 'left-index', home: 'f', color: FINGER_META['left-index'].color, base: [330, 404], width: 46 },
  { id: 'left-thumb', home: ' ', color: FINGER_META.thumb.color, base: [348, 462], width: 48 },
];
const FINGERS: Finger[] = [
  ...left,
  ...left.map((f) => {
    const id = f.id.replace('left', 'right');
    return {
      ...f,
      id,
      home: { a: ';', s: 'l', d: 'k', f: 'j', ' ': ' ' }[f.home]!,
      color: f.id === 'left-thumb' ? f.color : FINGER_META[id as keyof typeof FINGER_META].color,
      base: [MIRROR - f.base[0], f.base[1]] as [number, number],
    };
  }),
];

function homeTip(f: Finger): [number, number] {
  if (f.id === 'left-thumb') return [396, 334];
  if (f.id === 'right-thumb') return [MIRROR - 396, 334];
  const [x, y] = keyCenter(f.home);
  return [x, y + 16];
}

function targetTip(key: string): { finger: string; tip: [number, number] } | null {
  if (key === ' ') return { finger: 'right-thumb', tip: [628, 330] };
  const def = getKeyDefinition(key);
  if (!def) return null;
  const [x, y] = keyCenter(key);
  return { finger: def.finger, tip: [x, y + 16] };
}

/** つけねから ゆびさきまでの ゆるい カーブ */
function fingerPath(f: Finger, [x, y]: [number, number]): string {
  const [bx, by] = f.base;
  const side = f.id.startsWith('left') ? -1 : 1;
  const reach = Math.max(0, 260 - Math.abs(by - y)) / 260;
  const cx = (bx + x) / 2 + side * (10 + reach * 26);
  const cy = (by + y) / 2 - 12;
  return `M${bx} ${by} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
}

interface HandsLayerProps {
  /** いま 打つキー。null なら ホームポジションで まつ */
  target: string | null;
}

/**
 * キーボードの上に かさねる 白い てぶくろ。
 * 打つ指だけが ホームから 目標のキーへ のびる。
 */
export const HandsLayer: React.FC<HandsLayerProps> = memo(({ target }) => {
  const root = useRef<SVGGElement>(null);
  const tips = useRef(FINGERS.map(homeTip));

  useEffect(() => {
    const g = root.current;
    if (!g) return;
    const aim = target ? targetTip(target) : null;
    const activeIndex = aim ? FINGERS.findIndex((f) => f.id === aim.finger) : -1;
    const goals = FINGERS.map((f, i) => (aim && i === activeIndex ? aim.tip : homeTip(f)));

    const nodes = FINGERS.map((f) => ({
      paths: g.querySelectorAll<SVGPathElement>(`[data-finger="${f.id}"] path`),
      nail: g.querySelector<SVGCircleElement>(`[data-finger="${f.id}"] circle`)!,
    }));
    const front = g.querySelector<SVGGElement>('[data-front]')!;
    const frontPaths = front.querySelectorAll('path');
    const frontNail = front.querySelector('circle')!;
    front.style.display = activeIndex >= 0 ? '' : 'none';
    if (activeIndex >= 0) {
      const w = FINGERS[activeIndex].width;
      frontPaths[0].setAttribute('stroke-width', String(w + 9));
      frontPaths[1].setAttribute('stroke-width', String(w));
      frontNail.setAttribute('fill', FINGERS[activeIndex].color);
    }

    const draw = () => {
      FINGERS.forEach((f, i) => {
        const d = fingerPath(f, tips.current[i]);
        nodes[i].paths.forEach((p) => p.setAttribute('d', d));
        nodes[i].nail.setAttribute('cx', String(tips.current[i][0]));
        nodes[i].nail.setAttribute('cy', String(tips.current[i][1]));
        if (i === activeIndex) {
          frontPaths.forEach((p) => p.setAttribute('d', d));
          frontNail.setAttribute('cx', String(tips.current[i][0]));
          frontNail.setAttribute('cy', String(tips.current[i][1]));
        }
      });
    };

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const k = calm ? 1 : 1 - Math.exp(-(now - last) / 42);
      last = now;
      let moving = false;
      tips.current = tips.current.map(([x, y], i) => {
        const [gx, gy] = goals[i];
        if (Math.abs(gx - x) + Math.abs(gy - y) < 0.6) return [gx, gy];
        moving = true;
        return [x + (gx - x) * k, y + (gy - y) * k];
      });
      draw();
      if (moving) raf = requestAnimationFrame(step);
    };
    draw();
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const palm = (mirror: boolean) => (
    <path
      transform={mirror ? `translate(${MIRROR} 0) scale(-1 1)` : undefined}
      d="M116 430 C112 396 150 384 190 380 C240 368 310 372 352 396 C392 424 396 470 384 540 H130 C112 500 116 470 116 430 Z"
      fill="#fff"
      stroke={INK}
      strokeWidth="5"
    />
  );

  return (
    <g ref={root} className="hands-layer" aria-hidden="true">
      <g opacity="0.5">
        {palm(false)}
        {palm(true)}
        {FINGERS.map((f) => (
          <g key={f.id} data-finger={f.id} fill="none" strokeLinecap="round">
            <path stroke={INK} strokeWidth={f.width + 9} />
            <path stroke="#fff" strokeWidth={f.width} />
            <circle r="13" fill={f.color} />
          </g>
        ))}
      </g>
      <g data-front fill="none" strokeLinecap="round" opacity="0.94">
        <path stroke={INK} />
        <path stroke="#fff" />
        <circle r="15" stroke={INK} strokeWidth="3" />
      </g>
    </g>
  );
});
HandsLayer.displayName = 'HandsLayer';
