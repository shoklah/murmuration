import type { Meta, StoryObj } from '@storybook/react-vite';
import { CallDemo } from './CallDemo';
import { play } from './play.js';

const at = (count?: number) => [async () => (await play(count)).view()];

const meta = {
  component: CallDemo,
  args: { people: [], messages: [], rooms: [], panel: null! },
  parameters: { layout: 'fullscreen' },
  render: (_, { loaded }) => <CallDemo {...loaded as Parameters<typeof CallDemo>[0]} />,
} satisfies Meta<typeof CallDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Answering: Story = { loaders: at(18) };
export const Filled: Story = { loaders: at() };
