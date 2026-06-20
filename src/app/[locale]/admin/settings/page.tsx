'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Settings, Lock, Mail, CheckCircle, AlertTriangle } from 'lucide-react';

export default function AdminSettingsPage() {
  const { data: session, update } = useSession();

  // Profile Form States
  const [email, setEmail] = useState(session?.user?.email || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Password Form States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileSuccess(false);
    setProfileError('');

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-profile',
          email
        })
      });

      const data = await res.json();
      if (res.ok) {
        setProfileSuccess(true);
        // Force refresh session data
        await update();
      } else {
        if (data.error === 'email-taken') {
          setProfileError('Bu e-posta adresi başka bir yönetici tarafından kullanılıyor.');
        } else {
          setProfileError(data.error || 'Profil güncellenemedi.');
        }
      }
    } catch (err) {
      setProfileError('Bağlantı hatası.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordSuccess(false);
    setPasswordError('');

    if (newPassword !== confirmPassword) {
      setPasswordError('Yeni şifreler eşleşmiyor.');
      setPasswordLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'change-password',
          currentPassword,
          newPassword
        })
      });

      const data = await res.json();
      if (res.ok) {
        setPasswordSuccess(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        if (data.error === 'invalid-current') {
          setPasswordError('Mevcut şifre hatalı.');
        } else {
          setPasswordError(data.error || 'Şifre güncellenemedi.');
        }
      }
    } catch (err) {
      setPasswordError('Bağlantı hatası.');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-black text-white uppercase tracking-wider">
          SİSTEM AYARLARI
        </h1>
        <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-semibold">
          Yönetici şifrenizi değiştirin ve profilinizi düzenleyin.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Profile Card */}
        <form onSubmit={handleUpdateProfile} className="glass-card rounded-3xl p-6 border border-white/5 space-y-6">
          <h3 className="text-xs uppercase tracking-widest text-[#FF1E1E] font-bold border-b border-white/5 pb-3 flex items-center space-x-2">
            <Mail size={14} />
            <span>Yönetici Profili</span>
          </h3>

          <div>
            <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">
              Giriş E-posta Adresi *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={profileLoading}
              className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
            />
          </div>

          {profileSuccess && (
            <div className="bg-green-950/20 border border-green-500/20 rounded-xl p-4 flex items-center space-x-3 text-green-500 text-xs font-semibold">
              <CheckCircle size={16} />
              <span>Profil başarıyla güncellendi.</span>
            </div>
          )}

          {profileError && (
            <div className="bg-red-950/20 border border-red-500/30 rounded-xl p-4 flex items-center space-x-3 text-[#FF1E1E] text-xs font-semibold">
              <AlertTriangle size={16} />
              <span>{profileError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={profileLoading}
            className="bg-[#FF1E1E] hover:bg-red-700 border border-transparent hover:border-white/10 text-white font-bold text-xs tracking-widest uppercase px-5 py-3 rounded-xl transition-all duration-300 shadow-md w-full disabled:opacity-50 cursor-pointer"
          >
            {profileLoading ? 'Güncelleniyor...' : 'Profili Güncelle'}
          </button>
        </form>

        {/* Change Password Card */}
        <form onSubmit={handleChangePassword} className="glass-card rounded-3xl p-6 border border-white/5 space-y-6">
          <h3 className="text-xs uppercase tracking-widest text-[#FF1E1E] font-bold border-b border-white/5 pb-3 flex items-center space-x-2">
            <Lock size={14} />
            <span>Şifre Değiştir</span>
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">
                Mevcut Şifre *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={passwordLoading}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">
                Yeni Şifre *
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={passwordLoading}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">
                Yeni Şifre Tekrar *
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={passwordLoading}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
            </div>
          </div>

          {passwordSuccess && (
            <div className="bg-green-950/20 border border-green-500/20 rounded-xl p-4 flex items-center space-x-3 text-green-500 text-xs font-semibold">
              <CheckCircle size={16} />
              <span>Şifre başarıyla değiştirildi.</span>
            </div>
          )}

          {passwordError && (
            <div className="bg-red-950/20 border border-red-500/30 rounded-xl p-4 flex items-center space-x-3 text-[#FF1E1E] text-xs font-semibold">
              <AlertTriangle size={16} />
              <span>{passwordError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={passwordLoading}
            className="bg-[#FF1E1E] hover:bg-red-700 border border-transparent hover:border-white/10 text-white font-bold text-xs tracking-widest uppercase px-5 py-3 rounded-xl transition-all duration-300 shadow-md w-full disabled:opacity-50 cursor-pointer"
          >
            {passwordLoading ? 'Güncelleniyor...' : 'Şifreyi Değiştir'}
          </button>
        </form>

      </div>
    </div>
  );
}
