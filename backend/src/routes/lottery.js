const express  = require('express');
const router   = express.Router();

const BASE_URL  = 'https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

let cache     = null;
let cacheTime = 0;

async function fetchFromCaixa(numero) {
  const url = numero ? `${BASE_URL}/${numero}` : BASE_URL;
  const res  = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} para concurso ${numero}`);
  return res.json();
}

function formatDraw(data) {
  return {
    concurso:    data.numero,
    date:        data.dataApuracao,
    numbers:     data.listaDezenas.map(Number),
    accumulated: data.acumulado,
    prizes:      data.listaRateioPremio.map((p) => ({
      tier:    p.descricaoFaixa,
      winners: p.numeroDeGanhadores,
      prize:   p.valorPremio,
    })),
  };
}

// GET /api/lottery/recent?limit=5
// Retorna os últimos N sorteios + info do próximo concurso
// Usa cache em memória de 5 minutos para não sobrecarregar a API da Caixa
router.get('/recent', async (req, res) => {
  const limit = Math.min(10, Math.max(1, parseInt(req.query.limit) || 5));

  if (cache && Date.now() - cacheTime < CACHE_TTL) {
    return res.json({ ...cache, draws: cache.draws.slice(0, limit) });
  }

  try {
    const latest    = await fetchFromCaixa(null);
    const latestNum = latest.numero;

    const draws = [formatDraw(latest)];

    for (let i = latestNum - 1; i > latestNum - 10 && i >= 1; i--) {
      const data = await fetchFromCaixa(i);
      draws.push(formatDraw(data));
      await new Promise((r) => setTimeout(r, 80));
    }

    cache = {
      draws,
      next: {
        concurso:       latest.numeroConcursoProximo,
        date:           latest.dataProximoConcurso,
        estimatedPrize: latest.valorEstimadoProximoConcurso,
      },
    };
    cacheTime = Date.now();

    res.json({ ...cache, draws: cache.draws.slice(0, limit) });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'Não foi possível buscar resultados da Caixa.' });
  }
});

module.exports = router;
