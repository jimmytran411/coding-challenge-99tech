import type { ExchangeSuccess, Wallet } from '../../currency';

export interface ExchangeFormProps {
  wallets: Wallet[];
  onUpdateWallets: (wallets: Wallet[]) => void;
  onSuccess: (success: ExchangeSuccess) => void;
}

export interface ExchangeFormValues {
  fromCurrency: string;
  toCurrency: string;
  amount: string;
}
