import type { Meta, StoryObj } from '@storybook/react-vite';
import { PERCH } from '@/panel/sprites.js';
import { Sparkle, Sprite } from './Sprite';

const meta = {
  component: Sprite,
  args: { grid: PERCH, px: 2.5, body: 'var(--stage-1)' },
} satisfies Meta<typeof Sprite>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Perched: Story = {};
export const PerchedInGroup: Story = { args: { group: 'var(--group-2)' } };
export const SparkleSprite: Story = {
  name: 'Sparkle',
  render: () => <Sparkle px={2.5} />,
};
