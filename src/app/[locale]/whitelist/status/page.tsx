'use client';

import { useState, use } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Search, Calendar, MapPin, CheckCircle, AlertCircle, XCircle } from 'lucide-react';

interface EventDetails {
  titleTr: string;
  titleEn?: string;
  titleRu?: string;
  date: string;
  venueTr: string;
  venueEn?: string;
  venueRu?: string;
  city: string;
}

interface ApplicationData {
  firstName: string;
  lastName: string;
  email: string;
  code: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  guestCount: number;
  checkedIn: boolean;
  checkedInAt: string | null;
  event: EventDetails;
}

export default function WhitelistStatusPage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  const t = useTranslations('Status');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<ApplicationData | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setStatus('loading');
    setResult(null);

    try {
      const res = await fetch(`/api/public/whitelist/status?query=${encodeURIComponent(query.trim())}`);
      const data = await res.json();

      if (res.ok) {
        setStatus('success');
        setResult(data);
      } else {
        setStatus('error');
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  const getLocalized = (obj: any, field: string) => {
    const capLocale = locale.charAt(0).toUpperCase() + locale.slice(1);
    return obj[`${field}${capLocale}`] || obj[`${field}Tr`] || '';
  };

  const getStatusBadge = (appStatus: string) => {
    switch (appStatus) {
      case 'APPROVED':
        return (
          <div className="flex items-center space-x-2 text-green-500 bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider">
            <CheckCircle size={14} />
            <span>{t('APPROVED')}</span>
          </div>
        );
      case 'REJECTED':
        return (
          <div className="flex items-center space-x-2 text-red-500 bg-red-500/10 border border-red-500/20 px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider">
            <XCircle size={14} />
            <span>{t('REJECTED')}</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center space-x-2 text-orange-500 bg-orange-500/10 border border-orange-500/20 px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider animate-pulse">
            <AlertCircle size={14} />
            <span>{t('PENDING')}</span>
          </div>
        );
    }
  };

  return (
    <section className="py-32 px-6 max-w-7xl mx-auto min-h-[85vh] flex flex-col justify-center relative z-10">
      <div className="text-center mb-12">
        <h1 className="font-display text-4xl md:text-6xl font-black tracking-widest text-white uppercase">
          {t('title')}
        </h1>
        <div className="h-[2px] w-20 bg-[#FF1E1E] mx-auto mt-4 mb-2" />
        <p className="font-sans text-xs uppercase tracking-widest text-gray-500 max-w-lg mx-auto">
          {t('subtitle')}
        </p>
      </div>

      {/* Query Form */}
      <form onSubmit={handleSearch} className="max-w-md mx-auto w-full mb-12 flex gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`${t('placeholderEmail')} / ${t('placeholderCode')}`}
          required
          disabled={status === 'loading'}
          className="flex-grow bg-black/40 border border-white/10 rounded-full px-6 py-3.5 text-sm focus:outline-none focus:border-[#FF1E1E] transition-all duration-300 text-white"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="bg-[#FF1E1E] hover:bg-red-700 text-white p-3.5 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(255,30,30,0.3)] hover:shadow-[0_0_25px_rgba(255,30,30,0.6)] transition-all duration-300"
        >
          <Search size={18} />
        </button>
      </form>

      {/* Loading & Error States */}
      {status === 'loading' && (
        <div className="text-center text-xs tracking-widest uppercase text-gray-500 animate-pulse">
          {t('searching')}
        </div>
      )}

      {status === 'error' && (
        <div className="text-center max-w-md mx-auto p-4 bg-red-950/20 border border-red-500/20 text-[#FF1E1E] rounded-2xl text-xs uppercase tracking-wider font-semibold">
          {t('notFound')}
        </div>
      )}

      {/* Success Details Card */}
      {status === 'success' && result && (
        <div className="max-w-xl mx-auto w-full glass-card rounded-3xl p-6 md:p-8 border border-white/5 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-8">
            {getStatusBadge(result.status)}
            
            {result.checkedIn && (
              <div className="mt-4 text-[10px] tracking-widest uppercase font-black text-green-400 bg-green-950/40 border border-green-500/30 px-3 py-1 rounded-full">
                {t('checkedIn')} ✓
                {result.checkedInAt && (
                  <span className="ml-1 text-gray-400 normal-case font-normal">
                    ({new Date(result.checkedInAt).toLocaleTimeString()})
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-white/5 pt-6 space-y-4">
            <h3 className="text-xs uppercase tracking-widest text-gray-500 font-bold">
              {t('ticketDetails')}
            </h3>

            <div className="bg-black/40 border border-white/5 rounded-2xl p-6 space-y-4">
              <div>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block">{t('event')}</span>
                <span className="font-display text-lg font-bold text-white uppercase mt-0.5 block">
                  {getLocalized(result.event, 'title')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block">{t('name')}</span>
                  <span className="text-sm font-semibold text-white mt-0.5 block">
                    {result.firstName} {result.lastName}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block">{t('guests')}</span>
                  <span className="text-sm font-semibold text-white mt-0.5 block">
                    +{result.guestCount}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/5">
                <div className="flex items-center text-xs text-gray-400 space-x-2">
                  <Calendar size={14} className="text-[#FF1E1E]" />
                  <span>
                    {new Date(result.event.date).toLocaleDateString(
                      locale === 'ru' ? 'ru-RU' : locale === 'en' ? 'en-US' : 'tr-TR',
                      { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
                    )}
                  </span>
                </div>
                <div className="flex items-center text-xs text-gray-400 space-x-2">
                  <MapPin size={14} className="text-[#FF1E1E]" />
                  <span className="truncate">
                    {getLocalized(result.event, 'venue')}, {result.event.city}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-center pt-4">
              <span className="text-[10px] text-gray-600 uppercase tracking-widest block">Reference Code</span>
              <span className="font-mono text-sm font-bold text-gray-400 tracking-wider mt-1 block">
                {result.code}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
