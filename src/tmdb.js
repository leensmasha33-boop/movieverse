const API_KEY = import.meta.env.VITE_TMDB_API_KEY

const BASE_URL = 'https://api.themoviedb.org/3'

async function fetchTMDB(endpoint) {
  const response = await fetch(
    `${BASE_URL}${endpoint}${endpoint.includes('?') ? '&' : '?'}api_key=${API_KEY}`
  )

  if (!response.ok) {
    throw new Error(`TMDB error: ${response.status}`)
  }

  const data = await response.json()
  return data.results || []
}

export async function getTrendingMovies() {
  return fetchTMDB('/trending/movie/week')
}

export async function getAnime() {
  return fetchTMDB(
    '/discover/tv?with_genres=16&with_original_language=ja&sort_by=popularity.desc'
  )
}

export async function getPopularSeries() {
  return fetchTMDB('/tv/popular')
}

export function getPoster(path) {
  return path
    ? `https://image.tmdb.org/t/p/w500${path}`
    : ''
}