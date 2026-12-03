import type { CSSProperties } from 'react';
import { cells, SPARK } from '@/panel/sprites.js';

/** A student as a bird: `group` is a CSS colour, or null; `tied`: the bird sits with the one before it, same working group. */
export type Bird = { key: string; active: boolean; group: string | null; tied: boolean };

const FILLS = { shine: 'fill-sprite-shine', ink: 'fill-sprite-ink', star: 'fill-star' };

/** One pixel sprite as crisp SVG, `px` pixels per cell: body cells in `body`, group cells in `group` (else `body`). */
export function Sprite({ grid, px, body, group, className, style }: {
  grid: string[]; px: number; body: string; group?: string | null; className?: string; style?: CSSProperties;
}) {
  const w = grid[0].length, h = grid.length;
  return (
    <svg aria-hidden className={className} style={style} shapeRendering="crispEdges"
      width={w * px} height={h * px} viewBox={`0 0 ${w} ${h}`}>
      {cells(grid).map(({ x, y, role }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1}
          fill={role === 'body' ? body : role === 'group' ? group ?? body : undefined}
          className={role === 'body' || role === 'group' ? undefined : FILLS[role]} />
      ))}
    </svg>
  );
}

/** The sparkle above an active student's bird. */
export function Sparkle({ px, className, style }: { px: number; className?: string; style?: CSSProperties }) {
  return <Sprite grid={SPARK} px={px} body="var(--star)" className={className} style={style} />;
}
