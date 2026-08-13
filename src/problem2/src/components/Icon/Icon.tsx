import clsx from 'clsx';
import { FC } from 'react';

import { IconProps } from './Icon.types';
import Error from './icons/error.svg?react';
import Info from './icons/info.svg?react';
import Swap from './icons/swap.svg?react';
import Wallet from './icons/wallet.svg?react';

export const Icon: FC<IconProps> = ({ iconName, className }) => {
  const classes = clsx('Icon', className);
  return (
    <div className={classes}>
      {iconName === 'error' && <Error />}
      {iconName === 'info' && <Info />}
      {iconName === 'swap' && <Swap />}
      {iconName === 'wallet' && <Wallet />}
    </div>
  );
};
