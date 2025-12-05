export const formatCurrency = (value: number, currency = 'CNY') => {
  if (Number.isNaN(value)) return '-';
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(value);
};

export const formatNumber = (value: number, fractionDigits = 2) => {
  if (Number.isNaN(value)) return '-';
  return value.toFixed(fractionDigits);
};

export const formatPercent = (value: number, fractionDigits = 2) => {
  if (Number.isNaN(value)) return '-';
  return `${(value * 100).toFixed(fractionDigits)}%`;
};

export const formatDateTime = (value?: string | Date) => {
  if (!value) return '-';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
};

