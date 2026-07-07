import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const PasswordVerify = () => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const shortCode = searchParams.get('code');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    window.location.href = `http://localhost:5000/${shortCode}?password=${password}`;
  };

  return (
    <div className="auth-container">
      <button
        onClick={() => navigate('/')}
        className="dark-mode-toggle"
        style={{ position: 'absolute', top: '1rem', right: '1rem' }}
      >
        Home
      </button>
      <div className="auth-card">
        <div className="auth-header">
          <h1>🔒 Password Required</h1>
          <p>This link is password protected</p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="password">Enter Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter the password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="submit-button"
          >
            {loading ? 'Verifying...' : 'Access Link'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PasswordVerify;
