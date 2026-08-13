import './_CurrencyInputField.css';

import clsx from 'clsx';
import { useEffect, useState } from 'react';

import { CURRENCY_META, formatBalance } from '../../currency';
import type { CurrencyInputFieldProps } from './CurrencyInputField.types';

export function CurrencyInputField({
  label,
  amount,
  selectedCurrency,
  availableBalance,
  validationError,
  options,
  onAmountChange,
  onCurrencyChange,
  readOnly = false,
  accent = false,
  placeholder,
  isValidNumber,
  inputAmount,
  receiveAmount,
}: CurrencyInputFieldProps) {
  const [inputValue, setInputValue] = useState(amount);
  const [currencyValue, setCurrencyValue] = useState(selectedCurrency);

  useEffect(() => {
    setInputValue(amount);
  }, [amount]);

  useEffect(() => {
    setCurrencyValue(selectedCurrency);
  }, [selectedCurrency]);

  const displayValue = readOnly
    ? receiveAmount != null && isValidNumber && inputAmount > 0
      ? formatBalance(receiveAmount, currencyValue)
      : ''
    : inputValue;

  const handleAmountChange = (value: string) => {
    setInputValue(value);
    onAmountChange(value);
  };

  const handleCurrencyChange = (value: string) => {
    setCurrencyValue(value);
    onCurrencyChange(value);
  };

  const currencyFieldClassName = clsx('currency-field', {
    'currency-field-receive': label === 'You Receive',
  });

  const currencyInputGroupClassName = clsx('currency-input-group', {
    'has-error': validationError && amount !== '' && !readOnly,
  });

  return (
    <div className={currencyFieldClassName}>
      <label className="currency-field-label">{label}</label>
      <div className={currencyInputGroupClassName}>
        <input
          className={accent ? 'amount-input amount-input-accent' : 'amount-input'}
          min="0"
          placeholder={placeholder ?? '0.00'}
          readOnly={readOnly}
          type={readOnly ? 'text' : 'number'}
          value={displayValue}
          onChange={readOnly ? undefined : (e) => handleAmountChange(e.target.value)}
        />
        <div className="currency-selector">
          <select
            className="currency-select"
            value={currencyValue}
            onChange={(e) => handleCurrencyChange(e.target.value)}
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {CURRENCY_META[option]?.flag} {option}
                {!readOnly
                  ? ` — ${formatBalance(availableBalance, option)} avail.`
                  : ` — ${CURRENCY_META[option]?.label}`}
              </option>
            ))}
          </select>
        </div>
      </div>
      {!readOnly && (
        <div className="field-meta-row">
          <div>
            {validationError && amount !== '' ? (
              <span className="error-text">
                <svg fill="none" height="12" viewBox="0 0 12 12" width="12">
                  <circle cx="6" cy="6" r="5.5" stroke="currentColor" />
                  <path
                    d="M6 4v3M6 8.5v.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="1.2"
                  />
                </svg>
                {validationError}
              </span>
            ) : (
              <span className="available-text">
                Available:{' '}
                <span className="available-value">
                  {formatBalance(availableBalance, currencyValue)} {currencyValue}
                </span>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
