import './_SuccessState.css';

import { CURRENCY_META, formatBalance } from '../../currency';
import type { SuccessStateProps } from './SuccessState.types';

export function SuccessState({ success, onNewExchange }: SuccessStateProps) {
  return (
    <div className="success-overlay">
      <div className="success-icon">
        <svg fill="none" height="32" viewBox="0 0 32 32" width="32">
          <path
            d="M6 16l8 8 12-14"
            stroke="#00e5aa"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      <h3 className="success-title">Exchange Successful</h3>

      <div className="success-amount-row">
        <div className="success-amount-card">
          <div className="success-amount-label">Exchanged</div>
          <div className="success-amount-value success-amount-value-danger">
            −{formatBalance(success.fromAmount, success.fromCurrency)}
          </div>
          <div className="success-amount-currency">{success.fromCurrency}</div>
        </div>

        <div className="success-amount-arrow">→</div>

        <div className="success-amount-card">
          <div className="success-amount-label">Received</div>
          <div className="success-amount-value success-amount-value-accent">
            +{formatBalance(success.toAmount, success.toCurrency)}
          </div>
          <div className="success-amount-currency">{success.toCurrency}</div>
        </div>
      </div>

      <div className="success-balance-panel">
        <div className="success-balance-heading">New Balances</div>
        <div className="success-balance-list">
          <div className="success-balance-row">
            <span className="success-balance-label">
              {CURRENCY_META[success.fromCurrency]?.flag} {success.fromCurrency}
            </span>
            <span className="success-balance-value success-balance-value-primary">
              {formatBalance(success.newFromBalance, success.fromCurrency)}
            </span>
          </div>
          <div className="success-balance-row">
            <span className="success-balance-label">
              {CURRENCY_META[success.toCurrency]?.flag} {success.toCurrency}
            </span>
            <span className="success-balance-value success-balance-value-accent">
              {formatBalance(success.newToBalance, success.toCurrency)}
            </span>
          </div>
        </div>
      </div>

      <button className="confirm-btn" onClick={onNewExchange}>
        Start New Exchange
      </button>
    </div>
  );
}
