import React, { useState, useEffect } from 'react';
import { Search, Plus, Check, Disc, Music, Calendar } from 'lucide-react';
import { catalogApi, libraryApi } from '../services/api';

export default function SearchPage({ onLibraryUpdated }) {
  const [query, setQuery] = useState('coldplay');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savedIds, setSavedIds] = useState(new Set());
  const [toast, setToast] = useState(null);

  // Check which albums are already saved
  useEffect(() => {
    libraryApi.getLibrary().then(items => {
      const ids = new Set(items.map(i => i.appleCatalogId));
      setSavedIds(ids);
    });
  }, []);

  // Debounced Search
  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const items = await catalogApi.searchAlbums(query.trim());
        setResults(items);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [query]);

  const showToastMsg = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async (album) => {
    try {
      const payload = {
        appleCatalogId: album.collectionId,
        title: album.collectionName,
        artistName: album.artistName,
        genre: album.primaryGenreName,
        releaseDate: album.releaseDate ? album.releaseDate.substring(0, 10) : "2020-01-01",
        trackCount: album.trackCount || 10,
        artworkUrl: album.artworkUrl100 || "",
        userRating: 5,
        userNotes: "Saved from iTunes public catalog"
      };

      await libraryApi.saveItem(payload);
      setSavedIds(prev => new Set(prev).add(album.collectionId));
      if (onLibraryUpdated) onLibraryUpdated();
      showToastMsg(`Added "${album.collectionName}" to your personal library!`);
    } catch (e) {
      showToastMsg("Album is already in your library or an error occurred.");
    }
  };

  return (
    <div>
      {/* Toast Notification */}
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

      {/* Hero Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>
          Explore the Public <span className="gradient-text">iTunes Music Catalog</span>
        </h1>
        <p style={{ color: '#94a3b8', maxWidth: '640px', margin: '0 auto' }}>
          Search millions of albums from Apple iTunes. Save your favorite records into your personal library to unlock visual charts and AI-generated taste insights.
        </p>

        {/* Search Bar */}
        <div style={{
          maxWidth: '560px',
          margin: '2rem auto 0',
          position: 'relative'
        }}>
          <Search
            size={20}
            color="#94a3b8"
            style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            placeholder="Search artists, albums, or keywords (e.g. coldplay, taylor swift, daft punk)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input-field"
            style={{
              paddingLeft: '3.25rem',
              paddingRight: '1.5rem',
              height: '52px',
              fontSize: '1rem',
              borderRadius: '9999px',
              background: 'rgba(19, 21, 31, 0.95)'
            }}
          />
        </div>
      </div>

      {/* Loading & Empty States */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: '#94a3b8' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid rgba(139, 92, 246, 0.2)',
            borderTopColor: '#8b5cf6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }} />
          Searching iTunes Catalog...
        </div>
      )}

      {!loading && results.length === 0 && (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem', maxWidth: '520px', margin: '0 auto' }}>
          <Disc size={48} color="#64748b" style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No Albums Found</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            Try searching for another artist or album title in the iTunes catalog.
          </p>
        </div>
      )}

      {/* Results Grid */}
      <div className="grid-cards">
        {results.map((album) => {
          const isSaved = savedIds.has(album.collectionId);
          const year = album.releaseDate ? album.releaseDate.substring(0, 4) : 'N/A';
          return (
            <div key={album.collectionId} className="glass-card" style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '1.25rem',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div>
                {/* Artwork */}
                <div style={{
                  position: 'relative',
                  width: '100%',
                  paddingBottom: '100%',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  marginBottom: '1rem',
                  background: 'rgba(255,255,255,0.05)'
                }}>
                  <img
                    src={album.artworkUrl100 ? album.artworkUrl100.replace('100x100bb', '400x400bb') : ''}
                    alt={album.collectionName}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                  <span className="badge badge-purple" style={{
                    position: 'absolute',
                    top: '0.75rem',
                    left: '0.75rem',
                    background: 'rgba(10, 11, 16, 0.8)'
                  }}>
                    {album.primaryGenreName || 'Music'}
                  </span>
                </div>

                {/* Info */}
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', lineHeight: 1.3 }}>
                  {album.collectionName}
                </h3>
                <p style={{ color: '#c4b5fd', fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.75rem' }}>
                  {album.artistName}
                </p>

                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '1.25rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={14} />
                    {year}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Music size={14} />
                    {album.trackCount || 10} Tracks
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => !isSaved && handleSave(album)}
                disabled={isSaved}
                className={isSaved ? "btn-secondary" : "btn-primary"}
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  opacity: isSaved ? 0.8 : 1,
                  background: isSaved ? 'rgba(16, 185, 129, 0.15)' : undefined,
                  borderColor: isSaved ? 'rgba(16, 185, 129, 0.3)' : undefined,
                  color: isSaved ? '#6ee7b7' : undefined
                }}
              >
                {isSaved ? (
                  <>
                    <Check size={16} />
                    In Your Library
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    Save to Library
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
