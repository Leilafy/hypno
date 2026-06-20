import { prisma } from '@/db/db';
import AdminWhitelistTable from '@/components/AdminWhitelistTable';

export const dynamic = 'force-dynamic';

export default async function AdminWhitelistPage() {
  // Fetch Events
  const events = await prisma.event.findMany({
    select: {
      id: true,
      titleTr: true,
      venueTr: true,
      capacity: true
    },
    orderBy: {
      date: 'asc'
    }
  });

  // Fetch Applications with Event metadata
  const applications = await prisma.whitelistApplication.findMany({
    include: {
      event: {
        select: {
          id: true,
          titleTr: true,
          venueTr: true,
          capacity: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  // Normalize dates to ISO strings for client compatibility
  const serializedApps = applications.map((app) => ({
    ...app,
    createdAt: app.createdAt.toISOString(),
    checkedInAt: app.checkedInAt ? app.checkedInAt.toISOString() : null
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-black text-white uppercase tracking-wider">
          WHITELIST BAŞVURULARI
        </h1>
        <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-semibold">
          Katılımcıları onaylayın, reddedin ve bilet listelerini dışa aktarın.
        </p>
      </div>

      <AdminWhitelistTable initialApplications={serializedApps} events={events} />
    </div>
  );
}
