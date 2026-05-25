import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import './App.css';

const SAMPLE_REVIEWS = [
  {
    label: '🏨 Hotel',
    text: 'The hotel room was spacious and clean, but the WiFi was terrible and the breakfast was overpriced. Staff was friendly and helpful with directions. Location was perfect, right in the city center.'
  },
  {
    label: '🍽️ Restaurant',
    text: 'Amazing food and great service! The pasta was cooked to perfection and the waiter was very attentive. The ambiance was perfect for a romantic dinner. A bit pricey but totally worth every penny.'
  },
  {
    label: '📱 Telecom',
    text: 'Network coverage is excellent in the city but drops frequently in rural areas. Customer support took 3 days to respond to my complaint which was frustrating. At least the data plans are affordable compared to competitors.'
  },
  {
    label: '🏥 Healthcare',
    text: 'The doctor was very professional and caring, took time to explain everything clearly. However, I had to wait 2 hours for my appointment which was annoying. The facility was clean and modern with good parking.'
  },
  {
    label: '🛒 E-commerce',
    text: 'Product quality is exactly as described and looks great. Delivery was super fast, arrived in just 2 days! However, the packaging could be better - the box was slightly damaged. Customer support was responsive.'
  }
];

const SENTIMENT_COLORS = {
  positive: '#10b981',
  negative: '#ef4444',
  neutral: '#f59e0b',
  mixed: '#8b5cf6'
};

const SENTIMENT_ICONS = {
  positive: '😊',
  negative: '😞',
  neutral: '😐',
  mixed: '🤔'
};

const DOMAIN_CONFIG = {
  hotel: { emoji: '🏨', color: '#667eea', name: 'Hotel & Hospitality' },
  restaurant: { emoji: '🍽️', color: '#f5576c', name: 'Restaurant & Dining' },
  telecom: { emoji: '📱', color: '#4facfe', name: 'Telecom & Mobile' },
  clinical: { emoji: '🏥', color: '#43e97b', name: 'Healthcare & Clinical' },
  ecommerce: { emoji: '🛒', color: '#fa709a', name: 'E-commerce & Retail' },
  other: { emoji: '📝', color: '#a8edea', name: 'General' }
};

