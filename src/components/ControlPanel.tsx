type Props = {
  onGenerateGc1: () => void;
  onGenerateElement1: () => void;
  onGenerateGc2: () => void;
  onGenerateElement2: () => void;
  onReset: () => void;
};

export function ControlPanel({
  onGenerateGc1,
  onGenerateElement1,
  onGenerateGc2,
  onGenerateElement2,
  onReset,
}: Props) {
  return (
    <section className="controlPanel">
      <h2 className="sectionTitle">操作</h2>
      <div className="buttonGrid">
        <button type="button" className="btn" onClick={onGenerateGc1}>
          グランドクロス1回目を生成
        </button>
        <button type="button" className="btn" onClick={onGenerateElement1}>
          ほのお/つなみ1回目を生成
        </button>
        <button type="button" className="btn" onClick={onGenerateGc2}>
          グランドクロス2回目を生成
        </button>
        <button type="button" className="btn" onClick={onGenerateElement2}>
          ほのお/つなみ2回目を生成
        </button>
        <button type="button" className="btn btnDanger" onClick={onReset}>
          リセット
        </button>
      </div>
    </section>
  );
}
