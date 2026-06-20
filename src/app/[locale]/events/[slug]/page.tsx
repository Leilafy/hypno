import { prisma } from '@/db/db';
import { notFound } from 'next/navigation';
import WhitelistForm from '@/components/WhitelistForm';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/navigation';
import Image from 'next/image';
import { Calendar, MapPin, Users, Music, ArrowLeft } from 'lucide-react';

function getLocalized(obj: any, field: string, locale: string) {
  const capLocale = locale.charAt(0).toUpperCase() + locale.slice(1);
  return obj[`${field}${capLocale}`] || obj[`${field}Tr`] || '';
}

export default async function EventDetailPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const tEvents = await getTranslations('Events');

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      applications: {
        where: { status: 'APPROVED' }
      }
    }
  });

  if (!event) {
    notFound();
  }

  const title = getLocalized(event, 'title', locale);
  const desc = getLocalized(event, 'description', locale);
  const venue = getLocalized(event, 'venue', locale);

  const approvedCount = event.applications.reduce((acc, app) => acc + 1 + app.guestCount, 0);
  const remaining = Math.max(0, event.capacity - approvedCount);
  const isSoldOut = remaining <= 0;

  // Split line-up list
  const lineup = event.lineUp
    ? event.lineUp.split(',').map((a) => a.trim()).filter(Boolean)
    : [];

  const dateObj = new Date(event.date);
  const formattedDate = dateObj.toLocaleDateString(
    locale === 'ru' ? 'ru-RU' : locale === 'en' ? 'en-US' : 'tr-TR',
    { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit' }
  );

  // Styled Google Maps Embed template
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    event.address + ', ' + event.city
  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="relative z-10 w-full min-h-screen py-32 bg-black">
      {/* Background visual hero banner */}
      <div className="absolute top-0 left-0 right-0 h-[60vh] z-0 overflow-hidden">
        <Image
          src={event.imageUrl || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80'}
          alt={title}
          fill
          priority
          className="object-cover opacity-30 blur-sm scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black" />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center space-x-2 text-xs uppercase tracking-widest font-bold text-[#FF1E1E] hover:text-white transition-colors duration-300 mb-8"
        >
          <ArrowLeft size={14} />
          <span>{tEvents('backToEvents')}</span>
        </Link>

        {/* Header Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16 items-start">
          
          {/* Cover & Main Details */}
          <div>
            <div className="relative h-96 w-full rounded-3xl overflow-hidden border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)] mb-8">
              <Image
                src={event.imageUrl || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80'}
                alt={title}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
            </div>

            <span className="text-xs uppercase tracking-[0.3em] font-semibold text-[#FF1E1E] block mb-2">
              EXCLUSIVE WHITELIST EVENT
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-black tracking-wide text-white uppercase leading-tight">
              {title}
            </h1>

            <div className="flex flex-wrap gap-6 mt-6 text-sm text-gray-400">
              <div className="flex items-center space-x-2">
                <Calendar size={16} className="text-[#FF1E1E]" />
                <span className="font-semibold text-white">{formattedDate}</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin size={16} className="text-[#FF1E1E]" />
                <span className="font-semibold text-white">{venue}, {event.city}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Users size={16} className="text-[#FF1E1E]" />
                <span className="font-semibold text-white">
                  {event.capacity} {tEvents('capacity')}
                </span>
              </div>
            </div>

            <p className="font-sans text-sm text-gray-300 leading-relaxed mt-8 font-light">
              {desc}
            </p>

            {/* Line Up */}
            {lineup.length > 0 && (
              <div className="mt-12">
                <h3 className="text-xs uppercase tracking-widest text-[#FF1E1E] font-bold mb-4 flex items-center space-x-2">
                  <Music size={14} />
                  <span>{tEvents('lineUp')}</span>
                </h3>
                <div className="flex flex-wrap gap-3">
                  {lineup.map((art, idx) => (
                    <span
                      key={idx}
                      className="bg-white/5 border border-white/10 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:border-[#FF1E1E]/40 hover:bg-[#FF1E1E]/5 transition-all duration-300 shadow-sm"
                    >
                      {art}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Whitelist Submit Form */}
          <div>
            <div className="text-center lg:text-left mb-8">
              <span className="text-xs uppercase tracking-[0.2em] font-bold text-gray-500 block mb-2">
                {tEvents('status')}
              </span>
              <h2 className="font-display text-2xl md:text-3xl font-black tracking-wider text-white uppercase">
                {isSoldOut ? tEvents('soldOut') : tEvents('applyNow')}
              </h2>
              <div className="h-[2px] w-12 bg-[#FF1E1E] mt-3 mb-4 mx-auto lg:mx-0" />
              {!isSoldOut && (
                <p className="text-xs text-gray-400 uppercase tracking-wider">
                  {remaining} {tEvents('ticketsLeft')}
                </p>
              )}
            </div>

            {isSoldOut ? (
              <div className="glass-card rounded-3xl p-8 text-center border border-red-500/20 max-w-xl mx-auto shadow-[0_0_30px_rgba(255,30,30,0.05)]">
                <Users className="mx-auto text-gray-500 mb-4 animate-pulse" size={36} />
                <p className="font-sans text-sm text-gray-400 font-medium">{tEvents('soldOut')}</p>
              </div>
            ) : (
              <WhitelistForm eventId={event.id} />
            )}
          </div>

        </div>

        {/* Map Location Section */}
        <div className="border-t border-white/5 pt-16 mt-16">
          <h3 className="font-display text-2xl font-black uppercase tracking-wider text-white mb-6">
            {tEvents('location')}
          </h3>
          <p className="text-xs text-gray-400 font-sans mb-6">
            Address: <span className="text-white font-semibold">{event.address}, {event.city}</span>
          </p>
          <div className="w-full h-96 rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative bg-zinc-950">
            <iframe
              src={mapEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) grayscale(100%)' }}
              allowFullScreen={true}
              loading="lazy"
            />
          </div>
        </div>

      </div>
    </div>
  );
}
