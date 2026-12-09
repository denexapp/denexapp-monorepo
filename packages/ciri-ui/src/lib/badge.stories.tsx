import type { Meta, StoryObj } from '@storybook/react-vite';
import { palette, vars } from '../theme';
import { Badge } from './badge';

const meta = {
  component: Badge,
  title: 'Badge',
} satisfies Meta<typeof Badge>;
export default meta;

type Story = StoryObj<typeof Badge>;

export const Default: Story = {
  args: {
    children: 'Predefined',
    variant: 'neutral',
    size: 'sm',
  },
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: vars.space['2'], flexWrap: 'wrap', alignItems: 'center' }}>
      <Badge variant="neutral">Neutral</Badge>
      <Badge variant="accent">Departure</Badge>
      <Badge variant="success">Arrival</Badge>
      <Badge variant="warning">Transfer</Badge>
      <Badge variant="danger">Canceled</Badge>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: vars.space['2'], alignItems: 'center' }}>
      <Badge size="sm" variant="accent">
        Small
      </Badge>
      <Badge size="md" variant="accent">
        Medium
      </Badge>
    </div>
  ),
};

export const TokenOverride: Story = {
  args: {
    children: 'Custom Token',
    tokenOverrides: {
      bg: palette.amber500,
      text: palette.neutral950,
      radius: vars.radius.sm,
    },
  },
};
