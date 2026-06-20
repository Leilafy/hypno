'use client';

import { useState } from 'react';
import { Calendar, User, Eye, Check, X, Download, AlertTriangle } from 'lucide-react';

interface Event {
  id: string;
  titleTr: string;
  venueTr: string;
  capacity: number;
}

interface Application {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  instagram: string;
  guestCount: number;
  note: string | null;
  status: string;
  checkedIn: boolean;
  createdAt: string;
  eventId: string;
  event: Event;
}

interface AdminWhitelistTableProps {
  initialApplications: Application[];
  events: Event[];
}

export default function AdminWhitelistTable({
  initialApplications,
  events
}: AdminWhitelistTableProps) {
  const [apps, setApps] = useState<Application[]>(initialApplications);
  const [search, setSearch] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');
  const [statusTab, setStatusTab] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Status Action Handler
  const handleStatusChange = async (id: string, newStatus: 'APPROVED' | 'REJECTED') => {
    setActionLoading(id);
    try {
      const res = await fetch('/api/admin/whitelist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus })
      });

      if (res.ok) {
        const updated = await res.json();
        setApps((prev) =>
          prev.map((app) => (app.id === id ? { ...app, status: updated.status } : app))
        );
      } else {
        alert('Durum güncellenirken hata oluştu.');
      }
    } catch (err) {
      console.error(err);
      alert('Sistem hatası.');
    } finally {
      setActionLoading(null);
    }
  };

  // Get active approved count for capacity tracking
  const getApprovedCountForEvent = (evtId: string) => {
    return apps
      .filter((a) => a.eventId === evtId && a.status === 'APPROVED')
      .reduce((acc, a) => acc + 1 + a.guestCount, 0);
  };

  // Filter Logic
  const filteredApps = apps.filter((app) => {
    const matchesSearch =
      `${app.firstName} ${app.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      app.email.toLowerCase().includes(search.toLowerCase()) ||
      app.code.toLowerCase().includes(search.toLowerCase());

    const matchesEvent = selectedEventId ? app.eventId === selectedEventId : true;

    const matchesTab = statusTab === 'ALL' ? true : app.status === statusTab;

    return matchesSearch && matchesEvent && matchesTab;
  });

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Kod', 'Ad', 'Soyad', 'E-posta', 'Telefon', 'Instagram', 'Ekstra Kisi', 'Durum', 'Giris Yapti', 'Basvuru Tarihi', 'Etkinlik'];
    const rows = filteredApps.map((a) => [
      a.code,
      a.firstName,
      a.lastName,
      a.email,
      a.phone,
      `@${a.instagram}`,
      a.guestCount,
      a.status,
      a.checkedIn ? 'EVET' : 'HAYIR',
      new Date(a.createdAt).toLocaleDateString(),
      a.event.titleTr
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `whitelist_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Check capacity warnings for selected event
  const selectedEvent = events.find((e) => e.id === selectedEventId);
  const selectedEventApproved = selectedEventId ? getApprovedCountForEvent(selectedEventId) : 0;
  const isOverCapacity = selectedEvent ? selectedEventApproved >= selectedEvent.capacity : false;

  return (
    <div className="space-y-6">
      
      {/* Header controls */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center w-full md:w-auto">
          {/* Search Input */}
          <input
            type="text"
            placeholder="Arama (İsim, E-posta, Kod)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white w-full sm:w-64"
          />

          {/* Event Select Dropdown */}
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white w-full sm:w-48"
          >
            <option value="">Tüm Etkinlikler</option>
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.titleTr}
              </option>
            ))}
          </select>

          {/* CSV Export Button */}
          <button
            onClick={handleExportCSV}
            className="bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-2 transition-colors duration-300 w-full sm:w-auto justify-center cursor-pointer"
          >
            <Download size={14} />
            <span>CSV İndir</span>
          </button>
        </div>

        {/* Capacity Warning Banner */}
        {selectedEvent && (
          <div className="flex items-center space-x-3 bg-white/2 border border-white/5 rounded-2xl px-5 py-2.5 text-xs font-medium">
            <span className="text-gray-400">Onaylı Kişi / Kapasite:</span>
            <span
              className={`font-bold ${isOverCapacity ? 'text-[#FF1E1E]' : 'text-green-500'}`}
            >
              {selectedEventApproved} / {selectedEvent.capacity}
            </span>
            {isOverCapacity && (
              <div className="text-[#FF1E1E] animate-pulse flex items-center space-x-1 font-bold">
                <AlertTriangle size={14} />
                <span>DOLDU!</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 pb-2 overflow-x-auto space-x-2">
        {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((tab) => {
          const count = apps.filter((a) => tab === 'ALL' ? true : a.status === tab).length;
          return (
            <button
              key={tab}
              onClick={() => setStatusTab(tab as any)}
              className={`px-4 py-2 text-xs tracking-wider uppercase font-bold rounded-xl transition-all duration-300 whitespace-nowrap cursor-pointer ${
                statusTab === tab
                  ? 'bg-[#FF1E1E]/10 border border-[#FF1E1E]/30 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-white/2'
              }`}
            >
              {tab === 'ALL'
                ? 'HEPSİ'
                : tab === 'PENDING'
                ? 'BEKLEYENLER'
                : tab === 'APPROVED'
                ? 'ONAYLANANLAR'
                : 'REDDEDİLENLER'}{' '}
              <span className="ml-1 text-[10px] opacity-60">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Table grid */}
      <div className="glass-card rounded-3xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-black/45 text-[10px] text-gray-500 uppercase tracking-widest">
                <th className="py-4 px-6">Misafir</th>
                <th className="py-4 px-4">İletişim</th>
                <th className="py-4 px-4">Etkinlik</th>
                <th className="py-4 px-4 text-center">Ekstra Davetli</th>
                <th className="py-4 px-4">Durum</th>
                <th className="py-4 px-6 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500 uppercase font-medium">
                    Kayıtlı whitelist başvurusu bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-white/2 transition-colors duration-300">
                    <td className="py-4 px-6 font-medium text-white">
                      <div className="flex items-center space-x-2">
                        <User size={14} className="text-gray-500" />
                        <span>{app.firstName} {app.lastName}</span>
                      </div>
                      <span className="block text-[10px] text-[#FF1E1E] font-mono mt-1">{app.code}</span>
                    </td>
                    <td className="py-4 px-4 text-gray-300 space-y-1">
                      <div>{app.email}</div>
                      <div className="text-[10px] text-gray-500">{app.phone}</div>
                      <div className="text-[10px] text-[#7a1eff] font-semibold">@{app.instagram}</div>
                    </td>
                    <td className="py-4 px-4 text-gray-400">
                      <div className="font-semibold text-white truncate max-w-[150px]">{app.event.titleTr}</div>
                      <div className="text-[10px] text-gray-500">{app.event.venueTr}</div>
                    </td>
                    <td className="py-4 px-4 text-center text-sm font-bold text-gray-400">
                      +{app.guestCount}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`text-[9px] uppercase font-black px-2.5 py-1 rounded-full ${
                          app.status === 'APPROVED'
                            ? 'bg-green-500/10 text-green-500'
                            : app.status === 'REJECTED'
                            ? 'bg-red-500/10 text-red-500'
                            : 'bg-orange-500/10 text-orange-500 animate-pulse'
                        }`}
                      >
                        {app.status}
                      </span>
                      {app.checkedIn && (
                        <span className="block text-[8px] text-green-400 font-bold uppercase tracking-wider mt-1.5">
                          Kapı Girişi Yapıldı
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                      {actionLoading === app.id ? (
                        <span className="text-[10px] text-gray-500 font-medium uppercase animate-pulse">
                          İşlem Yapılıyor...
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => handleStatusChange(app.id, 'APPROVED')}
                            disabled={app.status === 'APPROVED'}
                            className={`p-2 rounded-xl border transition-all duration-300 cursor-pointer ${
                              app.status === 'APPROVED'
                                ? 'border-gray-800 text-gray-600 bg-transparent opacity-40'
                                : 'border-green-500/30 text-green-500 bg-green-500/5 hover:bg-green-500 hover:text-white shadow-sm'
                            }`}
                            title="Onayla ve QR Bilet Gönder"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            onClick={() => handleStatusChange(app.id, 'REJECTED')}
                            disabled={app.status === 'REJECTED'}
                            className={`p-2 rounded-xl border transition-all duration-300 cursor-pointer ${
                              app.status === 'REJECTED'
                                ? 'border-gray-800 text-gray-600 bg-transparent opacity-40'
                                : 'border-red-500/30 text-red-500 bg-red-500/5 hover:bg-red-500 hover:text-white shadow-sm'
                            }`}
                            title="Reddet"
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
