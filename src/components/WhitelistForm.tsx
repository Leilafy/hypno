'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from '@/navigation';
import { CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

interface EventOption {
  id: string;
  title: string;
}

interface WhitelistFormProps {
  eventId?: string;
  events?: EventOption[];
}

export default function WhitelistForm({ eventId, events = [] }: WhitelistFormProps) {
  const t = useTranslations('Whitelist');
  const locale = useLocale();
  const router = useRouter();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    instagram: '',
    guestCount: 0,
    note: '',
    selectedEventId: eventId || ''
  });

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [successData, setSuccessData] = useState<{ code: string; id: string } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'guestCount' ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const targetEventId = eventId || formData.selectedEventId;
    if (!targetEventId) {
      setStatus('error');
      setErrorMessage('Lütfen bir etkinlik seçin / Please select an event');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      const res = await fetch('/api/public/whitelist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          instagram: formData.instagram.replace('@', ''),
          guestCount: formData.guestCount,
          note: formData.note,
          locale: locale,
          eventId: targetEventId
        })
      });

      const data = await res.json();

      if (res.ok) {
        setStatus('success');
        setSuccessData({ code: data.code, id: data.id });
      } else {
        setStatus('error');
        if (data.error === 'duplicate') {
          setErrorMessage(t('doubleError'));
        } else {
          setErrorMessage(data.error || t('generalError'));
        }
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrorMessage(t('generalError'));
    }
  };

  if (status === 'success' && successData) {
    return (
      <div className="glass-card rounded-3xl p-8 max-w-xl mx-auto text-center border border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.1)]">
        <CheckCircle2 className="mx-auto text-green-500 mb-6 scale-125" size={48} />
        
        <h3 className="font-display text-2xl md:text-3xl font-black text-white uppercase tracking-wider mb-4">
          {t('successTitle')}
        </h3>
        
        <p className="font-sans text-sm text-gray-400 leading-relaxed mb-8">
          {t('successMessage')}
        </p>

        <div className="bg-black/50 border border-white/5 rounded-2xl p-6 mb-8 max-w-sm mx-auto">
          <span className="text-xs text-gray-500 uppercase tracking-widest block mb-2">
            {t('yourCode')}
          </span>
          <span className="font-mono text-2xl font-bold text-[#FF1E1E] tracking-wider block">
            {successData.code}
          </span>
          <span className="text-[10px] text-gray-500 block mt-2">
            {t('statusCheckInfo')}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => router.push('/whitelist/status')}
            className="px-6 py-3 border border-white/10 hover:border-[#FF1E1E] text-white text-xs font-bold uppercase tracking-wider rounded-full transition-all duration-300 flex items-center justify-center space-x-2"
          >
            <span>{t('checkStatusButton')}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 md:p-8 max-w-xl mx-auto border border-white/5 relative z-10">
      
      {!eventId && (
        <div className="mb-6">
          <label htmlFor="selectedEventId" className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">
            {t('selectEvent')} <span className="text-[#FF1E1E]">*</span>
          </label>
          <select
            id="selectedEventId"
            name="selectedEventId"
            required
            value={formData.selectedEventId}
            onChange={handleChange}
            disabled={status === 'loading'}
            className="w-full bg-black/80 border border-white/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white"
          >
            <option value="">-- {t('selectEvent')} --</option>
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
        <div>
          <label htmlFor="firstName" className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">
            {t('firstName')} <span className="text-[#FF1E1E]">*</span>
          </label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            required
            value={formData.firstName}
            onChange={handleChange}
            disabled={status === 'loading'}
            className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white"
          />
        </div>

        <div>
          <label htmlFor="lastName" className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">
            {t('lastName')} <span className="text-[#FF1E1E]">*</span>
          </label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            required
            value={formData.lastName}
            onChange={handleChange}
            disabled={status === 'loading'}
            className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
        <div>
          <label htmlFor="email" className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">
            {t('email')} <span className="text-[#FF1E1E]">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            disabled={status === 'loading'}
            className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">
            {t('phone')} <span className="text-[#FF1E1E]">*</span>
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            required
            placeholder="+90 5..."
            value={formData.phone}
            onChange={handleChange}
            disabled={status === 'loading'}
            className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
        <div>
          <label htmlFor="instagram" className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">
            {t('instagram')} <span className="text-[#FF1E1E]">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-3 text-gray-500 text-sm">@</span>
            <input
              type="text"
              id="instagram"
              name="instagram"
              required
              placeholder="username"
              value={formData.instagram}
              onChange={handleChange}
              disabled={status === 'loading'}
              className="w-full bg-black/60 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white"
            />
          </div>
        </div>

        <div>
          <label htmlFor="guestCount" className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">
            {t('guestCount')}
          </label>
          <select
            id="guestCount"
            name="guestCount"
            value={formData.guestCount}
            onChange={handleChange}
            disabled={status === 'loading'}
            className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white"
          >
            {[0, 1, 2, 3, 4, 5].map((num) => (
              <option key={num} value={num}>
                {num === 0 ? 'Davetli Yok (No extra guests)' : `+${num} Kişi (Guests)`}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-6">
        <label htmlFor="note" className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">
          {t('note')}
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          value={formData.note}
          onChange={handleChange}
          disabled={status === 'loading'}
          className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white resize-none"
        />
      </div>

      {errorMessage && (
        <div className="mb-6 bg-red-950/20 border border-red-500/30 rounded-xl p-4 flex items-center space-x-3 text-[#FF1E1E] text-xs">
          <AlertTriangle size={18} className="flex-shrink-0" />
          <span className="font-semibold">{errorMessage}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full bg-[#FF1E1E] hover:bg-red-700 text-white font-bold text-xs tracking-widest uppercase py-4 rounded-full shadow-[0_0_15px_rgba(255,30,30,0.3)] hover:shadow-[0_0_25px_rgba(255,30,30,0.6)] transition-all duration-300 disabled:opacity-50 cursor-pointer"
      >
        {status === 'loading' ? t('submitting') : t('submit')}
      </button>
    </form>
  );
}
