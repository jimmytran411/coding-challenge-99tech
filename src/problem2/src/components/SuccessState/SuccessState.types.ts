import type { ExchangeSuccess } from '../../currency';

export interface SuccessStateProps {
  success: ExchangeSuccess;
  onNewExchange: () => void;
}
