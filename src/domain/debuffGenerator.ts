import { createEmptyAssignments } from './players';
import type {
  AppState,
  AssignedDebuff,
  ElementType,
  GrandCrossResult,
  PhaseId,
  PhaseTruth,
  RoleGroup,
  RoleId,
  Timing,
  TruthState,
} from './types';

export function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function randomTiming(): Timing {
  return Math.random() < 0.5 ? 'early' : 'late';
}

function randomElement(): ElementType {
  return Math.random() < 0.5 ? 'fire' : 'water';
}

function invertTiming(timing: Timing): Timing {
  return timing === 'early' ? 'late' : 'early';
}

function getGroupMembers(state: AppState, group: RoleGroup): RoleId[] {
  return state.players.filter((p) => p.group === group).map((p) => p.id);
}

function splitByGroup(state: AppState, roleIds: RoleId[]): { th: RoleId[]; dps: RoleId[] } {
  const th: RoleId[] = [];
  const dps: RoleId[] = [];
  for (const id of roleIds) {
    const player = state.players.find((p) => p.id === id);
    if (player?.group === 'TH') {
      th.push(id);
    } else if (player?.group === 'DPS') {
      dps.push(id);
    }
  }
  return { th, dps };
}

function generatePhaseTruth(): PhaseTruth {
  return Math.random() < 0.5 ? 'true' : 'false';
}

function truthStateFromPhaseTruth(phaseTruth: PhaseTruth): TruthState {
  return phaseTruth === 'true' ? 'true' : 'false';
}

function makeDebuff(
  type: AssignedDebuff['type'],
  timing: Timing,
  sourcePhase: AssignedDebuff['sourcePhase'],
  truthState: TruthState = 'unknown',
): AssignedDebuff {
  return { type, timing, sourcePhase, truthState };
}

function cloneAssignments(
  assignments: AppState['assignments'],
): AppState['assignments'] {
  const next = createEmptyAssignments();
  for (const role of Object.keys(next) as RoleId[]) {
    next[role] = [...assignments[role]];
  }
  return next;
}

const GC_PHASES: PhaseId[] = ['gc1', 'gc2'];
const ELEMENT_PHASES: PhaseId[] = ['element1', 'element2'];

export function deleteDebuffsByCategory(
  state: AppState,
  phases: PhaseId[],
  timing: Timing,
  message: string,
): AppState {
  const assignments = cloneAssignments(state.assignments);
  for (const role of Object.keys(assignments) as RoleId[]) {
    assignments[role] = assignments[role].filter(
      (debuff) => !(phases.includes(debuff.sourcePhase) && debuff.timing === timing),
    );
  }

  return {
    ...state,
    assignments,
    message,
  };
}

export function deleteGcEarlyDebuffs(state: AppState): AppState {
  return deleteDebuffsByCategory(state, GC_PHASES, 'early', 'グランドクロス（早）のデバフを削除しました。');
}

export function deleteGcLateDebuffs(state: AppState): AppState {
  return deleteDebuffsByCategory(state, GC_PHASES, 'late', 'グランドクロス（遅）のデバフを削除しました。');
}

export function deleteElementEarlyDebuffs(state: AppState): AppState {
  return deleteDebuffsByCategory(
    state,
    ELEMENT_PHASES,
    'early',
    'ほのお/津波（早）のデバフを削除しました。',
  );
}

export function deleteElementLateDebuffs(state: AppState): AppState {
  return deleteDebuffsByCategory(
    state,
    ELEMENT_PHASES,
    'late',
    'ほのお/津波（遅）のデバフを削除しました。',
  );
}

type Gc1GroupAssignment = {
  waterCompression: RoleId;
  forkedLightning: RoleId;
  curseShriek: RoleId;
  idleAcceleration: RoleId;
};

function assignGc1Group(members: RoleId[]): Gc1GroupAssignment {
  const [waterCompression, forkedLightning, curseShriek, idleAcceleration] = shuffle(members);
  return { waterCompression, forkedLightning, curseShriek, idleAcceleration };
}

