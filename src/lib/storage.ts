import { supabase } from './supabase';
import { BaseballRecord, MovieRecord, DramaRecord, YearlyStats } from '@/types';

// ==========================================
// 1. 야구 기록 (Baseball Records) CRUD
// ==========================================

export async function getBaseballRecords(): Promise<BaseballRecord[]> {
  const { data, error } = await supabase
    .from('baseball_records')
    .select('*')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('야구 기록 가져오기 실패:', error.message);
    throw new Error(`야구 기록 가져오기 실패: ${error.message}`);
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    date: row.date,
    homeTeam: row.home_team,
    awayTeam: row.away_team,
    homeScore: row.home_score,
    awayScore: row.away_score,
    result: row.result,
    mvp: row.mvp || '',
    review: row.review || '',
    photos: row.photos || [],
    isBest: row.is_best,
    createdAt: row.created_at,
  }));
}

export async function addBaseballRecord(record: BaseballRecord): Promise<void> {
  const { error } = await supabase.from('baseball_records').insert({
    id: record.id,
    date: record.date,
    home_team: record.homeTeam,
    away_team: record.awayTeam,
    home_score: record.homeScore,
    away_score: record.awayScore,
    result: record.result,
    mvp: record.mvp,
    review: record.review,
    photos: record.photos,
    is_best: record.isBest,
  });

  if (error) {
    console.error('야구 기록 추가 실패:', error.message);
    throw new Error(`야구 기록 추가 실패: ${error.message}`);
  }
}

export async function updateBaseballRecord(record: BaseballRecord): Promise<void> {
  const { error } = await supabase
    .from('baseball_records')
    .update({
      date: record.date,
      home_team: record.homeTeam,
      away_team: record.awayTeam,
      home_score: record.homeScore,
      away_score: record.awayScore,
      result: record.result,
      mvp: record.mvp,
      review: record.review,
      photos: record.photos,
      is_best: record.isBest,
    })
    .eq('id', record.id);

  if (error) {
    console.error('야구 기록 수정 실패:', error.message);
    throw new Error(`야구 기록 수정 실패: ${error.message}`);
  }
}

export async function deleteBaseballRecord(id: string): Promise<void> {
  const { error } = await supabase.from('baseball_records').delete().eq('id', id);

  if (error) {
    console.error('야구 기록 삭제 실패:', error.message);
    throw new Error(`야구 기록 삭제 실패: ${error.message}`);
  }
}

export async function toggleBestGame(id: string, currentStatus: boolean): Promise<void> {
  const { error } = await supabase
    .from('baseball_records')
    .update({ is_best: !currentStatus })
    .eq('id', id);

  if (error) {
    console.error('베스트 경기 토글 실패:', error.message);
    throw new Error(`베스트 경기 토글 실패: ${error.message}`);
  }
}

// ==========================================
// 2. 영화 기록 (Movie Records) CRUD
// ==========================================

export async function getMovieRecords(): Promise<MovieRecord[]> {
  const { data, error } = await supabase
    .from('movie_records')
    .select('*')
    .order('watch_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('영화 기록 가져오기 실패:', error.message);
    throw new Error(`영화 기록 가져오기 실패: ${error.message}`);
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    watchDate: row.watch_date,
    title: row.title,
    review: row.review || '',
    posterUrl: row.poster_url || '',
    rating: row.rating,
    tmdbId: row.tmdb_id || undefined,
    createdAt: row.created_at,
  }));
}

export async function addMovieRecord(record: MovieRecord): Promise<void> {
  const { error } = await supabase.from('movie_records').insert({
    id: record.id,
    watch_date: record.watchDate,
    title: record.title,
    review: record.review,
    poster_url: record.posterUrl,
    rating: record.rating,
    tmdb_id: record.tmdbId,
  });

  if (error) {
    console.error('영화 기록 추가 실패:', error.message);
    throw new Error(`영화 기록 추가 실패: ${error.message}`);
  }
}

export async function updateMovieRecord(record: MovieRecord): Promise<void> {
  const { error } = await supabase
    .from('movie_records')
    .update({
      watch_date: record.watchDate,
      title: record.title,
      review: record.review,
      poster_url: record.posterUrl,
      rating: record.rating,
      tmdb_id: record.tmdbId,
    })
    .eq('id', record.id);

  if (error) {
    console.error('영화 기록 수정 실패:', error.message);
    throw new Error(`영화 기록 수정 실패: ${error.message}`);
  }
}

