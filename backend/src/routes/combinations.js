const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');

// GET /api/combinations — retorna todas as combinações salvas, mais recentes primeiro
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, numbers, created_at FROM combinations ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro no banco de dados' });
  }
});

// POST /api/combinations — valida e salva uma combinação
// Body: { numbers: [int, int, int, int, int, int] }
router.post('/', async (req, res) => {
  const { numbers } = req.body;

  if (
    !Array.isArray(numbers) ||
    numbers.length < 6 ||
    numbers.length > 15 ||
    numbers.some(n => !Number.isInteger(n) || n < 1 || n > 60) ||
    new Set(numbers).size !== numbers.length
  ) {
    return res.status(400).json({
      error: 'numbers deve ser um array de 6 a 15 inteiros únicos entre 1 e 60',
    });
  }

  const sorted = [...numbers].sort((a, b) => a - b);

  try {
    const { rows } = await pool.query(
      'INSERT INTO combinations (numbers) VALUES ($1) RETURNING id, numbers, created_at',
      [sorted]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro no banco de dados' });
  }
});

// DELETE /api/combinations/:id — remove uma combinação pelo id
router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id inválido' });
  }

  try {
    const { rowCount } = await pool.query(
      'DELETE FROM combinations WHERE id = $1',
      [id]
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Combinação não encontrada' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro no banco de dados' });
  }
});

module.exports = router;
