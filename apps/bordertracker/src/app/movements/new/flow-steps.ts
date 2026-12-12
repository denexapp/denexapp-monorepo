export interface FlowStepDefinition {
  id: 'basics' | 'location' | 'transport' | 'documents' | 'details';
  index: number;
  label: string;
  shortLabel: string;
  description: string;
}

export const FLOW_STEPS = [
  {
    id: 'basics',
    index: 1,
    label: 'Direction & Date',
    shortLabel: 'Basics',
    description: 'Choose whether you arrived or departed and when you crossed.',
  },
  {
    id: 'location',
    index: 2,
    label: 'Region & Checkpoint',
    shortLabel: 'Location',
    description: 'Select the country or territory and optional border checkpoint.',
  },
  {
    id: 'transport',
    index: 3,
    label: 'Transport Mode',
    shortLabel: 'Transport',
    description: 'Record how you crossed the border.',
  },
  {
    id: 'documents',
    index: 4,
    label: 'Documents & Stamp',
    shortLabel: 'Documents',
    description: 'Link border control documents, proof of crossing, and passport stamp page.',
  },
  {
    id: 'details',
    index: 5,
    label: 'Details & Review',
    shortLabel: 'Review',
    description: 'Review saved details and customize display name, movement number, or status.',
  },
] as const satisfies ReadonlyArray<FlowStepDefinition>;

export type FlowStepId = (typeof FLOW_STEPS)[number]['id'];

export function resolveFlowStep(raw: string | undefined): FlowStepId {
  if (!raw) return 'basics';
  const match = FLOW_STEPS.find((step) => step.id === raw);
  return match ? match.id : 'basics';
}

export function getNextFlowStep(step: FlowStepId): FlowStepId | null {
  const currentIndex = FLOW_STEPS.findIndex((s) => s.id === step);
  if (currentIndex === -1 || currentIndex >= FLOW_STEPS.length - 1) {
    return null;
  }
  return FLOW_STEPS[currentIndex + 1].id;
}

export function getPrevFlowStep(step: FlowStepId): FlowStepId | null {
  const currentIndex = FLOW_STEPS.findIndex((s) => s.id === step);
  if (currentIndex <= 0) {
    return null;
  }
  return FLOW_STEPS[currentIndex - 1].id;
}

export function resolveReturnHref(rawFrom: string | undefined): '/dashboard' | '/movements' {
  return rawFrom === 'dashboard' ? '/dashboard' : '/movements';
}
