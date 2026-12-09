import type { Meta, StoryObj } from '@storybook/react-vite';
import { vars } from '../theme';
import { Callout } from './callout';

const meta = {
  component: Callout,
  title: 'Callout',
} satisfies Meta<typeof Callout>;
export default meta;

type Story = StoryObj<typeof Callout>;

export const Info: Story = {
  args: {
    variant: 'info',
    title: 'Passkey Authentication',
    children: 'Accounts are identified by passkey without passwords or email.',
  },
};

export const Variants: Story = {
  render: () => (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: vars.space['3'], maxWidth: '480px' }}
    >
      <Callout variant="info" title="Info">
        Estimated defaults are prefilled from your previous movement.
      </Callout>
      <Callout variant="success" title="Saved">
        Cross-border movement recorded.
      </Callout>
      <Callout variant="warning" title="Notice">
        Movement is marked as canceled and excluded from stay totals.
      </Callout>
      <Callout variant="danger" title="Error">
        Unable to delete your last remaining passkey.
      </Callout>
    </div>
  ),
};
