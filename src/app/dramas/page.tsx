'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Tv, Trash2, Edit3, Search, Eye, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import Modal from '@/components/Modal';
import { DramaRecord, TMDBSearchResult } from '@/types';
import {
  getDramaRecords,
  addDramaRecord,
  deleteDramaRecord,
  updateDramaRecord,
} from '@/lib/storage';
import { searchDramas, getPosterUrl, getTVDetails } from '@/lib/tmdb';
import { useAdmin } from '@/context/AdminContext';

const STATUS_CONFIG = {
  watching: { label: '시청중', icon: Eye, color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30' },
  completed: { label: '완주', icon: CheckCircle, color: 'text-sky-400', bg: 'bg-sky-500/15 border-sky-500/30' },
  dropped: { label: '중도포기', icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-500/15 border-rose-500/30' },
} as const;

export default function DramasPage() {
  const { isAdmin } = useAdmin();
  const [records, setRecords] = useState<DramaRecord[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<DramaRecord | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'watching' | 'completed' | 'dropped'>('all');
  const [isLoading, setIsLoading] = useState(true);

  const loadRecords = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getDramaRecords();
      setRecords(data);
    } catch (error) {
      console.error('드라마 기록 로드 중 오류 발생:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const filteredRecords =
    statusFilter === 'all'
      ? records
      : records.filter((r) => r.status === statusFilter);

  const handleDelete = async (id: string) => {
    if (confirm('이 기록을 삭제하시겠습니까?')) {
      try {
        await deleteDramaRecord(id);
        loadRecords();
      } catch (err: any) {
        console.error('드라마 기록 삭제 실패:', err);
        alert(`드라마 기록 삭제에 실패했습니다: ${err.message}`);
      }
    }
  };

  const handleEdit = (record: DramaRecord) => {
    setEditingRecord(record);
    setShowModal(true);
  };

  const handleUpdateProgress = async (id: string, watchedEpisodes: number) => {
    const record = records.find((r) => r.id === id);
    if (record) {
      const updated = { ...record, watchedEpisodes };
      if (watchedEpisodes >= record.totalEpisodes) {
        updated.status = 'completed';
      }
      await updateDramaRecord(updated);
      loadRecords();
    }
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
            <div className="p-2 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-blue-500/25">
              <Tv size={22} className="text-white" />
            </div>
            드라마 기록
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            총 {records.length}편 · 시청중 {records.filter((r) => r.status === 'watching').length}편
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Plus size={16} />
            기록 추가
          </button>
        )}
      </div>

      {/* Status Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {(['all', 'watching', 'completed', 'dropped'] as const).map((status) => {
          const label =
            status === 'all'
              ? '전체'
              : STATUS_CONFIG[status].label;
          const count =
            status === 'all'
              ? records.length
              : records.filter((r) => r.status === status).length;

          return (
            <button
              type="button"
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                  : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
              }`}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {/* Records Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-40">
          <Loader2 className="w-10 h-10 text-sky-500 animate-spin mb-4" />
          <p className="text-gray-400">드라마 기록을 불러오는 중...</p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="text-center py-20">
          <Tv size={48} className="mx-auto text-gray-700 mb-4" />
          <p className="text-gray-500 text-lg">아직 기록이 없습니다</p>
          <p className="text-gray-600 text-sm mt-1">
            시청 중인 드라마를 추가해보세요!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRecords.map((record) => (
            <DramaCard
              key={record.id}
              record={record}
              onDelete={handleDelete}
              onEdit={handleEdit}
              onUpdateProgress={handleUpdateProgress}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingRecord ? '기록 수정' : '드라마 기록 추가'}
        accentColor="from-sky-400 to-blue-600"
      >
        <DramaForm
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

// Drama Card
function DramaCard({
  record,
  onDelete,
  onEdit,
  onUpdateProgress,
  isAdmin,
}: {
  record: DramaRecord;
  onDelete: (id: string) => void;
  onEdit: (record: DramaRecord) => void;
  onUpdateProgress: (id: string, watchedEpisodes: number) => Promise<void>;
  isAdmin: boolean;
}) {
  const statusConfig = STATUS_CONFIG[record.status];
  const StatusIcon = statusConfig.icon;
  const progress = record.totalEpisodes > 0
    ? (record.watchedEpisodes / record.totalEpisodes) * 100
    : 0;

  const statusBorder =
    record.status === 'watching'
      ? 'border-l-emerald-500'
      : record.status === 'completed'
      ? 'border-l-sky-500'
      : 'border-l-rose-500';

  return (
    <div className={`group relative bg-white/[0.04] border border-white/[0.08] border-l-4 ${statusBorder} rounded-2xl overflow-hidden shadow-lg shadow-black/15 hover:bg-white/[0.06] hover:border-white/[0.14] transition-all duration-300`}>
      <div className="flex">
        {/* Poster */}
        <div className="w-[120px] flex-shrink-0 relative">
          {record.posterUrl ? (
            <img
              src={record.posterUrl}
              alt={record.title}
              className="w-full h-full object-cover min-h-[170px]"
            />
          ) : (
            <div className="w-full h-full min-h-[170px] bg-gray-800 flex items-center justify-center">
              <Tv size={32} className="text-gray-700" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
          <div>
            {/* Status Badge */}
            <div className="flex items-center justify-between mb-2">
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-semibold border ${statusConfig.bg} ${statusConfig.color}`}>
                <StatusIcon size={10} />
                {statusConfig.label}
              </span>

              {/* Actions */}
              {isAdmin && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => onEdit(record)}
                    className="p-1 rounded-md text-gray-500 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <Edit3 size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(record.id)}
                    className="p-1 rounded-md text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              )}
            </div>

            {/* Title */}
            <h3 className="text-sm font-bold text-white truncate mb-1.5">
              {record.title}
            </h3>

            {/* Review */}
            {record.review && (
              <p className="text-[11px] text-gray-400 italic line-clamp-2 mb-3 leading-relaxed">
                &ldquo;{record.review}&rdquo;
              </p>
            )}
          </div>

          {/* Episode Progress */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-gray-500 font-medium">진행도</span>
              <span className="text-[11px] font-bold text-white">
                {record.watchedEpisodes}/{record.totalEpisodes}화
              </span>
            </div>

            {/* Progress Bar */}
            <div className="relative h-1.5 bg-white/5 rounded-full overflow-hidden mb-2">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Slider */}
            {isAdmin && (
              <input
                type="range"
                min={0}
                max={record.totalEpisodes}
                value={record.watchedEpisodes}
                onChange={(e) =>
                  onUpdateProgress(record.id, parseInt(e.target.value))
                }
                className="w-full h-1 appearance-none bg-transparent cursor-pointer slider-thumb"
                style={{
                  background: 'transparent',
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Drama Form
function DramaForm({
  editingRecord,
  onSave,
}: {
  editingRecord: DramaRecord | null;
  onSave: () => void;
}) {
  const [title, setTitle] = useState(editingRecord?.title || '');
  const [totalEpisodes, setTotalEpisodes] = useState(
    editingRecord?.totalEpisodes?.toString() || '16'
  );
  const [watchedEpisodes, setWatchedEpisodes] = useState(
    editingRecord?.watchedEpisodes?.toString() || '0'
  );
  const [review, setReview] = useState(editingRecord?.review || '');
  const [posterUrl, setPosterUrl] = useState(editingRecord?.posterUrl || '');
  const [status, setStatus] = useState<'watching' | 'completed' | 'dropped'>(
    editingRecord?.status || 'watching'
  );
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
        const results = await searchDramas(value);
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

  const selectDrama = async (result: TMDBSearchResult) => {
    setTitle(result.name || '');
    setPosterUrl(result.poster_path ? getPosterUrl(result.poster_path) : '');
    setTmdbId(result.id);
    setShowResults(false);

    const details = await getTVDetails(result.id);
    if (details) {
      setTotalEpisodes(details.totalEpisodes.toString());
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const record: DramaRecord = {
      id: editingRecord?.id || crypto.randomUUID(),
      title,
      totalEpisodes: parseInt(totalEpisodes) || 16,
      watchedEpisodes: parseInt(watchedEpisodes) || 0,
      review,
      posterUrl,
      status,
      tmdbId: tmdbId || undefined,
      createdAt: editingRecord?.createdAt || new Date().toISOString(),
    };

    try {
      if (editingRecord) {
        await updateDramaRecord(record);
      } else {
        await addDramaRecord(record);
      }
      onSave();
    } catch (err: any) {
      console.error('드라마 기록 저장 실패:', err);
      alert(`저장에 실패했습니다: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/25 transition-all';
  const labelClass = 'block text-gray-400 text-xs font-medium mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title with search */}
      <div className="relative">
        <label className={labelClass}>드라마 제목</label>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="드라마 제목을 검색하세요"
            className={`${inputClass} pl-9`}
            required
          />
          {isSearching && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>

        {/* Search Results */}
        {showResults && searchResults.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-gray-800 border border-white/10 rounded-xl overflow-hidden shadow-xl max-h-60 overflow-y-auto">
            {searchResults.map((result) => (
              <button
                key={result.id}
                type="button"
                onClick={() => selectDrama(result)}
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
                    <Tv size={14} className="text-gray-500" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm text-white truncate">{result.name}</p>
                  <p className="text-[11px] text-gray-500">
                    {result.first_air_date?.slice(0, 4) || ''}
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

      {/* Episodes */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>총 회차</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={totalEpisodes}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, '');
              setTotalEpisodes(val);
            }}
            placeholder="16"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>시청 회차</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={watchedEpisodes}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, '');
              setWatchedEpisodes(val);
            }}
            placeholder="0"
            className={inputClass}
          />
        </div>
      </div>

      {/* Episode Slider */}
      <div>
        <label className={labelClass}>
          진행도: {watchedEpisodes}/{totalEpisodes}화
        </label>
        <input
          type="range"
          min={0}
          max={parseInt(totalEpisodes) || 16}
          value={parseInt(watchedEpisodes) || 0}
          onChange={(e) => setWatchedEpisodes(e.target.value)}
          className="w-full accent-sky-500"
        />
      </div>

      {/* Status */}
      <div>
        <label className={labelClass}>시청 상태</label>
        <div className="flex gap-2">
          {(['watching', 'completed', 'dropped'] as const).map((s) => {
            const config = STATUS_CONFIG[s];
            const Icon = config.icon;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                  status === s
                    ? `${config.bg} ${config.color}`
                    : 'bg-white/5 border-white/10 text-gray-500 hover:bg-white/10'
                }`}
              >
                <Icon size={12} />
                {config.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Review */}
      <div>
        <label className={labelClass}>한줄평</label>
        <input
          type="text"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          placeholder="이 드라마를 한 줄로 표현하면?"
          className={inputClass}
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-medium shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all hover:scale-[1.01] flex items-center justify-center gap-2"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {editingRecord ? '수정 완료' : '기록 저장'}
      </button>
    </form>
  );
}
