import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import SessionProviderWrapper from '@/components/SessionProviderWrapper';
import { Link } from '@/navigation';
import AdminLogoutButton from '@/components/AdminLogoutButton';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Music,
  Image as ImageIcon,
  CheckSquare,
  QrCode,
  Mail,
  Settings
} from 'lucide-react';

export default async function AdminLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { locale } = await params;

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Etkinlikler', path: '/admin/events', icon: Calendar },
    { name: 'Sanatçılar', path: '/admin/artists', icon: Users },
    { name: 'Mixler', path: '/admin/mixes', icon: Music },
    { name: 'Galeri', path: '/admin/gallery', icon: ImageIcon },
    { name: 'Whitelist', path: '/admin/whitelist', icon: CheckSquare },
    { name: 'QR Check-in', path: '/admin/checkin', icon: QrCode },
    { name: 'Newsletter', path: '/admin/newsletter', icon: Mail },
    { name: 'Ayarlar', path: '/admin/settings', icon: Settings }
  ];

  if (!session) {
    return (
      <SessionProviderWrapper>
        <div className="min-h-screen bg-black flex items-center justify-center relative w-full">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-950/15 via-transparent to-transparent pointer-events-none" />
          <div className="w-full max-w-md px-6">{children}</div>
        </div>
      </SessionProviderWrapper>
    );
  }

  return (
    <SessionProviderWrapper>
      <div className="min-h-screen bg-[#050505] text-white flex flex-col md:flex-row relative w-full">
        {/* Sidebar */}
        <aside className="w-full md:w-64 bg-black border-r border-white/5 flex flex-col justify-between p-6 flex-shrink-0">
          <div className="space-y-8">
            <div className="flex items-center space-x-2">
              <span className="font-display text-lg font-black tracking-widest text-white uppercase">
                HYPNO<span className="text-[#FF1E1E]">.</span> STAFF
              </span>
            </div>

            <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className="flex items-center space-x-3 text-xs tracking-wider uppercase font-semibold text-gray-400 hover:text-white hover:bg-white/5 px-4 py-3.5 rounded-xl transition-all duration-300 whitespace-nowrap"
                  >
                    <Icon size={16} className="text-[#FF1E1E]" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-white/5 pt-4 mt-6 flex justify-between items-center md:block md:mt-0 md:space-y-4">
            <div className="text-[10px] text-gray-500 font-mono truncate">
              {session.user?.email}
            </div>
            
            <AdminLogoutButton />
          </div>
        </aside>

        {/* Dashboard Content */}
        <main className="flex-grow p-6 md:p-10 z-10 overflow-y-auto max-h-screen">
          {children}
        </main>
      </div>
    </SessionProviderWrapper>
  );
}
