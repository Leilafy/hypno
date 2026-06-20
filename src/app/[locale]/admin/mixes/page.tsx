'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Music } from 'lucide-react';

interface Mix {
  id: string;
  title: string;
  platform: string;
  embedUrl: string;
}

export default function AdminMixesPage() {
  const [mixes, setMixes] = useState<Mix[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingMix, setEditingMix] = useState<Partial<Mix> | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  // Form Fields
  const [fields, setFields] = useState({
    title: '',
    platform: 'SOUNDCLOUD',
    embedUrl: ''
  });

  const fetchMixes = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/mixes');
      if (res.ok) {
        const data = await res.json();
        setMixes(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMixes();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = (mix: Mix) => {
    setEditingMix(mix);
    setFields({
      title: mix.title,
      platform: mix.platform,
      embedUrl: mix.embedUrl
    });
    setFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu miksi silmek istediğinize emin misiniz?')) return;

    try {
      const res = await fetch(`/api/admin/mixes?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setMixes((prev) => prev.filter((m) => m.id !== id));
      } else {
        alert('Mikis silinemedi.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const url = '/api/admin/mixes';
    const method = editingMix ? 'PUT' : 'POST';
    const payload = editingMix ? { id: editingMix.id, ...fields } : fields;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setFormOpen(false);
        setEditingMix(null);
        setFields({
          title: '',
          platform: 'SOUNDCLOUD',
          embedUrl: ''
        });
        fetchMixes();
      } else {
        alert('İşlem başarısız.');
      }
    } catch (err) {
      console.error(err);
      alert('Sistem hatası.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-black text-white uppercase tracking-wider">
            MIX VE VİDEO YÖNETİMİ
          </h1>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-semibold">
            SoundCloud ve YouTube oynatıcı embed kodlarını yönetin.
          </p>
        </div>

        {!formOpen && (
          <button
            onClick={() => {
              setEditingMix(null);
              setFormOpen(true);
            }}
            className="bg-[#FF1E1E] hover:bg-red-700 text-white font-bold text-xs tracking-widest uppercase px-5 py-3 rounded-xl flex items-center space-x-2 transition-all duration-300 shadow-[0_0_15px_rgba(255,30,30,0.3)] cursor-pointer"
          >
            <Plus size={16} />
            <span>Yeni Ekle</span>
          </button>
        )}
      </div>

      {formOpen ? (
        
        /* FORM PANEL */
        <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 md:p-8 border border-white/5 space-y-6 max-w-xl mx-auto">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#FF1E1E] border-b border-white/5 pb-3">
            {editingMix ? 'Miksi Düzenle' : 'Yeni Mix/Video Ekle'}
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Başlık *</label>
              <input
                type="text"
                name="title"
                required
                value={fields.title}
                onChange={handleInputChange}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Platform *</label>
              <select
                name="platform"
                value={fields.platform}
                onChange={handleInputChange}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              >
                <option value="SOUNDCLOUD">SoundCloud</option>
                <option value="YOUTUBE">YouTube</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Embed URL *</label>
              <input
                type="text"
                name="embedUrl"
                required
                placeholder={fields.platform === 'SOUNDCLOUD' ? 'https://w.soundcloud.com/player/?url=...' : 'https://www.youtube.com/embed/...'}
                value={fields.embedUrl}
                onChange={handleInputChange}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
              <span className="block text-[9px] text-gray-500 mt-1 font-mono uppercase">
                SOUNDCLOUD: w.soundcloud.com/player/?url... | YOUTUBE: youtube.com/embed/... linkini giriniz.
              </span>
            </div>
          </div>

          <div className="border-t border-white/5 pt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingMix(null);
              }}
              className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs tracking-widest uppercase px-5 py-3 rounded-xl transition-colors duration-300 cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              className="bg-[#FF1E1E] hover:bg-red-700 text-white font-bold text-xs tracking-widest uppercase px-5 py-3 rounded-xl transition-colors duration-300 shadow-md cursor-pointer"
            >
              Kaydet
            </button>
          </div>
        </form>
      ) : (
        
        /* TABLE LIST */
        <div className="glass-card rounded-3xl border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-black/45 text-[10px] text-gray-500 uppercase tracking-widest">
                  <th className="py-4 px-6">Mix / Video</th>
                  <th className="py-4 px-6">Platform</th>
                  <th className="py-4 px-6">Embed URL</th>
                  <th className="py-4 px-6 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-500 uppercase font-semibold animate-pulse">
                      Yükleniyor...
                    </td>
                  </tr>
                ) : mixes.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-500 uppercase font-medium">
                      Kayıtlı mix bulunamadı.
                    </td>
                  </tr>
                ) : (
                  mixes.map((mix) => (
                    <tr key={mix.id} className="hover:bg-white/2 transition-colors duration-300">
                      <td className="py-4 px-6 font-medium text-white flex items-center space-x-3">
                        <Music size={14} className="text-[#FF1E1E]" />
                        <span className="font-bold text-white uppercase tracking-wide">{mix.title}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                            mix.platform === 'SOUNDCLOUD' ? 'text-orange-500 bg-orange-500/10' : 'text-red-500 bg-red-500/10'
                          }`}
                        >
                          {mix.platform}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-gray-500 font-mono select-all truncate max-w-xs">
                        {mix.embedUrl}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => handleEdit(mix)}
                          className="p-2 border border-white/10 text-gray-400 hover:text-white rounded-xl hover:bg-white/5 transition-all duration-300 cursor-pointer"
                          title="Düzenle"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => handleDelete(mix.id)}
                          className="p-2 border border-red-500/20 text-[#FF1E1E] hover:text-white rounded-xl hover:bg-[#FF1E1E]/20 transition-all duration-300 cursor-pointer"
                          title="Sil"
                        >
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
