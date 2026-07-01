'use client';

import Link from 'next/link';
import { Trophy, Clapperboard, Tv, ArrowRight, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';
import Stats from '@/components/Stats';
import { getBaseballRecords, getMovieRecords, getDramaRecords, migrateLocalDataToSupabase } from '@/lib/storage';

export default function Home() {
  const [counts, setCounts] = useState({ baseball: 0, movies: 0, dramas: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [migrationStatus, setMigrationStatus] = useState<string | null>(null);

  useEffect(() => {
    async function initPage() {
      setIsLoading(true);
      try {
        // 1. 먼저 로컬스토리지에 있는 기존 데이터를 Supabase로 마이그레이션 시도
        const migrationResult = await migrateLocalDataToSupabase();
        const totalMigrated =
          migrationResult.migratedBaseball +
          migrationResult.migratedMovies +
          migrationResult.migratedDramas;

        if (migrationResult.errors.length > 0) {
          console.error('마이그레이션 중 오류 발생:', migrationResult.errors);
          alert(`일부 데이터를 이전하지 못했습니다:\n${migrationResult.errors.join('\n')}`);
        }

        if (totalMigrated > 0) {
          setMigrationStatus(
            `기존에 브라우저에 기록해 둔 데이터(${totalMigrated}개)를 데이터베이스로 안전하게 이전 완료했습니다! 🎉`
          );
          setTimeout(() => setMigrationStatus(null), 5000);
        }

        // 2. 신규 Supabase 카운트 로드
        const [baseball, movies, dramas] = await Promise.all([
          getBaseballRecords(),
          getMovieRecords(),
          getDramaRecords(),
        ]);
        setCounts({
          baseball: baseball.length,
          movies: movies.length,
          dramas: dramas.length,
        });
      } catch (error: any) {
        console.error('페이지 초기화 및 마이그레이션 중 오류 발생:', error);
        alert(`데이터를 불러오는 중 오류가 발생했습니다: ${error.message}`);
      } finally {
        setIsLoading(false);
      }
    }
    initPage();
  }, []);


  const categories = [
    {
      href: '/baseball',
      label: '야구 관람',
      desc: 'KBO 직관 기록을 남겨보세요',
      icon: Trophy,
      count: counts.baseball,
      color: 'from-emerald-400 to-green-600',
      shadow: 'shadow-green-500/20',
      borderColor: 'border-emerald-500/[0.15]',
      bgGlow: 'from-emerald-500/[0.06]',
    },
    {
      href: '/movies',
      label: '영화 관람',
      desc: '본 영화에 별점과 한줄평을 남겨보세요',
      icon: Clapperboard,
      count: counts.movies,
      color: 'from-violet-400 to-purple-600',
      shadow: 'shadow-purple-500/20',
      borderColor: 'border-violet-500/[0.15]',
      bgGlow: 'from-violet-500/[0.06]',
    },
    {
      href: '/dramas',
      label: '드라마 시청',
      desc: '시청 중인 드라마 진행도를 관리하세요',
      icon: Tv,
      count: counts.dramas,
      color: 'from-sky-400 to-blue-600',
      shadow: 'shadow-blue-500/20',
      borderColor: 'border-sky-500/[0.15]',
      bgGlow: 'from-sky-500/[0.06]',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Migration Success Notification */}
      {migrationStatus && (
        <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-5 py-3 rounded-2xl text-sm flex items-center gap-3 animate-fade-in">
          <Sparkles size={16} className="fill-emerald-400 shrink-0" />
          <span>{migrationStatus}</span>
        </div>
      )}

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-white/[0.06] p-8 md:p-10">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-amber-500/[0.07] via-rose-500/[0.05] to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-gradient-to-tr from-violet-500/[0.05] to-transparent rounded-full blur-3xl" />

        <div className="relative">
          <div className="flex items-center gap-2 text-amber-400 mb-3">
            <Sparkles size={16} className="fill-amber-400" />
            <span className="text-xs font-semibold tracking-wider uppercase">나만의 기록장</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            My
            <span className="bg-gradient-to-r from-amber-400 via-rose-400 to-violet-500 bg-clip-text text-transparent">
              Scene
            </span>
          </h1>
          <p className="text-gray-400 text-sm md:text-base max-w-md">
            야구 직관, 영화, 드라마 — 나의 모든 관람 기록을 한 곳에서 안전한 데이터베이스에 저장하고
            추억을 남겨보세요.
          </p>
        </div>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.href}
              href={cat.href}
              className={`group relative overflow-hidden bg-gradient-to-br ${cat.bgGlow} to-transparent border ${cat.borderColor} rounded-2xl p-5 hover:scale-[1.02] transition-all duration-300`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${cat.color} ${cat.shadow} shadow-lg`}>
                  <Icon size={20} className="text-white" />
                </div>
                <ArrowRight
                  size={16}
                  className="text-gray-600 group-hover:text-white group-hover:translate-x-1 transition-all"
                />
              </div>
              <h3 className="text-white font-semibold mb-1">{cat.label}</h3>
              <p className="text-gray-500 text-xs mb-3">{cat.desc}</p>
              {isLoading ? (
                <div className="w-12 h-6 bg-white/5 animate-pulse rounded-lg" />
              ) : (
                <p className="text-2xl font-bold text-white">
                  {cat.count}
                  <span className="text-gray-600 text-sm font-normal ml-1">
                    {cat.href === '/baseball' ? '경기' : '편'}
                  </span>
                </p>
              )}
            </Link>
          );
        })}
      </div>

      {/* Stats */}
      <Stats />
    </div>
  );
}
