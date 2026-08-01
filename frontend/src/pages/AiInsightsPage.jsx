import React, { useState, useEffect } from 'react';
import { Sparkles, MessageSquare, Search, Plus, Check, Disc, Award, Clock, UserCheck } from 'lucide-react';
import { aiApi, catalogApi, libraryApi } from '../services/api';

export default function AiInsightsPage({ onLibraryUpdated }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nlqInput, setNlqInput] = useState('');
  const [nlqResult, setNlqResult] = useState(null);
  const [nlqLoading, setNlqLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [recLoading, setRecLoading] = useState(false);
  const [savedIds, setSavedIds] = useState(new Set());
  const [toast, setToast] = useState(null);

  useEffect(() => {
    // Load taste profile insights
    aiApi.getInsights().then(res => {
      setInsights(res);
      setLoading(false);
      // Fetch AI recommendations based on dominant genre
      fetchRecommendations(res.dominantGenre || 'Alternative');
    });

    libraryApi.getLibrary().then(items => {
      setSavedIds(new Set(items.map(i => i.appleCatalogId)));
    });
  }, []);

  const fetchRecommendations = async (genre) => {
    setRecLoading(true);
    try {
      const items = await catalogApi.searchAlbums(genre);
      // Filter out albums already saved
      setRecommendations(items.slice(0, 6));
    } catch (e) {
      console.error(e);
    } finally {
      setRecLoading(false);
    }
  };

  const handleNlqSubmit = async (e) => {
    e.preventDefault();
    if (!nlqInput.trim()) return;
    setNlqLoading(true);
    try {
      const res = await aiApi.queryLibrary(nlqInput);
      setNlqResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setNlqLoading(false);
    }
  };

  const showToastMsg = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async (album) => {
    try {
      await libraryApi.saveItem({
        appleCatalogId: album.collectionId,
        title: album.collectionName,
        artistName: album.artistName,
        genre: album.primaryGenreName,
        releaseDate: album.releaseDate ? album.releaseDate.substring(0, 10) : "2020-01-01",
        trackCount: album.trackCount || 10,
        artworkUrl: album.artworkUrl100 || "",
        userRating: 5,
        userNotes: "Added via AI Recommendations"
      });
      setSavedIds(prev => new Set(prev).add(album.collectionId));
      if (onLibraryUpdated) onLibraryUpdated();
      showToastMsg(`Added "${album.collectionName}" to your library!`);
    } catch (e) {
      showToastMsg("Album is already in your library.");
    }
  };

  return (
    <div>
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          background: 'rgba(16, 185, 129, 0.95)',
          color: '#064e3b',
          padding: '0.85rem 1.35rem',
          borderRadius: '12px',
          fontWeight: 600,
          boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4)',
          zIndex: 90,
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Check size={18} />
          {toast}
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.25rem', marginBottom: '0.25rem' }}>
          AI Taste Profile & <span className="gradient-text">Intelligent Insights</span>
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
          Algorithmic trend summaries, curated recommendations, and natural language library queries
        </p>
      </div>

      {/* 1. Taste Profile Summary Card */}
      <div className="glass-card" style={{
        padding: '2rem',
        marginBottom: '2.5rem',
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.12), rgba(6, 182, 212, 0.08))',
        border: '1px solid rgba(139, 92, 246, 0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Sparkles color="#fff" size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.35rem' }}>Your Musical DNA & Trend Summary</h2>
            <span style={{ fontSize: '0.8rem', color: '#c4b5fd', fontWeight: 600 }}>AI SYNTHESIS REPORT</span>
          </div>
        </div>

        <p style={{
          fontSize: '1.1rem',
          lineHeight: 1.7,
          color: '#f8fafc',
          marginBottom: '1.5rem',
          fontWeight: 500
        }}>
          {loading ? 'Analyzing your personal catalog and synthesizing taste profile...' : insights?.summary}
        </p>

        {/* Profile Stat Pills */}
        {insights && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{ background: 'rgba(10, 11, 16, 0.7)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                <Award size={15} color="#8b5cf6" /> Dominant Genre
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>
                {insights.dominantGenre || 'Alternative'}
              </div>
            </div>

            <div style={{ background: 'rgba(10, 11, 16, 0.7)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                <Clock size={15} color="#06b6d4" /> Primary Era
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>
                {insights.favoriteEra || '2000s'}
              </div>
            </div>

            <div style={{ background: 'rgba(10, 11, 16, 0.7)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                <UserCheck size={15} color="#10b981" /> Collector Style
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>
                {insights.collectorStyle || 'Selective Audiophile'}
              </div>
            </div>
          </div>
        )}

        {/* Tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {(insights?.tags || []).map((t, idx) => (
            <span key={idx} className="badge badge-cyan" style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}>
              #{t}
            </span>
          ))}
        </div>
      </div>

      {/* 2. Natural Language Query (NLQ) Section */}
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <MessageSquare color="#06b6d4" size={24} />
          <div>
            <h3 style={{ fontSize: '1.25rem' }}>Natural Language Library Assistant</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
              Ask questions in plain English to filter and explore your saved albums
            </p>
          </div>
        </div>

        <form onSubmit={handleNlqSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder='Try: "Show me my 5 star albums", "Find rock albums from the 90s", "Search for Coldplay"...'
              value={nlqInput}
              onChange={(e) => setNlqInput(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '2.8rem' }}
            />
          </div>
          <button type="submit" disabled={nlqLoading} className="btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
            {nlqLoading ? 'Thinking...' : 'Ask AI'}
          </button>
        </form>

        {nlqResult && (
          <div style={{
            background: 'rgba(10, 11, 16, 0.6)',
            padding: '1.25rem',
            borderRadius: '12px',
            border: '1px solid rgba(6, 182, 212, 0.3)'
          }}>
            <p style={{ color: '#67e8f9', fontWeight: 600, fontSize: '0.95rem', marginBottom: '1rem' }}>
              ✨ {nlqResult.explanation}
            </p>

            {nlqResult.results && nlqResult.results.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                {nlqResult.results.map((item) => (
                  <div key={item.id} style={{
                    background: 'rgba(255,255,255,0.04)',
                    padding: '0.85rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.08)'
                  }}>
                    <h4 style={{ fontSize: '1rem', marginBottom: '0.2rem' }}>{item.title}</h4>
                    <p style={{ color: '#c4b5fd', fontSize: '0.85rem' }}>{item.artistName}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.75rem', color: '#94a3b8' }}>
                      <span>{item.genre}</span>
                      <span>★ {item.userRating || 5}.0</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>No matching albums found for this natural language query.</p>
            )}
          </div>
        )}
      </div>

      {/* 3. AI Curated Recommendations */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.35rem', marginBottom: '0.2rem' }}>
              AI Recommendations <span className="gradient-text">For Your Taste</span>
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
              Curated from iTunes catalog based on your dominant genre ({insights?.dominantGenre || 'Alternative'})
            </p>
          </div>
        </div>

        {recLoading ? (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: '#94a3b8' }}>
            Curating personalized album recommendations...
          </div>
        ) : (
          <div className="grid-cards">
            {recommendations.map((album) => {
              const isSaved = savedIds.has(album.collectionId);
              return (
                <div key={album.collectionId} className="glass-card" style={{
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <img
                      src={album.artworkUrl100 ? album.artworkUrl100.replace('100x100bb', '400x400bb') : ''}
                      alt={album.collectionName}
                      style={{
                        width: '100%',
                        aspectRatio: '1',
                        borderRadius: '10px',
                        objectFit: 'cover',
                        marginBottom: '0.75rem'
                      }}
                    />
                    <span className="badge badge-purple" style={{ marginBottom: '0.5rem' }}>
                      Recommended
                    </span>
                    <h4 style={{ fontSize: '1.05rem', marginBottom: '0.2rem', lineHeight: 1.3 }}>{album.collectionName}</h4>
                    <p style={{ color: '#c4b5fd', fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem' }}>
                      {album.artistName}
                    </p>
                  </div>

                  <button
                    onClick={() => !isSaved && handleSave(album)}
                    disabled={isSaved}
                    className={isSaved ? "btn-secondary" : "btn-primary"}
                    style={{
                      width: '100%',
                      justifyContent: 'center',
                      opacity: isSaved ? 0.8 : 1
                    }}
                  >
                    {isSaved ? (
                      <>
                        <Check size={16} />
                        In Library
                      </>
                    ) : (
                      <>
                        <Plus size={16} />
                        Save Recommendation
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
