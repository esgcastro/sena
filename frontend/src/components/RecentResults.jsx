function fmt(value) {
  return value?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) ?? '—';
}

function DrawCard({ draw }) {
  const date = draw.date.split('/').reverse().join('-');
  const formatted = new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <div className="draw-card">
      <div className="draw-card-header">
        <span className="draw-concurso">Concurso {draw.concurso}</span>
        <span className="draw-date">{formatted}</span>
        {draw.accumulated && <span className="draw-badge">Acumulou</span>}
      </div>

      <div className="draw-numbers">
        {draw.numbers.map((n) => (
          <span key={n} className="ball ball-sm">
            {String(n).padStart(2, '0')}
          </span>
        ))}
      </div>

      <table className="draw-prizes">
        <tbody>
          {draw.prizes.map((p) => (
            <tr key={p.tier}>
              <td className="prize-tier">{p.tier}</td>
              <td className="prize-winners">
                {p.winners === 0 ? 'Nenhum' : `${p.winners} ganhador${p.winners > 1 ? 'es' : ''}`}
              </td>
              <td className="prize-value">{p.winners > 0 ? fmt(p.prize) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function RecentResults({ data, loading, error }) {
  if (loading) return <div className="sidebar-loading">Carregando resultados...</div>;
  if (error)   return <div className="sidebar-error">{error}</div>;
  if (!data)   return null;

  const nextDate = data.next?.date
    ? data.next.date.split('/').reverse().join('-')
    : null;
  const nextFormatted = nextDate
    ? new Date(nextDate + 'T12:00:00').toLocaleDateString('pt-BR', {
        weekday: 'long', day: '2-digit', month: 'short',
      })
    : '—';

  return (
    <div className="recent-results">
      <h2 className="sidebar-title">Últimos Sorteios</h2>

      {data.next && (
        <div className="next-draw-card">
          <p className="next-draw-label">Próximo sorteio</p>
          <p className="next-draw-concurso">Concurso {data.next.concurso}</p>
          <p className="next-draw-date">{nextFormatted}</p>
          {data.next.estimatedPrize > 0 && (
            <p className="next-draw-prize">
              Prêmio estimado<br />
              <strong>{fmt(data.next.estimatedPrize)}</strong>
            </p>
          )}
        </div>
      )}

      <div className="draw-list">
        {data.draws.map((draw) => (
          <DrawCard key={draw.concurso} draw={draw} />
        ))}
      </div>
    </div>
  );
}
