import { useState } from 'react';
import { useAuth } from '../auth/useAuth.ts';
import { LogOutIcon, ShieldCheckIcon } from './Icons.tsx';
import { ProfileModal } from './ProfileModal.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <div className="brand-logo-badge" aria-hidden="true">
            <ShieldCheckIcon size={20} />
          </div>
          <div className="brand-text">
            <span className="brand-title">SecureShare</span>
            <span className="brand-badge">Zero-trust cloud</span>
          </div>
        </div>

        <div className="navbar-actions">
          <ThemeToggle />

          {isAuthenticated && user && (
            <div className="navbar-user-section">
              <div
                className="user-info-card"
                role="button"
                tabIndex={0}
                onClick={() => setIsProfileOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsProfileOpen(true);
                  }
                }}
                title="Open profile"
                aria-label={`Open profile for ${user.name}`}
              >
                <div className="user-avatar" aria-hidden="true">
                  {user.name.trim().charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="user-details">
                  <span className="user-name">{user.name}</span>
                  <span className="user-email" title={user.email}>
                    {user.email}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-tertiary btn-sm logout-btn"
                onClick={() => logout()}
                title="Sign out of SecureShare"
                aria-label="Sign out of SecureShare"
              >
                <LogOutIcon size={15} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
    </header>
  );
}
