import { TMDBSearchResult } from '@/types';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

// TMDB API key - 환경변수에서 가져옴
function getApiKey(): string {
  return process.env.NEXT_PUBLIC_TMDB_API_KEY || '';
}

// 영화 검색
export async function searchMovies(query: string): Promise<TMDBSearchResult[]> {
  const apiKey = getApiKey();
  if (!apiKey || !query.trim()) return [];

  try {
    const res = await fetch(
      `${TMDB_BASE_URL}/search/movie?api_key=${apiKey}&query=${encodeURIComponent(
        query
      )}&language=ko-KR&page=1`
    );
    const data = await res.json();
    return data.results?.slice(0, 8) || [];
  } catch {
    console.error('TMDB 영화 검색 실패');
    return [];
  }
}

// 드라마(TV) 검색
export async function searchDramas(query: string): Promise<TMDBSearchResult[]> {
  const apiKey = getApiKey();
  if (!apiKey || !query.trim()) return [];

  try {
    const res = await fetch(
      `${TMDB_BASE_URL}/search/tv?api_key=${apiKey}&query=${encodeURIComponent(
        query
      )}&language=ko-KR&page=1`
    );
    const data = await res.json();
    return data.results?.slice(0, 8) || [];
  } catch {
    console.error('TMDB 드라마 검색 실패');
    return [];
  }
}

// 포스터 URL 생성
export function getPosterUrl(
  posterPath: string | null,
  size: 'w185' | 'w342' | 'w500' | 'original' = 'w342'
): string {
  if (!posterPath) return '';
  return `${TMDB_IMAGE_BASE}/${size}${posterPath}`;
}

// TV 시리즈 상세 정보 (총 에피소드 수 가져오기)
export async function getTVDetails(
  tvId: number
): Promise<{ totalEpisodes: number; totalSeasons: number } | null> {
  const apiKey = getApiKey();
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `${TMDB_BASE_URL}/tv/${tvId}?api_key=${apiKey}&language=ko-KR`
    );
    const data = await res.json();
    return {
      totalEpisodes: data.number_of_episodes || 16,
      totalSeasons: data.number_of_seasons || 1,
    };
  } catch {
    console.error('TMDB TV 상세 정보 가져오기 실패');
    return null;
  }
}
