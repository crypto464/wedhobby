'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Clapperboard, Trash2, Edit3, Search, Loader2 } from 'lucide-react';
import Modal from '@/components/Modal';
import StarRating from '@/components/StarRating';
import { MovieRecord, TMDBSearchResult } from '@/types';
import {
  getMovieRecords,
  addMovieRecord,
  deleteMovieRecord,
  updateMovieRecord,
} from '@/lib/storage';
import { searchMovies, getPosterUrl } from '@/lib/tmdb';
import { useAdmin } from '@/context/AdminContext';

export default function MoviesPage() {
  const { isAdmin } = useAdmin();
  const [records, setRecords] = useState<MovieRecord[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MovieRecord | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);

  const loadRecords = useCallback(async () => {
    setIsLoading(true);
    try {
      const allRecords = await getMovieRecords();
      setRecords(allRecords);
    } catch (error) {
      console.error('영화 기록을 로드하는 데 실패했습니다:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const years = [
    ...new Set(records.map((r) => new Date(r.watchDate).getFullYear())),
  ].sort((a, b) => b - a);

  const filteredRecords =
    selectedYear === 'all'
      ? records
      : records.filter(
          (r) => new Date(r.watchDate).getFullYear() === selectedYear
        );

  const handleDelete = async (id: string) => {
    if (confirm('이 기록을 삭제하시겠습니까?')) {
      try {
        await deleteMovieRecord(id);
        loadRecords();
      } catch (err: any) {
        console.error('영화 기록 삭제 실패:', err);
        alert(`영화 기록 삭제에 실패했습니다: ${err.message}`);
      }
    }
  };

  const handleEdit = (record: MovieRecord) => {
    setEditingRecord(record);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingRecord(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-violet-400 to-purple-600 shadow-lg shadow-purple-500/25">
              <Clapperboard size={22} className="text-white" />
            </div>
            영화 관람 기록
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            총 {records.length}편 · 평균 ★{' '}
            {records.length > 0
              ? (
                  records.reduce((sum, r) => sum + r.rating, 0) / records.length
                ).toFixed(1)
              : '0.0'}
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Plus size={16} />
            기록 추가
          </button>
        )}
      </div>

      {/* Year Filter */}
      {years.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedYear('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
              selectedYear === 'all'
                ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
            }`}
          >
            전체
          </button>
          {years.map((year) => (
            <button
              type="button"
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                selectedYear === year
                  ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                  : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
              }`}
            >
              {year}년
            </button>
          ))}
        </div>
      )}

      {/* Records Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-40">
          <Loader2 className="w-10 h-10 text-violet-550 animate-spin mb-4" />
          <p className="text-gray-400">영화 기록을 불러오는 중...</p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="text-center py-20">
          <Clapperboard size={48} className="mx-auto text-gray-700 mb-4" />
          <p className="text-gray-500 text-lg">아직 기록이 없습니다</p>
          <p className="text-gray-600 text-sm mt-1">
            첫 번째 영화 관람 기록을 추가해보세요!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredRecords.map((record) => (
            <MovieCard
              key={record.id}
              record={record}
              onDelete={handleDelete}
              onEdit={handleEdit}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingRecord ? '기록 수정' : '영화 관람 기록 추가'}
        accentColor="from-violet-400 to-purple-600"
      >
        <MovieForm
          editingRecord={editingRecord}
          onSave={() => {
            handleCloseModal();
            loadRecords();
          }}
        />
      </Modal>
    </div>
  );
}

// Movie Card
function MovieCard({
  record,
  onDelete,
  onEdit,
  isAdmin,
}: {
  record: MovieRecord;
  onDelete: (id: string) => void;
  onEdit: (record: MovieRecord) => void;
  isAdmin: boolean;
}) {
  return (
    <div className="group relative rounded-2xl overflow-hidden bg-white/[0.04] border border-white/[0.08] hover:border-white/[0.14] hover:bg-white/[0.06] transition-all duration-300 hover:scale-[1.02] shadow-lg shadow-black/15">
      {/* Poster */}
      <div className="aspect-[2/3] relative overflow-hidden bg-gray-900">
        {record.posterUrl ? (
          <img
            src={record.posterUrl}
            alt={record.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Clapperboard size={36} className="text-gray-700" />
          </div>
        )}

        {/* Overlay */}
        {(record.review || isAdmin) && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
            {record.review && (
              <p className="text-[11px] text-gray-300 italic mb-2.5 line-clamp-2 leading-relaxed">
                &ldquo;{record.review}&rdquo;
              </p>
            )}
            {isAdmin && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(record)}
                  className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <Edit3 size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(record.id)}
                  className="p-1.5 rounded-lg bg-white/10 text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-xs font-bold text-white truncate">{record.title}</h3>
        <div className="mt-1">
          <span className="inline-block px-1.5 py-0.5 bg-white/5 border border-white/[0.06] rounded text-[9px] text-gray-400 font-semibold uppercase tracking-wider">
            {new Date(record.watchDate).toLocaleDateString('ko-KR')}
          </span>
        </div>
        <div className="mt-2">
          <StarRating rating={record.rating} size={12} readonly />
        </div>
      </div>
    </div>
  );
}

