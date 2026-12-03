import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { PERCH } from '@/panel/sprites.js';
import { perchXs, POLE_GUTTER, wireY, WIRE_HEIGHT } from '@/panel/picture.js';
import { Sparkle, Sprite } from '@/components/Sprite';
import type { Bird } from '@/components/Sprite';

const PERCH_PX = 2.5;

/** The width of an element, kept up to date; 360 until measured. */
export function useWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(360);
  useLayoutEffect(() => {
    const el = ref.current!;
    const read = () => setWidth(Math.round(el.clientWidth));
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref]);
  return width;
}

/** A room's wire off the pole in its stage colour, one perched bird per student; `label` sits above it at the left. */
export function Wire({ color, birds, ties, label }: { color: string; birds: Bird[]; ties: boolean; label: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const width = useWidth(box);
  const tied = birds.map(b => ties && b.tied);
  const xs = perchXs(tied, width);
  const steps = [];
  for (let x = 22; x < width; x += 4) steps.push(x);
  // A run: a bird and the tied birds that follow it; the wire under it takes the group's colour.
  const runs: { from: number; to: number }[] = [];
  tied.forEach((t, i) => {
    if (!t || i === 0) return;
    const last = runs.at(-1);
    if (last && last.to === i - 1) last.to = i;
    else runs.push({ from: i - 1, to: i });
  });
  // The label's box stops 4 px before the first bird's sparkle (13 px right of its sprite's left edge);
  // it does not clip, so a `min-w-0 truncate` name shrinks while a `shrink-0` count stays whole.
  const labelEnd = birds.length ? xs[0] - 5 : width;
  return (
    <div ref={box} className="relative" style={{ height: WIRE_HEIGHT }}>
      <svg aria-hidden className="absolute inset-0 size-full" shapeRendering="crispEdges">
        {steps.map(x => <rect key={x} x={x} y={wireY(x, width)} width={4} height={2} fill={color} />)}
        {runs.map(({ from, to }) => (
          <rect key={from} x={xs[from] - 14} y={wireY(xs[from], width)} width={xs[to] - xs[from] + 32} height={4}
            fill={birds[from].group ?? undefined} />
        ))}
        <rect x={4} y={54} width={20} height={4} className="fill-pole-lit" />
      </svg>
      <div className="absolute top-1.5 flex items-center gap-2" style={{ left: POLE_GUTTER, width: labelEnd - POLE_GUTTER }}>
        {label}
      </div>
      {birds.map((b, i) => (
        <span key={b.key} aria-hidden className="absolute" style={{ left: xs[i] - 14, top: wireY(xs[i], width) - 24 }}>
          <Sprite grid={PERCH} px={PERCH_PX} body={color} group={b.group} className="block" />
          {b.active && <Sparkle px={PERCH_PX} className="absolute" style={{ left: 13, top: -14 }} />}
        </span>
      ))}
    </div>
  );
}
