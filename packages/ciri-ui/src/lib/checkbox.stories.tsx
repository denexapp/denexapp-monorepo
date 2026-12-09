import type { Meta, StoryObj } from '@storybook/react-vite';
import { vars } from '../theme';
import { Checkbox } from './checkbox';

const meta = {
  component: Checkbox,
  title: 'Checkbox',
} satisfies Meta<typeof Checkbox>;
export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {
  args: {
    children: 'Include time of crossing',
    defaultChecked: false,
  },
};

export const Group: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: vars.space['2.5'] }}>
      <Checkbox defaultChecked>Transfer</Checkbox>
      <Checkbox>Transit without visa</Checkbox>
      <Checkbox>Canceled</Checkbox>
      <Checkbox disabled defaultChecked>
        Locked option
      </Checkbox>
    </div>
  ),
};
