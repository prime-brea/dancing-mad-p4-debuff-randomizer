import type { AppState } from './types';

export type PendingGeneration = {
  title: string;
  nextState: AppState;
};

export function isGc1Advanced(previous: AppState, next: AppState): boolean {
  return !previous.gc1Result && Boolean(next.gc1Result);
}

export function isElement1Advanced(previous: AppState, next: AppState): boolean {
  return !previous.element1 && Boolean(next.element1);
}

export function isGc2Advanced(previous: AppState, next: AppState): boolean {
  return !previous.gc2Result && Boolean(next.gc2Result);
}

export function isElement2Advanced(previous: AppState, next: AppState): boolean {
  return !previous.element2 && Boolean(next.element2);
}

export function isFullSetAdvanced(previous: AppState, next: AppState): boolean {
  return (
    isGc1Advanced(previous, next) ||
    isElement1Advanced(previous, next) ||
    isGc2Advanced(previous, next) ||
    isElement2Advanced(previous, next)
  );
}