function App() {
  const [review, setReview] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [serverStatus, setServerStatus] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    checkServerHealth();
  }, []);

  const checkServerHealth = async () => {
    try {
      const response = await axios.get('/api/health');
      setServerStatus(response.data);
    } catch (err) {
      setServerStatus({ status: 'error', message: 'Server not reachable' });
    }
  };

  const analyzeReview = async () => {
    if (!review.trim()) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post('/api/analyze', { review });
      setResult(response.data);
      setActiveTab('overview');
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getSentimentData = () => {
    if (!result) return [];
    
    const counts = { positive: 0, negative: 0, neutral: 0, mixed: 0 };
    
    result.aspects?.forEach(a => {
      const s = a.sentiment?.toLowerCase();
      if (counts[s] !== undefined) counts[s]++;
    });
    
    result.implicit_aspects?.forEach(a => {
      const s = a.sentiment?.toLowerCase();
      if (counts[s] !== undefined) counts[s]++;
    });

    return Object.entries(counts)
      .filter(([_, v]) => v > 0)
      .map(([name, value]) => ({ 
        name: name.charAt(0).toUpperCase() + name.slice(1), 
        value,
        fill: SENTIMENT_COLORS[name]
      }));
  };

  const getAspectBarData = () => {
    if (!result?.aspects) return [];
    return result.aspects.map(a => ({
      name: a.aspect?.charAt(0).toUpperCase() + a.aspect?.slice(1),
      sentiment: a.sentiment,
      value: 1,
      fill: SENTIMENT_COLORS[a.sentiment?.toLowerCase()] || '#6b7280'
    }));
  };

  const getScoreColor = (score) => {
    if (score >= 0.7) return '#10b981';
    if (score >= 0.4) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreEmoji = (score) => {
    if (score >= 0.8) return '🌟';
    if (score >= 0.6) return '😊';
    if (score >= 0.4) return '😐';
    if (score >= 0.2) return '😕';
    return '😞';
  };

  const totalAspects = (result?.aspects?.length || 0) + (result?.implicit_aspects?.length || 0);

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <motion.div 
            className="logo-section"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="logo">
              <span className="logo-icon">🎯</span>
              <div className="logo-text">
                <h1>Smart Feedback Analyst</h1>
                <p className="tagline">Feel the pulse of customer emotions</p>
              </div>
            </div>
          </motion.div>
          <div className="header-badge">
            <span className="ai-badge">🤖 Powered by Gemma 4</span>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="container">
          {/* Input Section */}
          <motion.section 
            className="input-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="input-card">
              <div className="input-header">
                <h2>📝 Analyze Customer Feedback</h2>
                <p>Paste any review and let AI uncover the insights</p>
              </div>

              <div className="samples-section">
                <span className="samples-label">Quick samples:</span>
                <div className="sample-chips">
                  {SAMPLE_REVIEWS.map((sample, idx) => (
                    <motion.button
                      key={idx}
                      className="sample-chip"
                      onClick={() => setReview(sample.text)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {sample.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="textarea-wrapper">
                <textarea
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  placeholder="Paste customer review here... The AI will automatically detect the domain and analyze sentiments for each aspect mentioned."
                  rows={5}
                />
                <span className="char-count">{review.length} characters</span>
              </div>

              <motion.button 
                className="analyze-btn"
                onClick={analyzeReview}
                disabled={loading || !review.trim()}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {loading ? (
                  <>
                    <span className="btn-spinner"></span>
                    <span>Analyzing... (3-5 min)</span>
                  </>
                ) : (
                  <>
                    <span>🔍</span>
                    <span>Analyze Feedback</span>
                  </>
                )}
              </motion.button>

              {serverStatus && !serverStatus.modelAvailable && (
                <div className="server-warning">
                  <span>⚠️</span>
                  <span>Model not found. Run: <code>ollama pull gemma4:e4b</code></span>
                </div>
              )}
            </div>
          </motion.section>

          {/* Results Section */}
          <section className="results-section">
            <AnimatePresence mode="wait">
              {loading && (
                <motion.div 
                  className="loading-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="loading-card">
                    <div className="pulse-loader">
                      <div className="pulse-ring"></div>
                      <div className="pulse-ring"></div>
                      <div className="pulse-ring"></div>
                      <span className="pulse-icon">🎯</span>
                    </div>
                    <h3>Analyzing with AI...</h3>
                    <p>Extracting aspects and sentiments from your feedback</p>
                    <div className="loading-steps">
                      <div className="step active">🔍 Reading review</div>
                      <div className="step">🏷️ Detecting domain</div>
                      <div className="step">📊 Extracting aspects</div>
                      <div className="step">💭 Analyzing sentiments</div>
                    </div>
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div 
                  className="error-state"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="error-card">
                    <span className="error-icon">❌</span>
                    <h3>Analysis Failed</h3>
                    <p>{error}</p>
                    <button onClick={() => setError(null)} className="retry-btn">
                      Try Again
                    </button>
                  </div>
                </motion.div>
              )}

              {result && !loading && (
                <motion.div
                  className="results-content"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {/* Domain & Score Header */}
                  <motion.div 
                    className="results-header"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="domain-display">
                      <div 
                        className="domain-icon"
                        style={{ backgroundColor: DOMAIN_CONFIG[result.domain]?.color || '#667eea' }}
                      >
                        {DOMAIN_CONFIG[result.domain]?.emoji || '📝'}
                      </div>
                      <div className="domain-info">
                        <span className="domain-label">Detected Domain</span>
                        <span className="domain-name">{DOMAIN_CONFIG[result.domain]?.name || 'General'}</span>
                      </div>
                    </div>

                    <div className="score-display">
                      <div 
                        className="score-circle"
                        style={{ 
                          background: `conic-gradient(${getScoreColor(result.overall_sentiment?.score || 0.5)} ${(result.overall_sentiment?.score || 0.5) * 360}deg, #e5e7eb 0deg)`
                        }}
                      >
                        <div className="score-inner">
                          <span className="score-emoji">{getScoreEmoji(result.overall_sentiment?.score || 0.5)}</span>
                          <span className="score-value">{((result.overall_sentiment?.score || 0.5) * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                      <div className="score-info">
                        <span className="score-label">Sentiment Score</span>
                        <span 
                          className="score-polarity"
                          style={{ color: SENTIMENT_COLORS[result.overall_sentiment?.polarity] }}
                        >
                          {result.overall_sentiment?.polarity?.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </motion.div>

                  {/* Summary */}
                  <motion.div 
                    className="summary-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <p>{result.overall_sentiment?.summary}</p>
                  </motion.div>

                  {/* Stats Row */}
                  <motion.div 
                    className="stats-row"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    {Object.entries(SENTIMENT_COLORS).map(([sentiment, color]) => {
                      const count = (result.aspects?.filter(a => a.sentiment?.toLowerCase() === sentiment).length || 0) +
                                   (result.implicit_aspects?.filter(a => a.sentiment?.toLowerCase() === sentiment).length || 0);
                      return (
                        <div key={sentiment} className="stat-item">
                          <div className="stat-icon" style={{ backgroundColor: color }}>
                            {SENTIMENT_ICONS[sentiment]}
                          </div>
                          <div className="stat-details">
                            <span className="stat-count">{count}</span>
                            <span className="stat-name">{sentiment}</span>
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>

                  {/* Tabs */}
                  <div className="tabs-container">
                    <div className="tabs">
                      <button 
                        className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => setActiveTab('overview')}
                      >
                        📊 Overview
                      </button>
                      <button 
                        className={`tab ${activeTab === 'aspects' ? 'active' : ''}`}
                        onClick={() => setActiveTab('aspects')}
                      >
                        🔍 Aspects ({totalAspects})
                      </button>
                      <button 
                        className={`tab ${activeTab === 'charts' ? 'active' : ''}`}
                        onClick={() => setActiveTab('charts')}
                      >
                        📈 Charts
                      </button>
                    </div>

                    <div className="tab-content">
                      {activeTab === 'overview' && (
                        <motion.div 
                          className="overview-tab"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          <div className="overview-grid">
                            <div className="overview-chart">
                              <h4>Sentiment Distribution</h4>
                              <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                  <Pie
                                    data={getSentimentData()}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                  >
                                    {getSentimentData().map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                  </Pie>
                                  <Tooltip />
                                  <Legend />
                                </PieChart>
                              </ResponsiveContainer>
                            </div>
                            <div className="overview-highlights">
                              <h4>Key Highlights</h4>
                              <div className="highlights-list">
                                {result.aspects?.slice(0, 4).map((aspect, idx) => (
                                  <div 
                                    key={idx} 
                                    className="highlight-item"
                                    style={{ borderLeftColor: SENTIMENT_COLORS[aspect.sentiment?.toLowerCase()] }}
                                  >
                                    <span className="highlight-aspect">{aspect.aspect}</span>
                                    <span 
                                      className="highlight-sentiment"
                                      style={{ color: SENTIMENT_COLORS[aspect.sentiment?.toLowerCase()] }}
                                    >
                                      {SENTIMENT_ICONS[aspect.sentiment?.toLowerCase()]} {aspect.sentiment}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {activeTab === 'aspects' && (
                        <motion.div 
                          className="aspects-tab"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {result.aspects?.length > 0 && (
                            <div className="aspects-section">
                              <h4>🔍 Detected Aspects</h4>
                              <div className="aspects-grid">
                                {result.aspects.map((aspect, idx) => (
                                  <motion.div 
                                    key={idx}
                                    className="aspect-card"
                                    style={{ borderTopColor: SENTIMENT_COLORS[aspect.sentiment?.toLowerCase()] }}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                  >
                                    <div className="aspect-header">
                                      <span className="aspect-name">
                                        {SENTIMENT_ICONS[aspect.sentiment?.toLowerCase()]} {aspect.aspect}
                                      </span>
                                      <span 
                                        className="aspect-sentiment"
                                        style={{ backgroundColor: SENTIMENT_COLORS[aspect.sentiment?.toLowerCase()] }}
                                      >
                                        {aspect.sentiment}
                                      </span>
                                    </div>
                                    <div className="aspect-evidence">
                                      <span className="evidence-label">Evidence:</span>
                                      <span className="evidence-text">"{aspect.evidence}"</span>
                                    </div>
                                    <div className="aspect-footer">
                                      <span className={`confidence conf-${aspect.confidence?.toLowerCase()}`}>
                                        {aspect.confidence} confidence
                                      </span>
                                    </div>
                                  </motion.div>
                                ))}
                              </div>
                            </div>
                          )}

                          {result.implicit_aspects?.length > 0 && (
                            <div className="aspects-section implicit">
                              <h4>💭 Implicit Aspects</h4>
                              <div className="aspects-grid">
                                {result.implicit_aspects.map((aspect, idx) => (
                                  <motion.div 
                                    key={idx}
                                    className="aspect-card implicit"
                                    style={{ borderTopColor: SENTIMENT_COLORS[aspect.sentiment?.toLowerCase()] }}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                  >
                                    <div className="aspect-header">
                                      <span className="aspect-name">
                                        {SENTIMENT_ICONS[aspect.sentiment?.toLowerCase()]} {aspect.aspect}
                                      </span>
                                      <span className="implicit-badge">Implicit</span>
                                    </div>
                                    <div className="aspect-inference">
                                      <span className="inference-label">Inference:</span>
                                      <span className="inference-text">{aspect.inference}</span>
                                    </div>
                                  </motion.div>
                                ))}
                              </div>
                            </div>
                          )}
                        </motion.div>
                      )}

                      {activeTab === 'charts' && (
                        <motion.div 
                          className="charts-tab"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          <div className="charts-grid">
                            <div className="chart-card">
                              <h4>Sentiment Distribution</h4>
                              <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                  <Pie
                                    data={getSentimentData()}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                  >
                                    {getSentimentData().map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                  </Pie>
                                  <Tooltip />
                                  <Legend />
                                </PieChart>
                              </ResponsiveContainer>
                            </div>
                            <div className="chart-card">
                              <h4>Aspects by Sentiment</h4>
                              <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={getAspectBarData()} layout="vertical">
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis type="number" hide />
                                  <YAxis type="category" dataKey="name" width={100} />
                                  <Tooltip />
                                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                                    {getAspectBarData().map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                  </Bar>
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {!result && !loading && !error && (
                <motion.div 
                  className="empty-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="empty-card">
                    <div className="empty-illustration">
                      <span>💬</span>
                    </div>
                    <h3>Ready to Analyze</h3>
                    <p>Paste a customer review and discover hidden insights about their experience</p>
                    <div className="empty-features">
                      <div className="feature">
                        <span>🏷️</span>
                        <span>Auto Domain Detection</span>
                      </div>
                      <div className="feature">
                        <span>🎯</span>
                        <span>Aspect Extraction</span>
                      </div>
                      <div className="feature">
                        <span>💭</span>
                        <span>Sentiment Analysis</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <span>Smart Feedback Analyst</span>
          <span className="footer-divider">•</span>
          <span>Powered by Gemma 4 AI</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
