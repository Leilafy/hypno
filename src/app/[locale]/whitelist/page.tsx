import { prisma } from '@/db/db';
import WhitelistForm from '@/components/WhitelistForm';
import { getTranslations } from 'next-intl/server';

function getLocalized(obj: any, field: string, locale: string) {
  const capLocale = locale.charAt(0).toUpperCase() + locale.slice(1);
  return obj[localizedKey(field, capLocale)] || obj[`${field}Tr`] || '';
}

function localizedKey(field: string, capLocale: string) {
  return `${field}${capLocale}`;
}

export default async function GenericWhitelistPage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations('Whitelist');
  const capLocale = locale.charAt(0).toUpperCase() + locale.slice(1);

  // Fetch active events to select from
  const rawEvents = await prisma.event.findMany({
    where: { isPublished: true },
    orderBy: { date: 'asc' }
  });

  const eventOptions = rawEvents.map((evt) => ({
    id: evt.id,
    title: evt[`title${capLocale as 'Tr' | 'En' | 'Ru'}`] || evt.titleTr
  }));

  return (
    <section className="py-32 px-6 max-w-7xl mx-auto min-h-[80vh] flex flex-col justify-center relative">
      <div className="text-center mb-12">
        <h1 className="font-display text-4xl md:text-6xl font-black tracking-widest text-white uppercase">
          {t('title')}
        </h1>
        <div className="h-[2px] w-20 bg-[#FF1E1E] mx-auto mt-4 mb-2" />
        <p className="font-sans text-xs uppercase tracking-widest text-gray-500 max-w-lg mx-auto">
          {t('subtitle')}
        </p>
      </div>

      <WhitelistForm events={eventOptions} />
    </section>
  );
}
