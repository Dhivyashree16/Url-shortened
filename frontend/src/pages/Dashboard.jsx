import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const [urls, setUrls] = useState([]);
  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [password, setPassword] = useState('');
  const [isABTest, setIsABTest] = useState(false);
  const [abTestVariants, setAbTestVariants] = useState([{ url: '', weight: 50 }, { url: '', weight: 50 }]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const { user, logout, darkMode, toggleDarkMode } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchUrls();
  }, [user, navigate]);

  const fetchUrls = async () => {
    try {
      const response = await axios.get('/api/url/myurls');
      setUrls(response.data.urls);
    } catch (err) {
      setError('Failed to fetch URLs');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUrl = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);

    try {
      await axios.post('/api/url/shorten', {
        originalUrl: isABTest ? undefined : originalUrl,
        customAlias: customAlias || undefined,
        expiryDate: expiryDate || undefined,
        password: password || undefined,
        isABTest,
        abTestVariants: isABTest ? abTestVariants : undefined
      });
      setOriginalUrl('');
      setCustomAlias('');
      setExpiryDate('');
      setPassword('');
      setIsABTest(false);
      setAbTestVariants([{ url: '', weight: 50 }, { url: '', weight: 50 }]);
      fetchUrls();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create short URL');
    } finally {
      setCreating(false);
    }
  };

  const handleAddVariant = () => {
    setAbTestVariants([...abTestVariants, { url: '', weight: 50 }]);
  };

  const handleRemoveVariant = (index) => {
    if (abTestVariants.length > 2) {
      setAbTestVariants(abTestVariants.filter((_, i) => i !== index));
    }
  };

  const handleVariantChange = (index, field, value) => {
    const newVariants = [...abTestVariants];
    newVariants[index][field] = value;
    setAbTestVariants(newVariants);
  };

  const handleDeleteUrl = async (id) => {
    if (!window.confirm('Are you sure you want to delete this URL?')) return;

    try {
      await axios.delete(`/api/url/${id}`);
      fetchUrls();
    } catch (err) {
      setError('Failed to delete URL');
    }
  };

  const handleCopy = (shortUrl) => {
    navigator.clipboard.writeText(shortUrl);
    alert('URL copied to clipboard!');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div style={{ color: 'white', fontSize: '1.25rem', textAlign: 'center' }}>Loading...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>LinkBeacon</h1>
          <p>Welcome, {user?.name}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button
            onClick={toggleDarkMode}
            className="dark-mode-toggle"
          >
            {darkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
          <button
            onClick={handleLogout}
            className="logout-button"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="card">
        <h2>Create Short URL</h2>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleCreateUrl} className="url-form">
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isABTest}
                onChange={(e) => setIsABTest(e.target.checked)}
                style={{ width: 'auto' }}
              />
              Enable A/B Testing
            </label>
          </div>

          {!isABTest && (
            <div className="form-group">
              <label htmlFor="originalUrl">Original URL *</label>
              <input
                id="originalUrl"
                type="url"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                placeholder="https://example.com/very-long-url"
                required={!isABTest}
              />
            </div>
          )}

          {isABTest && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#374151', fontWeight: '500' }}>
                A/B Test Variants
              </label>
              {abTestVariants.map((variant, index) => (
                <div key={index} style={{ marginBottom: '1rem', padding: '1rem', background: '#f3f4f6', borderRadius: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <input
                      type="url"
                      value={variant.url}
                      onChange={(e) => handleVariantChange(index, 'url', e.target.value)}
                      placeholder={`Variant ${index + 1} URL`}
                      style={{ flex: 1, padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}
                      required={isABTest}
                    />
                    {abTestVariants.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(index)}
                        style={{ padding: '0.5rem 1rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer' }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.875rem', color: '#6b7280' }}>Weight:</label>
                    <input
                      type="number"
                      value={variant.weight}
                      onChange={(e) => handleVariantChange(index, 'weight', parseInt(e.target.value) || 0)}
                      min="0"
                      max="100"
                      style={{ width: '80px', padding: '0.25rem 0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}
                    />
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>%</span>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={handleAddVariant}
                style={{ padding: '0.5rem 1rem', background: '#10b981', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer' }}
              >
                + Add Variant
              </button>
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="customAlias">Custom Alias (optional)</label>
              <input
                id="customAlias"
                type="text"
                value={customAlias}
                onChange={(e) => setCustomAlias(e.target.value)}
                placeholder="my-custom-link"
              />
            </div>

            <div className="form-group">
              <label htmlFor="expiryDate">Expiry Date (optional)</label>
              <input
                id="expiryDate"
                type="datetime-local"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password Protection (optional)</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password to protect this link"
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="primary-button"
          >
            {creating ? 'Creating...' : 'Shorten URL'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Your URLs</h2>

        {urls.length === 0 ? (
          <p className="empty-state">No URLs created yet</p>
        ) : (
          <div className="url-list">
            {urls.map((url) => (
              <div key={url.id} className="url-item">
                <div className="url-content">
                  <p className="url-original">
                    {url.originalUrl}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <a
                      href={url.hasPassword ? `/password-verify?code=${url.shortCode}` : url.shortUrl}
                      target={url.hasPassword ? '_self' : '_blank'}
                      rel="noopener noreferrer"
                      className="url-short"
                    >
                      {url.shortUrl}
                    </a>
                    <button
                      onClick={() => handleCopy(url.shortUrl)}
                      className="copy-button"
                    >
                      Copy
                    </button>
                  </div>
                  <div className="url-meta">
                    <span>Clicks: {url.clicks}</span>
                    <span>Created: {new Date(url.createdAt).toLocaleDateString()}</span>
                    {url.lastVisited && (
                      <span>Last: {new Date(url.lastVisited).toLocaleDateString()}</span>
                    )}
                    {url.hasPassword && (
                      <span>🔒 Password Protected</span>
                    )}
                    {url.isABTest && (
                      <span>🧪 A/B Test</span>
                    )}
                  </div>
                </div>

                <div className="url-actions">
                  <button
                    onClick={() => navigate(`/analytics/${url.id}`)}
                    className="action-button analytics-button"
                  >
                    Analytics
                  </button>
                  <button
                    onClick={() => window.open(`/status/${url.shortCode}`, '_blank')}
                    className="action-button"
                    style={{ background: '#8b5cf6' }}
                  >
                    Public Status
                  </button>
                  {url.qrCode && (
                    <button
                      onClick={() => {
                        const win = window.open();
                        win.document.write(`<img src="${url.qrCode}" />`);
                      }}
                      className="action-button qr-button"
                    >
                      QR
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteUrl(url.id)}
                    className="action-button delete-button"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
