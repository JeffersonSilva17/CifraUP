type ChordSheetEditorProps = {
  onChange: (value: string) => void;
  value: string;
};

export function ChordSheetEditor({
  onChange,
  value,
}: ChordSheetEditorProps) {
  return (
    <label className="chord-sheet-editor">
      <span className="chord-sheet-editor-label">{'Conte\u00fado da cifra'}</span>
      <textarea
        className="chord-sheet-textarea"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
      />
    </label>
  );
}
