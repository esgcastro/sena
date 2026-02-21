export const PRICES = {
  6:  6.00,
  7:  42.00,
  8:  168.00,
  9:  504.00,
  10: 1260.00,
  11: 2772.00,
  12: 5544.00,
  13: 10296.00,
  14: 18018.00,
  15: 30030.00,
};

export function fmtBRL(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function gamePrice(numbers) {
  return PRICES[numbers.length] ?? 0;
}
