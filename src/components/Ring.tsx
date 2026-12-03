/** A working group's ring: a hollow square in the group's colour; `solid` for the one on a room's count. */
export function Ring({ color, solid }: { color: string; solid?: boolean }) {
  return solid
    ? <i aria-hidden className="inline-block size-[9px] shrink-0 border-2 border-background" style={{ background: color }} />
    : <i aria-hidden className="inline-block size-2.5 shrink-0 border-[3px]" style={{ borderColor: color }} />;
}
