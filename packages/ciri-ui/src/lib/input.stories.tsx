import type { Meta, StoryObj } from '@storybook/react-vite';
import { vars } from '../theme';
import { Input } from './input';

const meta = {
  component: Input,
  title: 'Input',
} satisfies Meta<typeof Input>;
export default meta;

type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: {
    placeholder: 'Checkpoint name (e.g. Almaty Airport)',
    size: 'md',
    fullWidth: true,
  },
};

export const States: Story = {
  render: () => (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: vars.space['3'], maxWidth: '360px' }}
    >
      <Input size="sm" placeholder="Small input" fullWidth />
      <Input size="md" placeholder="Default input" fullWidth />
      <Input size="md" defaultValue="Invalid value" invalid fullWidth />
      <Input size="md" defaultValue="Disabled input" disabled fullWidth />
    </div>
  ),
};
