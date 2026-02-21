export default function FrequencyRanking({ data, loading, error }) {
  if (loading) return <div className="freq-loading">Carregando ranking...</div>;
  if (error)   return <div className="freq-error">{error}</div>;
  if (!data)   return null;

  const { total_draws, frequency } = data;
  const maxCount = frequency[0]?.count ?? 1;

  return (
    <section className="freq-ranking">
      <h2 className="sidebar-title">Números Mais Sorteados</h2>
      <p className="freq-subtitle">Baseado em {total_draws} sorteios reais</p>
      <ol className="freq-list">
        {frequency.map(({ number, count }, index) => (
          <li key={number} className="freq-item">
            <span className="freq-pos">{index + 1}º</span>
            <span className="freq-ball">{String(number).padStart(2, '0')}</span>
            <div className="freq-bar-wrap">
              <div
                className="freq-bar"
                style={{ width: `${(count / maxCount) * 100}%` }}
              />
            </div>
            <span className="freq-count">{count}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
