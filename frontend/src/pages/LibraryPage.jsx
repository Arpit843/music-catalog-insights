import React, { useState, useEffect } from 'react';
import { Library, Star, Trash2, Edit3, Filter, ArrowUpDown, LayoutGrid, List as ListIcon, Calendar, Music, Disc } from 'lucide-react';
import { libraryApi } from '../services/api';

export default function LibraryPage({ onNavigateSearch }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedRating, setSelectedRating] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [editingItem, setEditingItem] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editNotes, setEditNotes] = useState('');

  const fetchLibrary = async () => {
    setLoading(true);
    try {
      const data = await libraryApi.getLibrary({
        genre: selectedGenre,
        rating: selectedRating,
        sortBy
      });
      setItems(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLibrary();
  }, [selectedGenre, selectedRating, sortBy]);

  const handleDelete = async (id) => {
    try {
      await libraryApi.deleteItem(id);
      setItems(prev => prev.filter(i => i.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setEditRating(item.userRating || 5);
    setEditNotes(item.userNotes || '');
  };

  const handleSaveEdit = async () => {
    if (!editingItem) return;
    try {
      const updated = await libraryApi.updateItem(editingItem.id, {
        ...editingItem,
        userRating: Number(editRating),
        userNotes: editNotes
      });
      setItems(prev => prev.map(i => i.id === editingItem.id ? updated : i));
      setEditingItem(null);
    } catch (e) {
      console.error(e);
    }
  };

  // Get unique genres from library items
  const genres = [...new Set(items.map(i => i.genre).filter(Boolean))];

  return (
    <div>
      {/* Edit Modal */}
      {editingItem && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1rem'
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '440px', padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>
              Edit Album Details
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              {editingItem.collectionName || editingItem.title} — {editingItem.artistName}
            </p>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                Your Rating (Stars)
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setEditRating(s)}
                    style={{
                      background: s <= editRating ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255,255,255,0.05)',
                      border: '1px solid',
                      borderColor: s <= editRating ? 'rgba(245, 158, 11, 0.5)' : 'rgba(255,255,255,0.1)',
                      color: '#fbbf24',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontWeight: 600
                    }}
                  >
                    <Star size={16} fill={s <= editRating ? '#fbbf24' : 'none'} />
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                Your Notes & Review
              </label>
              <textarea
                rows={4}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Write your review, favorite tracks, or listening notes..."
                className="input-field"
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setEditingItem(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="btn-primary"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>
            My Saved <span className="gradient-text">Music Library</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            Curate and review your personal collection ({items.length} albums saved)
          </p>
        </div>

        {/* Filter & Sort Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {/* Genre Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(255,255,255,0.05)', padding: '0.35rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Filter size={14} color="#94a3b8" />
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              style={{ background: 'transparent', color: '#fff', fontSize: '0.85rem' }}
            >
              <option value="" style={{ background: '#0a0b10' }}>All Genres</option>
              {genres.map(g => (
                <option key={g} value={g} style={{ background: '#0a0b10' }}>{g}</option>
              ))}
            </select>
          </div>

          {/* Rating Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(255,255,255,0.05)', padding: '0.35rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Star size={14} color="#fbbf24" />
            <select
              value={selectedRating}
              onChange={(e) => setSelectedRating(e.target.value)}
              style={{ background: 'transparent', color: '#fff', fontSize: '0.85rem' }}
            >
              <option value="" style={{ background: '#0a0b10' }}>All Ratings</option>
              <option value="5" style={{ background: '#0a0b10' }}>5 Stars</option>
              <option value="4" style={{ background: '#0a0b10' }}>4 Stars</option>
              <option value="3" style={{ background: '#0a0b10' }}>3 Stars</option>
            </select>
          </div>

          {/* Sort By */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(255,255,255,0.05)', padding: '0.35rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <ArrowUpDown size={14} color="#94a3b8" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ background: 'transparent', color: '#fff', fontSize: '0.85rem' }}
            >
              <option value="date" style={{ background: '#0a0b10' }}>Sort by: Recently Added</option>
              <option value="rating" style={{ background: '#0a0b10' }}>Sort by: Top Rated</option>
              <option value="title" style={{ background: '#0a0b10' }}>Sort by: Title (A-Z)</option>
              <option value="artist" style={{ background: '#0a0b10' }}>Sort by: Artist (A-Z)</option>
            </select>
          </div>

          {/* Grid/List Toggle */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden' }}>
            <button
              onClick={() => setViewMode('grid')}
              style={{
                padding: '0.5rem',
                background: viewMode === 'grid' ? 'rgba(139, 92, 246, 0.3)' : 'transparent',
                color: viewMode === 'grid' ? '#fff' : '#94a3b8',
                cursor: 'pointer'
              }}
            >
              <LayoutGrid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              style={{
                padding: '0.5rem',
                background: viewMode === 'list' ? 'rgba(139, 92, 246, 0.3)' : 'transparent',
                color: viewMode === 'list' ? '#fff' : '#94a3b8',
                cursor: 'pointer'
              }}
            >
              <ListIcon size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {!loading && items.length === 0 && (
        <div className="glass-card" style={{ textAlign: 'center', padding: '5rem 2rem', maxWidth: '560px', margin: '2rem auto' }}>
          <Library size={56} color="#8b5cf6" style={{ margin: '0 auto 1.25rem', opacity: 0.8 }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Your Library is Empty</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '1.75rem', lineHeight: 1.6 }}>
            You haven't saved any music albums yet. Explore the iTunes catalog to find and add your favorite records!
          </p>
          <button
            onClick={onNavigateSearch}
            className="btn-primary"
            style={{ padding: '0.75rem 1.75rem' }}
          >
            Explore iTunes Catalog
          </button>
        </div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && items.length > 0 && (
        <div className="grid-cards">
          {items.map((item) => {
            const year = item.releaseDate ? item.releaseDate.substring(0, 4) : 'N/A';
            return (
              <div key={item.id} className="glass-card" style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '1.25rem'
              }}>
                <div>
                  {/* Artwork & Badge */}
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
                      src={item.artworkUrl ? item.artworkUrl.replace('100x100bb', '400x400bb') : ''}
                      alt={item.title}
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
                      background: 'rgba(10, 11, 16, 0.85)'
                    }}>
                      {item.genre || 'Music'}
                    </span>
                  </div>

                  {/* Title & Artist */}
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem', lineHeight: 1.3 }}>
                    {item.title}
                  </h3>
                  <p style={{ color: '#c4b5fd', fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.75rem' }}>
                    {item.artistName}
                  </p>

                  {/* Rating Stars */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.75rem' }}>
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star
                        key={s}
                        size={16}
                        fill={s <= (item.userRating || 5) ? '#fbbf24' : 'none'}
                        color={s <= (item.userRating || 5) ? '#fbbf24' : '#64748b'}
                      />
                    ))}
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8', marginLeft: '0.35rem', fontWeight: 600 }}>
                      {item.userRating || 5}.0
                    </span>
                  </div>

                  {/* Notes snippet */}
                  {item.userNotes && (
                    <p style={{
                      fontSize: '0.85rem',
                      color: '#94a3b8',
                      background: 'rgba(255,255,255,0.03)',
                      padding: '0.65rem 0.75rem',
                      borderRadius: '8px',
                      borderLeft: '2px solid #8b5cf6',
                      marginBottom: '1rem',
                      fontStyle: 'italic'
                    }}>
                      "{item.userNotes}"
                    </p>
                  )}

                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '1.25rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Calendar size={14} />
                      {year}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Music size={14} />
                      {item.trackCount || 10} Tracks
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1rem' }}>
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="btn-secondary"
                    style={{ flex: 1, justifyContent: 'center', fontSize: '0.85rem', padding: '0.5rem' }}
                  >
                    <Edit3 size={15} />
                    Edit Review
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    style={{
                      background: 'rgba(239, 68, 68, 0.15)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: '#fca5a5',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    title="Remove from library"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && items.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {items.map((item) => {
            const year = item.releaseDate ? item.releaseDate.substring(0, 4) : 'N/A';
            return (
              <div key={item.id} className="glass-card" style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem 1.5rem',
                gap: '1.5rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flex: 1 }}>
                  <img
                    src={item.artworkUrl || ''}
                    alt={item.title}
                    style={{ width: '64px', height: '64px', borderRadius: '10px', objectFit: 'cover' }}
                  />
                  <div>
                    <h4 style={{ fontSize: '1.1rem', marginBottom: '0.2rem' }}>{item.title}</h4>
                    <p style={{ color: '#c4b5fd', fontSize: '0.9rem', fontWeight: 600 }}>{item.artistName}</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                  <span className="badge badge-purple">{item.genre || 'Music'}</span>
                  <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{year}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <Star size={16} fill="#fbbf24" color="#fbbf24" />
                    <span style={{ fontWeight: 600, color: '#fff' }}>{item.userRating || 5}.0</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => handleOpenEdit(item)} className="btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    style={{
                      background: 'rgba(239, 68, 68, 0.15)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: '#fca5a5',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '10px',
                      cursor: 'pointer'
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
