export function getStockCount(productOrStock) {
  const raw = typeof productOrStock === 'object' && productOrStock !== null
    ? productOrStock.stock
    : productOrStock;

  if (raw === null || raw === undefined || raw === '') return null;

  const count = Number(raw);
  return Number.isFinite(count) ? Math.max(0, Math.floor(count)) : null;
}

export function isOutOfStock(productOrStock) {
  return getStockCount(productOrStock) === 0;
}

export function hasTrackedStock(productOrStock) {
  return getStockCount(productOrStock) !== null;
}

export function clampQuantityToStock(productOrStock, quantity) {
  const requested = Math.max(1, Math.floor(Number(quantity) || 1));
  const stock = getStockCount(productOrStock);
  return stock === null ? requested : Math.min(requested, stock);
}

export function canAddToCart(productOrStock, quantity = 1) {
  const stock = getStockCount(productOrStock);
  return stock === null || stock >= quantity;
}
