import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldDescription, FieldError, FieldLabel } from './field';
import { Input } from './input';

const meta = {
  component: Field,
  title: 'Field',
} satisfies Meta<typeof Field>;
export default meta;

type Story = StoryObj<typeof Field>;

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: '360px' }}>
      <Field>
        <FieldLabel>Stamp Page</FieldLabel>
        <Input type="number" min={1} placeholder="e.g. 14" fullWidth />
        <FieldDescription>Passport page where the officer stamped your entry.</FieldDescription>
      </Field>
    </div>
  ),
};

export const WithError: Story = {
  render: () => (
    <div style={{ maxWidth: '360px' }}>
      <Field invalid>
        <FieldLabel>Document Title</FieldLabel>
        <Input defaultValue="" invalid fullWidth />
        <FieldError match>Document title is required.</FieldError>
      </Field>
    </div>
  ),
};
