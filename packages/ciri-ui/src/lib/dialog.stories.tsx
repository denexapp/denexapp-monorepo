import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog';
import { Field, FieldLabel } from './field';
import { Input } from './input';

const meta = {
  component: Dialog,
  title: 'Dialog',
} satisfies Meta<typeof Dialog>;
export default meta;

type Story = StoryObj<typeof Dialog>;

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="primary">Open Dialog</Button>} />
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>Add Custom Checkpoint</DialogTitle>
          <DialogDescription>
            Create a private border checkpoint for your travel log.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Checkpoint Name</FieldLabel>
          <Input placeholder="e.g. Khorgos Rail Station" fullWidth />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost">Cancel</Button>} />
          <Button variant="primary">Save Checkpoint</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
