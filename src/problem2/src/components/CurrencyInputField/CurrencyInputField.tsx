import './_CurrencyInputField.css';

import clsx from 'clsx';
import { useEffect, useState } from 'react';

import { CURRENCY_META, formatBalance } from '../../currency';
import { Icon } from '../Icon';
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
            {options.map(({ label, value }) => (
              <option key={label} value={value}>
                {CURRENCY_META[label]?.flag} {label}
                {!readOnly
                  ? ` — ${formatBalance(value, label)} avail.`
                  : ` — ${CURRENCY_META[label]?.label}`}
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
                <Icon iconName="error" />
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
