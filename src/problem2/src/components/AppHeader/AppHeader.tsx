import './_AppHeader.css';

import { Icon } from '../Icon';

export function AppHeader() {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div className="app-brand">
          <div className="app-brand-mark">
            <Icon iconName="wallet" />
          </div>
          <span className="app-brand-name">
            Vault<span className="app-brand-accent">X</span>
          </span>
        </div>

        <div className="app-user-card">
          <div className="app-user-avatar">JD</div>

          <div className="app-user-name">John D.</div>
        </div>
      </div>
    </header>
  );
}