// Movie Form
function MovieForm({
  editingRecord,
  onSave,
}: {
  editingRecord: MovieRecord | null;
  onSave: () => void;
}) {
  const [title, setTitle] = useState(editingRecord?.title || '');
  const [watchDate, setWatchDate] = useState(
    editingRecord?.watchDate || new Date().toISOString().split('T')[0]
  );
  const [review, setReview] = useState(editingRecord?.review || '');
  const [rating, setRating] = useState(editingRecord?.rating || 0);
  const [posterUrl, setPosterUrl] = useState(editingRecord?.posterUrl || '');
  const [tmdbId, setTmdbId] = useState(editingRecord?.tmdbId || 0);
  const [searchResults, setSearchResults] = useState<TMDBSearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleTitleChange = (value: string) => {
    setTitle(value);

    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    if (value.trim().length >= 2) {
      setIsSearching(true);
      searchTimeout.current = setTimeout(async () => {
        const results = await searchMovies(value);
        setSearchResults(results);
        setShowResults(true);
        setIsSearching(false);
      }, 500);
    } else {
      setSearchResults([]);
      setShowResults(false);
      setIsSearching(false);
    }
  };

  const selectMovie = (result: TMDBSearchResult) => {
    setTitle(result.title || '');
    setPosterUrl(result.poster_path ? getPosterUrl(result.poster_path) : '');
    setTmdbId(result.id);
    setShowResults(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const record: MovieRecord = {
      id: editingRecord?.id || crypto.randomUUID(),
      watchDate,
      title,
      review,
      posterUrl,
      rating,
      tmdbId: tmdbId || undefined,
      createdAt: editingRecord?.createdAt || new Date().toISOString(),
    };

    try {
      if (editingRecord) {
        await updateMovieRecord(record);
      } else {
        await addMovieRecord(record);
      }
      onSave();
    } catch (err: any) {
      console.error('영화 기록 저장 중 오류 발생:', err);
      alert(`저장에 실패했습니다: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all';
  const labelClass = 'block text-gray-400 text-xs font-medium mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title with search */}
      <div className="relative">
        <label className={labelClass}>영화 제목</label>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="영화 제목을 검색하세요"
            className={`${inputClass} pl-9`}
            required
          />
          {isSearching && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>

        {/* Search Results Dropdown */}
        {showResults && searchResults.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-gray-800 border border-white/10 rounded-xl overflow-hidden shadow-xl max-h-60 overflow-y-auto">
            {searchResults.map((result) => (
              <button
                key={result.id}
                type="button"
                onClick={() => selectMovie(result)}
                className="w-full flex items-center gap-3 px-3 py-2 hover:bg-white/5 transition-colors text-left"
              >
                {result.poster_path ? (
                  <img
                    src={getPosterUrl(result.poster_path, 'w185')}
                    alt=""
                    className="w-8 h-12 rounded object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-8 h-12 rounded bg-gray-700 flex items-center justify-center flex-shrink-0">
                    <Clapperboard size={14} className="text-gray-500" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm text-white truncate">{result.title}</p>
                  <p className="text-[11px] text-gray-500">
                    {result.release_date?.slice(0, 4) || ''}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Poster Preview */}
      {posterUrl && (
        <div className="flex justify-center">
          <img
            src={posterUrl}
            alt={title}
            className="w-24 h-36 rounded-xl object-cover border border-white/10 shadow-lg"
          />
        </div>
      )}

      {/* Watch Date */}
      <div>
        <label className={labelClass}>관람일</label>
        <input
          type="date"
          value={watchDate}
          onChange={(e) => setWatchDate(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      {/* Rating */}
      <div>
        <label className={labelClass}>재미 척도</label>
        <div className="flex items-center gap-3">
          <StarRating rating={rating} onRate={setRating} size={28} />
          <span className="text-amber-400 font-bold text-lg">{rating}.0</span>
        </div>
      </div>

      {/* Review */}
      <div>
        <label className={labelClass}>한줄평</label>
        <input
          type="text"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          placeholder="이 영화를 한 줄로 표현하면?"
          className={inputClass}
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-medium shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all hover:scale-[1.01] flex items-center justify-center gap-2"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {editingRecord ? '수정 완료' : '기록 저장'}
      </button>
    </form>
  );
}
