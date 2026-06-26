import type { AppState } from '../domain/types';

type Props = {
  state: AppState;
};

function elementLabel(element: AppState['element1']): string {
  if (element === 'fire') return 'ほのお';
  if (element === 'water') return 'つなみ';
  return '未生成';
}

export function StatusPanel({ state }: Props) {
  return (
    <section className="statusPanel">
      <h2 className="sectionTitle">生成状況</h2>
      <ul className="statusList">
        <li>
          <span className="statusKey">GC1:</span>
          <span>{state.gc1Result ? '生成済み' : '未生成'}</span>
        </li>
        <li>
          <span className="statusKey">ほのお/つなみ1回目:</span>
          <span>{elementLabel(state.element1)}</span>
        </li>
        <li>
          <span className="statusKey">GC2:</span>
          <span>{state.gc2Result ? '生成済み' : '未生成'}</span>
        </li>
        <li>
          <span className="statusKey">ほのお/つなみ2回目:</span>
          <span>{elementLabel(state.element2)}</span>
        </li>
      </ul>
    </section>
  );
}
