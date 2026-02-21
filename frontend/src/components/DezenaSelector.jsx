import { PRICES, fmtBRL } from '../prices.js';

export default function DezenaSelector({ value, onChange }) {
  return (
    <div className="dezena-selector">
      <label>Dezenas:</label>
      <div className="dezena-buttons">
        {Array.from({ length: 10 }, (_, i) => i + 6).map((n) => (
          <button
            key={n}
            className={`btn-dezena ${value === n ? 'active' : ''}`}
            onClick={() => onChange(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <span className="dezena-price">{fmtBRL(PRICES[value])}</span>
    </div>
  );
}
