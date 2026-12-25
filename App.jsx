
import { useEffect, useState } from 'react'
import './App.css'
import splashLogo from './assets/movieverse-logo.png'

import {
  getTrendingMovies,
  getLatestMovies,
  getUpcomingMovies,
  getPopularMovies,
  getPopularSeries,
  getPopularAnime,
  getPoster
} from './services/tmdb'

const providers = [
  'MovieBox',
  'CineStream',
  'Anichi',
  'Anikoto',
  'Netflix',
  'Prime Video',
  'Disney+',
  'Crunchyroll',
  'Other Providers'
]

const continueWatching = [
  { title: 'The Last Kingdom', type: 'Series', emoji: '⚔️', progress: 65 },
  { title: 'Lost in Space', type: 'Series', emoji: '🚀', progress: 35 },
  { title: 'The Wild', type: 'Movie', emoji: '🌴', progress: 80 },
  { title: 'Dark World', type: 'Movie', emoji: '🌑', progress: 20 }
]

function App() {
  const [profiles, setProfiles] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('movieverse-profiles')
      )
      return Array.isArray(saved) ? saved : []
    } catch {
      return []
    }
  })

  const [activeProfile, setActiveProfile] = useState('')
  const [splash, setSplash] = useState(true)
  const [showProfiles, setShowProfiles] = useState(false)
  const [newProfile, setNewProfile] = useState('')
  const [activePage, setActivePage] = useState('Home')
  const [search, setSearch] = useState('')
  const [selectedProvider, setSelectedProvider] = useState('MovieBox')
  const [watchlist, setWatchlist] = useState([])

  const [sections, setSections] = useState([
    {
      title: 'Continue Watching',
      items: continueWatching
    },
    { title: 'Recently Added', items: [] },
    { title: 'Trending Now', items: [] },
    { title: 'Latest Movies', items: [] },
    { title: 'Latest Series', items: [] },
    { title: 'Popular Anime', items: [] },
    { title: 'Recommended For You', items: [] }
  ])

  const [loadingMovies, setLoadingMovies] = useState(true)
  const [tmdbError, setTmdbError] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setSplash(false), 2500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem(
      'movieverse-profiles',
      JSON.stringify(profiles)
    )
  }, [profiles])

  useEffect(() => {
    let cancelled = false

    async function loadMovies() {
      try {
        setLoadingMovies(true)
        setTmdbError('')

        const [
          upcoming,
          trending,
          latest,
          popular,
          series,
          anime
        ] = await Promise.all([
          getUpcomingMovies(),
          getTrendingMovies(),
          getLatestMovies(),
          getPopularMovies(),
          getPopularSeries(),
          getPopularAnime()
        ])

        if (cancelled) return

        setSections([
          {
            title: 'Continue Watching',
            items: continueWatching
          },
          {
            title: 'Recently Added',
            items: upcoming.map(item => ({
              ...item,
              title: item.title,
              type: 'Movie'
            }))
          },
          {
            title: 'Trending Now',
            items: trending.map(item => ({
              ...item,
              title: item.title,
              type: 'Movie'
            }))
          },
          {
            title: 'Latest Movies',
            items: latest.map(item => ({
              ...item,
              title: item.title,
              type: 'Movie'
            }))
          },
          {
            title: 'Latest Series',
            items: series.map(item => ({
              ...item,
              title: item.name,
              type: 'Series'
            }))
          },
          {
            title: 'Popular Anime',
            items: anime.map(item => ({
              ...item,
              title: item.name,
              type: 'Anime'
            }))
          },
          {
            title: 'Recommended For You',
            items: popular.map(item => ({
              ...item,
              title: item.title,
              type: 'Movie'
            }))
          }
        ])
      } catch (error) {
        console.error('TMDB loading error:', error)
        if (!cancelled) {
          setTmdbError(
            'Could not load movies. Please check your TMDB API key and internet connection.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoadingMovies(false)
        }
      }
    }

    loadMovies()

    return () => {
      cancelled = true
    }
  }, [])

  function addProfile() {
    const name = newProfile.trim()
    if (!name) return

    if (profiles.some(p => p.toLowerCase() === name.toLowerCase())) {
      alert('This profile already exists.')
      return
    }

    setProfiles(previous => [...previous, name])
    setActiveProfile(name)
    setNewProfile('')
    setShowProfiles(false)
  }

  function toggleWatchlist(title) {
    setWatchlist(previous =>
      previous.includes(title)
        ? previous.filter(item => item !== title)
        : [...previous, title]
    )
  }

  function renderSection(section) {
    const filteredItems = section.items.filter(item =>
      (item.title || item.name || '')
        .toLowerCase()
        .includes(search.toLowerCase())
    )

    if (search && filteredItems.length === 0) return null

    return (
      <section className="movie-section" key={section.title}>
        <div className="section-heading">
          <h2>{section.title}</h2>
          <span>View all →</span>
        </div>

        <div className="movie-row">
          {filteredItems.map((item, index) => (
            <article
              className="movie-card"
              key={item.id || item.title || index}
            >
              <div className="movie-poster">
                {item.poster_path ? (
                  <img
                    src={getPoster(item.poster_path)}
                    alt={item.title}
                    loading="lazy"
                  />
                ) : (
                  <div className="poster-art">
                    <span>{item.emoji || '🎬'}</span>
                    <small>{item.type}</small>
                  </div>
                )}

                <button
                  className={`watchlist-button ${
                    watchlist.includes(item.title) ? 'saved' : ''
                  }`}
                  onClick={() => toggleWatchlist(item.title)}
                  title="Add to Watchlist"
                >
                  {watchlist.includes(item.title) ? '♥' : '♡'}
                </button>

                {item.progress !== undefined && (
                  <div className="watch-progress">
                    <div style={{ width: `${item.progress}%` }} />
                  </div>
                )}
              </div>

              <h3>{item.title}</h3>
              <p>{item.type}</p>
            </article>
          ))}
        </div>
      </section>
    )
  }

  if (splash) {
    return (
      <div className="splash-screen">
        <img
          src={splashLogo}
          alt="MovieVerse"
          className="splash-image"
        />
      </div>
    )
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand">
          MOVIE<span>VERSE</span>
        </div>

        <div className="sidebar-menu">
          <p className="menu-label">MENU</p>

          {[
            { name: 'Home', icon: '⌂' },
            { name: 'Search', icon: '⌕' },
            { name: 'Settings', icon: '⚙' }
          ].map(item => (
            <button
              key={item.name}
              className={`sidebar-link ${
                activePage === item.name ? 'selected' : ''
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="menu-icon">{item.icon}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </div>

        <button
          className="profile-button"
          onClick={() => setShowProfiles(true)}
        >
          <span>👤</span>
          <span>{activeProfile || 'Profiles'}</span>
        </button>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <p className="topbar-small">
              YOUR ENTERTAINMENT UNIVERSE
            </p>
            <h2>{activePage}</h2>
          </div>

          <div className="topbar-actions">
            <select
              className="provider-select"
              value={selectedProvider}
              onChange={e => setSelectedProvider(e.target.value)}
            >
              {providers.map(provider => (
                <option key={provider} value={provider}>
                  {provider}
                </option>
              ))}
            </select>
          </div>
        </header>

        {activePage === 'Home' && (
          <>
            <section className="hero-section">
              <div className="hero-content">
                <p className="home-tag">
                  WELCOME TO MOVIEVERSE
                </p>

                <h1>
                  Your World.<br />
                  <span>Your Entertainment.</span>
                </h1>

                <p>Discover entertainment your way.</p>

                <button
                  className="explore-button"
                  onClick={() => setActivePage('Search')}
                >
                  Explore Now →
                </button>
              </div>
            </section>

            {loadingMovies && (
              <p className="loading-message">
                Loading real movie posters...
              </p>
            )}

            {tmdbError && (
              <p className="loading-message">
                {tmdbError}
              </p>
            )}

            <div className="home-sections">
              {sections.map(renderSection)}
            </div>
          </>
        )}

        {activePage === 'Search' && (
          <section className="content-section page-content">
            <p className="home-tag">FIND YOUR NEXT WATCH</p>
            <h1>Search</h1>

            <input
              className="search-input large-search"
              placeholder="Search movies, anime and series..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <div className="home-sections">
              {sections.map(renderSection)}
            </div>
          </section>
        )}

        {activePage === 'Settings' && (
          <section className="content-section page-content">
            <p className="home-tag">
              PERSONALIZE YOUR EXPERIENCE
            </p>
            <h1>Settings</h1>

            <div className="placeholder">
              <span>⚙️</span>
              <h3>MovieVerse Settings</h3>
              <p>Your app settings will be available here.</p>
            </div>
          </section>
        )}
      </main>

      {showProfiles && (
        <div className="profile-overlay">
          <div className="profile-box">
            <h2>Who's Watching? 💜</h2>
            <p>Choose or create your family profile.</p>

            <div className="profile-list">
              {profiles.map(profile => (
                <button
                  key={profile}
                  className="profile-card"
                  onClick={() => {
                    setActiveProfile(profile)
                    setShowProfiles(false)
                  }}
                >
                  <span>👤</span>
                  {profile}
                </button>
              ))}
            </div>

            <input
              value={newProfile}
              onChange={e => setNewProfile(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') addProfile()
              }}
              placeholder="Enter profile name"
            />

            <button
              className="add-profile"
              onClick={addProfile}
            >
              + Add New Profile
            </button>

            <button
              className="continue-button"
              onClick={() => setShowProfiles(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
