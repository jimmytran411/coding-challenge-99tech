import { useEffect, useState } from 'react';

import { AppHeader } from './components/AppHeader';
import { ExchangeForm } from './components/ExchangeForm';
import { Icon } from './components/Icon';
import { SuccessState } from './components/SuccessState';
import { type ExchangeSuccess, INITIAL_WALLETS, type Wallet } from './currency';

const WALLET_STORAGE_KEY = 'wallets.v1';

function loadWalletsFromStorage(): Wallet[] {
  if (typeof window === 'undefined') return INITIAL_WALLETS;

  try {
    const raw = window.localStorage.getItem(WALLET_STORAGE_KEY);
    if (!raw) return INITIAL_WALLETS;

    const parsed = JSON.parse(raw) as Wallet[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_WALLETS;
  } catch {
    return INITIAL_WALLETS;
  }
}

export default function App() {
  const [success, setSuccess] = useState<ExchangeSuccess | null>(null);
  const [wallets, setWallets] = useState<Wallet[]>(() => loadWalletsFromStorage());

  useEffect(() => {
    window.localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(wallets));
  }, [wallets]);

  const handleNewExchange = () => {
    setSuccess(null);
  };

  return (
    <div className="app-shell">
      <AppHeader />

      <main className="app-main">
        <div>
          <div className="app-intro">
            <h2 className="app-title">Exchange Currencies</h2>
            <p className="app-subtitle">Convert between your wallet balances instantly</p>
          </div>

          <div className="exchange-card">
            {success ? (
              <SuccessState success={success} onNewExchange={handleNewExchange} />
            ) : (
              <ExchangeForm wallets={wallets} onSuccess={setSuccess} onUpdateWallets={setWallets} />
            )}
          </div>

          <div className="app-status-banner">
            <Icon className="app-status-icon" iconName="info" />
            <p className="app-status-copy">
              Rates sourced from Frankfurter. Zero exchange fees. Balances update instantly on
              confirmation.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
