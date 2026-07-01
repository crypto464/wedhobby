-- Supabase 대시보드 (https://supabase.com) 내의 'SQL Editor' -> 'New Query' 창에 복사해서 실행(Run)해 주세요.

-- 1. 야구 기록 테이블 생성
CREATE TABLE IF NOT EXISTS public.baseball_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL,
    home_team TEXT NOT NULL,
    away_team TEXT NOT NULL,
    home_score INTEGER DEFAULT 0,
    away_score INTEGER DEFAULT 0,
    result TEXT NOT NULL CHECK (result IN ('win', 'lose', 'draw')),
    mvp TEXT,
    review TEXT,
    photos TEXT[], -- Base64 형식의 이미지 데이터를 배열로 저장
    is_best BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. 영화 기록 테이블 생성
CREATE TABLE IF NOT EXISTS public.movie_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    watch_date DATE NOT NULL,
    title TEXT NOT NULL,
    review TEXT,
    poster_url TEXT,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    tmdb_id INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. 드라마 기록 테이블 생성
CREATE TABLE IF NOT EXISTS public.drama_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    total_episodes INTEGER DEFAULT 16,
    watched_episodes INTEGER DEFAULT 0,
    review TEXT,
    poster_url TEXT,
    status TEXT NOT NULL CHECK (status IN ('watching', 'completed', 'dropped')),
    tmdb_id INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS (Row Level Security) 설정 해제 또는 비로그인(anon) 권한으로 접근할 수 있도록 활성화
-- (공개 데모 및 로컬 프로젝트 편의를 위해 일단 모든 사용자가 CRUD를 할 수 있도록 권한 부여)
ALTER TABLE public.baseball_records DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.movie_records DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.drama_records DISABLE ROW LEVEL SECURITY;

GRANT ALL ON public.baseball_records TO anon;
GRANT ALL ON public.baseball_records TO authenticated;
GRANT ALL ON public.baseball_records TO service_role;

GRANT ALL ON public.movie_records TO anon;
GRANT ALL ON public.movie_records TO authenticated;
GRANT ALL ON public.movie_records TO service_role;

GRANT ALL ON public.drama_records TO anon;
GRANT ALL ON public.drama_records TO authenticated;
GRANT ALL ON public.drama_records TO service_role;
