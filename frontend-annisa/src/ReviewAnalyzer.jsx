import React, { useState, useEffect } from 'react';
import { Send, TrendingUp, TrendingDown, Minus, Clock, CheckCircle, XCircle } from 'lucide-react';
import './ReviewAnalyzer.css';

const API_BASE = 'http://127.0.0.1:6543';

export default function ReviewAnalyzer() {
  const [reviewText, setReviewText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    setLoadingList(true);
    try {
      const res = await fetch(`${API_BASE}/api/reviews`);
      const data = await res.json();
      setReviews(data.items || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoadingList(false);
    }
  };

  const handleAnalyze = async () => {
    if (reviewText.trim().length < 5) {
      alert('Review harus minimal 5 karakter');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/api/analyze-review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ review_text: reviewText }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Analisis gagal');
      }

      const data = await res.json();
      setResult(data);
      setReviewText('');
      fetchReviews();
    } catch (error) {
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleAnalyze();
    }
  };

  const getSentimentIcon = (sentiment) => {
    if (sentiment === 'positive') return <TrendingUp className="icon-md" />;
    if (sentiment === 'negative') return <TrendingDown className="icon-md" />;
    return <Minus className="icon-md" />;
  };

  return (
    <div className="review-analyzer">
      <div className="container">
        {/* Header */}
        <div className="header">
          <h1>Review Analyzer</h1>
          <p>Analisis sentimen dan poin-poin kunci dari review Anda</p>
        </div>

        <div className="grid">
          {/* Form Input */}
          <div className="card input-section">
            <h2>Input Review</h2>
            <div>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Tulis review Anda di sini..."
                disabled={loading}
              />
              <div className="input-footer">
                <span className="char-count">{reviewText.length} karakter</span>
                <button
                  onClick={handleAnalyze}
                  disabled={loading || reviewText.trim().length < 5}
                  className="btn-analyze"
                >
                  {loading ? (
                    <>
                      <div className="spinner" />
                      <span>Menganalisis...</span>
                    </>
                  ) : (
                    <>
                      <Send className="icon-lg" />
                      <span>Analisis</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Hasil Analisis */}
          <div className="card">
            <h2>Hasil Analisis</h2>
            {result ? (
              <div>
                {/* Sentimen Card */}
                <div className={`sentiment-card ${result.sentiment}`}>
                  <div className="sentiment-header">
                    <span className="sentiment-label">Sentimen Terdeteksi</span>
                    <div className={`sentiment-badge ${result.sentiment}`}>
                      {getSentimentIcon(result.sentiment)}
                      <span>{result.sentiment}</span>
                    </div>
                  </div>
                  <div className="sentiment-score">
                    Confidence Score: <strong>{(result.sentiment_score * 100).toFixed(1)}%</strong>
                  </div>
                </div>

                {/* Key Points */}
                <div className="key-points">
                  {result.key_points?.pros?.length > 0 && (
                    <div className="key-point-box pros">
                      <div className="key-point-title pros">
                        <CheckCircle className="icon-lg" />
                        <span>Kelebihan</span>
                      </div>
                      <ul className="key-point-list">
                        {result.key_points.pros.map((pro, idx) => (
                          <li key={idx} className="key-point-item pros">
                            <span className="key-point-bullet pros">•</span>
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.key_points?.cons?.length > 0 && (
                    <div className="key-point-box cons">
                      <div className="key-point-title cons">
                        <XCircle className="icon-lg" />
                        <span>Kekurangan</span>
                      </div>
                      <ul className="key-point-list">
                        {result.key_points.cons.map((con, idx) => (
                          <li key={idx} className="key-point-item cons">
                            <span className="key-point-bullet cons">•</span>
                            <span>{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.key_points?.summary && (
                    <div className="key-point-box summary">
                      <div className="key-point-title summary">📝 Ringkasan</div>
                      <p className="summary-text">{result.key_points.summary}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="result-empty">
                <div className="result-empty-content">
                  <div className="result-empty-icon">📝</div>
                  <p className="result-empty-text">Hasil analisis akan muncul di sini</p>
                  <p className="result-empty-subtext">Silakan input review terlebih dahulu</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Riwayat Analisis */}
        <div className="card">
          <h2>Riwayat Analisis</h2>
          {loadingList ? (
            <div className="history-loading">
              <div className="history-loading-spinner" />
              <p className="history-loading-text">Memuat data...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="history-empty">
              <div className="history-empty-icon">📋</div>
              <p className="history-empty-text">Belum ada review yang dianalisis</p>
              <p className="history-empty-subtext">Mulai dengan menambahkan review pertama Anda</p>
            </div>
          ) : (
            <div className="history-list">
              {reviews.map((review) => (
                <div key={review.id} className="history-item">
                  <div className="history-item-header">
                    <div className={`sentiment-badge ${review.sentiment}`}>
                      {getSentimentIcon(review.sentiment)}
                      <span>{review.sentiment}</span>
                    </div>
                    <div className="history-timestamp">
                      <Clock className="icon-sm" />
                      <span>
                        {new Date(review.created_at).toLocaleString('id-ID', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                  <p className="history-text">{review.review_text}</p>
                  <div className="history-stats">
                    {review.key_points?.pros?.length > 0 && (
                      <div className="history-stat pros">
                        ✓ {review.key_points.pros.length} Kelebihan
                      </div>
                    )}
                    {review.key_points?.cons?.length > 0 && (
                      <div className="history-stat cons">
                        ✗ {review.key_points.cons.length} Kekurangan
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}