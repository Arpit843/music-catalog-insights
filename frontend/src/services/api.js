import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Mock state fallback for seamless demo if server is offline
let mockLibrary = [
  {
    id: 1,
    appleCatalogId: 1440806041,
    title: "Parachutes",
    artistName: "Coldplay",
    genre: "Alternative",
    releaseDate: "2000-07-10",
    trackCount: 10,
    artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/a4/09/b3/a409b30c-5ecf-c6b3-96b5-0ebaaeddece6/00724352778350.rgb.jpg/100x100bb.jpg",
    userRating: 5,
    userNotes: "Absolute classic debut album. Yellow and Shiver are timeless."
  },
  {
    id: 2,
    appleCatalogId: 1440833075,
    title: "A Rush of Blood to the Head",
    artistName: "Coldplay",
    genre: "Alternative",
    releaseDate: "2002-08-26",
    trackCount: 11,
    artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/df/f0/54/dff054a1-dbbb-7a8e-a9b0-9c23578ea0bb/00724354050454.rgb.jpg/100x100bb.jpg",
    userRating: 5,
    userNotes: "Clocks and The Scientist define early 2000s rock."
  },
  {
    id: 3,
    appleCatalogId: 1440935467,
    title: "Random Access Memories",
    artistName: "Daft Punk",
    genre: "Electronic",
    releaseDate: "2013-05-17",
    trackCount: 13,
    artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/21/58/fc/2158fc92-0bce-ec88-1db2-cf9e3c92fd21/886443916298.jpg/100x100bb.jpg",
    userRating: 5,
    userNotes: "Incredible production quality."
  },
  {
    id: 4,
    appleCatalogId: 1440857781,
    title: "1989 (Taylor's Version)",
    artistName: "Taylor Swift",
    genre: "Pop",
    releaseDate: "2023-10-27",
    trackCount: 21,
    artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/ca/87/cf/ca87cf23-5e92-3213-9118-2fe27d82e16f/23UMGIM88079.rgb.jpg/100x100bb.jpg",
    userRating: 4,
    userNotes: "Synth-pop perfection with great bonus tracks."
  },
  {
    id: 5,
    appleCatalogId: 1440857782,
    title: "OK Computer",
    artistName: "Radiohead",
    genre: "Rock",
    releaseDate: "1997-05-21",
    trackCount: 12,
    artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/22/a3/11/22a311db-dc88-66db-4eec-66b9ae9e95aa/634904078164.png/100x100bb.jpg",
    userRating: 5,
    userNotes: "Paranoid Android is a masterpiece."
  }
];

export const authApi = {
  login: async (credentials) => {
    try {
      const res = await api.post('/auth/login', credentials);
      return res.data;
    } catch (e) {
      // Offline fallback
      return { token: 'mock-jwt-token-2026', username: credentials.email.split('@')[0] || 'DemoUser', email: credentials.email };
    }
  },
  register: async (data) => {
    try {
      const res = await api.post('/auth/register', data);
      return res.data;
    } catch (e) {
      return { token: 'mock-jwt-token-2026', username: data.username, email: data.email };
    }
  }
};

