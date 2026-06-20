'use client';

import { useState } from 'react';
import { Download, Mail } from 'lucide-react';

interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}

interface AdminNewsletterListProps {
  subscribers: Subscriber[];
}

export default function AdminNewsletterList({ subscribers }: AdminNewsletterListProps) {
  const [search, setSearch] = useState('');

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleExportCSV = () => {
    const headers = ['E-posta', 'Kayıt Tarihi'];
    const rows = filtered.map((s) => [
      s.email,
      new Date(s.createdAt).toLocaleDateString()
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `bulten_aboneleri_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <input
          type="text"
          placeholder="E-posta ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white w-full sm:w-64"
        />

        <button
          onClick={handleExportCSV}
          className="bg-[#FF1E1E] hover:bg-red-700 text-white font-bold text-xs tracking-widest uppercase px-5 py-3 rounded-xl shadow-[0_0_15px_rgba(255,30,30,0.3)] flex items-center space-x-2 transition-all duration-300 cursor-pointer w-full sm:w-auto justify-center"
        >
          <Download size={14} />
          <span>CSV Olarak İndir</span>
        </button>
      </div>

      <div className="glass-card rounded-3xl border border-white/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 bg-black/45 text-[10px] text-gray-500 uppercase tracking-widest">
              <th className="py-4 px-6">E-posta Adresi</th>
              <th className="py-4 px-6">Kayıt Tarihi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={2} className="py-12 text-center text-gray-500 uppercase font-medium">
                  Kayıtlı abone bulunamadı.
                </td>
              </tr>
            ) : (
              filtered.map((sub) => (
                <tr key={sub.id} className="hover:bg-white/2 transition-colors duration-300">
                  <td className="py-4 px-6 font-medium text-white flex items-center space-x-2">
                    <Mail size={14} className="text-gray-500" />
                    <span>{sub.email}</span>
                  </td>
                  <td className="py-4 px-6 text-gray-400">
                    {new Date(sub.createdAt).toLocaleString('tr-TR')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
