export interface Wallet {
  currency: string;
  flag: string;
  balance: number;
  isNew?: boolean;
}

export interface ExchangeSuccess {
  fromCurrency: string;
  toCurrency: string;
  fromAmount: number;
  toAmount: number;
  newFromBalance: number;
  newToBalance: number;
}

export interface CurrencyFieldProps {
  label: string;
  type: 'receive' | 'send';
  amount: string;
  selectedCurrency: string;
  availableBalance: number;
  validationError: string | null;
  options: string[];
  onAmountChange: (value: string) => void;
  onCurrencyChange: (value: string) => void;
  readOnly?: boolean;
  accent?: boolean;
  placeholder?: string;
  isValidNumber: boolean;
  inputAmount: number;
  receiveAmount?: number | null;
}

export const CURRENCY_META: Record<string, { flag: string; label: string; decimals: number }> = {
  VND: { flag: '🇻🇳', label: 'Vietnamese Dong', decimals: 0 },
  SGD: { flag: '🇸🇬', label: 'Singapore Dollar', decimals: 2 },
  USD: { flag: '🇺🇸', label: 'US Dollar', decimals: 2 },
  EUR: { flag: '🇪🇺', label: 'Euro', decimals: 2 },
  GBP: { flag: '🇬🇧', label: 'British Pound', decimals: 2 },
  JPY: { flag: '🇯🇵', label: 'Japanese Yen', decimals: 0 },
  THB: { flag: '🇹🇭', label: 'Thai Baht', decimals: 2 },
  AUD: { flag: '🇦🇺', label: 'Australian Dollar', decimals: 2 },
  MYR: { flag: '🇲🇾', label: 'Malaysian Ringgit', decimals: 2 },
  KRW: { flag: '🇰🇷', label: 'South Korean Won', decimals: 0 },
  HKD: { flag: '🇭🇰', label: 'Hong Kong Dollar', decimals: 2 },
  CAD: { flag: '🇨🇦', label: 'Canadian Dollar', decimals: 2 },
};

export const SUPPORTED_TO_CURRENCIES = [
  'VND',
  'SGD',
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'THB',
  'AUD',
  'MYR',
  'KRW',
  'HKD',
  'CAD',
];

export const FALLBACK_RATES: Record<string, number> = {
  'SGD/VND': 18250,
  'USD/VND': 24500,
  'EUR/VND': 26800,
  'SGD/USD': 0.745,
  'SGD/EUR': 0.688,
  'USD/SGD': 1.342,
  'EUR/SGD': 1.453,
  'USD/EUR': 0.924,
  'EUR/USD': 1.082,
  'SGD/THB': 27.4,
  'USD/THB': 36.7,
  'EUR/THB': 39.8,
  'SGD/JPY': 113.2,
  'USD/JPY': 151.9,
  'EUR/JPY': 164.3,
};

export const INITIAL_WALLETS: Wallet[] = [
  { currency: 'SGD', flag: '🇸🇬', balance: 100 },
  { currency: 'VND', flag: '🇻🇳', balance: 1000000 },
  { currency: 'USD', flag: '🇺🇸', balance: 50 },
  { currency: 'EUR', flag: '🇪🇺', balance: 25 },
];

export function formatBalance(amount: number, currency: string): string {
  const decimals = CURRENCY_META[currency]?.decimals ?? 2;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function formatRate(rate: number, toCurrency: string): string {
  const decimals = CURRENCY_META[toCurrency]?.decimals ?? 2;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(rate);
}