function buildGc1Assignments(
  th: Gc1GroupAssignment,
  dps: Gc1GroupAssignment,
  waterLightningTiming: Timing,
  truthState: TruthState,
): { assignments: AppState['assignments']; result: GrandCrossResult } {
  const assignments = createEmptyAssignments();
  const accelerationTimingByRole: Partial<Record<RoleId, Timing>> = {};

  const applyWaterLightning = (roleId: RoleId, type: 'waterCompression' | 'forkedLightning') => {
    assignments[roleId].push(makeDebuff(type, waterLightningTiming, 'gc1', truthState));
  };

  const applyCurseShriek = (roleId: RoleId) => {
    assignments[roleId].push(makeDebuff('curseShriek', 'early', 'gc1', truthState));
    assignments[roleId].push(makeDebuff('accelerationBomb', 'early', 'gc1', truthState));
    accelerationTimingByRole[roleId] = 'early';
  };

  const applyIdle = (roleId: RoleId) => {
    assignments[roleId].push(makeDebuff('accelerationBomb', 'late', 'gc1', truthState));
    accelerationTimingByRole[roleId] = 'late';
  };

  applyWaterLightning(th.waterCompression, 'waterCompression');
  applyWaterLightning(dps.waterCompression, 'waterCompression');
  applyWaterLightning(th.forkedLightning, 'forkedLightning');
  applyWaterLightning(dps.forkedLightning, 'forkedLightning');
  applyCurseShriek(th.curseShriek);
  applyCurseShriek(dps.curseShriek);
  applyIdle(th.idleAcceleration);
  applyIdle(dps.idleAcceleration);

  const result: GrandCrossResult = {
    waterCompression: [th.waterCompression, dps.waterCompression],
    forkedLightning: [th.forkedLightning, dps.forkedLightning],
    curseShriek: [th.curseShriek, dps.curseShriek],
    idleAcceleration: [th.idleAcceleration, dps.idleAcceleration],
    accelerationBomb: [
      th.curseShriek,
      dps.curseShriek,
      th.idleAcceleration,
      dps.idleAcceleration,
    ],
    waterLightningTiming,
    accelerationTimingByRole,
  };

  return { assignments, result };
}

export function generateGrandCross1(state: AppState): AppState {
  if (state.gc1Result) {
    return {
      ...state,
      message: 'グランドクロス1回目は生成済みです。リセットしてから生成してください。',
    };
  }

  const waterLightningTiming = randomTiming();
  const phaseTruth = generatePhaseTruth();
  const truthState = truthStateFromPhaseTruth(phaseTruth);
  const thMembers = getGroupMembers(state, 'TH');
  const dpsMembers = getGroupMembers(state, 'DPS');
  const th = assignGc1Group(thMembers);
  const dps = assignGc1Group(dpsMembers);
  const { assignments: gc1Assignments, result } = buildGc1Assignments(
    th,
    dps,
    waterLightningTiming,
    truthState,
  );

  const assignments = cloneAssignments(state.assignments);
  for (const role of Object.keys(assignments) as RoleId[]) {
    assignments[role] = [...assignments[role], ...gc1Assignments[role]];
  }

  return {
    ...state,
    assignments,
    gc1Result: result,
    phaseTruths: { ...state.phaseTruths, gc1: phaseTruth },
    message: undefined,
  };
}

function applyElement(
  state: AppState,
  element: ElementType,
  sourcePhase: 'element1' | 'element2',
  elementKey: 'element1' | 'element2',
  phaseTruth: PhaseTruth,
): AppState {
  const truthState = truthStateFromPhaseTruth(phaseTruth);
  const assignments = cloneAssignments(state.assignments);
  for (const role of Object.keys(assignments) as RoleId[]) {
    if (element === 'fire') {
      assignments[role].push(makeDebuff('chaosFire', 'early', sourcePhase, truthState));
    } else {
      assignments[role].push(makeDebuff('chaosWater', 'late', sourcePhase, truthState));
    }
  }

  return {
    ...state,
    assignments,
    [elementKey]: element,
    phaseTruths: { ...state.phaseTruths, [sourcePhase]: phaseTruth },
    message: undefined,
  };
}

export function generateElement1(state: AppState): AppState {
  if (state.element1) {
    return {
      ...state,
      message: 'ほのお/つなみ1回目は生成済みです。リセットしてから生成してください。',
    };
  }
  const phaseTruth = generatePhaseTruth();
  return applyElement(state, randomElement(), 'element1', 'element1', phaseTruth);
}

type Gc2GroupAssignment = {
  curseShriek: RoleId;
  idleAcceleration: RoleId;
};

type Gc2WaterLightningAssignment = {
  waterCompression: RoleId;
  forkedLightning: RoleId;
};

function assignGc2VisionIdle(members: RoleId[]): Gc2GroupAssignment {
  const [curseShriek, idleAcceleration] = shuffle(members);
  return { curseShriek, idleAcceleration };
}

function assignGc2WaterLightning(members: RoleId[]): Gc2WaterLightningAssignment {
  const [waterCompression, forkedLightning] = shuffle(members);
  return { waterCompression, forkedLightning };
}

