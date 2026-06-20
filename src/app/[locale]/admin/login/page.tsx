'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/tr/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await signIn('credentials', {
        email,
        password,
        redirect: false
      });

      if (res?.error) {
        setError('Geçersiz e-posta veya şifre / Invalid credentials.');
        setLoading(false);
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      setError('Sistem hatası / System error.');
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-3xl p-8 border border-white/5 shadow-2xl relative z-10 w-full">
      <div className="text-center mb-8">
        <span className="text-xs uppercase tracking-[0.3em] text-[#FF1E1E] font-bold">STAFF LOG IN</span>
        <h2 className="font-display text-2xl font-black text-white uppercase tracking-wider mt-2">
          HYPNO EVENT
        </h2>
        <div className="h-[2px] w-12 bg-[#FF1E1E] mx-auto mt-3" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">
            E-posta (Email)
          </label>
          <input
            type="email"
            id="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">
            Şifre (Password)
          </label>
          <input
            type="password"
            id="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white"
          />
        </div>

        {error && (
          <div className="bg-red-950/20 border border-red-500/30 rounded-xl p-4 flex items-center space-x-3 text-[#FF1E1E] text-xs">
            <AlertCircle size={18} className="flex-shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#FF1E1E] hover:bg-red-700 text-white font-bold text-xs tracking-widest uppercase py-4 rounded-full shadow-[0_0_15px_rgba(255,30,30,0.3)] transition-all duration-300 disabled:opacity-50 cursor-pointer"
        >
          {loading ? 'Giriş Yapılıyor (Logging in)...' : 'Giriş Yap (Log In)'}
        </button>
      </form>
    </div>
  );
}
