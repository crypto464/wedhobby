'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Trophy, Filter, Calendar, Trash2, Edit3, ImageIcon, Loader2 } from 'lucide-react';
import Modal from '@/components/Modal';
import { BaseballRecord, KBO_TEAMS } from '@/types';
import {
  getBaseballRecords,
  addBaseballRecord,
  deleteBaseballRecord,
  toggleBestGame,
  updateBaseballRecord,
} from '@/lib/storage';
import { useAdmin } from '@/context/AdminContext';

export default function BaseballPage() {
  const { isAdmin } = useAdmin();
  const [records, setRecords] = useState<BaseballRecord[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<BaseballRecord | null>(null);
  const [showBestOnly, setShowBestOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadRecords = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getBaseballRecords();
      setRecords(data);
    } catch (error) {
      console.error('야구 기록을 불러오는 중 오류 발생:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const filteredRecords = showBestOnly
    ? records.filter((r) => r.isBest)
    : records;

  const handleToggleBest = async (id: string, currentStatus: boolean) => {
    try {
      await toggleBestGame(id, currentStatus);
      loadRecords();
    } catch (err: any) {
      console.error('베스트 경기 토글 실패:', err);
      alert(`베스트 경기 설정 변경에 실패했습니다: ${err.message}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('이 기록을 삭제하시겠습니까?')) {
      try {
        await deleteBaseballRecord(id);
        loadRecords();
      } catch (err: any) {
        console.error('기록 삭제 실패:', err);
        alert(`기록 삭제에 실패했습니다: ${err.message}`);
      }
    }
  };

  const handleEdit = (record: BaseballRecord) => {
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
            <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 shadow-lg shadow-green-500/25">
              <Trophy size={22} className="text-white" />
            </div>
            야구 관람 기록
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            총 {records.length}경기 · 베스트 {records.filter((r) => r.isBest).length}경기
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowBestOnly(!showBestOnly)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              showBestOnly
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
            }`}
          >
            <Filter size={14} />
            베스트 경기
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Plus size={16} />
              기록 추가
            </button>
          )}
        </div>
      </div>

      {/* Records Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-40">
          <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
          <p className="text-gray-400">야구 관람 기록을 불러오는 중...</p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="text-center py-20">
          <Trophy size={48} className="mx-auto text-gray-700 mb-4" />
          <p className="text-gray-500 text-lg">
            {showBestOnly ? '베스트 경기가 없습니다' : '아직 기록이 없습니다'}
          </p>
          <p className="text-gray-600 text-sm mt-1">
            첫 번째 야구 관람 기록을 추가해보세요!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRecords.map((record) => (
            <BaseballCard
              key={record.id}
              record={record}
              onToggleBest={handleToggleBest}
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
        title={editingRecord ? '기록 수정' : '야구 관람 기록 추가'}
        accentColor="from-emerald-400 to-green-600"
      >
        <BaseballForm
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

// Baseball Card Component
function BaseballCard({
  record,
  onToggleBest,
  onDelete,
  onEdit,
  isAdmin,
}: {
  record: BaseballRecord;
  onToggleBest: (id: string, currentStatus: boolean) => void;
  onDelete: (id: string) => void;
  onEdit: (record: BaseballRecord) => void;
  isAdmin: boolean;
}) {
  const resultBorder =
    record.result === 'win'
      ? 'border-l-emerald-500'
      : record.result === 'lose'
      ? 'border-l-rose-500'
      : 'border-l-gray-500';

  const resultBadge =
    record.result === 'win'
      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
      : record.result === 'lose'
      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
      : 'bg-gray-500/10 text-gray-400 border border-gray-500/20';

  const resultText =
    record.result === 'win' ? '승리' : record.result === 'lose' ? '패배' : '무승부';

  return (
    <div className={`group relative bg-white/[0.04] border border-white/[0.08] border-l-4 ${resultBorder} rounded-2xl p-5 shadow-lg shadow-black/15 hover:bg-white/[0.06] hover:border-white/[0.14] transition-all duration-300 flex flex-col justify-between`}>
      <div>
        {/* Best badge */}
        {isAdmin ? (
          <button
            type="button"
            onClick={() => onToggleBest(record.id, record.isBest)}
            className={`absolute top-4 right-4 p-1.5 rounded-lg transition-all ${
              record.isBest
                ? 'bg-amber-500/20 text-amber-400'
                : 'bg-white/5 text-gray-600 hover:text-amber-400 hover:bg-amber-500/10 opacity-0 group-hover:opacity-100 cursor-pointer'
            }`}
            title="베스트 경기"
          >
            <Trophy size={16} className={record.isBest ? 'fill-amber-400' : ''} />
          </button>
        ) : record.isBest ? (
          <div
            className="absolute top-4 right-4 p-1.5 rounded-lg bg-amber-500/10 text-amber-400"
            title="베스트 경기"
          >
            <Trophy size={16} className="fill-amber-400" />
          </div>
        ) : null}

        {/* Date */}
        <div className="flex items-center gap-1.5 text-gray-400 text-[11px] font-semibold bg-white/5 border border-white/[0.06] px-2.5 py-1 rounded-lg w-fit mb-4">
          <Calendar size={12} className="text-amber-500/80" />
          {new Date(record.date).toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </div>

        {/* Scoreboard Layout */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 mb-4">
          {/* Home Team */}
          <div className="text-right">
            <p className={`text-sm font-bold truncate ${record.homeTeam === 'SSG 랜더스' ? 'text-red-400' : 'text-gray-200'}`}>
              {record.homeTeam}
            </p>
          </div>
          
          {/* Score Display */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-black/30 border border-white/[0.05] rounded-xl shadow-inner">
            <span className="text-base font-extrabold text-white min-w-[20px] text-center">{record.homeScore}</span>
            <span className="text-gray-600 text-[10px] font-medium uppercase tracking-wider">vs</span>
            <span className="text-base font-extrabold text-white min-w-[20px] text-center">{record.awayScore}</span>
          </div>
          
          {/* Away Team */}
          <div className="text-left">
            <p className={`text-sm font-bold truncate ${record.awayTeam === 'SSG 랜더스' ? 'text-red-400' : 'text-gray-200'}`}>
              {record.awayTeam}
            </p>
          </div>
        </div>

        {/* Result Badge */}
        <div className="flex justify-center mb-4">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${resultBadge}`}>
            {resultText}
          </span>
        </div>

        {/* MVP */}
        {record.mvp && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3 bg-amber-500/5 border border-amber-500/10 px-2.5 py-1 rounded-lg w-fit">
            <span className="text-amber-400 font-bold uppercase tracking-wider text-[9px]">MVP</span>
            <span className="text-gray-300 font-medium">{record.mvp}</span>
          </div>
        )}

        {/* Review */}
        {record.review && (
          <div className="relative bg-white/[0.02] border-l-2 border-amber-500/30 rounded-r-xl px-4 py-3 mb-4 shadow-inner">
            <p className="text-sm text-gray-300 leading-relaxed italic">
              &ldquo;{record.review}&rdquo;
            </p>
          </div>
        )}

        {/* Photos */}
        {record.photos && record.photos.length > 0 && (
          <div className="flex gap-2 mb-3 overflow-x-auto">
            {record.photos.map((photo, idx) => (
              <img
                key={idx}
                src={photo}
                alt={`경기 사진 ${idx + 1}`}
                className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-white/10"
              />
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      {isAdmin && (
        <div className="flex items-center gap-2 pt-2 border-t border-white/[0.06] opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => onEdit(record)}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-white transition-colors cursor-pointer"
          >
            <Edit3 size={12} />
            수정
          </button>
          <button
            type="button"
            onClick={() => onDelete(record.id)}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-rose-400 transition-colors cursor-pointer"
          >
            <Trash2 size={12} />
            삭제
          </button>
        </div>
      )}
    </div>
  );
}

// Baseball Form Component
function BaseballForm({
  editingRecord,
  onSave,
}: {
  editingRecord: BaseballRecord | null;
  onSave: () => void;
}) {
  const [date, setDate] = useState(editingRecord?.date || new Date().toISOString().split('T')[0]);
  const [homeTeam, setHomeTeam] = useState(editingRecord?.homeTeam || 'SSG 랜더스');
  const [awayTeam, setAwayTeam] = useState(editingRecord?.awayTeam || '');
  const [homeScore, setHomeScore] = useState(editingRecord?.homeScore?.toString() || '0');
  const [awayScore, setAwayScore] = useState(editingRecord?.awayScore?.toString() || '0');
  const [mvp, setMvp] = useState(editingRecord?.mvp || '');
  const [review, setReview] = useState(editingRecord?.review || '');
  const [photos, setPhotos] = useState<string[]>(editingRecord?.photos || []);
  const [isBest, setIsBest] = useState(editingRecord?.isBest || false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotos((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const determineResult = (): 'win' | 'lose' | 'draw' => {
    const h = parseInt(homeScore);
    const a = parseInt(awayScore);
    const isSSGHome = homeTeam === 'SSG 랜더스';
    const ssgScore = isSSGHome ? h : a;
    const opponentScore = isSSGHome ? a : h;

    if (ssgScore > opponentScore) return 'win';
    if (ssgScore < opponentScore) return 'lose';
    return 'draw';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const record: BaseballRecord = {
      id: editingRecord?.id || crypto.randomUUID(),
      date,
      homeTeam,
      awayTeam,
      homeScore: parseInt(homeScore) || 0,
      awayScore: parseInt(awayScore) || 0,
      result: determineResult(),
      mvp,
      review,
      photos,
      isBest,
      createdAt: editingRecord?.createdAt || new Date().toISOString(),
    };

    try {
      if (editingRecord) {
        await updateBaseballRecord(record);
      } else {
        await addBaseballRecord(record);
      }
      onSave();
    } catch (err: any) {
      console.error('야구 기록 저장 실패:', err);
      alert(`저장에 실패했습니다: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/25 transition-all';
  const labelClass = 'block text-gray-400 text-xs font-medium mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Date */}
      <div>
        <label className={labelClass}>관람 날짜</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      {/* Teams */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>홈팀</label>
          <select
            value={homeTeam}
            onChange={(e) => setHomeTeam(e.target.value)}
            className={inputClass}
          >
            {KBO_TEAMS.map((team) => (
              <option key={team} value={team} className="bg-gray-900">
                {team}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>원정팀</label>
          <select
            value={awayTeam}
            onChange={(e) => setAwayTeam(e.target.value)}
            className={inputClass}
            required
          >
            <option value="" className="bg-gray-900">선택</option>
            {KBO_TEAMS.filter((t) => t !== homeTeam).map((team) => (
              <option key={team} value={team} className="bg-gray-900">
                {team}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Score */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>홈팀 점수</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={homeScore}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, '');
              setHomeScore(val);
            }}
            placeholder="0"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>원정팀 점수</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={awayScore}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, '');
              setAwayScore(val);
            }}
            placeholder="0"
            className={inputClass}
          />
        </div>
      </div>

      {/* MVP */}
      <div>
        <label className={labelClass}>MVP</label>
        <input
          type="text"
          value={mvp}
          onChange={(e) => setMvp(e.target.value)}
          placeholder="오늘의 MVP 선수"
          className={inputClass}
        />
      </div>

      {/* Review */}
      <div>
        <label className={labelClass}>한줄평</label>
        <input
          type="text"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          placeholder="오늘 경기 한줄평을 남겨보세요"
          className={inputClass}
        />
      </div>

      {/* Photos */}
      <div>
        <label className={labelClass}>사진 첨부</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {photos.map((photo, idx) => (
            <div key={idx} className="relative group/photo">
              <img
                src={photo}
                alt=""
                className="w-16 h-16 rounded-lg object-cover border border-white/10"
              />
              <button
                type="button"
                onClick={() => removePhoto(idx)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-500 rounded-full flex items-center justify-center text-white text-xs opacity-0 group-hover/photo:opacity-100 transition-opacity"
              >
                ×
              </button>
            </div>
          ))}
          <label className="w-16 h-16 rounded-lg border-2 border-dashed border-white/10 flex items-center justify-center cursor-pointer hover:border-emerald-500/50 transition-colors">
            <ImageIcon size={20} className="text-gray-600" />
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Best Game */}
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={isBest}
          onChange={(e) => setIsBest(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-5 h-5 rounded-md border border-white/20 flex items-center justify-center peer-checked:bg-amber-500 peer-checked:border-amber-500 transition-all">
          {isBest && <Trophy size={12} className="text-white" />}
        </div>
        <span className="text-sm text-gray-300">⭐ 베스트 경기로 선택</span>
      </label>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-medium shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all hover:scale-[1.01] flex items-center justify-center gap-2"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {editingRecord ? '수정 완료' : '기록 저장'}
      </button>
    </form>
  );
}
