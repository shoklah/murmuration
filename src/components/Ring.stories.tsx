import type { Meta, StoryObj } from '@storybook/react-vite';
import { Ring } from './Ring';

const GROUPS = [1, 2, 3, 4].map(n => `var(--group-${n})`);

const meta = {
  component: Ring,
  args: { color: GROUPS[0] },
  render: args => (
    <div className="flex items-center gap-3">
      {GROUPS.map(color => <Ring key={color} {...args} color={color} />)}
    </div>
  ),
} satisfies Meta<typeof Ring>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Hollow: Story = {};
export const Solid: Story = { args: { solid: true } };
