import './_ExchangeForm.css';

import { useEffect } from 'react';
import { useController, useForm, useWatch } from 'react-hook-form';

import { formatBalance, formatRate, SUPPORTED_TO_CURRENCIES } from '../../currency';
import { applyExchange } from '../../exchange';
import { useExchangeRate } from '../../hooks/useExchangeRate';
import { CurrencyInputField } from '../CurrencyInputField';
import { Icon } from '../Icon';
import type { ExchangeFormProps, ExchangeFormValues } from './ExchangeForm.types';

export function ExchangeForm({ onSuccess, wallets, onUpdateWallets }: ExchangeFormProps) {
  const {
    control,
    trigger,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting, isValid },
  } = useForm<ExchangeFormValues>({
    defaultValues: {
      fromCurrency: 'SGD',
      toCurrency: 'VND',
      amount: '10',
    },
    mode: 'onChange',
  });

  const fromCurrency = useWatch({ control, name: 'fromCurrency', defaultValue: 'SGD' });
  const toCurrency = useWatch({ control, name: 'toCurrency', defaultValue: 'VND' });
  const {
    field: { value: amountValue, onChange: onAmountFieldChange },
  } = useController({
    control,
    name: 'amount',
    defaultValue: '10',
    rules: {
      validate: (value) => {
        if (fromCurrency === toCurrency) {
          return 'Source and destination currencies must differ';
        }

        if (value === '') {
          return true;
        }

        const parsed = Number(value);
        if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
          return 'Enter a valid amount';
        }
        if (parsed <= 0) {
          return 'Amount must be greater than 0';
        }
        if (parsed > availableBalance) {
          return `Insufficient ${fromCurrency} balance`;
        }

        return true;
      },
    },
  });
  const amountStr = amountValue ?? '';
  const { rate, rateLoading, rateError } = useExchangeRate(fromCurrency, toCurrency);

  const fromWallet = wallets.find((w) => w.currency === fromCurrency);
  const availableBalance = fromWallet?.balance ?? 0;

  const validationError = errors.amount?.message ?? null;

  const amount = parseFloat(amountStr || '0');
  const isValidNumber = amountStr !== '' && !isNaN(amount) && isFinite(amount);
  const receiveAmount = rate != null && isValidNumber ? amount * rate : null;

  const canConfirm =
    fromCurrency !== toCurrency &&
    amountStr !== '' &&
    isValidNumber &&
    amount > 0 &&
    amount <= availableBalance &&
    rate != null &&
    isValid &&
    !isSubmitting;

  useEffect(() => {
    void trigger('amount');
  }, [availableBalance, fromCurrency, toCurrency, trigger]);

  const handleAmountChange = (value: string) => {
    onAmountFieldChange(value);
  };

  const handleFromChange = (currency: string) => {
    setValue('fromCurrency', currency, { shouldDirty: true, shouldValidate: true });
  };

  const handleToChange = (currency: string) => {
    setValue('toCurrency', currency, { shouldDirty: true, shouldValidate: true });
  };

  const handleSwap = () => {
    setValue('fromCurrency', toCurrency, { shouldDirty: true, shouldValidate: true });
    setValue('toCurrency', fromCurrency, { shouldDirty: true, shouldValidate: true });
  };

  const receiveCurrencyOptions = SUPPORTED_TO_CURRENCIES.filter((currency) => currency !== fromCurrency).map(
    (currency) => ({
      label: currency,
      value: currency,
    })
  );

  const summaryRows = [
    {
      label: 'Exchange Rate',
      content:
        rateLoading ? (
          <div className="summary-inline">
            <span className="spinner" />
            <span className="summary-meta-text">Fetching rate…</span>
          </div>
        ) : rateError ? (
          <span className="summary-meta-text danger-text">Rate unavailable</span>
        ) : rate != null ? (
          <span className="rate-pill">
            <svg fill="none" height="10" viewBox="0 0 10 10" width="10">
              <circle cx="5" cy="5" r="4" stroke="currentColor" strokeWidth="1" />
              <path
                d="M5 3v2l1.5 1"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1"
              />
            </svg>
            1 {fromCurrency} = {formatRate(rate, toCurrency)} {toCurrency}
          </span>
        ) : null,
    },
    {
      label: 'Exchange Fee',
      value: `0.00 ${fromCurrency}`,
      accent: true,
    },
    {
      label: 'You Exchange',
      value:
        isValidNumber && amount > 0 ? `${formatBalance(amount, fromCurrency)} ${fromCurrency}` : '—',
      primary: true,
    },
    {
      label: 'You Receive',
      value:
        receiveAmount != null && isValidNumber && amount > 0
          ? `${formatBalance(receiveAmount, toCurrency)} ${toCurrency}`
          : '—',
      final: receiveAmount != null && isValidNumber && amount > 0,
    },
  ];

  const handleConfirm = handleSubmit(async ({ fromCurrency, toCurrency, amount: rawAmount }) => {
    if (!canConfirm || rate == null) return;

    const amount = Number(rawAmount);
    await new Promise((resolve) => setTimeout(resolve, 1400));

    const { updatedWallets, success } = applyExchange(
      wallets,
      fromCurrency,
      toCurrency,
      amount,
      rate
    );

    onUpdateWallets(updatedWallets);
    onSuccess(success);
  });

  return (
    <div className="exchange-panel">
      <CurrencyInputField
        amount={amountStr}
        availableBalance={availableBalance}
        inputAmount={amount}
        isValidNumber={isValidNumber}
        label="You Exchange"
        options={wallets.map((w) => ({ label: w.currency, value: w.balance }))}
        selectedCurrency={fromCurrency}
        type="send"
        validationError={validationError}
        onAmountChange={handleAmountChange}
        onCurrencyChange={handleFromChange}
      />

      <div className="swap-panel">
        <div className="divider swap-divider" />
        <button className="swap-btn" title="Swap currencies" type="button" onClick={handleSwap}>
          <Icon iconName="swap" />
        </button>
      </div>

      <CurrencyInputField
        accent
        readOnly
        amount=""
        availableBalance={0}
        inputAmount={amount}
        isValidNumber={isValidNumber}
        label="You Receive"
        options={receiveCurrencyOptions}
        placeholder="—"
        receiveAmount={receiveAmount}
        selectedCurrency={toCurrency}
        type="receive"
        validationError={null}
        onAmountChange={() => undefined}
        onCurrencyChange={handleToChange}
      />

      <div className="divider form-divider" />

      <div className="exchange-summary">
        {summaryRows.map((row) => (
          <div
            key={row.label}
            className={row.label === 'You Receive' ? 'summary-row summary-row-receive' : 'summary-row'}
          >
            <span className="summary-label">{row.label}</span>

            {'content' in row ? (
              <div>{row.content}</div>
            ) : (
              <span
                className={
                  row.label === 'Exchange Fee'
                    ? 'summary-value summary-value-accent'
                    : row.label === 'You Exchange'
                      ? 'summary-value summary-value-primary'
                      : row.final
                        ? 'summary-value summary-value-final'
                        : 'summary-value summary-value-muted'
                }
              >
                {row.value}
              </span>
            )}
          </div>
        ))}
      </div>

      <button
        className={`confirm-btn ${isSubmitting ? 'loading' : ''}`}
        disabled={!canConfirm || isSubmitting}
        type="button"
        onClick={handleConfirm}
      >
        {isSubmitting ? (
          <span className="button-loader-wrap">
            <span className="spinner" />
            Exchanging…
          </span>
        ) : amountStr === '' ? (
          'Enter an Amount to Exchange'
        ) : !canConfirm ? (
          'Confirm Exchange'
        ) : (
          'Confirm Exchange'
        )}
      </button>

      {amountStr === '' && (
        <p className="helper-text">Enter an amount to see the exchange summary</p>
      )}
    </div>
  );
}
