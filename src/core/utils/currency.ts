// 금액을 통화 문자열로 포맷하는 유틸 (기본 NZD)
const symbols: Record<string, string> = {
  NZD: '$',
  USD: '$',
  KRW: '₩',
  AUD: '$',
};

export function formatMoney(amount: number, currency: string = 'NZD'): string {
  const symbol = symbols[currency] ?? '$';
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-NZ', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount < 0 ? '-' : ''}${symbol}${formatted}`;
}
