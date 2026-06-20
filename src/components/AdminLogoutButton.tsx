'use client';

import { signOut } from 'next-auth/react';
import { LogOut } from 'lucide-react';

export default function AdminLogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: '/' })}
      className="w-full flex items-center space-x-3 text-xs tracking-wider uppercase font-bold text-gray-400 hover:text-[#FF1E1E] hover:bg-red-950/10 px-4 py-3 rounded-xl transition-all duration-300 cursor-pointer"
    >
      <LogOut size={16} />
      <span>Çıkış Yap (Logout)</span>
    </button>
  );
}
