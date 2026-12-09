export const MOVEMENT_TYPES = ['arrival', 'departure'] as const;
export type MovementType = (typeof MOVEMENT_TYPES)[number];

export const TRANSPORT_MODES = ['car', 'train', 'bus', 'plane', 'ferry', 'walking'] as const;
export type TransportMode = (typeof TRANSPORT_MODES)[number];

export const MOVEMENT_ADDITIONAL_STATUSES = [
  'transfer',
  'transit_without_visa',
  'canceled',
] as const;
export type MovementAdditionalStatus = (typeof MOVEMENT_ADDITIONAL_STATUSES)[number];

export const MOVEMENT_TYPE_LABELS: Record<MovementType, string> = {
  arrival: 'Arrival',
  departure: 'Departure',
};

export const TRANSPORT_MODE_LABELS: Record<TransportMode, string> = {
  plane: 'Plane',
  train: 'Train',
  car: 'Car',
  bus: 'Bus',
  ferry: 'Ferry',
  walking: 'Walking',
};

export const ADDITIONAL_STATUS_LABELS: Record<MovementAdditionalStatus, string> = {
  transfer: 'Transfer',
  transit_without_visa: 'Transit without visa',
  canceled: 'Canceled',
};

export type DomainErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'CONFLICT';

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: DomainErrorCode; error: string };

export interface RegionDto {
  id: string;
  name: string;
  isoCode: string;
  icon: string | null;
}

export interface BorderCheckpointDto {
  id: string;
  name: string;
  regionId: string;
  userId: string | null;
}

export interface DocumentDto {
  id: string;
  name: string;
  number: string | null;
  issueDate: string | null;
  expiryDate: string | null;
  regionId: string | null;
  mainDocumentId: string | null;
  mainDocumentPage: number | null;
  scans: string[];
}

export interface CrossBorderMovementDto {
  id: string;
  number: number;
  name: string;
  date: string;
  isDatetime: boolean;
  type: MovementType;
  way: TransportMode | null;
  additionalStatus: MovementAdditionalStatus[];
  stampPage: number | null;
  regionId: string | null;
  borderCheckpointId: string | null;
  proofOfCrossingDocumentId: string | null;
  documentIds: string[];
}

export interface MovementDefaults {
  number: number;
  type: MovementType;
  regionId: string | null;
  date: string | null;
  way: TransportMode | null;
  name: string | null;
}
