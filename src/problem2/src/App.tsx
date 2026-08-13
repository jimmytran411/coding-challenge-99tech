import { useState } from 'react';

import { AppHeader } from './components/AppHeader';
import { ExchangeForm } from './components/ExchangeForm';
import { Icon } from './components/Icon';
import { SuccessState } from './components/SuccessState';
import { type ExchangeSuccess } from './currency';

export default function App() {
  const [success, setSuccess] = useState<ExchangeSuccess | null>(null);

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
              <ExchangeForm onSuccess={setSuccess} />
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
