import { prisma } from '@/db/db';
import AdminNewsletterList from '@/components/AdminNewsletterList';

export const dynamic = 'force-dynamic';

export default async function AdminNewsletterPage() {
  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: 'desc' }
  });

  const serializedSubscribers = subscribers.map((sub) => ({
    ...sub,
    createdAt: sub.createdAt.toISOString()
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-black text-white uppercase tracking-wider">
          NEWSLETTER ABONELERİ
        </h1>
        <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-semibold">
          E-posta kaydı yaptıran komünite üyelerinin listesi.
        </p>
      </div>

      <AdminNewsletterList subscribers={serializedSubscribers} />
    </div>
  );
}
