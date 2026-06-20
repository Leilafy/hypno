import { prisma } from '@/db/db';
import HypnoticHero from '@/components/HypnoticHero';
import NewsletterForm from '@/components/NewsletterForm';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/navigation';
import Image from 'next/image';
import { Calendar, MapPin, Music as MusicIcon, Compass } from 'lucide-react';

// Helper to get localized values from dynamic content (fallback to TR if empty)
function getLocalized(obj: any, field: string, locale: string) {
  const capLocale = locale.charAt(0).toUpperCase() + locale.slice(1); // Tr, En, Ru
  const localizedKey = `${field}${capLocale}`;
  return obj[localizedKey] || obj[`${field}Tr`] || '';
}

export default async function LandingPage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const tNav = await getTranslations('Navbar');
  const tEvents = await getTranslations('Events');
  const tArtists = await getTranslations('Artists');
  const tMixes = await getTranslations('Mixes');
  const tGallery = await getTranslations('Gallery');
  const tAbout = await getTranslations('About');
  const tNewsletter = await getTranslations('Newsletter');

  // Query Database
  const events = await prisma.event.findMany({
    where: { isPublished: true },
    orderBy: { date: 'asc' },
    include: {
      applications: {
        where: { status: 'APPROVED' }
      }
    }
  });

  const artists = await prisma.artist.findMany({
    orderBy: { order: 'asc' }
  });

  const mixes = await prisma.mix.findMany({
    orderBy: { createdAt: 'desc' }
  });

  const galleryItems = await prisma.galleryItem.findMany({
    orderBy: { order: 'asc' }
  });

  return (
    <div className="relative z-10 w-full">
      {/* 1. HERO SECTION */}
      <HypnoticHero />

      {/* 2. UPCOMING EVENTS */}
      <section id="events" className="py-24 max-w-7xl mx-auto px-6 relative scroll-mt-20">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-5xl font-black tracking-widest text-white uppercase">
            {tEvents('title')}
          </h2>
          <div className="h-[2px] w-20 bg-[#FF1E1E] mx-auto mt-4 mb-2" />
          <p className="font-sans text-xs uppercase tracking-widest text-gray-500">
            {tEvents('subtitle')}
          </p>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-12 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm max-w-md mx-auto">
            <Compass className="mx-auto text-gray-500 mb-4 animate-pulse" size={40} />
            <p className="font-sans text-sm text-gray-400">{tEvents('noEvents')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((event) => {
              // Calculate remaining whitelist capacity
              const approvedCount = event.applications.reduce((acc, app) => acc + 1 + app.guestCount, 0);
              const remaining = Math.max(0, event.capacity - approvedCount);
              const isSoldOut = remaining <= 0;

              const title = getLocalized(event, 'title', locale);
              const desc = getLocalized(event, 'description', locale);
              const venue = getLocalized(event, 'venue', locale);
              const dateObj = new Date(event.date);

              // Locale-based date formatting
              const formattedDate = dateObj.toLocaleDateString(
                locale === 'ru' ? 'ru-RU' : locale === 'en' ? 'en-US' : 'tr-TR',
                { day: 'numeric', month: 'long', year: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' }
              );

              return (
                <div
                  key={event.id}
                  className="glass-card glass-card-glow rounded-3xl overflow-hidden flex flex-col h-full group"
                >
                  {/* Image with zoom effect */}
                  <div className="relative h-64 w-full overflow-hidden">
                    <Image
                      src={event.imageUrl || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80'}
                      alt={title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                    {isSoldOut ? (
                      <span className="absolute top-4 right-4 bg-black/80 border border-[#FF1E1E]/50 text-[#FF1E1E] text-[10px] uppercase font-bold tracking-widest px-3 py-1.5 rounded-full shadow-[0_0_10px_rgba(255,30,30,0.3)]">
                        {tEvents('soldOut')}
                      </span>
                    ) : (
                      <span className="absolute top-4 right-4 bg-[#FF1E1E] text-white text-[10px] uppercase font-bold tracking-widest px-3 py-1.5 rounded-full shadow-[0_0_10px_rgba(255,30,30,0.3)]">
                        ON AIR
                      </span>
                    )}
                  </div>

                  {/* Content details */}
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="font-display text-xl font-bold tracking-wider text-white uppercase group-hover:text-[#FF1E1E] transition-colors duration-300">
                      {title}
                    </h3>
                    
                    <div className="flex items-center text-xs text-gray-400 mt-4 space-x-2">
                      <Calendar size={14} className="text-[#FF1E1E]" />
                      <span>{formattedDate}</span>
                    </div>

                    <div className="flex items-center text-xs text-gray-400 mt-2 space-x-2">
                      <MapPin size={14} className="text-[#FF1E1E]" />
                      <span>{venue}, {event.city}</span>
                    </div>

                    <p className="font-sans text-xs text-gray-400 mt-4 line-clamp-3 leading-relaxed flex-grow">
                      {desc}
                    </p>

                    <div className="border-t border-white/5 mt-6 pt-4 flex items-center justify-between">
                      <span className="text-[10px] tracking-wider uppercase text-gray-500 font-semibold">
                        {isSoldOut ? (
                          <span className="text-[#FF1E1E]">{tEvents('soldOut')}</span>
                        ) : (
                          <span>{remaining} {tEvents('ticketsLeft')}</span>
                        )}
                      </span>
                      
                      <Link
                        href={`/events/${event.slug}`}
                        className="text-xs uppercase font-bold tracking-widest text-[#FF1E1E] hover:text-white flex items-center space-x-1 transition-colors duration-300"
                      >
                        <span>{tEvents('detailButton')}</span>
                        <span>&rarr;</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. ARTISTS SECTION */}
      <section id="artists" className="py-24 bg-gradient-to-b from-black to-zinc-950 scroll-mt-20 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-5xl font-black tracking-widest text-white uppercase">
              {tArtists('title')}
            </h2>
            <div className="h-[2px] w-20 bg-[#FF1E1E] mx-auto mt-4 mb-2" />
            <p className="font-sans text-xs uppercase tracking-widest text-gray-500">
              {tArtists('subtitle')}
            </p>
          </div>

          {/* Founder DJ: Jean Marin */}
          <div className="glass-card rounded-3xl p-8 md:p-12 mb-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative h-96 lg:h-[480px] w-full rounded-2xl overflow-hidden border border-white/10 group shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              <Image
                src="https://images.unsplash.com/photo-1616356607338-fd87169ecf1a?auto=format&fit=crop&w=800&q=80"
                alt="Jean Marin"
                fill
                className="object-cover transition-transform duration-75 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              <div className="absolute bottom-6 left-6">
                <span className="text-[10px] tracking-widest uppercase font-black text-[#FF1E1E] bg-black/60 px-3 py-1 rounded-full border border-[#FF1E1E]/30">
                  {tArtists('residentTitle')}
                </span>
                <h3 className="font-display text-3xl font-black tracking-widest uppercase text-white mt-2">
                  JEAN MARIN
                </h3>
              </div>
            </div>

            <div>
              <span className="text-xs uppercase tracking-[0.3em] font-semibold text-[#FF1E1E]">FOUNDER / PRODUCER</span>
              <h3 className="font-display text-4xl font-extrabold uppercase tracking-wide text-white mt-2 mb-6">
                JEAN MARIN
              </h3>
              <p className="font-sans text-sm text-gray-300 leading-relaxed mb-6 font-light">
                {locale === 'ru'
                  ? 'Жан Марин — основатель и идейный вдохновитель HYPNO EVENT. Создавая глубокие, пронизывающие техно и афро-хаус ритмы, он погружает слушателей в медитативный транс. Его сеты — это сплав живой перкуссии, древних трайбл-мотивов и мощного прогрессивного звучания.'
                  : locale === 'en'
                  ? 'Jean Marin is the mastermind behind HYPNO EVENT. Crafting hypnotic tribal house and deep progressive techno rhythms, his music takes crowds on an immersive spiritual journey. Mixing ancient drums with state-of-the-art modular synthesizers.'
                  : 'Jean Marin, HYPNO EVENT\'in kurucusu ve baş sanatçısıdır. Derin afro house, tribal ve techno tınılarını hipnotik bir trans ritmiyle birleştiren setleri, dinleyiciyi Akdeniz\'in en gizemli ses yolculuğuna çıkarır. Antik ritimler ile modern elektronik kompozisyonları harmanlayan Jean Marin, komünitenin kalbidir.'}
              </p>

              {/* Music links */}
              <div className="flex flex-wrap gap-4 mt-6">
                <a
                  href="https://soundcloud.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs tracking-wider uppercase px-5 py-3 rounded-full flex items-center space-x-2 transition-colors duration-300"
                >
                  <MusicIcon size={14} />
                  <span>SoundCloud</span>
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-white/20 hover:border-pink-500 text-white hover:text-pink-500 font-bold text-xs tracking-wider uppercase px-5 py-3 rounded-full flex items-center space-x-2 transition-all duration-300"
                >
                  <span>Instagram</span>
                </a>
              </div>
            </div>
          </div>

          {/* Database Line-Up Artists */}
          {artists.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {artists.map((artist) => {
                const bio = getLocalized(artist, 'bio', locale);
                return (
                  <div
                    key={artist.id}
                    className="glass-card rounded-2xl overflow-hidden border border-white/5 hover:border-[#FF1E1E]/20 transition-all duration-300 flex flex-col group"
                  >
                    <div className="relative h-60 w-full overflow-hidden">
                      <Image
                        src={artist.imageUrl || 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=400&q=80'}
                        alt={artist.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                      <span className="absolute bottom-3 left-3 font-display text-sm font-bold tracking-wider text-white uppercase">
                        {artist.name}
                      </span>
                    </div>
                    {bio && (
                      <div className="p-4 flex-grow flex flex-col justify-between">
                        <p className="font-sans text-xs text-gray-400 line-clamp-3 leading-relaxed">
                          {bio}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. MUSIC / MIXES SECTION */}
      <section id="music" className="py-24 max-w-7xl mx-auto px-6 scroll-mt-20 relative z-10">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-5xl font-black tracking-widest text-white uppercase">
            {tMixes('title')}
          </h2>
          <div className="h-[2px] w-20 bg-[#FF1E1E] mx-auto mt-4 mb-2" />
          <p className="font-sans text-xs uppercase tracking-widest text-gray-500">
            {tMixes('subtitle')}
          </p>
        </div>

        {mixes.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Hardcoded Sample Mixes if DB is empty */}
            <div className="glass-card rounded-3xl overflow-hidden p-6 border border-white/5">
              <span className="text-[10px] tracking-widest uppercase font-bold text-orange-500 mb-2 block">SOUNDCLOUD MIX</span>
              <h3 className="font-display text-lg font-bold text-white uppercase mb-4">HYPNO RADIO SESSION 01 - JEAN MARIN</h3>
              <div className="w-full h-[166px] bg-zinc-900 border border-white/5 rounded-xl flex items-center justify-center">
                <span className="text-xs text-gray-500">SoundCloud Embed Placeholder (Seed required)</span>
              </div>
            </div>
            <div className="glass-card rounded-3xl overflow-hidden p-6 border border-white/5">
              <span className="text-[10px] tracking-widest uppercase font-bold text-red-500 mb-2 block">YOUTUBE VIDEO</span>
              <h3 className="font-display text-lg font-bold text-white uppercase mb-4">JEAN MARIN LIVE AT CAPE SYNDRA</h3>
              <div className="w-full aspect-video bg-zinc-900 border border-white/5 rounded-xl flex items-center justify-center">
                <span className="text-xs text-gray-500">YouTube Embed Placeholder (Seed required)</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {mixes.map((mix) => (
              <div
                key={mix.id}
                className="glass-card rounded-3xl overflow-hidden p-6 border border-white/5 hover:border-white/10 transition-colors duration-300"
              >
                <span
                  className={`text-[10px] tracking-widest uppercase font-bold mb-2 block ${
                    mix.platform === 'SOUNDCLOUD' ? 'text-orange-500' : 'text-red-500'
                  }`}
                >
                  {mix.platform}
                </span>
                <h3 className="font-display text-lg font-bold text-white uppercase mb-4 truncate">
                  {mix.title}
                </h3>
                
                {/* Embed Render */}
                {mix.platform === 'SOUNDCLOUD' ? (
                  <div className="rounded-xl overflow-hidden bg-black">
                    <iframe
                      width="100%"
                      height="166"
                      scrolling="no"
                      frameBorder="no"
                      allow="autoplay"
                      src={mix.embedUrl}
                    />
                  </div>
                ) : (
                  <div className="aspect-video rounded-xl overflow-hidden bg-black border border-white/5">
                    <iframe
                      width="100%"
                      height="100%"
                      src={mix.embedUrl}
                      title={mix.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. GALLERY SECTION */}
      <section id="gallery" className="py-24 bg-gradient-to-t from-black to-zinc-950 scroll-mt-20 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-5xl font-black tracking-widest text-white uppercase">
              {tGallery('title')}
            </h2>
            <div className="h-[2px] w-20 bg-[#FF1E1E] mx-auto mt-4 mb-2" />
            <p className="font-sans text-xs uppercase tracking-widest text-gray-500">
              {tGallery('subtitle')}
            </p>
          </div>

          {galleryItems.length === 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=500&q=80',
                'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=500&q=80',
                'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=500&q=80',
                'https://images.unsplash.com/photo-1489641499593-95edf228982d?auto=format&fit=crop&w=500&q=80'
              ].map((src, i) => (
                <div key={i} className="relative h-64 rounded-xl overflow-hidden border border-white/5 hover:border-[#FF1E1E]/20 transition-all duration-300 group">
                  <Image src={src} alt="Gallery placeholder" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {galleryItems.map((item) => (
                <div
                  key={item.id}
                  className="relative h-64 rounded-2xl overflow-hidden border border-white/5 hover:border-[#FF1E1E]/30 transition-all duration-300 group"
                >
                  <Image
                    src={item.imageUrl}
                    alt="Gallery item"
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <span className="text-white text-xs tracking-widest uppercase border border-white/20 px-4 py-2 rounded-full backdrop-blur-sm">
                      ZOOM
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. HAKKINDA SECTION */}
      <section id="about" className="py-24 max-w-4xl mx-auto px-6 text-center scroll-mt-20 relative z-10">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-5xl font-black tracking-widest text-white uppercase">
            {tAbout('title')}
          </h2>
          <div className="h-[2px] w-20 bg-[#FF1E1E] mx-auto mt-4 mb-2" />
        </div>
        
        <div className="space-y-6 text-gray-300 font-sans text-sm md:text-base leading-relaxed font-light">
          <p>{tAbout('content1')}</p>
          <p className="text-gray-400">{tAbout('content2')}</p>
        </div>
      </section>

      {/* 7. NEWSLETTER SECTION */}
      <section className="py-24 bg-zinc-950 border-t border-white/5 relative z-10">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-display text-2xl md:text-4xl font-black tracking-wider text-white uppercase mb-2">
            {tNewsletter('title')}
          </h2>
          <p className="font-sans text-xs uppercase tracking-widest text-gray-500 mb-8">
            {tNewsletter('subtitle')}
          </p>

          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
