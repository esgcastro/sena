import HistoryItem from './HistoryItem.jsx';
import { gamePrice, fmtBRL } from '../prices.js';

export default function HistoryList({ history, onDelete }) {
  if (history.length === 0) {
    return <p className="history-empty">Nenhuma combinação salva ainda.</p>;
  }

  const total = history.reduce((sum, c) => sum + gamePrice(c.numbers), 0);

  return (
    <section className="history-section">
      <div className="history-header">
        <h2>Histórico</h2>
        <span className="history-total">
          {history.length} {history.length === 1 ? 'jogo' : 'jogos'} · Total: <strong>{fmtBRL(total)}</strong>
        </span>
      </div>
      <ul className="history-list">
        {history.map((combination) => (
          <HistoryItem
            key={combination.id}
            combination={combination}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  );
}
