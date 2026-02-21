const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');

/**
 * Seleção aleatória ponderada por frequência.
 * Números que saíram mais vezes têm maior peso, mas não garantia.
 */
function weightedRandom(freq, count = 6) {
  const remaining = { ...freq };
  const selected  = [];

  for (let i = 0; i < count; i++) {
    const nums    = Object.keys(remaining).map(Number);
    const weights = nums.map((n) => remaining[n]);
    const total   = weights.reduce((a, b) => a + b, 0);

    let rand = Math.random() * total;
    for (let j = 0; j < nums.length; j++) {
      rand -= weights[j];
      if (rand <= 0) {
        selected.push(nums[j]);
        delete remaining[nums[j]];
        break;
      }
    }
  }

  return selected.sort((a, b) => a - b);
}

// GET /api/suggestions?mode=hot|cold&count=6..15
//   hot  (padrão): números que mais saíram têm maior peso
//   cold          : números que menos saíram têm maior peso ("atrasados")
//   count         : quantas dezenas gerar (6–15, padrão 6)
router.get('/', async (req, res) => {
  const mode  = req.query.mode === 'cold' ? 'cold' : 'hot';
  const count = Math.min(15, Math.max(6, parseInt(req.query.count) || 6));

  try {
    const { rows } = await pool.query('SELECT numbers FROM results');

    if (rows.length === 0) {
      return res.status(404).json({
        error: 'Nenhum resultado histórico encontrado. Execute o script de importação.',
      });
    }

    const freq = {};
    for (let n = 1; n <= 60; n++) freq[n] = 0;
    for (const row of rows) {
      for (const n of row.numbers) freq[n]++;
    }

    let weights;
    if (mode === 'cold') {
      const maxFreq = Math.max(...Object.values(freq));
      weights = {};
      for (const n in freq) weights[n] = maxFreq - freq[n] + 1;
    } else {
      weights = freq;
    }

    const numbers = weightedRandom(weights, count);
    res.json({ numbers, based_on: rows.length, mode, count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro no banco de dados' });
  }
});

// GET /api/suggestions/frequency
// Retorna a frequência de cada número (1–60) ordenada do mais ao menos frequente
router.get('/frequency', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT numbers FROM results');

    const freq = {};
    for (let n = 1; n <= 60; n++) freq[n] = 0;
    for (const row of rows) {
      for (const n of row.numbers) freq[n]++;
    }

    const frequency = Object.entries(freq)
      .map(([number, count]) => ({ number: Number(number), count }))
      .sort((a, b) => b.count - a.count);

    res.json({ total_draws: rows.length, frequency });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro no banco de dados' });
  }
});

module.exports = router;
