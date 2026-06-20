import { prisma } from '@/db/db';
import AdminCheckinManager from '@/components/AdminCheckinManager';

export const dynamic = 'force-dynamic';

export default async function AdminCheckinPage() {
  // Load active events for check-in dropdown selection
  const events = await prisma.event.findMany({
    select: {
      id: true,
      titleTr: true
    },
    orderBy: {
      date: 'asc'
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-black text-white uppercase tracking-wider">
          KAPI CHECK-IN (QR SCANNER)
        </h1>
        <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-semibold">
          Kamera ile bilet QR kodlarını taratın veya manuel misafir araması yapın.
        </p>
      </div>

      {events.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 border border-white/5 text-center text-xs text-gray-500 font-medium uppercase">
          Aktif etkinlik bulunmuyor. Lütfen önce etkinlik oluşturun.
        </div>
      ) : (
        <AdminCheckinManager events={events} />
      )}
    </div>
  );
}
