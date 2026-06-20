'use client';

import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { QrCode, Search, Check, AlertTriangle, AlertCircle, RefreshCw, X, Play, Square } from 'lucide-react';

interface Event {
  id: string;
  titleTr: string;
}

interface AdminCheckinManagerProps {
  events: Event[];
}

interface ScanResult {
  status: 'success' | 'already' | 'invalid';
  firstName?: string;
  lastName?: string;
  guestCount?: number;
  eventName?: string;
  code?: string;
  checkedInAt?: string;
  error?: string;
}

export default function AdminCheckinManager({ events }: AdminCheckinManagerProps) {
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || '');
  const [stats, setStats] = useState({ approved: 0, checkedIn: 0 });
  const [manualQuery, setManualQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  // QR Scanner States
  const [scannerActive, setScannerActive] = useState(false);
  const qrScannerRef = useRef<Html5Qrcode | null>(null);
  const scannerId = 'qr-reader-viewport';

  // Load live counts for selected event
  const fetchStats = async () => {
    if (!selectedEventId) return;
    try {
      const res = await fetch(`/api/admin/checkin/stats?eventId=${selectedEventId}`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch checkin stats:', err);
    }
  };

  useEffect(() => {
    fetchStats();
    // Poll stats every 10 seconds for real-time gate syncing
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, [selectedEventId]);

  // Clean scanner on unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  // Initialize and Start Scanner
  const startScanner = async () => {
    try {
      setScannerActive(true);
      const html5Qrcode = new Html5Qrcode(scannerId);
      qrScannerRef.current = html5Qrcode;

      const config = { fps: 10, qrbox: { width: 250, height: 250 } };

      await html5Qrcode.start(
        { facingMode: 'environment' },
        config,
        async (decodedText) => {
          // Success callback
          await processCheckinToken(decodedText);
          stopScanner(); // Stop scanning once a code is read successfully
        },
        () => {
          // Silent failure callback for frame reads
        }
      );
    } catch (err) {
      console.error('Failed to start camera scanner:', err);
      alert('Kamera başlatılamadı. İzinleri kontrol edin.');
      setScannerActive(false);
    }
  };

  // Stop Scanner
  const stopScanner = async () => {
    if (qrScannerRef.current && qrScannerRef.current.isScanning) {
      try {
        await qrScannerRef.current.stop();
        qrScannerRef.current = null;
      } catch (err) {
        console.error('Failed to stop camera scanner:', err);
      }
    }
    setScannerActive(false);
  };

  // Process the check-in QR payload
  const processCheckinToken = async (token: string) => {
    try {
      const res = await fetch('/api/admin/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });

      const data = await res.json();
      setScanResult(data);
      fetchStats(); // Update entry counter
    } catch (err) {
      console.error(err);
      setScanResult({
        status: 'invalid',
        error: 'Sistem bağlantı hatası.'
      });
    }
  };

  // Search local applications for manual entry
  const handleManualSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualQuery.trim() || !selectedEventId) return;

    try {
      const res = await fetch(
        `/api/admin/checkin/search?eventId=${selectedEventId}&query=${encodeURIComponent(
          manualQuery.trim()
        )}`
      );
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger manual check-in from search results row
  const triggerManualCheckin = async (qrCodeToken: string) => {
    if (!qrCodeToken) {
      alert('Bu başvuru onaylı değil, dolayısıyla bilet tokenı bulunmuyor.');
      return;
    }
    await processCheckinToken(qrCodeToken);
    setSearchResults([]);
    setManualQuery('');
  };

  return (
    <div className="space-y-8">
      
      {/* Event selection & stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        
        {/* Dropdown */}
        <div className="glass-card rounded-2xl p-4 border border-white/5 flex flex-col justify-center">
          <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-2">
            Aktif Etkinlik Girişi
          </label>
          <select
            value={selectedEventId}
            onChange={(e) => {
              setSelectedEventId(e.target.value);
              setSearchResults([]);
              setManualQuery('');
            }}
            className="bg-black/60 border border-white/10 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
          >
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.titleTr}
              </option>
            ))}
          </select>
        </div>

        {/* Counter Stats */}
        <div className="md:col-span-2 grid grid-cols-2 gap-4">
          <div className="glass-card rounded-2xl p-4 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block">Onaylı Whitelist</span>
              <span className="text-xl font-bold text-white mt-1 block">{stats.approved} Kişi</span>
            </div>
            <div className="p-3 bg-white/2 rounded-xl text-gray-400">Total</div>
          </div>
          <div className="glass-card rounded-2xl p-4 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block">Giriş Yapanlar</span>
              <span className="text-xl font-bold text-green-500 mt-1 block">{stats.checkedIn} Kişi</span>
            </div>
            <div className="p-3 bg-green-500/10 rounded-xl text-green-500">Gate In</div>
          </div>
        </div>
      </div>

      {/* Main Checkin Workspace */}
      {scanResult ? (
        
        /* SCAN RESULT VIEWPORT (GIVES COLOR FEEDBACK) */
        <div
          className={`rounded-3xl p-8 text-center max-w-xl mx-auto border shadow-2xl relative overflow-hidden transition-all duration-300 ${
            scanResult.status === 'success'
              ? 'bg-green-950/20 border-green-500/30 shadow-[0_0_40px_rgba(34,197,94,0.2)]'
              : scanResult.status === 'already'
              ? 'bg-yellow-950/20 border-yellow-500/30 shadow-[0_0_40px_rgba(234,179,8,0.2)]'
              : 'bg-red-950/20 border-red-500/30 shadow-[0_0_40px_rgba(239,68,68,0.2)]'
          }`}
        >
          {scanResult.status === 'success' && (
            <>
              <Check className="mx-auto text-green-500 mb-6 scale-125" size={48} />
              <h2 className="font-display text-2xl md:text-3xl font-black text-white tracking-widest uppercase">
                GİRİŞ ONAYLANDI
              </h2>
            </>
          )}

          {scanResult.status === 'already' && (
            <>
              <AlertTriangle className="mx-auto text-yellow-500 mb-6 scale-125 animate-pulse" size={48} />
              <h2 className="font-display text-2xl md:text-3xl font-black text-white tracking-widest uppercase">
                ZATEN GİRİŞ YAPILMIŞ
              </h2>
              {scanResult.checkedInAt && (
                <p className="text-xs text-yellow-500 font-semibold mt-2 font-mono uppercase">
                  İlk Giriş: {new Date(scanResult.checkedInAt).toLocaleTimeString('tr-TR')}
                </p>
              )}
            </>
          )}

          {scanResult.status === 'invalid' && (
            <>
              <AlertCircle className="mx-auto text-red-500 mb-6 scale-125" size={48} />
              <h2 className="font-display text-2xl md:text-3xl font-black text-white tracking-widest uppercase">
                GEÇERSİZ BİLET
              </h2>
              <p className="text-sm text-red-400 mt-2 font-semibold uppercase">{scanResult.error}</p>
            </>
          )}

          {/* Details */}
          {scanResult.status !== 'invalid' && (
            <div className="mt-8 bg-black/60 border border-white/5 rounded-2xl p-6 space-y-4 max-w-sm mx-auto text-left">
              <div>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block">Misafir</span>
                <span className="text-base font-bold text-white mt-0.5 block">
                  {scanResult.firstName} {scanResult.lastName}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block">Ekstra Davetli</span>
                  <span className="text-sm font-semibold text-white mt-0.5 block">
                    +{scanResult.guestCount}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block">Bilet Kodu</span>
                  <span className="text-sm font-mono font-bold text-gray-400 mt-0.5 block">
                    {scanResult.code}
                  </span>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={() => setScanResult(null)}
            className="mt-8 bg-white text-black hover:bg-gray-200 font-bold text-xs tracking-widest uppercase px-8 py-3.5 rounded-full transition-colors duration-300 shadow-md cursor-pointer"
          >
            Sıradaki Okutma (Reset)
          </button>
        </div>
      ) : (
        
        /* MAIN INTERACTIVE INTERFACE: SCAN CAMERA OR SEARCH */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* CAMERA SCANNER */}
          <div className="glass-card rounded-3xl p-6 border border-white/5 text-center flex flex-col items-center">
            <h3 className="text-xs uppercase tracking-widest text-gray-400 font-bold mb-4 flex items-center space-x-2">
              <QrCode size={14} className="text-[#FF1E1E]" />
              <span>QR Kamera Okuyucu</span>
            </h3>

            {/* Video Box Viewport */}
            <div className="relative w-full max-w-[320px] aspect-square rounded-2xl border-2 border-dashed border-white/10 bg-black/60 overflow-hidden mb-6 flex items-center justify-center">
              <div id={scannerId} className="w-full h-full" />
              {!scannerActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
                  <QrCode size={40} className="text-gray-600 mb-2" />
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">
                    Kamera Kapalı
                  </span>
                </div>
              )}
            </div>

            {/* Controls */}
            {scannerActive ? (
              <button
                onClick={stopScanner}
                className="bg-red-950/20 hover:bg-red-500 border border-red-500/30 text-white font-bold text-xs tracking-widest uppercase px-6 py-3.5 rounded-xl transition-all duration-300 flex items-center space-x-2 cursor-pointer"
              >
                <Square size={14} />
                <span>Kamerayı Durdur</span>
              </button>
            ) : (
              <button
                onClick={startScanner}
                className="bg-[#FF1E1E] hover:bg-red-700 text-white font-bold text-xs tracking-widest uppercase px-6 py-3.5 rounded-xl shadow-[0_0_15px_rgba(255,30,30,0.3)] hover:shadow-[0_0_25px_rgba(255,30,30,0.6)] transition-all duration-300 flex items-center space-x-2 cursor-pointer"
              >
                <Play size={14} />
                <span>Kamerayı Başlat</span>
              </button>
            )}
          </div>

          {/* MANUAL LOOKUP SEARCH */}
          <div className="glass-card rounded-3xl p-6 border border-white/5 space-y-6">
            <h3 className="text-xs uppercase tracking-widest text-gray-400 font-bold">
              Manuel Kapı Arama & Giriş
            </h3>

            <form onSubmit={handleManualSearch} className="flex gap-2">
              <input
                type="text"
                placeholder="İsim, e-posta veya referans kodu..."
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                className="flex-grow bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-[#FF1E1E] transition-colors duration-300 text-white"
              />
              <button
                type="submit"
                className="bg-white/5 hover:bg-white/10 border border-white/10 p-3 rounded-xl flex items-center justify-center transition-colors duration-300 cursor-pointer"
              >
                <Search size={16} />
              </button>
            </form>

            {/* Results Table */}
            <div className="border border-white/5 rounded-2xl overflow-hidden bg-black/40 max-h-60 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-[9px] text-gray-500 uppercase tracking-widest">
                    <th className="py-2.5 px-4">Misafir</th>
                    <th className="py-2.5 px-2">Durum</th>
                    <th className="py-2.5 px-4 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {searchResults.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-gray-600 uppercase text-[10px] font-semibold">
                        Arama sonucu bulunamadı.
                      </td>
                    </tr>
                  ) : (
                    searchResults.map((res) => (
                      <tr key={res.id} className="hover:bg-white/2 transition-colors duration-300">
                        <td className="py-3 px-4">
                          <span className="font-semibold text-white block">
                            {res.firstName} {res.lastName}
                          </span>
                          <span className="text-[10px] text-gray-500 font-mono">{res.code}</span>
                        </td>
                        <td className="py-3 px-2">
                          {res.checkedIn ? (
                            <span className="text-[9px] uppercase font-bold text-green-400">Giriş Yapmış</span>
                          ) : res.status === 'APPROVED' ? (
                            <span className="text-[9px] uppercase font-bold text-blue-400">Onaylı (Bilet)</span>
                          ) : (
                            <span className="text-[9px] uppercase font-bold text-orange-400">Beklemede</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => triggerManualCheckin(res.qrCodeToken)}
                            disabled={res.checkedIn || res.status !== 'APPROVED'}
                            className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase transition-all duration-300 cursor-pointer ${
                              res.checkedIn || res.status !== 'APPROVED'
                                ? 'border-gray-800 text-gray-600 cursor-not-allowed bg-transparent'
                                : 'border-[#FF1E1E]/30 text-[#FF1E1E] bg-[#FF1E1E]/5 hover:bg-[#FF1E1E] hover:text-white'
                            }`}
                          >
                            Giriş Yap
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
