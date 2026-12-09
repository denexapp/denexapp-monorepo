import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldLabel } from './field';
import { Select } from './select';

const meta = {
  component: Select,
  title: 'Select',
} satisfies Meta<typeof Select>;
export default meta;

type Story = StoryObj<typeof Select>;

const regionItems = [
  { value: 'KZ', label: '🇰🇿 Kazakhstan' },
  { value: 'HK', label: '🇭🇰 Hong Kong' },
  { value: 'JP', label: '🇯🇵 Japan' },
  { value: 'DE', label: '🇩🇪 Germany' },
];

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: '320px' }}>
      <Field>
        <FieldLabel>Region</FieldLabel>
        <Select items={regionItems} defaultValue="KZ" fullWidth />
      </Field>
    </div>
  ),
};

export const WithPlaceholder: Story = {
  render: () => (
    <div style={{ maxWidth: '320px' }}>
      <Select items={regionItems} placeholder="Choose a region…" fullWidth />
    </div>
  ),
};
