import { useState } from 'react';
import { ArrowUpRight, Check, ExternalLink, Link2, RefreshCw } from 'lucide-react';
import api, { getApiError } from '../services/api';
import { extractSolvedCount, loadPlatformHandles, PLATFORMS } from '../utils/platforms';

/**
 * Allows the user to enter, verify against the backend API, and save
 * their LeetCode, GeeksforGeeks, and Codeforces usernames in localStorage.
 */
export default function Platforms() {
  const [handles, setHandles] = useState(loadPlatformHandles);
  const [results, setResults] = useState({});
  const [busyPlatform, setBusyPlatform] = useState('');

  function updateHandle(key, value) {
    setHandles((prev) => ({ ...prev, [key]: value }));
  }

  // Calls the backend platform endpoint to verify the handle exists before saving it.
  async function verifyAndConnect(platform) {
    const value = handles[platform.key].trim();

    if (!value) {
      setResults((prev) => ({
        ...prev,
        [platform.key]: { error: 'Enter a username or handle first.' },
      }));
      return;
    }

    setBusyPlatform(platform.key);
    setResults((prev) => ({ ...prev, [platform.key]: null }));

    try {
      const { data } = await api.get(platform.apiPath + encodeURIComponent(value));
      localStorage.setItem(platform.storageKey, value);
      setResults((prev) => ({
        ...prev,
        [platform.key]: { data, success: true },
      }));
    } catch (err) {
      setResults((prev) => ({
        ...prev,
        [platform.key]: { error: getApiError(err, 'Could not fetch this profile.') },
      }));
    } finally {
      setBusyPlatform('');
    }
  }

  return (
    <div className="standard-page">
      <div className="eyebrow">YOUR DEVELOPER IDENTITY</div>
      <div className="page-heading-row">
        <div>
          <h1>Connected platforms</h1>
          <p>
            Bring your coding profiles together. Your handles are saved in this browser for now.
          </p>
        </div>
        <span className="subtle-tag">
          <Link2 size={14} /> 3 integrations
        </span>
      </div>

      <div className="platform-manage-grid">
        {PLATFORMS.map((platform) => {
          const result = results[platform.key];
          const isBusy = busyPlatform === platform.key;
          const solved = extractSolvedCount(platform.key, result?.data);

          return (
            <article className="manage-card" key={platform.key}>
              <div className="manage-card-head">
                <div className={`platform-logo large ${platform.color}`}>
                  {platform.badge}
                </div>
                <a
                  href={platform.url}
                  target="_blank"
                  rel="noreferrer"
                  className="external-link"
                  aria-label={`Open ${platform.name}`}
                >
                  <ExternalLink size={16} />
                </a>
              </div>

              <h2>{platform.name}</h2>
              <p>{platform.description}</p>

              <label className="input-label">
                Username / handle
                <input
                  value={handles[platform.key]}
                  onChange={(e) => updateHandle(platform.key, e.target.value)}
                  placeholder={`Your ${platform.name} username`}
                  onKeyDown={(e) => e.key === 'Enter' && verifyAndConnect(platform)}
                />
              </label>

              <button
                className="primary-button full-button"
                onClick={() => verifyAndConnect(platform)}
                disabled={isBusy}
              >
                {isBusy ? (
                  <>
                    <RefreshCw size={15} className="spin" /> Checking profile…
                  </>
                ) : (
                  <>
                    <Link2 size={15} /> Verify &amp; connect
                  </>
                )}
              </button>

              {result?.error && (
                <div className="form-error result-message">{result.error}</div>
              )}

              {result?.success && (
                <div className="form-success result-message">
                  <Check size={15} /> Profile verified. {solved ?? 'Stats'} problems solved
                  data received.
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="callout-note">
        <strong>Heads up</strong>
        <span>
          For this first React migration, connected handles remain browser-local to preserve
          compatibility with your existing backend. Next we&apos;ll move them into authenticated
          MongoDB user profiles.
        </span>
        <ArrowUpRight size={16} />
      </div>
    </div>
  );
}
