import { SelectOption } from '@/currency';

export interface CurrencyInputFieldProps {
  label: string;
  type: 'receive' | 'send';
  amount: string;
  selectedCurrency: string;
  availableBalance: number;
  validationError: string | null;
  options: SelectOption<number>[];
  onAmountChange: (value: string) => void;
  onCurrencyChange: (currency: string, balance: number) => void;
  readOnly?: boolean;
  accent?: boolean;
  placeholder?: string;
  isValidNumber: boolean;
  inputAmount: number;
  receiveAmount?: number | null;
}
