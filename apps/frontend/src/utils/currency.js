/**
 * Currency formatting utilities.
 */

export const formatCurrency = (amount, currency = null) => {
  if (amount === undefined || amount === null) return '';
  
  const activeCurrency = currency || localStorage.getItem('currency') || 'USD';
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: activeCurrency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};
