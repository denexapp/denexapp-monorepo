import type { Meta, StoryObj } from '@storybook/react-vite';
import { CiriUi } from './ciri-ui';
import { Tab, Tabs, TabsList, TabsPanel } from './tabs';

const meta = {
  component: Tabs,
  title: 'Tabs',
} satisfies Meta<typeof Tabs>;
export default meta;

type Story = StoryObj<typeof Tabs>;

export const Default: Story = {
  render: () => (
    <Tabs defaultValue="profile">
      <TabsList>
        <Tab value="profile">Profile & Passkeys</Tab>
        <Tab value="checkpoints">Checkpoints</Tab>
        <Tab value="documents">Documents</Tab>
      </TabsList>
      <TabsPanel value="profile">
        <CiriUi title="Profile & Passkeys" description="Manage your account label and passkeys." />
      </TabsPanel>
      <TabsPanel value="checkpoints">
        <CiriUi title="Checkpoints" description="Predefined and custom border checkpoints." />
      </TabsPanel>
      <TabsPanel value="documents">
        <CiriUi title="Documents" description="Passports, visas, and proof-of-crossing files." />
      </TabsPanel>
    </Tabs>
  ),
};
