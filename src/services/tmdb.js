
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

async function fetchTMDB(endpoint) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`TMDB error: ${response.status}`);
  }

  return response.json();
}

export async function getTrendingMovies() {
  const data = await fetchTMDB("/trending/movie/week");
  return data.results;
}

export async function getLatestMovies() {
  const data = await fetchTMDB("/movie/now_playing");
  return data.results;
}

export async function getPopularMovies() {
  const data = await fetchTMDB("/movie/popular");
  return data.results;
}

export async function getPopularSeries() {
  const data = await fetchTMDB("/tv/popular");
  return data.results;
}

export async function getPopularAnime() {
  const data = await fetchTMDB(
    "/discover/tv?with_genres=16&with_original_language=ja&sort_by=popularity.desc"
  );
  return data.results;
}

export function getPoster(posterPath) {
  if (!posterPath) return null;
  return `${IMAGE_URL}${posterPath}`;
}

export function getBackdrop(backdropPath) {
  if (!backdropPath) return null;
  return `https://image.tmdb.org/t/p/original${backdropPath}`;
}
export async function getUpcomingMovies() {
  const data = await fetchTMDB("/movie/upcoming");
  return data.results;
}