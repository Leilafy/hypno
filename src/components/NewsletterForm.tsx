'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

export default function NewsletterForm() {
  const t = useTranslations('Newsletter');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    setMessage('');

    try {
      const res = await fetch('/api/public/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      if (res.ok) {
        setStatus('success');
        setEmail('');
        setMessage(t('success'));
      } else {
        setStatus('error');
        setMessage(t('error'));
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage(t('error'));
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('placeholder')}
          required
          disabled={status === 'loading'}
          className="flex-grow bg-black/40 border border-white/10 rounded-full px-6 py-3.5 text-sm focus:outline-none focus:border-[#FF1E1E] focus:ring-1 focus:ring-[#FF1E1E] transition-all duration-300 backdrop-blur-sm text-white placeholder-gray-500"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="bg-[#FF1E1E] hover:bg-red-700 text-white font-bold text-xs tracking-widest uppercase px-8 py-3.5 rounded-full shadow-[0_0_15px_rgba(255,30,30,0.3)] hover:shadow-[0_0_25px_rgba(255,30,30,0.6)] transition-all duration-300 disabled:opacity-50"
        >
          {t('button')}
        </button>
      </form>

      {message && (
        <p
          className={`mt-4 text-xs font-semibold tracking-wide text-center uppercase ${
            status === 'success' ? 'text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.2)]' : 'text-[#FF1E1E]'
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
