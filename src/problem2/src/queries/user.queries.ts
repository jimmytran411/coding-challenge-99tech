import { useState } from 'react';

import { INITIAL_WALLETS, Wallet } from '../currency';

export const useGetUserWallets = () => {
  const [wallets, setWallets] = useState<Wallet[]>(INITIAL_WALLETS);
  // Can replace with useQuery logic here
  return { data: wallets, _setWallets: setWallets };
};

export const useUpdateUserWallet = () => {
  const { _setWallets } = useGetUserWallets();

  return {
    mutate: (updatedWallets: Wallet[]) => _setWallets(updatedWallets),
  };
};
