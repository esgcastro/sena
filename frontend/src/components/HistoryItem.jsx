import { gamePrice, fmtBRL } from '../prices.js';

export default function HistoryItem({ combination, onDelete }) {
  const date = new Date(combination.created_at).toLocaleString('pt-BR');
  const price = gamePrice(combination.numbers);

  return (
    <li className="history-item">
      <div className="history-balls">
        {combination.numbers.map((n) => (
          <span key={n} className="ball ball-sm">
            {String(n).padStart(2, '0')}
          </span>
        ))}
      </div>
      <span className="history-item-price">{fmtBRL(price)}</span>
      <span className="history-date">{date}</span>
      <button
        className="btn btn-delete"
        onClick={() => onDelete(combination.id)}
        title="Excluir"
      >
        ✕
      </button>
    </li>
  );
}
