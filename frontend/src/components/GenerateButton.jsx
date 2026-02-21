export default function GenerateButton({ onGenerate }) {
  return (
    <button className="btn btn-generate" onClick={onGenerate}>
      Gerar Números
    </button>
  );
}
