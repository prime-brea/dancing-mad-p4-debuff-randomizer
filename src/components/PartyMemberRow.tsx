import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useState } from 'react';

import { sortDebuffIndices } from '../domain/debuffs';
import { ROLE_ICON_PATHS } from '../domain/players';
import type { AssignedDebuff, Player } from '../domain/types';
import { DebuffChip } from './DebuffChip';

type Props = {
  player: Player;
  debuffs: AssignedDebuff[];
  showLies: boolean;
};

export function PartyMemberRow({ player, debuffs, showLies }: Props) {
  const [roleIconFailed, setRoleIconFailed] = useState(false);
  const roleIconPath = `${import.meta.env.BASE_URL}${ROLE_ICON_PATHS[player.id]}`;
  const sortedIndices = sortDebuffIndices(debuffs);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: player.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`partyRow${isDragging ? ' partyRowDragging' : ''}`}
    >
      <button
        type="button"
        className="dragHandle"
        aria-label={`${player.id}の並べ替え`}
        {...attributes}
        {...listeners}
      >
        ⠿
      </button>
      <div className="partyRowMeta">
        <div className="roleIconWrap" title={player.id}>
          {!roleIconFailed && (
            <img
              className="roleIcon"
              src={roleIconPath}
              alt={player.id}
              title={player.id}
              onError={() => setRoleIconFailed(true)}
            />
          )}
          {roleIconFailed && <span className="roleIconFallback">{player.id}</span>}
        </div>
      </div>
      <div className="debuffList">
        {sortedIndices.length === 0 ? (
          <span className="noDebuffs">—</span>
        ) : (
          sortedIndices.map((index) => {
            const debuff = debuffs[index];
            return (
              <DebuffChip
                key={`${player.id}-${index}-${debuff.sourcePhase}-${debuff.type}`}
                debuff={debuff}
                showLies={showLies}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
