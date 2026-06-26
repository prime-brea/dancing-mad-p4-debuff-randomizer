import { useState } from 'react';
import { DEBUFF_ICON_PATHS, DEBUFF_LABELS, TIMING_LABELS } from '../domain/debuffs';
import type { AssignedDebuff, TruthState } from '../domain/types';

type Props = {
  debuff: AssignedDebuff;
  showLies: boolean;
};

function shouldShowQuestionBadge(truthState: TruthState): boolean {
  return truthState === 'false' || truthState === 'unknown';
}

export function DebuffChip({ debuff, showLies }: Props) {
  const [iconFailed, setIconFailed] = useState(false);
  const iconPath = `${import.meta.env.BASE_URL}${DEBUFF_ICON_PATHS[debuff.type]}`;
  const debuffLabel = DEBUFF_LABELS[debuff.type];
  const timingLabel = TIMING_LABELS[debuff.timing];
  const showQuestionBadge = showLies && shouldShowQuestionBadge(debuff.truthState);
  const chipTitle = `${debuffLabel}（${timingLabel}）`;

  return (
    <div className="debuffChip" title={chipTitle} aria-label={chipTitle}>
      <span className="debuffIconWrap">
        <span
          className={`timingBadge ${debuff.timing === 'early' ? 'timingBadgeEarly' : 'timingBadgeLate'}`}
        >
          {timingLabel}
        </span>
        {!iconFailed && (
          <img
            className="debuffIcon"
            src={iconPath}
            alt={debuffLabel}
            onError={() => setIconFailed(true)}
          />
        )}
        {iconFailed && <span className="debuffIconFallback">{debuffLabel.slice(0, 1)}</span>}
        {showQuestionBadge && <span className="truthBadge truthBadgeUnknown">?</span>}
      </span>
    </div>
  );
}
