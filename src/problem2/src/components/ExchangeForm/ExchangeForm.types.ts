import type { ExchangeSuccess } from '../../currency';

export interface ExchangeFormProps {
  onSuccess: (success: ExchangeSuccess) => void;
}

export interface ExchangeFormValues {
  fromCurrency: string;
  toCurrency: string;
  amount: string;
}
