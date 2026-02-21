export default function SaveButton({ numbers, onSave, saving }) {
  const disabled = !numbers || numbers.length === 0 || saving;

  return (
    <button className="btn btn-save" onClick={onSave} disabled={disabled}>
      {saving ? 'Salvando...' : 'Salvar Combinação'}
    </button>
  );
}
