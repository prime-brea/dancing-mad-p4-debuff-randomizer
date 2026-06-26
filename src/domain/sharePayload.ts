import { PLAYERS, createEmptyAssignments, createInitialState } from './players';
import type {
  AppState,
  AssignedDebuff,
  DebuffType,
  ElementType,
  GrandCrossResult,
  PhaseId,
  PhaseTruthMap,
  RoleId,
  Timing,
  TruthState,
} from './types';
import { ALL_ROLE_IDS } from './types';

const APP_ID = 'yosei-p4-debuff-randomizer';
const APP_VERSION = 2;

export type SharePayload = {
  app: typeof APP_ID;
  version: typeof APP_VERSION;
  createdAt: string;
  playerOrder: RoleId[];
  element1?: ElementType;
  element2?: ElementType;
  phaseTruths: PhaseTruthMap;
  assignments: Record<RoleId, AssignedDebuff[]>;
  gc1Result?: GrandCrossResult;
  gc2Result?: GrandCrossResult;
};

const DEBUFF_TYPES: DebuffType[] = [
  'waterCompression',
  'forkedLightning',
  'accelerationBomb',
  'curseShriek',
  'chaosFire',
  'chaosWater',
];

const TIMINGS: Timing[] = ['early', 'late'];
const TRUTH_STATES: TruthState[] = ['unknown', 'true', 'false'];
const PHASE_IDS: PhaseId[] = ['gc1', 'element1', 'gc2', 'element2'];
const ELEMENT_TYPES: ElementType[] = ['fire', 'water'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isRoleId(value: unknown): value is RoleId {
  return typeof value === 'string' && ALL_ROLE_IDS.includes(value as RoleId);
}

function isDebuffType(value: unknown): value is DebuffType {
  return typeof value === 'string' && DEBUFF_TYPES.includes(value as DebuffType);
}

function isTiming(value: unknown): value is Timing {
  return typeof value === 'string' && TIMINGS.includes(value as Timing);
}

function isTruthState(value: unknown): value is TruthState {
  return typeof value === 'string' && TRUTH_STATES.includes(value as TruthState);
}

function isPhaseId(value: unknown): value is PhaseId {
  return typeof value === 'string' && PHASE_IDS.includes(value as PhaseId);
}

function isElementType(value: unknown): value is ElementType {
  return typeof value === 'string' && ELEMENT_TYPES.includes(value as ElementType);
}

function validateAssignedDebuff(value: unknown): AssignedDebuff {
  if (!isRecord(value)) {
    throw new Error('Invalid AssignedDebuff');
  }
  const { type, timing, sourcePhase, truthState } = value;
  if (!isDebuffType(type) || !isTiming(timing) || !isPhaseId(sourcePhase) || !isTruthState(truthState)) {
    throw new Error('Invalid AssignedDebuff fields');
  }
  return { type, timing, sourcePhase, truthState };
}

function validateRoleIdArray(value: unknown, label: string): RoleId[] {
  if (!Array.isArray(value)) {
    throw new Error(`Invalid ${label}`);
  }
  const ids = value.map((item) => {
    if (!isRoleId(item)) {
      throw new Error(`Invalid RoleId in ${label}`);
    }
    return item;
  });
  return ids;
}

function validateGrandCrossResult(value: unknown): GrandCrossResult {
  if (!isRecord(value)) {
    throw new Error('Invalid GrandCrossResult');
  }

  const waterCompression = validateRoleIdArray(value.waterCompression, 'waterCompression');
  const forkedLightning = validateRoleIdArray(value.forkedLightning, 'forkedLightning');
  const curseShriek = validateRoleIdArray(value.curseShriek, 'curseShriek');
  const idleAcceleration = validateRoleIdArray(value.idleAcceleration, 'idleAcceleration');
  const accelerationBomb = validateRoleIdArray(value.accelerationBomb, 'accelerationBomb');

  if (!isTiming(value.waterLightningTiming)) {
    throw new Error('Invalid waterLightningTiming');
  }

  const accelerationTimingByRole: Partial<Record<RoleId, Timing>> = {};
  if (value.accelerationTimingByRole !== undefined) {
    if (!isRecord(value.accelerationTimingByRole)) {
      throw new Error('Invalid accelerationTimingByRole');
    }
    for (const [key, timing] of Object.entries(value.accelerationTimingByRole)) {
      if (!isRoleId(key) || !isTiming(timing)) {
        throw new Error('Invalid accelerationTimingByRole entry');
      }
      accelerationTimingByRole[key] = timing;
    }
  }

  for (const id of [
    ...waterCompression,
    ...forkedLightning,
    ...curseShriek,
    ...idleAcceleration,
    ...accelerationBomb,
  ]) {
    if (!isRoleId(id)) {
      throw new Error('Invalid RoleId in GrandCrossResult');
    }
  }

  return {
    waterCompression,
    forkedLightning,
    curseShriek,
    idleAcceleration,
    accelerationBomb,
    waterLightningTiming: value.waterLightningTiming,
    accelerationTimingByRole,
  };
}

function validateAssignments(value: unknown): Record<RoleId, AssignedDebuff[]> {
  if (!isRecord(value)) {
    throw new Error('Invalid assignments');
  }

  const assignments = createEmptyAssignments();
  for (const role of ALL_ROLE_IDS) {
    const roleAssignments = value[role];
    if (!Array.isArray(roleAssignments)) {
      throw new Error(`Invalid assignments for ${role}`);
    }
    assignments[role] = roleAssignments.map(validateAssignedDebuff);
  }

  return assignments;
}

function validatePlayerOrder(value: unknown): RoleId[] {
  if (!Array.isArray(value) || value.length !== 8) {
    throw new Error('Invalid playerOrder length');
  }
  const order = value.map((item) => {
    if (!isRoleId(item)) {
      throw new Error('Invalid RoleId in playerOrder');
    }
    return item;
  });
  const unique = new Set(order);
  if (unique.size !== 8 || !ALL_ROLE_IDS.every((id) => unique.has(id))) {
    throw new Error('playerOrder must contain all roles exactly once');
  }
  return order;
}

function validatePhaseTruths(value: unknown): PhaseTruthMap {
  if (!isRecord(value)) {
    throw new Error('Invalid phaseTruths');
  }

  const phaseTruths: PhaseTruthMap = {};
  for (const [key, truth] of Object.entries(value)) {
    if (!isPhaseId(key)) {
      throw new Error('Invalid phaseTruths key');
    }
    if (truth !== 'true' && truth !== 'false') {
      throw new Error('Invalid phaseTruths value');
    }
    phaseTruths[key] = truth;
  }

  return phaseTruths;
}

function applyPhaseTruthsToAssignments(
  assignments: Record<RoleId, AssignedDebuff[]>,
  phaseTruths: PhaseTruthMap,
): Record<RoleId, AssignedDebuff[]> {
  return ALL_ROLE_IDS.reduce(
    (acc, role) => {
      acc[role] = assignments[role].map((debuff) => {
        const phaseTruth = phaseTruths[debuff.sourcePhase];
        if (!phaseTruth) {
          return { ...debuff };
        }
        const truthState: TruthState = phaseTruth === 'true' ? 'true' : 'false';
        return { ...debuff, truthState };
      });
      return acc;
    },
    createEmptyAssignments(),
  );
}

export function createSharePayload(state: AppState): SharePayload {
  return {
    app: APP_ID,
    version: APP_VERSION,
    createdAt: new Date().toISOString(),
    playerOrder: [...state.playerOrder],
    element1: state.element1,
    element2: state.element2,
    phaseTruths: { ...state.phaseTruths },
    assignments: ALL_ROLE_IDS.reduce(
      (acc, role) => {
        acc[role] = state.assignments[role].map((d) => ({ ...d }));
        return acc;
      },
      createEmptyAssignments(),
    ),
    gc1Result: state.gc1Result ? { ...state.gc1Result } : undefined,
    gc2Result: state.gc2Result ? { ...state.gc2Result } : undefined,
  };
}

export function stringifySharePayload(payload: SharePayload): string {
  return JSON.stringify(payload, null, 2);
}

export function parseSharePayload(json: string): SharePayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('Invalid JSON');
  }

  if (!isRecord(parsed)) {
    throw new Error('Payload must be an object');
  }

  if (parsed.app !== APP_ID) {
    throw new Error('Invalid app identifier');
  }

  if (parsed.version !== APP_VERSION) {
    throw new Error('Unsupported version');
  }

  if (typeof parsed.createdAt !== 'string') {
    throw new Error('Invalid createdAt');
  }

  const playerOrder = validatePlayerOrder(parsed.playerOrder);
  const assignments = validateAssignments(parsed.assignments);
  const phaseTruths = validatePhaseTruths(parsed.phaseTruths);

  let element1: ElementType | undefined;
  if (parsed.element1 !== undefined) {
    if (!isElementType(parsed.element1)) {
      throw new Error('Invalid element1');
    }
    element1 = parsed.element1;
  }

  let element2: ElementType | undefined;
  if (parsed.element2 !== undefined) {
    if (!isElementType(parsed.element2)) {
      throw new Error('Invalid element2');
    }
    element2 = parsed.element2;
  }

  let gc1Result: GrandCrossResult | undefined;
  if (parsed.gc1Result !== undefined) {
    gc1Result = validateGrandCrossResult(parsed.gc1Result);
  }

  let gc2Result: GrandCrossResult | undefined;
  if (parsed.gc2Result !== undefined) {
    gc2Result = validateGrandCrossResult(parsed.gc2Result);
  }

  return {
    app: APP_ID,
    version: APP_VERSION,
    createdAt: parsed.createdAt,
    playerOrder,
    element1,
    element2,
    phaseTruths,
    assignments,
    gc1Result,
    gc2Result,
  };
}

export function restoreStateFromSharePayload(payload: SharePayload): AppState {
  const phaseTruths = { ...payload.phaseTruths };
  const rawAssignments = ALL_ROLE_IDS.reduce(
    (acc, role) => {
      acc[role] = payload.assignments[role].map((d) => ({ ...d }));
      return acc;
    },
    createEmptyAssignments(),
  );

  return {
    players: PLAYERS,
    playerOrder: [...payload.playerOrder],
    assignments: applyPhaseTruthsToAssignments(rawAssignments, phaseTruths),
    gc1Result: payload.gc1Result ? { ...payload.gc1Result } : undefined,
    gc2Result: payload.gc2Result ? { ...payload.gc2Result } : undefined,
    element1: payload.element1,
    element2: payload.element2,
    phaseTruths,
    message: undefined,
  };
}

export function createInitialAppState(): AppState {
  return createInitialState();
}
