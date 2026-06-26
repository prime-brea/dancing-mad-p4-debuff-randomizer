import type { AppState, Player, RoleId } from './types';

export const PLAYERS: Player[] = [
  { id: 'MT', group: 'TH' },
  { id: 'ST', group: 'TH' },
  { id: 'D1', group: 'DPS' },
  { id: 'D2', group: 'DPS' },
  { id: 'D3', group: 'DPS' },
  { id: 'D4', group: 'DPS' },
  { id: 'H1', group: 'TH' },
  { id: 'H2', group: 'TH' },
];

export const ROLE_ICON_PATHS: Record<RoleId, string> = {
  MT: 'icons/role/MT.png',
  ST: 'icons/role/ST.png',
  D1: 'icons/role/D1.png',
  D2: 'icons/role/D2.png',
  D3: 'icons/role/D3.png',
  D4: 'icons/role/D4.png',
  H1: 'icons/role/H1.png',
  H2: 'icons/role/H2.png',
};

export const DEFAULT_PLAYER_ORDER: RoleId[] = [
  'MT',
  'ST',
  'D1',
  'D2',
  'D3',
  'D4',
  'H1',
  'H2',
];

export function createEmptyAssignments(): Record<RoleId, import('./types').AssignedDebuff[]> {
  return {
    MT: [],
    ST: [],
    D1: [],
    D2: [],
    D3: [],
    D4: [],
    H1: [],
    H2: [],
  };
}

export function createInitialState(): AppState {
  return {
    players: PLAYERS,
    playerOrder: [...DEFAULT_PLAYER_ORDER],
    assignments: createEmptyAssignments(),
    phaseTruths: {},
  };
}
