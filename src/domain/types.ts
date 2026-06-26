export type RoleId = 'MT' | 'ST' | 'D1' | 'D2' | 'D3' | 'D4' | 'H1' | 'H2';
export type RoleGroup = 'TH' | 'DPS';
export type Timing = 'early' | 'late';
export type TruthState = 'unknown' | 'true' | 'false';
export type PhaseId = 'gc1' | 'element1' | 'gc2' | 'element2';
export type PhaseTruth = 'true' | 'false';
export type PhaseTruthMap = Partial<Record<PhaseId, PhaseTruth>>;

export type DebuffType =
  | 'waterCompression'
  | 'forkedLightning'
  | 'accelerationBomb'
  | 'curseShriek'
  | 'chaosFire'
  | 'chaosWater';

export type Player = { id: RoleId; group: RoleGroup };

export type AssignedDebuff = {
  type: DebuffType;
  timing: Timing;
  sourcePhase: PhaseId;
  truthState: TruthState;
};

export type ElementType = 'fire' | 'water';

export type GrandCrossResult = {
  waterCompression: RoleId[];
  forkedLightning: RoleId[];
  curseShriek: RoleId[];
  idleAcceleration: RoleId[];
  accelerationBomb: RoleId[];
  waterLightningTiming: Timing;
  accelerationTimingByRole: Partial<Record<RoleId, Timing>>;
};

export type AppState = {
  players: Player[];
  playerOrder: RoleId[];
  assignments: Record<RoleId, AssignedDebuff[]>;
  gc1Result?: GrandCrossResult;
  gc2Result?: GrandCrossResult;
  element1?: ElementType;
  element2?: ElementType;
  phaseTruths: PhaseTruthMap;
  message?: string;
};

export const ALL_ROLE_IDS: RoleId[] = [
  'MT',
  'ST',
  'D1',
  'D2',
  'D3',
  'D4',
  'H1',
  'H2',
];