function buildGc2Assignments(
  visionIdleTh: Gc2GroupAssignment,
  visionIdleDps: Gc2GroupAssignment,
  waterLightningTh: Gc2WaterLightningAssignment,
  waterLightningDps: Gc2WaterLightningAssignment,
  waterLightningTiming: Timing,
  truthState: TruthState,
): { assignments: AppState['assignments']; result: GrandCrossResult } {
  const assignments = createEmptyAssignments();
  const accelerationTimingByRole: Partial<Record<RoleId, Timing>> = {};

  const applyVision = (roleId: RoleId) => {
    assignments[roleId].push(makeDebuff('curseShriek', 'late', 'gc2', truthState));
    assignments[roleId].push(makeDebuff('accelerationBomb', 'late', 'gc2', truthState));
    accelerationTimingByRole[roleId] = 'late';
  };

  const applyIdle = (roleId: RoleId) => {
    assignments[roleId].push(makeDebuff('accelerationBomb', 'early', 'gc2', truthState));
    accelerationTimingByRole[roleId] = 'early';
  };

  const applyWaterLightning = (roleId: RoleId, type: 'waterCompression' | 'forkedLightning') => {
    assignments[roleId].push(makeDebuff(type, waterLightningTiming, 'gc2', truthState));
  };

  applyVision(visionIdleTh.curseShriek);
  applyVision(visionIdleDps.curseShriek);
  applyIdle(visionIdleTh.idleAcceleration);
  applyIdle(visionIdleDps.idleAcceleration);

  applyWaterLightning(waterLightningTh.waterCompression, 'waterCompression');
  applyWaterLightning(waterLightningDps.waterCompression, 'waterCompression');
  applyWaterLightning(waterLightningTh.forkedLightning, 'forkedLightning');
  applyWaterLightning(waterLightningDps.forkedLightning, 'forkedLightning');

  const result: GrandCrossResult = {
    waterCompression: [waterLightningTh.waterCompression, waterLightningDps.waterCompression],
    forkedLightning: [waterLightningTh.forkedLightning, waterLightningDps.forkedLightning],
    curseShriek: [visionIdleTh.curseShriek, visionIdleDps.curseShriek],
    idleAcceleration: [visionIdleTh.idleAcceleration, visionIdleDps.idleAcceleration],
    accelerationBomb: [
      visionIdleTh.curseShriek,
      visionIdleDps.curseShriek,
      visionIdleTh.idleAcceleration,
      visionIdleDps.idleAcceleration,
    ],
    waterLightningTiming,
    accelerationTimingByRole,
  };

  return { assignments, result };
}

export function generateGrandCross2(state: AppState): AppState {
  if (!state.gc1Result) {
    return {
      ...state,
      message: '先にグランドクロス1回目を生成してください。',
    };
  }

  if (state.gc2Result) {
    return {
      ...state,
      message: 'グランドクロス2回目は生成済みです。リセットしてから生成してください。',
    };
  }

  const gc1 = state.gc1Result;
  const formerWaterLightning = [...gc1.waterCompression, ...gc1.forkedLightning];
  const formerVisionIdle = [...gc1.curseShriek, ...gc1.idleAcceleration];

  const wlSplit = splitByGroup(state, formerVisionIdle);
  const viSplit = splitByGroup(state, formerWaterLightning);

  const visionIdleTh = assignGc2VisionIdle(viSplit.th);
  const visionIdleDps = assignGc2VisionIdle(viSplit.dps);
  const waterLightningTh = assignGc2WaterLightning(wlSplit.th);
  const waterLightningDps = assignGc2WaterLightning(wlSplit.dps);

  const waterLightningTiming = invertTiming(gc1.waterLightningTiming);
  const phaseTruth = generatePhaseTruth();
  const truthState = truthStateFromPhaseTruth(phaseTruth);

  const { assignments: gc2Assignments, result } = buildGc2Assignments(
    visionIdleTh,
    visionIdleDps,
    waterLightningTh,
    waterLightningDps,
    waterLightningTiming,
    truthState,
  );

  const assignments = cloneAssignments(state.assignments);
  for (const role of Object.keys(assignments) as RoleId[]) {
    assignments[role] = [...assignments[role], ...gc2Assignments[role]];
  }

  return {
    ...state,
    assignments,
    gc2Result: result,
    phaseTruths: { ...state.phaseTruths, gc2: phaseTruth },
    message: undefined,
  };
}

export function generateElement2(state: AppState): AppState {
  if (!state.element1) {
    return {
      ...state,
      message: '先にほのお/つなみ1回目を生成してください。',
    };
  }

  if (state.element2) {
    return {
      ...state,
      message: 'ほのお/つなみ2回目は生成済みです。リセットしてから生成してください。',
    };
  }

  const element: ElementType = state.element1 === 'fire' ? 'water' : 'fire';
  const phaseTruth = generatePhaseTruth();
  return applyElement(state, element, 'element2', 'element2', phaseTruth);
}

export function resetState(state: AppState): AppState {
  return {
    players: state.players,
    playerOrder: [...state.playerOrder],
    assignments: createEmptyAssignments(),
    phaseTruths: {},
    message: undefined,
  };
}

export function generateFullSet(state: AppState): AppState {
  const afterGc1 = generateGrandCross1(state);
  const afterElement1 = generateElement1(afterGc1);
  const afterGc2 = generateGrandCross2(afterElement1);
  return generateElement2(afterGc2);
}

export function cycleTruthState(
  state: AppState,
  roleId: RoleId,
  debuffIndex: number,
): AppState {
  const debuffs = state.assignments[roleId];
  if (debuffIndex < 0 || debuffIndex >= debuffs.length) {
    return state;
  }

  const order = ['unknown', 'true', 'false'] as const;
  const current = debuffs[debuffIndex].truthState;
  const nextIndex = (order.indexOf(current) + 1) % order.length;
  const nextTruth = order[nextIndex];

  const assignments = cloneAssignments(state.assignments);
  assignments[roleId] = assignments[roleId].map((d, i) =>
    i === debuffIndex ? { ...d, truthState: nextTruth } : d,
  );

  return { ...state, assignments };
}
