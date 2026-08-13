import { useMemo } from 'react';

import { BoxProps } from '@';
import { usePrices, useWalletBalances } from '@';
import { WalletRow } from '@';
import { classes } from '@';

interface WalletBalance {
  balanceId: string;
  currency: string;
  amount: number;
  blockchain: BlockChain;
}
interface FormattedWalletBalance {
  balanceId: string;
  currency: string;
  amount: number;
  formatted: string;
}
enum BlockChain {
  Osmosis = 'Osmosis',
  Ethereum = 'Ethereum',
  Arbitrum = 'Arbitrum',
  Zilliqa = 'Zilliqa',
  Neo = 'Neo',
}

interface Props extends BoxProps {}

export const WalletPage: React.FC<Props> = (props: Props) => {
  const { ...rest } = props;
  const balances = useWalletBalances();
  const prices = usePrices();

  const getPriority = (blockchain: BlockChain): number => {
    switch (blockchain) {
      case BlockChain.Osmosis:
        return 100;
      case BlockChain.Ethereum:
        return 50;
      case BlockChain.Arbitrum:
        return 30;
      case BlockChain.Zilliqa:
        return 20;
      case BlockChain.Neo:
        return 20;
      default:
        return -99;
    }
  };

  const sortedBalances = useMemo(() => {
    return (balances as WalletBalance[])
      .map((balance) => ({
        ...balance,
        priority: getPriority(balance.blockchain),
      }))
      .filter(({ priority, amount }) => priority > -99 && amount >= 0)
      .sort((lhs, rhs) => rhs.priority - lhs.priority);
  }, [balances]);

  const formattedBalances = sortedBalances.map((balance: WalletBalance) => {
    return {
      ...balance,
      formatted: balance.amount.toFixed(),
    };
  });

  const rows = formattedBalances.map((balance: FormattedWalletBalance) => {
    const usdValue = (prices[balance.currency] ?? 0) * (balance.amount ?? 0);
    return (
      <WalletRow
        key={balance.balanceId}
        amount={balance.amount}
        className={classes.row}
        formattedAmount={balance.formatted}
        usdValue={usdValue}
      />
    );
  });

  return <div {...rest}>{rows}</div>;
};
