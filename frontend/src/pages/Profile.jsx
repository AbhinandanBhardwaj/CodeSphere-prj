import { useState } from 'react';
import { AtSign, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { loadPlatformHandles, PLATFORMS } from '../utils/platforms';

/**
 * Displays the signed-in user's account details from the Express session
 * alongside the platform handles saved locally in the browser.
 */
export default function Profile() {
  const { user } = useAuth();
  const [handles] = useState(loadPlatformHandles);
  const avatarInitial = (user?.username || 'D').slice(0, 1).toUpperCase();

  return (
    <div className="standard-page">
      <div className="eyebrow">YOUR SPACE</div>
      <div className="page-heading-row">
        <div>
          <h1>Profile</h1>
          <p>Your CodeSphere account and connected identities.</p>
        </div>
      </div>

      <section className="profile-hero">
        <div className="profile-avatar">{avatarInitial}</div>
        <div>
          <h2>{user?.username || 'Developer'}</h2>
          <p>CodeSphere member</p>
        </div>
        <span className="verified-pill">
          <ShieldCheck size={14} /> Authenticated
        </span>
      </section>

      <div className="profile-grid">
        <section className="surface-card">
          <h3>Account information</h3>
          <div className="profile-field">
            <UserRound size={17} />
            <div>
              <span>Username</span>
              <strong>{user?.username || '—'}</strong>
            </div>
          </div>
          <div className="profile-field">
            <Mail size={17} />
            <div>
              <span>Email address</span>
              <strong>{user?.email || '—'}</strong>
            </div>
          </div>
          <div className="profile-field">
            <ShieldCheck size={17} />
            <div>
              <span>Authentication</span>
              <strong>Secure server session</strong>
            </div>
          </div>
        </section>

        <section className="surface-card">
          <h3>Platform identities</h3>
          {PLATFORMS.map((platform) => (
            <div className="profile-field" key={platform.key}>
              <AtSign size={17} />
              <div>
                <span>{platform.name}</span>
                <strong>{handles[platform.key] || 'Not connected'}</strong>
              </div>
            </div>
          ))}
        </section>
      </div>

      <div className="callout-note">
        <strong>Profile storage</strong>
        <span>
          Your account is verified by the Express session. Platform handles are currently
          stored in this browser; persistent, account-specific profile storage is planned for
          the database migration.
        </span>
      </div>
    </div>
  );
}
