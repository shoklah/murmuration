import type { Meta, StoryObj } from '@storybook/react-vite';
import { Ring } from './Ring';
import { Wire } from './Wire';

const label = (
  <h3 className="flex min-w-0 items-center gap-2">
    <span className="min-w-0 truncate font-heading text-room text-stage-1">S01 Arc01 · B</span>
    <span className="flex shrink-0 items-center gap-1 bg-stage-1 px-1 pb-0.5 text-count text-primary-foreground shadow-base-count">
      4<Ring solid color="var(--group-1)" />
    </span>
  </h3>
);

const meta = {
  component: Wire,
  args: {
    color: 'var(--stage-1)',
    ties: true,
    label,
    birds: [
      { key: 'ana', active: false, group: null, tied: false },
      { key: 'ben', active: false, group: null, tied: false },
      { key: 'cleo', active: false, group: null, tied: false },
    ],
  },
  render: args => (
    <div className="w-90">
      <Wire {...args} />
    </div>
  ),
} satisfies Meta<typeof Wire>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThreeBirds: Story = {};

export const TwoTiedOneActive: Story = {
  args: {
    birds: [
      { key: 'ana', active: true, group: null, tied: false },
      { key: 'cleo', active: false, group: 'var(--group-1)', tied: false },
      { key: 'dan', active: false, group: 'var(--group-1)', tied: true },
      { key: 'uma', active: false, group: null, tied: false },
    ],
  },
};

export const Crowded: Story = {
  args: {
    birds: Array.from({ length: 12 }, (_, i) => ({ key: `s${i}`, active: i % 5 === 0, group: null, tied: false })),
  },
};

export const GroupsMixed: Story = {
  args: {
    ties: false,
    birds: [
      { key: 'cleo', active: false, group: 'var(--group-2)', tied: false },
      { key: 'dan', active: false, group: 'var(--group-2)', tied: true },
      { key: 'tom', active: false, group: 'var(--group-3)', tied: false },
      { key: 'uma', active: false, group: 'var(--group-3)', tied: true },
    ],
  },
};