export async function deleteMovieRecord(id: string): Promise<void> {
  const { error } = await supabase.from('movie_records').delete().eq('id', id);

  if (error) {
    console.error('영화 기록 삭제 실패:', error.message);
    throw new Error(`영화 기록 삭제 실패: ${error.message}`);
  }
}

// ==========================================
// 3. 드라마 기록 (Drama Records) CRUD
// ==========================================

export async function getDramaRecords(): Promise<DramaRecord[]> {
  const { data, error } = await supabase
    .from('drama_records')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('드라마 기록 가져오기 실패:', error.message);
    throw new Error(`드라마 기록 가져오기 실패: ${error.message}`);
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    title: row.title,
    totalEpisodes: row.total_episodes,
    watchedEpisodes: row.watched_episodes,
    review: row.review || '',
    posterUrl: row.poster_url || '',
    status: row.status,
    tmdbId: row.tmdb_id || undefined,
    createdAt: row.created_at,
  }));
}

export async function addDramaRecord(record: DramaRecord): Promise<void> {
  const { error } = await supabase.from('drama_records').insert({
    id: record.id,
    title: record.title,
    total_episodes: record.totalEpisodes,
    watched_episodes: record.watchedEpisodes,
    review: record.review,
    poster_url: record.posterUrl,
    status: record.status,
    tmdb_id: record.tmdbId,
  });

  if (error) {
    console.error('드라마 기록 추가 실패:', error.message);
    throw new Error(`드라마 기록 추가 실패: ${error.message}`);
  }
}

export async function updateDramaRecord(record: DramaRecord): Promise<void> {
  const { error } = await supabase
    .from('drama_records')
    .update({
      title: record.title,
      total_episodes: record.totalEpisodes,
      watched_episodes: record.watchedEpisodes,
      review: record.review,
      poster_url: record.posterUrl,
      status: record.status,
      tmdb_id: record.tmdbId,
    })
    .eq('id', record.id);

  if (error) {
    console.error('드라마 기록 수정 실패:', error.message);
    throw new Error(`드라마 기록 수정 실패: ${error.message}`);
  }
}

export async function deleteDramaRecord(id: string): Promise<void> {
  const { error } = await supabase.from('drama_records').delete().eq('id', id);

  if (error) {
    console.error('드라마 기록 삭제 실패:', error.message);
    throw new Error(`드라마 기록 삭제 실패: ${error.message}`);
  }
}

// ==========================================
// 4. 통계 및 필터링 기능 (Statistics)
// ==========================================

export async function getYearlyStats(year: number): Promise<YearlyStats> {
  const startOfYear = `${year}-01-01T00:00:00Z`;
  const endOfYear = `${year}-12-31T23:59:59Z`;

  const { data: baseball, error: err1 } = await supabase
    .from('baseball_records')
    .select('*')
    .gte('date', `${year}-01-01`)
    .lte('date', `${year}-12-31`);

  const { data: movies, error: err2 } = await supabase
    .from('movie_records')
    .select('*')
    .gte('watch_date', `${year}-01-01`)
    .lte('watch_date', `${year}-12-31`);

  const { data: dramas, error: err3 } = await supabase
    .from('drama_records')
    .select('*')
    .gte('created_at', startOfYear)
    .lte('created_at', endOfYear);

  if (err1 || err2 || err3) {
    console.error('통계 데이터 로딩 실패:', err1?.message || err2?.message || err3?.message);
  }

  const baseballList = baseball || [];
  const movieList = movies || [];
  const dramaList = dramas || [];

  const movieRatings = movieList.map((m) => m.rating);
  const avgRating =
    movieRatings.length > 0
      ? movieRatings.reduce((a, b) => a + b, 0) / movieRatings.length
      : 0;
  const topMovie = [...movieList].sort((a, b) => b.rating - a.rating)[0];

  return {
    year,
    baseball: {
      total: baseballList.length,
      bestGames: baseballList.filter((r) => r.is_best).length,
      wins: baseballList.filter((r) => r.result === 'win').length,
      losses: baseballList.filter((r) => r.result === 'lose').length,
      draws: baseballList.filter((r) => r.result === 'draw').length,
    },
    movies: {
      total: movieList.length,
      avgRating: Math.round(avgRating * 10) / 10,
      topMovie: topMovie?.title || null,
      topRating: topMovie?.rating || 0,
    },
    dramas: {
      total: dramaList.length,
      completed: dramaList.filter((r) => r.status === 'completed').length,
      watching: dramaList.filter((r) => r.status === 'watching').length,
      dropped: dramaList.filter((r) => r.status === 'dropped').length,
    },
  };
}

