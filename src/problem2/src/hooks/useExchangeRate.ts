import { useEffect, useState } from 'react';

import { FALLBACK_RATES } from '../currency';

export function useExchangeRate(fromCurrency: string, toCurrency: string) {
  const [rate, setRate] = useState<number | null>(null);
  const [rateLoading, setRateLoading] = useState(false);
  const [rateError, setRateError] = useState(false);

  useEffect(() => {
    if (fromCurrency === toCurrency) {
      setRate(null);
      setRateError(false);
      setRateLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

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
        window.clearTimeout(timeoutId);
        if (!controller.signal.aborted) {
          setRateLoading(false);
        }
      }
    };

    void run();

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [fromCurrency, toCurrency]);

  return { rate, rateLoading, rateError };
}
