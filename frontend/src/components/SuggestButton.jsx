export default function SuggestButton({ onSuggest, loading, label, mode }) {
  const cls = mode === 'cold' ? 'btn btn-suggest-cold' : 'btn btn-suggest';
  return (
    <button className={cls} onClick={onSuggest} disabled={loading}>
      {loading ? 'Buscando...' : label}
    </button>
  );
}
