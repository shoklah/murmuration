import type { Meta, StoryObj } from '@storybook/react-vite';
import { CallDemo } from './CallDemo';
import { panelView } from '@/panel/controller.js';
import { ANSWERING, play } from './play.js';

const at = (count?: number) => [async () => ({ view: (await play(count)).view() })];

const meta = {
  component: CallDemo,
  args: { people: [], messages: [], rooms: [], panel: panelView({ session: null, ctx: null, loading: true }) },
  parameters: { layout: 'fullscreen' },
  render: (args, { loaded }) => <CallDemo {...args} {...loaded.view} />,
} satisfies Meta<typeof CallDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Answering: Story = { loaders: at(ANSWERING) };
export const Filled: Story = { loaders: at() };
