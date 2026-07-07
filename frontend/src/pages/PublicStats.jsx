import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#667eea', '#764ba2', '#f59e0b', '#10b981', '#ef4444'];

const PublicStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { shortCode } = useParams();
  const { darkMode, toggleDarkMode } = useAuth();

  useEffect(() => {
    fetchStats();
  }, [shortCode]);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`/api/url/status/${shortCode}`);
      setStats(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch status');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="analytics-container">
        <div style={{ color: 'white', fontSize: '1.25rem', textAlign: 'center' }}>Loading stats...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-container">
        <div className="card" style={{ maxWidth: '28rem', margin: '0 auto' }}>
          <p style={{ color: '#b91c1c', textAlign: 'center', marginBottom: '1rem' }}>{error}</p>
          <a href="/" className="primary-button" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
            Go to Home
          </a>
        </div>
      </div>
    );
  }

  const deviceData = Object.entries(stats.analytics.deviceStats).map(([name, value]) => ({ name, value }));
  const browserData = Object.entries(stats.analytics.browserStats).map(([name, value]) => ({ name, value }));

  const dailyClicks = stats.analytics.recentVisits.reduce((acc, visit) => {
    const date = new Date(visit.timestamp).toLocaleDateString();
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.entries(dailyClicks).map(([date, clicks]) => ({ date, clicks }));

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <h1 style={{ color: 'white', fontSize: '2rem', fontWeight: 'bold' }}>LinkBeacon Public Stats</h1>
          <button
            onClick={toggleDarkMode}
            className="dark-mode-toggle"
          >
            {darkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </div>

      <div className="card">
        <h1>Public URL Analytics</h1>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <p style={{ color: '#4b5563', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Short URL:</p>
          <a
            href={stats.shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="url-short"
          >
            {stats.shortUrl}
          </a>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <p style={{ color: '#4b5563', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Original URL:</p>
          <p style={{ color: '#1f2937', wordBreak: 'break-all' }}>{stats.originalUrl}</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <p className="stat-label">Total Clicks</p>
            <p className="stat-value">{stats.analytics.totalClicks}</p>
          </div>

          <div className="stat-card blue">
            <p className="stat-label">Created</p>
            <p className="stat-value small">{new Date(stats.createdAt).toLocaleDateString()}</p>
          </div>

          <div className="stat-card green">
            <p className="stat-label">Last Visited</p>
            <p className="stat-value small">
              {stats.analytics.lastVisited
                ? new Date(stats.analytics.lastVisited).toLocaleString()
                : 'Never'}
            </p>
          </div>
        </div>

        {chartData.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <h2>Daily Click Trends</h2>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="clicks" fill="#667eea" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="charts-grid">
          {deviceData.length > 0 && (
            <div>
              <h2>Device Distribution</h2>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={deviceData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {deviceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {browserData.length > 0 && (
            <div>
              <h2>Browser Distribution</h2>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={browserData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {browserData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        <div>
          <h2>Recent Visits</h2>
          {stats.analytics.recentVisits.length === 0 ? (
            <p style={{ color: '#6b7280' }}>No visits recorded yet</p>
          ) : (
            <div className="visits-list">
              {stats.analytics.recentVisits.map((visit, index) => (
                <div key={index} className="visit-item">
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span className="visit-time">
                      {new Date(visit.timestamp).toLocaleString()}
                    </span>
                    <div className="visit-details">
                      {visit.device && <span>Device: {visit.device}</span>}
                      {visit.browser && <span>Browser: {visit.browser}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicStats;
