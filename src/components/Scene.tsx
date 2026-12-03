import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { layoutScene, POLE_GUTTER } from '@/panel/picture.js';
import { drawBackdrop, drawBirds, frames, PALETTE_TOKENS } from '@/panel/scene-draw.js';
import type { Bird } from '@/components/Sprite';
import { useWidth } from '@/components/Wire';

/** A stage's lane: `color` a CSS colour, `line` what a screen reader hears for it, `extra` more of the label (a lone student's line and buttons), which shrinks itself (`min-w-0 truncate`) because the label does not clip. */
export type Lane = { key: string; label: string; count: number; color: string; line: string; flocks: { letter: string; birds: Bird[] }[]; extra?: ReactNode };

const LABEL_WIDTH = 150;

// The concrete colour of a `var(--x)` string, so the canvas paints from the tokens.
function resolve(styles: CSSStyleDeclaration, color: string) {
  const name = /^var\((--[\w-]+)\)$/.exec(color)?.[1];
  return name ? styles.getPropertyValue(name).trim() : color;
}

// The next frame: the 33 ms timer, then an animation frame, which a hidden document never gets.
function schedule(fn: () => void) {
  let frame = 0;
  const timer = setTimeout(() => { frame = requestAnimationFrame(fn); }, 33);
  return () => { clearTimeout(timer); cancelAnimationFrame(frame); };
}

/** The header: a pixel sunset with the title and `meta`, and one lane per stage where each room flies as a small flock. */
export function Scene({ title, meta, lanes }: { title: string; meta: ReactNode; lanes: Lane[] }) {
  const box = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const width = useWidth(box);
  const [labelWidths, setLabelWidths] = useState<number[]>([]);
  // The animation's clock, kept across redraws so a new view does not restart the flap and drift.
  const clock = useRef(0);
  const laneKeys = lanes.map(lane => lane.key).join();

  useLayoutEffect(() => {
    const read = () => {
      const next = lanes.map((_, i) => labels.current[i]?.offsetWidth ?? LABEL_WIDTH);
      setLabelWidths(prev => (prev.join() === next.join() ? prev : next));
    };
    read();
    const watch = new ResizeObserver(read);
    labels.current.forEach(el => el && watch.observe(el));
    return () => watch.disconnect();
  }, [laneKeys]); // the observer catches each label's later size changes

  const layout = layoutScene(lanes.map((lane, i) => ({
    flocks: lane.flocks.map(f => f.birds.length),
    labelWidth: labelWidths[i] ?? LABEL_WIDTH,
  })), width);

  useEffect(() => {
    const el = canvas.current!;
    el.width = width;
    el.height = layout.height;
    const ctx = el.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const styles = getComputedStyle(document.documentElement);
    const palette = Object.fromEntries(PALETTE_TOKENS.map(name => [name, styles.getPropertyValue(name).trim()]));
    // Left to right, so a flock's leader is drawn over the birds behind it.
    const birds = layout.lanes.flatMap((laid, i) => {
      const body = resolve(styles, lanes[i].color);
      return [...laid.birds].sort((a, b) => a.x - b.x).map((b, j) => {
        const bird = lanes[i].flocks[b.flock].birds[b.index];
        return { x: b.x, y: b.y, body, group: bird.group && resolve(styles, bird.group), active: bird.active, phase: j * 3 + i, room: b.flock };
      });
    });
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || birds.length === 0;
    const start = clock.current;
    return frames(t => {
      clock.current = start + t;
      drawBackdrop(ctx, { width, height: layout.height, palette });
      drawBirds(ctx, { birds, palette, t: clock.current });
    }, { still, schedule });
  });

  return (
    <header ref={box} className="relative" style={{ height: layout.height }}>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" style={{ imageRendering: 'pixelated' }} />
      <div className="absolute inset-x-3.5 top-3.5 flex items-baseline justify-between gap-2">
        <h1 className="font-heading text-title font-bold tracking-title text-headline title-shadow">{title}</h1>
        <span className="text-count text-muted-foreground">{meta}</span>
      </div>
      {lanes.length > 0 && (
        <ul>
          {lanes.map((lane, i) => (
            <li key={lane.key}>
              <span className="sr-only">{lane.line}</span>
              {/* The label grows up to its first flock's tag less 8 px, or to the right inset. */}
              <span ref={el => { labels.current[i] = el; }}
                className="absolute flex -translate-y-1/2 items-center gap-2 bg-background pr-1.5 pl-1 whitespace-nowrap shadow-label"
                style={{ left: POLE_GUTTER, top: layout.lanes[i].mid, maxWidth: layout.lanes[i].labelMax }}>
                <span aria-hidden className="shrink-0 font-heading text-lane" style={{ color: lane.color }}>{lane.label}</span>
                <span aria-hidden className="shrink-0 text-count tabular-nums">{lane.count}</span>
                {lane.extra}
              </span>
              {layout.lanes[i].tags.map(tag => (
                <span key={tag.flock} aria-hidden className="absolute font-heading text-tag" style={{ color: lane.color, left: tag.x, top: tag.y }}>
                  {lane.flocks[tag.flock].letter}{lane.flocks[tag.flock].birds.length}
                </span>
              ))}
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
