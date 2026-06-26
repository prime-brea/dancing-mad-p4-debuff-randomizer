type Props = {
  jsonInput: string
  exportedJson: string
  onJsonInputChange: (value: string) => void
  onCopy: () => void
  onImport: () => void
}

export function SharePanel({ jsonInput, exportedJson, onJsonInputChange, onCopy, onImport }: Props) {
  return (
    <section className="sharePanel">
      <h2 className="sectionTitle">共有</h2>
      <div className="shareActions">
        <button type="button" className="btn" onClick={onCopy}>
          共有用JSONをコピー
        </button>
        <button type="button" className="btn" onClick={onImport}>
          JSONから読み込み
        </button>
      </div>
      {exportedJson && (
        <div className="exportedJsonWrap">
          <label className="fieldLabel" htmlFor="exported-json">
            コピー用JSON
          </label>
          <textarea id="exported-json" className="jsonTextarea" readOnly value={exportedJson} rows={6} />
        </div>
      )}
      <label className="fieldLabel" htmlFor="import-json">
        読み込み用JSON
      </label>
      <textarea
        id="import-json"
        className="jsonTextarea"
        value={jsonInput}
        onChange={(e) => onJsonInputChange(e.target.value)}
        placeholder="共有JSONを貼り付けて「JSONから読み込み」を押してください"
        rows={8}
      />
    </section>
  )
}
