'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Clapperboard, Tv, Trophy, X, Menu, Lock, Unlock, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import Modal from '@/components/Modal';

const navItems = [
  { href: '/', label: '홈', icon: Home, color: 'from-amber-400 to-orange-500' },
  { href: '/baseball', label: '야구', icon: Trophy, color: 'from-emerald-400 to-green-600' },
  { href: '/movies', label: '영화', icon: Clapperboard, color: 'from-violet-400 to-purple-600' },
  { href: '/dramas', label: '드라마', icon: Tv, color: 'from-sky-400 to-blue-600' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { isAdmin, login, logout } = useAdmin();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const success = await login(password);
      if (success) {
        setPassword('');
        setShowLoginModal(false);
      } else {
        setErrorMsg('비밀번호가 틀렸습니다.');
      }
    } catch (err) {
      setErrorMsg('오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setShowLoginModal(false);
    setPassword('');
    setErrorMsg('');
  };

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 md:hidden bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-2.5 text-white hover:bg-white/20 transition-all"
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full z-40 w-[240px] bg-gradient-to-b from-gray-900/95 to-gray-950/95 backdrop-blur-2xl border-r border-white/[0.08] flex flex-col transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
      >
        {/* Logo */}
        <div className="px-6 py-8">
          <Link href="/" className="flex items-center gap-3 group" onClick={() => setIsOpen(false)}>
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-rose-500 to-violet-600 flex items-center justify-center shadow-lg shadow-rose-500/25 group-hover:shadow-rose-500/40 transition-shadow">
                <span className="text-white font-bold text-lg">M</span>
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-gray-900 animate-pulse" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg tracking-tight">MyScene</h1>
              <p className="text-gray-500 text-[10px] tracking-[0.2em] uppercase">마이씬</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1">
          <p className="px-3 mb-3 text-[10px] font-semibold tracking-[0.15em] uppercase text-gray-600">
            기록장
          </p>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative
                  ${
                    isActive
                      ? 'text-white bg-white/[0.08]'
                      : 'text-gray-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
              >
                {isActive && (
                  <div
                    className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-gradient-to-b ${item.color}`}
                  />
                )}
                <div
                  className={`p-1.5 rounded-lg transition-all duration-200 ${
                    isActive
                      ? `bg-gradient-to-br ${item.color} shadow-lg`
                      : 'bg-white/[0.05] group-hover:bg-white/[0.1]'
                  }`}
                >
                  <Icon size={16} className={isActive ? 'text-white' : ''} />
                </div>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-6 py-5 border-t border-white/[0.06] space-y-4">
          <div className="flex items-center gap-2 text-gray-500">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] text-gray-400">SSG 랜더스 팬</span>
          </div>
          
          <div className="pt-3 border-t border-white/[0.04]">
            {isAdmin ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium">
                  <Unlock size={12} />
                  <span>관리자 모드 활성</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 text-xs text-gray-500 hover:text-white transition-colors w-full text-left cursor-pointer"
                >
                  <LogOut size={12} />
                  <span>로그아웃</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="flex items-center gap-2 text-xs text-gray-500 hover:text-white transition-colors w-full text-left cursor-pointer"
              >
                <Lock size={12} />
                <span>관리자 로그인</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Admin Login Modal */}
      <Modal
        isOpen={showLoginModal}
        onClose={handleCloseModal}
        title="관리자 로그인"
        accentColor="from-amber-400 to-orange-500"
      >
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 font-medium mb-1.5">
              비밀번호
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="관리자 비밀번호 입력"
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all"
              required
              autoFocus
            />
            {errorMsg && (
              <p className="text-xs text-rose-400 mt-1.5">{errorMsg}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-lg shadow-orange-500/20 hover:shadow-orange-500/35 transition-all hover:scale-[1.01] cursor-pointer"
          >
            {isSubmitting ? '확인 중...' : '로그인'}
          </button>
        </form>
      </Modal>
    </>
  );
}
