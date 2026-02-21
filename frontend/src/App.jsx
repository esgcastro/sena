import { useEffect, useState } from 'react';
import { getCombinations, saveCombination, deleteCombination, getSuggestion, getRecentResults, getFrequency } from './services/api.js';
import GenerateButton    from './components/GenerateButton.jsx';
import NumberBalls       from './components/NumberBalls.jsx';
import SaveButton        from './components/SaveButton.jsx';
import SuggestButton     from './components/SuggestButton.jsx';
import DezenaSelector    from './components/DezenaSelector.jsx';
import HistoryList       from './components/HistoryList.jsx';
import RecentResults     from './components/RecentResults.jsx';
import FrequencyRanking  from './components/FrequencyRanking.jsx';

function generateNumbers(count = 6) {
  const pool = Array.from({ length: 60 }, (_, i) => i + 1);
  const result = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(idx, 1)[0]);
  }
  return result.sort((a, b) => a - b);
}

export default function App() {
  const [currentNumbers, setCurrentNumbers] = useState([]);
  const [history, setHistory]               = useState([]);
  const [dezenas, setDezenas]               = useState(6);
  const [saving, setSaving]                 = useState(false);
  const [suggestingMode, setSuggestingMode] = useState(null);
  const [suggestionInfo, setSuggestionInfo] = useState('');
  const [error, setError]                   = useState('');

  const [lotteryData, setLotteryData]       = useState(null);
  const [lotteryLoading, setLotteryLoading] = useState(true);
  const [lotteryError, setLotteryError]     = useState('');

  const [freqData, setFreqData]       = useState(null);
  const [freqLoading, setFreqLoading] = useState(true);
  const [freqError, setFreqError]     = useState('');

  const fetchHistory = async () => {
    try {
      const { data } = await getCombinations();
      setHistory(data);
    } catch {
      setError('Não foi possível carregar o histórico.');
    }
  };

  const fetchLottery = async () => {
    setLotteryLoading(true);
    setLotteryError('');
    try {
      const { data } = await getRecentResults(5);
      setLotteryData(data);
    } catch {
      setLotteryError('Não foi possível carregar os resultados da Caixa.');
    } finally {
      setLotteryLoading(false);
    }
  };

  const fetchFrequency = async () => {
    setFreqLoading(true);
    setFreqError('');
    try {
      const { data } = await getFrequency();
      setFreqData(data);
    } catch {
      setFreqError('Importe o histórico para ver o ranking.');
    } finally {
      setFreqLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    fetchLottery();
    fetchFrequency();
  }, []);

  const handleGenerate = () => {
    setCurrentNumbers(generateNumbers(dezenas));
    setSuggestionInfo('');
    setError('');
  };

  const handleSuggest = async (mode) => {
    setSuggestingMode(mode);
    setSuggestionInfo('');
    setError('');
    try {
      const { data } = await getSuggestion(mode, dezenas);
      setCurrentNumbers(data.numbers);
      const label = mode === 'cold' ? 'números atrasados' : 'números quentes';
      setSuggestionInfo(`${label} — baseado em ${data.based_on} sorteios reais`);
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Importe os resultados históricos primeiro (veja README).');
      } else {
        setError('Erro ao buscar sugestão.');
      }
    } finally {
      setSuggestingMode(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await saveCombination(currentNumbers);
      setCurrentNumbers([]);
      await fetchHistory();
    } catch {
      setError('Erro ao salvar combinação.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteCombination(id);
      setHistory((prev) => prev.filter((c) => c.id !== id));
    } catch {
      setError('Erro ao excluir combinação.');
    }
  };

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <h1>Mega-Sena</h1>
        <p className="subtitle">Gerador de números aleatórios</p>
      </header>

      <div className="app-body">
        <main className="app-main">
          <section className="generator-section">
            <DezenaSelector value={dezenas} onChange={setDezenas} />
            <div className="generator-buttons">
              <GenerateButton onGenerate={handleGenerate} />
              <SuggestButton
                mode="hot"
                label="🔥 Quentes"
                onSuggest={() => handleSuggest('hot')}
                loading={suggestingMode === 'hot'}
              />
              <SuggestButton
                mode="cold"
                label="❄ Atrasados"
                onSuggest={() => handleSuggest('cold')}
                loading={suggestingMode === 'cold'}
              />
            </div>
            <NumberBalls numbers={currentNumbers} />
            {suggestionInfo && <p className="suggestion-info">{suggestionInfo}</p>}
            <SaveButton numbers={currentNumbers} onSave={handleSave} saving={saving} />
          </section>

          {error && <p className="error-msg">{error}</p>}

          <HistoryList history={history} onDelete={handleDelete} />
        </main>

        <aside className="recent-sidebar">
          <RecentResults
            data={lotteryData}
            loading={lotteryLoading}
            error={lotteryError}
          />
        </aside>

        <aside className="ranking-sidebar">
          <FrequencyRanking
            data={freqData}
            loading={freqLoading}
            error={freqError}
          />
        </aside>
      </div>
    </div>
  );
}
