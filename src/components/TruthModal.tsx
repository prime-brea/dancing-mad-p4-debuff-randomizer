import type { AppState, ElementType, PhaseId, PhaseTruth } from '../domain/types';

const PHASE_TITLES: Record<PhaseId, string> = {
  gc1: 'グランドクロス1回目',
  element1: 'ほのお/つなみ1回目',
  gc2: 'グランドクロス2回目',
  element2: 'ほのお/つなみ2回目',
};

const FULL_SET_TITLE = '1セットまとめて生成';

function elementLabel(element: ElementType): string {
  return element === 'fire' ? 'ほのお' : 'つなみ';
}

function truthLabel(truth: PhaseTruth): string {
  return truth === 'true' ? '本当' : '嘘';
}

function getNewlyGeneratedPhases(previousState: AppState, nextState: AppState): PhaseId[] {
  const phases: PhaseId[] = [];
  if (!previousState.gc1Result && nextState.gc1Result) phases.push('gc1');
  if (!previousState.element1 && nextState.element1) phases.push('element1');
  if (!previousState.gc2Result && nextState.gc2Result) phases.push('gc2');
  if (!previousState.element2 && nextState.element2) phases.push('element2');
  return phases;
}

function getElementForPhase(nextState: AppState, phase: PhaseId): ElementType | undefined {
  if (phase === 'element1') return nextState.element1;
  if (phase === 'element2') return nextState.element2;
  return undefined;
}

type Props = {
  title: string;
  previousState: AppState;
  nextState: AppState;
  onConfirm: () => void;
};

export function TruthModal({ title, previousState, nextState, onConfirm }: Props) {
  const isFullSet = title === FULL_SET_TITLE;
  const phases = getNewlyGeneratedPhases(previousState, nextState);

  return (
    <div className="truthModalOverlay" role="dialog" aria-modal="true" aria-labelledby="truthModalTitle">
      <div className="truthModal">
        <h2 id="truthModalTitle" className="truthModalTitle">
          {title}
        </h2>

        <div className="truthModalBody">
          {isFullSet ? (
            phases.map((phase) => {
              const phaseTruth = nextState.phaseTruths[phase];
              if (!phaseTruth) return null;
              const element = getElementForPhase(nextState, phase);
              const phaseTitle = PHASE_TITLES[phase];
              const truthText = truthLabel(phaseTruth);
              const line = element
                ? `${phaseTitle}: ${elementLabel(element)} / ${truthText}`
                : `${phaseTitle}: ${truthText}`;
              return (
                <p key={phase} className="truthModalFullSetLine">
                  {line}
                </p>
              );
            })
          ) : (
            phases.map((phase) => {
              const phaseTruth = nextState.phaseTruths[phase];
              if (!phaseTruth) return null;
              const element = getElementForPhase(nextState, phase);
              return (
                <div key={phase} className="truthModalPhase">
                  {element && <p className="truthModalElement">{elementLabel(element)}</p>}
                  <p
                    className={`truthModalTruth ${
                      phaseTruth === 'true' ? 'truthModalTruthTrue' : 'truthModalTruthFalse'
                    }`}
                  >
                    {truthLabel(phaseTruth)}
                  </p>
                </div>
              );
            })
          )}
        </div>

        <button type="button" className="truthModalOk" onClick={onConfirm}>
          OK
        </button>
      </div>
    </div>
  );
}

export { FULL_SET_TITLE, PHASE_TITLES };
