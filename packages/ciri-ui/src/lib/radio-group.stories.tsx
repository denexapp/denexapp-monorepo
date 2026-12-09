import type { Meta, StoryObj } from '@storybook/react-vite';
import { RadioGroup, RadioItem } from './radio-group';

const meta = {
  component: RadioGroup,
  title: 'RadioGroup',
} satisfies Meta<typeof RadioGroup>;
export default meta;

type Story = StoryObj<typeof RadioGroup>;

export const Default: Story = {
  render: () => (
    <RadioGroup defaultValue="arrival" orientation="horizontal">
      <RadioItem value="arrival">⏪ Arrival</RadioItem>
      <RadioItem value="departure">⏩ Departure</RadioItem>
    </RadioGroup>
  ),
};

export const CardVariant: Story = {
  render: () => (
    <RadioGroup defaultValue="plane" orientation="horizontal">
      <RadioItem value="plane" variant="card">
        Plane
      </RadioItem>
      <RadioItem value="train" variant="card">
        Train
      </RadioItem>
      <RadioItem value="car" variant="card">
        Car
      </RadioItem>
      <RadioItem value="bus" variant="card">
        Bus
      </RadioItem>
      <RadioItem value="ferry" variant="card">
        Ferry
      </RadioItem>
      <RadioItem value="walking" variant="card">
        Walking
      </RadioItem>
    </RadioGroup>
  ),
};
