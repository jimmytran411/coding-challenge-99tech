import { CURRENCY_META, type ExchangeSuccess, type Wallet } from './currency';

export function applyExchange(
  wallets: Wallet[],
  fromCurrency: string,
  toCurrency: string,
  amount: number,
  rate: number
): { updatedWallets: Wallet[]; success: ExchangeSuccess } {
  const received = amount * rate;
  let newFromBalance = 0;
  let newToBalance = 0;

  const updatedWallets = wallets.map((wallet) => {
    if (wallet.currency === fromCurrency) {
      newFromBalance = parseFloat((wallet.balance - amount).toFixed(10));
      return { ...wallet, balance: newFromBalance };
    }

    if (wallet.currency === toCurrency) {
      const toDecimals = CURRENCY_META[toCurrency]?.decimals ?? 2;
      newToBalance = parseFloat((wallet.balance + received).toFixed(toDecimals));
      return { ...wallet, balance: newToBalance };
    }

    return wallet;
  });

  const walletToUpdate = updatedWallets.find((wallet) => wallet.currency === toCurrency);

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

  return {
    updatedWallets,
    success: {
      fromCurrency,
      toCurrency,
      fromAmount: amount,
      toAmount: received,
      newFromBalance,
      newToBalance,
    },
  };
}