export async function getAvailableYears(): Promise<number[]> {
  const { data: baseball } = await supabase.from('baseball_records').select('date');
  const { data: movies } = await supabase.from('movie_records').select('watch_date');
  const { data: dramas } = await supabase.from('drama_records').select('created_at');

  const allDates: string[] = [
    ...(baseball || []).map((r) => r.date),
    ...(movies || []).map((r) => r.watch_date),
    ...(dramas || []).map((r) => r.created_at),
  ].filter(Boolean);

  if (allDates.length === 0) {
    return [new Date().getFullYear()];
  }

  const years = [...new Set(allDates.map((d) => new Date(d).getFullYear()))];
  return years.sort((a, b) => b - a);
}

// ==========================================
// 5. 로컬스토리지 -> Supabase 데이터 마이그레이션
// ==========================================

export async function migrateLocalDataToSupabase(): Promise<{
  migratedBaseball: number;
  migratedMovies: number;
  migratedDramas: number;
  errors: string[];
}> {
  if (typeof window === 'undefined') {
    return { migratedBaseball: 0, migratedMovies: 0, migratedDramas: 0, errors: [] };
  }

  const results = {
    migratedBaseball: 0,
    migratedMovies: 0,
    migratedDramas: 0,
    errors: [] as string[],
  };

  // 1. 야구 마이그레이션
  const localBaseball = localStorage.getItem('myscene_baseball');
  if (localBaseball) {
    try {
      const records: BaseballRecord[] = JSON.parse(localBaseball);
      for (const record of records) {
        const { data } = await supabase
          .from('baseball_records')
          .select('id')
          .eq('id', record.id)
          .maybeSingle();

        if (!data) {
          try {
            await addBaseballRecord(record);
            results.migratedBaseball++;
          } catch (err: any) {
            results.errors.push(`야구 기록(${record.homeTeam} vs ${record.awayTeam}) 이전 실패: ${err.message}`);
          }
        }
      }
      if (results.errors.length === 0) {
        localStorage.setItem('myscene_baseball_backup', localBaseball);
        localStorage.removeItem('myscene_baseball');
      }
    } catch (e: any) {
      results.errors.push(`야구 데이터 해석 실패: ${e.message}`);
    }
  }

  // 2. 영화 마이그레이션
  const localMovies = localStorage.getItem('myscene_movies');
  if (localMovies) {
    try {
      const records: MovieRecord[] = JSON.parse(localMovies);
      for (const record of records) {
        const { data } = await supabase
          .from('movie_records')
          .select('id')
          .eq('id', record.id)
          .maybeSingle();

        if (!data) {
          try {
            await addMovieRecord(record);
            results.migratedMovies++;
          } catch (err: any) {
            results.errors.push(`영화 기록(${record.title}) 이전 실패: ${err.message}`);
          }
        }
      }
      if (results.errors.length === 0) {
        localStorage.setItem('myscene_movies_backup', localMovies);
        localStorage.removeItem('myscene_movies');
      }
    } catch (e: any) {
      results.errors.push(`영화 데이터 해석 실패: ${e.message}`);
    }
  }

  // 3. 드라마 마이그레이션
  const localDramas = localStorage.getItem('myscene_dramas');
  if (localDramas) {
    try {
      const records: DramaRecord[] = JSON.parse(localDramas);
      for (const record of records) {
        const { data } = await supabase
          .from('drama_records')
          .select('id')
          .eq('id', record.id)
          .maybeSingle();

        if (!data) {
          try {
            await addDramaRecord(record);
            results.migratedDramas++;
          } catch (err: any) {
            results.errors.push(`드라마 기록(${record.title}) 이전 실패: ${err.message}`);
          }
        }
      }
      if (results.errors.length === 0) {
        localStorage.setItem('myscene_dramas_backup', localDramas);
        localStorage.removeItem('myscene_dramas');
      }
    } catch (e: any) {
      results.errors.push(`드라마 데이터 해석 실패: ${e.message}`);
    }
  }

  return results;
}
