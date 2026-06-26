import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import type { AppState, RoleId } from '../domain/types';
import { PartyMemberRow } from './PartyMemberRow';

type Props = {
  state: AppState;
  showLies: boolean;
  onShowLiesChange: (value: boolean) => void;
  onReorder: (activeId: RoleId, overId: RoleId) => void;
};

export function PartyList({ state, showLies, onShowLiesChange, onReorder }: Props) {
  const playerMap = new Map(state.players.map((p) => [p.id, p]));
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      onReorder(active.id as RoleId, over.id as RoleId);
    }
  };

  return (
    <section className="partyList">
      <div className="partyListHeader">
        <h2 className="sectionTitle">パーティ</h2>
        <label className="showLiesLabel">
          <input
            type="checkbox"
            checked={showLies}
            onChange={(e) => onShowLiesChange(e.target.checked)}
          />
          嘘表示
        </label>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={state.playerOrder} strategy={verticalListSortingStrategy}>
          {state.playerOrder.map((roleId) => {
            const player = playerMap.get(roleId);
            if (!player) return null;
            return (
              <PartyMemberRow
                key={roleId}
                player={player}
                debuffs={state.assignments[roleId]}
                showLies={showLies}
              />
            );
          })}
        </SortableContext>
      </DndContext>
    </section>
  );
}
