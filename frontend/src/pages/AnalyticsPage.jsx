import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { BarChart3, Disc, Music, Star, Award } from 'lucide-react';
import { analyticsApi } from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.getAnalytics().then(res => {
      setData(res);
      setLoading(false);
    });
  }, []);

  if (loading || !data) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: '#94a3b8' }}>
        Loading Visual Analytics Dashboard...
      </div>
    );
  }

  // 1. Releases by Year (Line chart)
  const releasesYears = Object.keys(data.releasesByYear || {});
  const releasesCounts = Object.values(data.releasesByYear || {});
  const lineChartData = {
    labels: releasesYears.length ? releasesYears : ['2000', '2005', '2010', '2015', '2020'],
    datasets: [
      {
        label: 'Albums Released',
        data: releasesCounts.length ? releasesCounts : [1, 2, 1, 3, 2],
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.15)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#fff',
        pointRadius: 5
      }
    ]
  };

  // 2. Genre Distribution (Donut chart)
  const genreLabels = Object.keys(data.genreDistribution || {});
  const genreCounts = Object.values(data.genreDistribution || {});
  const donutChartData = {
    labels: genreLabels.length ? genreLabels : ['Alternative', 'Rock', 'Pop', 'Electronic'],
    datasets: [
      {
        data: genreCounts.length ? genreCounts : [3, 2, 1, 1],
        backgroundColor: [
          '#8b5cf6',
          '#06b6d4',
          '#10b981',
          '#f59e0b',
          '#ec4899',
          '#3b82f6'
        ],
        borderColor: '#0a0b10',
        borderWidth: 2
      }
    ]
  };

  // 3. Ratings Distribution (Bar chart)
  const ratingLabels = Object.keys(data.ratingsDistribution || {});
  const ratingCounts = Object.values(data.ratingsDistribution || {});
  const barChartData = {
    labels: ratingLabels.length ? ratingLabels : ['1 Star', '2 Star', '3 Star', '4 Star', '5 Star'],
    datasets: [
      {
        label: 'Album Count',
        data: ratingCounts.length ? ratingCounts : [0, 0, 0, 1, 4],
        backgroundColor: '#f59e0b',
        borderRadius: 8
      }
    ]
  };

  // 4. Track Count Histogram (Bar chart)
  const trackLabels = Object.keys(data.trackCountDistribution || {});
  const trackCounts = Object.values(data.trackCountDistribution || {});
  const histogramData = {
    labels: trackLabels.length ? trackLabels : ['1-5 Tracks', '6-10 Tracks', '11-15 Tracks', '16+ Tracks'],
    datasets: [
      {
        label: 'Frequency',
        data: trackCounts.length ? trackCounts : [0, 2, 2, 1],
        backgroundColor: '#06b6d4',
        borderRadius: 8
      }
    ]
  };

  // 5. Top Artists (Horizontal Bar chart)
  const artistLabels = Object.keys(data.topArtists || {});
  const artistCounts = Object.values(data.topArtists || {});
  const horizontalBarData = {
    labels: artistLabels.length ? artistLabels : ['Coldplay', 'Daft Punk', 'Taylor Swift', 'Radiohead'],
    datasets: [
      {
        label: 'Albums Saved',
        data: artistCounts.length ? artistCounts : [2, 1, 1, 1],
        backgroundColor: '#10b981',
        borderRadius: 8
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', weight: '500' }
        }
      }
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(255,255,255,0.05)' }
      },
      y: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(255,255,255,0.05)' }
      }
    }
  };

  const horizontalOptions = {
    ...chartOptions,
    indexAxis: 'y'
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.25rem', marginBottom: '0.25rem' }}>
          Library <span className="gradient-text">Analytics Dashboard</span>
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
          Deep visual statistics and distributions across your saved music catalog
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2.5rem'
      }}>
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(139, 92, 246, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Disc color="#8b5cf6" size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>Total Albums</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff' }}>{data.totalAlbums || 0}</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(6, 182, 212, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Music color="#06b6d4" size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>Total Tracks</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff' }}>{data.totalTracks || 0}</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(245, 158, 11, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Star color="#fbbf24" size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>Average Rating</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff' }}>{data.avgRating || '5.0'}★</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(16, 185, 129, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Award color="#10b981" size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>Top Genre</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#6ee7b7' }}>{data.topGenre || 'Alternative'}</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))',
        gap: '1.75rem'
      }}>
        {/* 1. Releases by Year */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Releases by Year</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            Chronological distribution of your albums by release year
          </p>
          <div style={{ height: '280px' }}>
            <Line data={lineChartData} options={chartOptions} />
          </div>
        </div>

        {/* 2. Genre Distribution */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Genre Distribution</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            Breakdown of your library across primary genres
          </p>
          <div style={{ height: '280px', display: 'flex', justifyContent: 'center' }}>
            <Doughnut data={donutChartData} options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { position: 'right', labels: { color: '#94a3b8' } } }
            }} />
          </div>
        </div>

        {/* 3. Ratings Distribution */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Ratings Distribution</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            Frequency of your 1-Star to 5-Star album ratings
          </p>
          <div style={{ height: '280px' }}>
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>

        {/* 4. Track Count Histogram */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Track Count Histogram</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            Distribution of albums by track count ranges
          </p>
          <div style={{ height: '280px' }}>
            <Bar data={histogramData} options={chartOptions} />
          </div>
        </div>

        {/* 5. Top Artists */}
        <div className="glass-card" style={{ padding: '1.75rem', gridColumn: '1 / -1' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Top Artists by Saved Albums</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            Artists with the most representation in your collection
          </p>
          <div style={{ height: '300px' }}>
            <Bar data={horizontalBarData} options={horizontalOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
