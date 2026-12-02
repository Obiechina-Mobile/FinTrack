export function formatCurrency(amount: number, currencySymbol: string = '₦'): string {
  const formatted = Math.abs(amount).toLocaleString('en-NG', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  });
  return `${currencySymbol}${formatted}`;
}

export function formatCompactCurrency(amount: number, currencySymbol: string = '₦'): string {
  if (Math.abs(amount) >= 1000000) {
    return `${currencySymbol}${(amount / 1000000).toFixed(1)}M`;
  }
  if (Math.abs(amount) >= 1000) {
    return `${currencySymbol}${(amount / 1000).toFixed(0)}k`;
  }
  return `${currencySymbol}${amount}`;
}
