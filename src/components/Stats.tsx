'use client';

import { useState, useEffect } from 'react';
import { getYearlyStats, getAvailableYears } from '@/lib/storage';
import { YearlyStats } from '@/types';
import {
  Trophy,
  Clapperboard,
  Tv,
  Star,
  Award,
  Eye,
  CheckCircle,
  XCircle,
  BarChart3,
  Loader2,
} from 'lucide-react';

export default function Stats() {
  const [years, setYears] = useState<number[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [stats, setStats] = useState<YearlyStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadYears() {
      const availableYears = await getAvailableYears();
      if (availableYears.length > 0) {
        setYears(availableYears);
        setSelectedYear(availableYears[0]);
      } else {
        setYears([new Date().getFullYear()]);
      }
    }
    loadYears();
  }, []);

  useEffect(() => {
    async function loadStats() {
      setIsLoading(true);
      try {
        const data = await getYearlyStats(selectedYear);
        setStats(data);
      } catch (error) {
        console.error('통계 로딩 실패:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadStats();
  }, [selectedYear]);

  if (isLoading) {
    return (
      <div className="mt-12 flex flex-col items-center justify-center py-20 bg-white/[0.02] rounded-2xl border border-white/[0.06]">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin mb-2" />
        <p className="text-gray-500 text-sm">통계 불러오는 중...</p>
      </div>
    );
  }

  if (!stats) return null;

  const hasAnyData =
    stats.baseball.total > 0 || stats.movies.total > 0 || stats.dramas.total > 0;

  return (
    <section className="mt-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-500/25">
            <BarChart3 size={20} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">연도별 통계</h2>
            <p className="text-gray-500 text-xs">나의 관람 기록 한눈에 보기</p>
          </div>
        </div>

        {/* Year Selector */}
        <div className="flex items-center gap-1.5">
          {years.map((year) => (
            <button
              type="button"
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedYear === year
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'bg-white/5 text-gray-500 border border-white/10 hover:bg-white/10'
              }`}
            >
              {year}
            </button>
          ))}
        </div>
      </div>

      {!hasAnyData ? (
        <div className="text-center py-10 bg-white/[0.02] rounded-2xl border border-white/[0.06]">
          <BarChart3 size={40} className="mx-auto text-gray-700 mb-3" />
          <p className="text-gray-500">
            {selectedYear}년 기록이 아직 없습니다
          </p>
          <p className="text-gray-600 text-sm mt-1">
            기록을 추가하면 여기에 통계가 나타납니다
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Baseball Stats */}
          <div className="bg-gradient-to-br from-emerald-500/[0.08] to-green-600/[0.03] border border-emerald-500/[0.12] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Trophy size={18} className="text-emerald-400" />
              <h3 className="text-sm font-semibold text-emerald-400">야구 관람</h3>
            </div>
            <div className="space-y-3">
              <StatItem label="총 관람 경기" value={`${stats.baseball.total}경기`} />
              <StatItem label="베스트 경기" value={`${stats.baseball.bestGames}경기`} icon={<Award size={12} className="text-amber-400" />} />
              <div className="flex items-center gap-3 pt-2 border-t border-white/[0.06]">
                <span className="text-emerald-400 text-xs font-medium">
                  {stats.baseball.wins}승
                </span>
                <span className="text-rose-400 text-xs font-medium">
                  {stats.baseball.losses}패
                </span>
                <span className="text-gray-400 text-xs font-medium">
                  {stats.baseball.draws}무
                </span>
              </div>
            </div>
          </div>

          {/* Movie Stats */}
          <div className="bg-gradient-to-br from-violet-500/[0.08] to-purple-600/[0.03] border border-violet-500/[0.12] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Clapperboard size={18} className="text-violet-400" />
              <h3 className="text-sm font-semibold text-violet-400">영화 관람</h3>
            </div>
            <div className="space-y-3">
              <StatItem label="총 관람 편수" value={`${stats.movies.total}편`} />
              <StatItem
                label="평균 평점"
                value={`★ ${stats.movies.avgRating}`}
                icon={<Star size={12} className="text-amber-400 fill-amber-400" />}
              />
              {stats.movies.topMovie && (
                <div className="pt-2 border-t border-white/[0.06]">
                  <p className="text-[11px] text-gray-500">최고 평점 영화</p>
                  <p className="text-xs text-white font-medium truncate mt-0.5">
                    {stats.movies.topMovie} (★{stats.movies.topRating})
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Drama Stats */}
          <div className="bg-gradient-to-br from-sky-500/[0.08] to-blue-600/[0.03] border border-sky-500/[0.12] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Tv size={18} className="text-sky-400" />
              <h3 className="text-sm font-semibold text-sky-400">드라마 시청</h3>
            </div>
            <div className="space-y-3">
              <StatItem label="총 시청 편수" value={`${stats.dramas.total}편`} />
              <div className="flex items-center gap-3 pt-2 border-t border-white/[0.06]">
                <span className="text-emerald-400 text-xs font-medium flex items-center gap-1">
                  <Eye size={10} />
                  시청중 {stats.dramas.watching}
                </span>
                <span className="text-sky-400 text-xs font-medium flex items-center gap-1">
                  <CheckCircle size={10} />
                  완주 {stats.dramas.completed}
                </span>
                <span className="text-rose-400 text-xs font-medium flex items-center gap-1">
                  <XCircle size={10} />
                  포기 {stats.dramas.dropped}
                </span>
              </div>
              {stats.dramas.total > 0 && (
                <div className="pt-2 border-t border-white/[0.06]">
                  <p className="text-[11px] text-gray-500">완주율</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500"
                        style={{
                          width: `${(stats.dramas.completed / stats.dramas.total) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs text-white font-medium">
                      {Math.round((stats.dramas.completed / stats.dramas.total) * 100)}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function StatItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-gray-400">{label}</span>
      <span className="text-sm font-semibold text-white flex items-center gap-1">
        {icon}
        {value}
      </span>
    </div>
  );
}
