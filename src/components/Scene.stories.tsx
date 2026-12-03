import type { Meta, StoryObj } from '@storybook/react-vite';
import { User, Users } from 'lucide-react';
import { fn } from 'storybook/test';
import { Button } from '@/components/ui/button';
import { Scene } from './Scene';
import type { Lane } from './Scene';

// A room's flock of `n` birds: `active` lists the active ones, `groups[i]` bird i's group colour.
const flock = (letter: string, n: number, active: number[] = [], groups: (string | null)[] = []) => ({
  letter,
  birds: Array.from({ length: n }, (_, i) => ({
    key: `${letter}${i}`, active: active.includes(i), group: groups[i] ?? null, tied: i > 0 && !!groups[i] && groups[i] === groups[i - 1],
  })),
});

const lane = (key: string, label: string, stage: number, flocks: Lane['flocks'], extra?: Lane['extra']): Lane => {
  const count = flocks.reduce((sum, f) => sum + f.birds.length, 0);
  const rooms = flocks.map(f => `room ${f.letter} ${f.birds.length}`).join(', ');
  return { key, label, count, color: `var(--stage-${stage})`, line: `${label}: ${count} ${count === 1 ? 'student' : 'students'}, ${rooms}`, flocks, extra };
};

const g1 = 'var(--group-1)', g2 = 'var(--group-2)', g3 = 'var(--group-3)';

const meta = {
  component: Scene,
  args: { title: 'Murmuration', meta: '28 answers', lanes: [] },
  render: args => (
    <div className="w-90">
      <Scene {...args} />
    </div>
  ),
} satisfies Meta<typeof Scene>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Short: Story = { args: { meta: null } };

export const FiveLanes: Story = {
  args: {
    lanes: [
      lane('S01ARC01', 'S01 Arc01', 1, [flock('A', 4, [], [g1, g1, g1]), flock('B', 4, [0, 1])]),
      lane('S02SE', 'S02 SE', 2, [flock('A', 4, [0])]),
      lane('S02DS', 'S02 DS', 3, [flock('A', 4, [], [null, g2, g2]), flock('B', 3)]),
      lane('S03SE', 'S03 SE', 4, [flock('A', 3, [0], [null, g3, g3]), flock('B', 3)]),
      lane('S03DS', 'S03 DS', 5, [flock('A', 3)]),
    ],
  },
};

export const Wrapped: Story = {
  args: {
    lanes: [lane('S02DS', 'S02 DS', 3, [flock('A', 4, [1]), flock('B', 4), flock('C', 4, [], [g2, g2]), flock('D', 3)])],
  },
};

export const LoneStage: Story = {
  args: {
    lanes: [
      lane('S01ARC01', 'S01 Arc01', 1, [flock('A', 4), flock('B', 4)]),
      lane('S04DE', 'S04 DE', 2, [flock('A', 1, [0])], (
        <>
          <span className="min-w-0 truncate text-muted-foreground" title="Bartholomew-Alexander is alone">Bartholomew-Alexander is alone</span>
          <Button variant="secondary" size="icon-sm" aria-label="Keep Bartholomew-Alexander alone" title="Keep Bartholomew-Alexander alone" aria-pressed onClick={fn()}>
            <User />
          </Button>
          <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-foreground"
            aria-label="Bartholomew-Alexander joins S01 Arc01 · A" title="Bartholomew-Alexander joins S01 Arc01 · A" aria-pressed={false} onClick={fn()}>
            <Users />
          </Button>
        </>
      )),
    ],
  },
};

export const RoomOfNine: Story = {
  args: {
    lanes: [lane('S03SE', 'S03 SE', 4, [flock('A', 9, [0, 4], [null, g1, g1, null, g2, g2])])],
  },
};
