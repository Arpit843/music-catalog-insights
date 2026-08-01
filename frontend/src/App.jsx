import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import SearchPage from './pages/SearchPage';
import LibraryPage from './pages/LibraryPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AiInsightsPage from './pages/AiInsightsPage';

export default function App() {
  const [activeTab, setActiveTab] = useState('search');
  const [user, setUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [libraryKey, setLibraryKey] = useState(0);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('user');
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const refreshLibrary = () => {
    setLibraryKey(prev => prev + 1);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />

      <main className="container" style={{ flex: 1 }}>
        {activeTab === 'search' && (
          <SearchPage onLibraryUpdated={refreshLibrary} />
        )}
        {activeTab === 'library' && (
          <LibraryPage
            key={libraryKey}
            onNavigateSearch={() => setActiveTab('search')}
          />
        )}
        {activeTab === 'analytics' && (
          <AnalyticsPage key={libraryKey} />
        )}
        {activeTab === 'ai' && (
          <AiInsightsPage
            key={libraryKey}
            onLibraryUpdated={refreshLibrary}
          />
        )}
      </main>

      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.08)',
        background: 'rgba(10, 11, 16, 0.9)',
        padding: '2rem 0',
        marginTop: '4rem',
        textAlign: 'center',
        fontSize: '0.85rem',
        color: '#64748b'
      }}>
        <div className="container">
          <p style={{ marginBottom: '0.5rem', color: '#94a3b8' }}>
            <strong>Music Catalog Insights Platform</strong> — Full-Stack Take-Home Assignment
          </p>
          <p>
            Built with Java Spring Boot (JWT, JPA, PostgreSQL), React / Vite, Chart.js, and Apple iTunes Search API
          </p>
        </div>
      </footer>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(userData) => setUser(userData)}
      />
    </div>
  );
}
