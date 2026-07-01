// 야구 기록 타입
export interface BaseballRecord {
  id: string;
  date: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  result: 'win' | 'lose' | 'draw';
  mvp: string;
  review: string;
  photos: string[]; // Base64 encoded images
  isBest: boolean;
  createdAt: string;
}

// 영화 기록 타입
export interface MovieRecord {
  id: string;
  watchDate: string;
  title: string;
  review: string;
  posterUrl: string;
  rating: number; // 1~5
  tmdbId?: number;
  createdAt: string;
}

// 드라마 기록 타입
export interface DramaRecord {
  id: string;
  title: string;
  totalEpisodes: number;
  watchedEpisodes: number;
  review: string;
  posterUrl: string;
  status: 'watching' | 'completed' | 'dropped';
  tmdbId?: number;
  createdAt: string;
}

// KBO 팀 목록
export const KBO_TEAMS = [
  'SSG 랜더스',
  'KIA 타이거즈',
  'LG 트윈스',
  '두산 베어스',
  'KT 위즈',
  'NC 다이노스',
  '삼성 라이온즈',
  '롯데 자이언츠',
  '한화 이글스',
  '키움 히어로즈',
] as const;

export type KBOTeam = typeof KBO_TEAMS[number];

// TMDB 검색 결과 타입
export interface TMDBSearchResult {
  id: number;
  title?: string; // 영화
  name?: string;  // TV/드라마
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
  overview: string;
}

// 통계 타입
export interface YearlyStats {
  year: number;
  baseball: {
    total: number;
    bestGames: number;
    wins: number;
    losses: number;
    draws: number;
  };
  movies: {
    total: number;
    avgRating: number;
    topMovie: string | null;
    topRating: number;
  };
  dramas: {
    total: number;
    completed: number;
    watching: number;
    dropped: number;
  };
}
