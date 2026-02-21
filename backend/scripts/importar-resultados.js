/**
 * Importa resultados históricos da Mega-Sena direto da API da Caixa.
 *
 * Uso:
 *   node backend/scripts/importar-resultados.js          # últimos 500 concursos
 *   node backend/scripts/importar-resultados.js 100      # últimos 100 concursos
 *   node backend/scripts/importar-resultados.js todos    # todos os concursos (~2700)
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const pool = require('../src/db/pool');

const BASE_URL = 'https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena';
const DELAY_MS = 150; // pausa entre requisições para não sobrecarregar a API

async function fetchConcurso(numero) {
  const url = numero ? `${BASE_URL}/${numero}` : BASE_URL;
  const res = await fetch(url, {
    headers: { 'Accept': 'application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function parseDezenas(data) {
  return data.listaDezenas.map(Number);
}

function parseDate(str) {
  // Formato da Caixa: "DD/MM/YYYY"
  const [d, m, y] = str.split('/');
  return `${y}-${m}-${d}`;
}

async function main() {
  const arg = process.argv[2];
  let limit;
  if (arg === 'todos') {
    limit = Infinity;
  } else {
    limit = parseInt(arg) || 500;
  }

  console.log('Buscando último concurso...');
  const latest = await fetchConcurso(null);
  const latestNum = latest.numero;
  const firstNum = limit === Infinity ? 1 : Math.max(1, latestNum - limit + 1);

  console.log(`Último concurso: ${latestNum}`);
  console.log(`Importando do concurso ${firstNum} até ${latestNum} (${latestNum - firstNum + 1} sorteios)...`);

  let imported = 0;
  let skipped = 0;

  for (let i = latestNum; i >= firstNum; i--) {
    try {
      const data = await fetchConcurso(i);
      const numbers = parseDezenas(data);
      const drawnAt = parseDate(data.dataApuracao);

      const { rowCount } = await pool.query(
        `INSERT INTO results (concurso, numbers, drawn_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (concurso) DO NOTHING`,
        [i, numbers, drawnAt]
      );

      if (rowCount > 0) imported++;
      else skipped++;

      if ((imported + skipped) % 100 === 0) {
        console.log(`  ${imported} importados, ${skipped} já existiam...`);
      }

      await new Promise((r) => setTimeout(r, DELAY_MS));
    } catch (err) {
      console.error(`  Erro no concurso ${i}: ${err.message}`);
    }
  }

  console.log(`\nConcluído: ${imported} importados, ${skipped} já existiam no banco.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
