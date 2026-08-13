import './_ExchangeForm.css';

import { useEffect, useState } from 'react';
import { useController, useForm, useWatch } from 'react-hook-form';

import { useGetUserWallets, useUpdateUserWallet } from '@/queries/user.queries';

import { CURRENCY_META, FALLBACK_RATES, formatBalance, formatRate } from '../../currency';
import { CurrencyInputField } from '../CurrencyInputField';
import { Icon } from '../Icon';
import type { ExchangeFormProps, ExchangeFormValues } from './ExchangeForm.types';

export function ExchangeForm({ onSuccess }: ExchangeFormProps) {
  const { data: wallets = [] } = useGetUserWallets();
  const { mutate: updateWallet } = useUpdateUserWallet();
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
  const [rate, setRate] = useState<number | null>(null);
  const [rateLoading, setRateLoading] = useState(false);
  const [rateError, setRateError] = useState(false);

  const fromWallet = wallets.find((w) => w.currency === fromCurrency);
  const availableBalance = fromWallet?.balance ?? 0;

  const validationError = errors.amount?.message ?? null;

  useEffect(() => {
    if (fromCurrency === toCurrency) {
      setRate(null);
      setRateError(false);
      setRateLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const run = async () => {
      setRateLoading(true);
      setRateError(false);

      try {
        const res = await fetch(
          `https://api.frankfurter.dev/v2/latest?base=${fromCurrency}&symbols=${toCurrency}`,
          {
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        const fetched = data.rates?.[toCurrency];

        if (fetched) {
          setRate(fetched);
        } else {
          throw new Error('No rate');
        }
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          return;
        }

        const key = `${fromCurrency}/${toCurrency}`;
        const revKey = `${toCurrency}/${fromCurrency}`;

        if (FALLBACK_RATES[key]) {
          setRate(FALLBACK_RATES[key]);
        } else if (FALLBACK_RATES[revKey]) {
          setRate(1 / FALLBACK_RATES[revKey]);
        } else {
          setRate(null);
          setRateError(true);
        }
      } finally {
        clearTimeout(timeoutId);
        if (!controller.signal.aborted) {
          setRateLoading(false);
        }
      }
    };

    run();

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [fromCurrency, toCurrency]);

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

  const handleFromChange = (value: string) => {
    setValue('fromCurrency', value, { shouldDirty: true, shouldValidate: true });
  };

  const handleToChange = (value: string) => {
    setValue('toCurrency', value, { shouldDirty: true, shouldValidate: true });
  };

  const handleSwap = () => {
    setValue('fromCurrency', toCurrency, { shouldDirty: true, shouldValidate: true });
    setValue('toCurrency', fromCurrency, { shouldDirty: true, shouldValidate: true });
  };

  const handleConfirm = handleSubmit(async ({ fromCurrency, toCurrency, amount: rawAmount }) => {
    if (!canConfirm || rate == null) return;

    const amount = Number(rawAmount);
    await new Promise((resolve) => setTimeout(resolve, 1400));

    const received = amount * rate;
    let newFromBalance = 0;
    let newToBalance = 0;

    const updatedWallets = wallets.map((w) => {
      if (w.currency === fromCurrency) {
        newFromBalance = parseFloat((w.balance - amount).toFixed(10));
        return { ...w, balance: newFromBalance };
      }

      if (w.currency === toCurrency) {
        const toDecimals = CURRENCY_META[toCurrency]?.decimals ?? 2;
        newToBalance = parseFloat((w.balance + received).toFixed(toDecimals));
        return { ...w, balance: newToBalance };
      }

      return w;
    });

    const walletToUpdate = updatedWallets.find((w) => w.currency === toCurrency);
    if (!walletToUpdate) {
      const toDecimals = CURRENCY_META[toCurrency]?.decimals ?? 2;
      newToBalance = parseFloat(received.toFixed(toDecimals));
      updatedWallets.push({
        currency: toCurrency,
        flag: CURRENCY_META[toCurrency]?.flag ?? '💱',
        balance: newToBalance,
        isNew: true,
      });
    }

    updateWallet(updatedWallets);

    onSuccess({
      fromCurrency,
      toCurrency,
      fromAmount: amount,
      toAmount: received,
      newFromBalance,
      newToBalance,
    });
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
        placeholder="—"
        receiveAmount={receiveAmount}
        selectedCurrency={toCurrency}
        type="receive"
        validationError={null}
        options={wallets
          .filter((w) => w.currency !== fromCurrency)
          .map((w) => ({ label: w.currency, value: w.balance }))}
        onAmountChange={() => undefined}
        onCurrencyChange={handleToChange}
      />

      <div className="divider form-divider" />

      <div className="exchange-summary">
        <div className="summary-row">
          <span className="summary-label">Exchange Rate</span>
          <div>
            {rateLoading ? (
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
            ) : null}
          </div>
        </div>

        <div className="summary-row">
          <span className="summary-label">Exchange Fee</span>
          <span className="summary-value summary-value-accent">0.00 {fromCurrency}</span>
        </div>

        <div className="summary-row">
          <span className="summary-label">You Exchange</span>
          <span className="summary-value summary-value-primary">
            {isValidNumber && amount > 0
              ? `${formatBalance(amount, fromCurrency)} ${fromCurrency}`
              : '—'}
          </span>
        </div>

        <div className="summary-row summary-row-receive">
          <span className="summary-label">You Receive</span>
          <span
            className={
              receiveAmount != null && isValidNumber && amount > 0
                ? 'summary-value summary-value-final'
                : 'summary-value summary-value-muted'
            }
          >
            {receiveAmount != null && isValidNumber && amount > 0
              ? `${formatBalance(receiveAmount, toCurrency)} ${toCurrency}`
              : '—'}
          </span>
        </div>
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