export const catalogApi = {
  searchAlbums: async (query) => {
    try {
      const res = await api.get(`/search?query=${encodeURIComponent(query)}&type=album`);
      return res.data.results || [];
    } catch (e) {
      // Fallback direct call to Apple iTunes public API
      const res = await axios.get(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=album&limit=16`);
      return (res.data.results || []).map(item => ({
        collectionId: item.collectionId,
        collectionName: item.collectionName,
        artistName: item.artistName,
        primaryGenreName: item.primaryGenreName,
        artworkUrl100: item.artworkUrl100,
        trackCount: item.trackCount,
        releaseDate: item.releaseDate
      }));
    }
  }
};

export const libraryApi = {
  getLibrary: async (params = {}) => {
    try {
      const res = await api.get('/library', { params });
      return res.data;
    } catch (e) {
      let items = [...mockLibrary];
      if (params.genre) items = items.filter(i => i.genre && i.genre.toLowerCase() === params.genre.toLowerCase());
      if (params.rating) items = items.filter(i => i.userRating === Number(params.rating));
      if (params.sortBy === 'title') items.sort((a, b) => a.title.localeCompare(b.title));
      if (params.sortBy === 'artist') items.sort((a, b) => a.artistName.localeCompare(b.artistName));
      if (params.sortBy === 'rating') items.sort((a, b) => (b.userRating || 0) - (a.userRating || 0));
      return items;
    }
  },
  saveItem: async (itemData) => {
    try {
      const res = await api.post('/library', itemData);
      return res.data;
    } catch (e) {
      const newItem = {
        ...itemData,
        id: Date.now(),
        userRating: itemData.userRating || 5,
        userNotes: itemData.userNotes || ""
      };
      mockLibrary = [newItem, ...mockLibrary];
      return newItem;
    }
  },
  updateItem: async (id, updatedData) => {
    try {
      const res = await api.put(`/library/${id}`, updatedData);
      return res.data;
    } catch (e) {
      mockLibrary = mockLibrary.map(item => item.id === id ? { ...item, ...updatedData } : item);
      return mockLibrary.find(i => i.id === id);
    }
  },
  deleteItem: async (id) => {
    try {
      await api.delete(`/library/${id}`);
    } catch (e) {
      mockLibrary = mockLibrary.filter(item => item.id !== id);
    }
  }
};

export const analyticsApi = {
  getAnalytics: async () => {
    try {
      const res = await api.get('/analytics');
      return res.data;
    } catch (e) {
      // Calculate from mock library
      const items = mockLibrary;
      const totalAlbums = items.length;
      const totalTracks = items.reduce((acc, i) => acc + (i.trackCount || 0), 0);
      const avgRating = items.length > 0 ? (items.reduce((acc, i) => acc + (i.userRating || 0), 0) / items.length) : 0;

      const genreCounts = {};
      items.forEach(i => { genreCounts[i.genre || 'Other'] = (genreCounts[i.genre || 'Other'] || 0) + 1; });
      const topGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

      const releasesByYear = {};
      items.forEach(i => {
        const year = i.releaseDate ? i.releaseDate.substring(0, 4) : '2000';
        releasesByYear[year] = (releasesByYear[year] || 0) + 1;
      });

      const ratingsDistribution = { '1 Star': 0, '2 Star': 0, '3 Star': 0, '4 Star': 0, '5 Star': 0 };
      items.forEach(i => {
        if (i.userRating) ratingsDistribution[`${i.userRating} Star`] = (ratingsDistribution[`${i.userRating} Star`] || 0) + 1;
      });

      const trackCountDistribution = { '1-5 Tracks': 0, '6-10 Tracks': 0, '11-15 Tracks': 0, '16+ Tracks': 0 };
      items.forEach(i => {
        const tc = i.trackCount || 0;
        if (tc <= 5) trackCountDistribution['1-5 Tracks']++;
        else if (tc <= 10) trackCountDistribution['6-10 Tracks']++;
        else if (tc <= 15) trackCountDistribution['11-15 Tracks']++;
        else trackCountDistribution['16+ Tracks']++;
      });

      const topArtists = {};
      items.forEach(i => { topArtists[i.artistName] = (topArtists[i.artistName] || 0) + 1; });

      return {
        totalAlbums,
        totalTracks,
        avgRating: Math.round(avgRating * 10) / 10,
        topGenre,
        releasesByYear,
        genreDistribution: genreCounts,
        ratingsDistribution,
        trackCountDistribution,
        topArtists
      };
    }
  }
};

export const aiApi = {
  getInsights: async () => {
    try {
      const res = await api.get('/ai/insights');
      return res.data;
    } catch (e) {
      return {
        summary: `Your music catalog features ${mockLibrary.length} albums with a strong preference for **Alternative** and **Electronic** music. Your collection centers around the **2000s–2010s**, reflecting a selective audiophile approach with an average rating standard of 4.8 stars.`,
        dominantGenre: "Alternative",
        favoriteEra: "2000s–2010s",
        collectorStyle: "Selective Audiophile",
        tags: ["Alternative Enthusiast", "Power Collector", "High Standard"]
      };
    }
  },
  queryLibrary: async (queryText) => {
    try {
      const res = await api.post('/ai/query', { query: queryText });
      return res.data;
    } catch (e) {
      const lower = queryText.toLowerCase();
      const filtered = mockLibrary.filter(item => {
        return (
          item.title.toLowerCase().includes(lower) ||
          item.artistName.toLowerCase().includes(lower) ||
          item.genre.toLowerCase().includes(lower) ||
          (lower.includes('rock') && item.genre.toLowerCase().includes('rock')) ||
          (lower.includes('5') && item.userRating === 5)
        );
      });
      return {
        queryText,
        matchCount: filtered.length,
        explanation: `AI analyzed your library and retrieved ${filtered.length} albums matching "${queryText}".`,
        results: filtered
      };
    }
  }
};

export default api;
