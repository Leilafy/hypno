import { prisma } from '@/db/db';
import { Calendar, Users, QrCode, Mail, Clock } from 'lucide-react';
import { Link } from '@/navigation';

export default async function AdminDashboardPage() {
  // Aggregate Stats
  const totalEvents = await prisma.event.count();
  const pendingWhitelist = await prisma.whitelistApplication.count({ where: { status: 'PENDING' } });
  const totalWhitelist = await prisma.whitelistApplication.count();
  const totalCheckins = await prisma.whitelistApplication.count({ where: { checkedIn: true } });
  const totalNewsletter = await prisma.newsletterSubscriber.count();

  // Latest 5 applications
  const latestApplications = await prisma.whitelistApplication.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: {
      event: {
        select: { titleTr: true }
      }
    }
  });

  // Next upcoming event
  const nextEvent = await prisma.event.findFirst({
    where: { date: { gte: new Date() }, isPublished: true },
    orderBy: { date: 'asc' }
  });

  const statCards = [
    { name: 'Toplam Etkinlik', val: totalEvents, icon: Calendar, link: '/admin/events', color: 'text-blue-500' },
    { name: 'Bekleyen Başvuru', val: pendingWhitelist, icon: Clock, link: '/admin/whitelist', color: 'text-orange-500 font-bold text-lg' },
    { name: 'Toplam Başvuru', val: totalWhitelist, icon: Users, link: '/admin/whitelist', color: 'text-green-500' },
    { name: 'Kapıda Check-in', val: totalCheckins, icon: QrCode, link: '/admin/checkin', color: 'text-purple-500' },
    { name: 'Bülten Abonesi', val: totalNewsletter, icon: Mail, link: '/admin/newsletter', color: 'text-pink-500' }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-black text-white uppercase tracking-wider">
          STAFF DASHBOARD
        </h1>
        <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-semibold">
          HYPNO EVENT Organizasyon Yönetim Merkezi
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <Link
              key={i}
              href={card.link}
              className="glass-card rounded-2xl p-5 border border-white/5 hover:border-white/10 transition-colors duration-300 flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">
                  {card.name}
                </span>
                <Icon size={18} className="text-gray-400 group-hover:text-[#FF1E1E] transition-colors duration-300" />
              </div>
              <div className="mt-4">
                <span className={`text-2xl md:text-3xl font-extrabold ${card.color}`}>
                  {card.val}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Latest Applications Table */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs uppercase tracking-widest text-gray-400 font-bold">
              Son Başvurular
            </h3>
            <Link href="/admin/whitelist" className="text-[10px] uppercase font-bold text-[#FF1E1E] hover:underline">
              Tümünü Gör &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-[10px] text-gray-500 uppercase tracking-widest">
                  <th className="py-3 px-2">Misafir</th>
                  <th className="py-3 px-2">Etkinlik</th>
                  <th className="py-3 px-2">Kişi</th>
                  <th className="py-3 px-2">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {latestApplications.map((app) => (
                  <tr key={app.id} className="hover:bg-white/2 transition-colors duration-300">
                    <td className="py-3 px-2 font-medium text-white">
                      {app.firstName} {app.lastName}
                      <span className="block text-[10px] text-gray-500 font-normal">{app.email}</span>
                    </td>
                    <td className="py-3 px-2 text-gray-300 truncate max-w-[150px]">
                      {app.event.titleTr}
                    </td>
                    <td className="py-3 px-2 text-gray-400">+{app.guestCount}</td>
                    <td className="py-3 px-2">
                      <span
                        className={`text-[9px] uppercase font-bold px-2.5 py-1 rounded-full ${
                          app.status === 'APPROVED'
                            ? 'bg-green-500/10 text-green-500'
                            : app.status === 'REJECTED'
                            ? 'bg-red-500/10 text-red-500'
                            : 'bg-orange-500/10 text-orange-500 animate-pulse'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Next Event Card */}
        <div className="glass-card rounded-3xl p-6 border border-white/5 space-y-6">
          <h3 className="text-xs uppercase tracking-widest text-gray-400 font-bold">
            Gelecek İlk Etkinlik
          </h3>

          {nextEvent ? (
            <div className="space-y-4">
              <div className="relative h-44 w-full rounded-2xl overflow-hidden border border-white/5">
                {nextEvent.imageUrl && (
                  <img
                    src={nextEvent.imageUrl}
                    alt={nextEvent.titleTr}
                    className="object-cover w-full h-full"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <span className="text-[9px] font-bold text-white bg-[#FF1E1E] px-2 py-0.5 rounded-full">
                    UPCOMING
                  </span>
                  <h4 className="font-display text-sm font-bold text-white uppercase mt-1">
                    {nextEvent.titleTr}
                  </h4>
                </div>
              </div>

              <div className="space-y-2 text-xs text-gray-400">
                <div className="flex justify-between">
                  <span>Tarih:</span>
                  <span className="text-white font-semibold">
                    {new Date(nextEvent.date).toLocaleDateString('tr-TR', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Mekan:</span>
                  <span className="text-white font-semibold truncate max-w-[160px]">
                    {nextEvent.venueTr}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Kapasite:</span>
                  <span className="text-white font-semibold">
                    {nextEvent.capacity} Kişi
                  </span>
                </div>
              </div>

              <Link
                href={`/admin/events`}
                className="block text-center w-full bg-[#FF1E1E]/10 hover:bg-[#FF1E1E] border border-[#FF1E1E]/30 text-white font-bold text-xs uppercase py-3 rounded-xl transition-all duration-300"
              >
                Etkinliği Yönet
              </Link>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-gray-500 font-medium uppercase">
              Planlanmış aktif etkinlik yok.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
