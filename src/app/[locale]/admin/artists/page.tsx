'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Upload, RefreshCw, Globe, User } from 'lucide-react';

interface Artist {
  id: string;
  name: string;
  imageUrl: string;
  bioTr: string;
  bioEn: string | null;
  bioRu: string | null;
  links: string; // JSON string
  order: number;
}

export default function AdminArtistsPage() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingArtist, setEditingArtist] = useState<Partial<Artist> | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Form Fields
  const [fields, setFields] = useState({
    name: '',
    imageUrl: '',
    bioTr: '',
    bioEn: '',
    bioRu: '',
    soundcloud: '',
    instagram: '',
    spotify: '',
    youtube: '',
    order: 0
  });

  const fetchArtists = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/artists');
      if (res.ok) {
        const data = await res.json();
        setArtists(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtists();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setFields((prev) => ({ ...prev, imageUrl: data.url }));
      } else {
        alert('Resim yüklenemedi.');
      }
    } catch (err) {
      console.error(err);
      alert('Yükleme hatası.');
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (art: Artist) => {
    setEditingArtist(art);
    let parsedLinks = { soundcloud: '', instagram: '', spotify: '', youtube: '' };
    try {
      parsedLinks = JSON.parse(art.links);
    } catch (e) {}

    setFields({
      name: art.name,
      imageUrl: art.imageUrl,
      bioTr: art.bioTr,
      bioEn: art.bioEn || '',
      bioRu: art.bioRu || '',
      soundcloud: parsedLinks.soundcloud || '',
      instagram: parsedLinks.instagram || '',
      spotify: parsedLinks.spotify || '',
      youtube: parsedLinks.youtube || '',
      order: art.order
    });
    setFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu sanatçıyı silmek istediğinize emin misiniz?')) return;

    try {
      const res = await fetch(`/api/admin/artists?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setArtists((prev) => prev.filter((a) => a.id !== id));
      } else {
        alert('Sanatçı silinemedi.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const linksJSON = JSON.stringify({
      soundcloud: fields.soundcloud,
      instagram: fields.instagram,
      spotify: fields.spotify,
      youtube: fields.youtube
    });

    const payload = {
      name: fields.name,
      imageUrl: fields.imageUrl,
      bioTr: fields.bioTr,
      bioEn: fields.bioEn,
      bioRu: fields.bioRu,
      links: linksJSON,
      order: fields.order
    };

    const url = '/api/admin/artists';
    const method = editingArtist ? 'PUT' : 'POST';
    const finalPayload = editingArtist ? { id: editingArtist.id, ...payload } : payload;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalPayload)
      });

      if (res.ok) {
        setFormOpen(false);
        setEditingArtist(null);
        setFields({
          name: '',
          imageUrl: '',
          bioTr: '',
          bioEn: '',
          bioRu: '',
          soundcloud: '',
          instagram: '',
          spotify: '',
          youtube: '',
          order: 0
        });
        fetchArtists();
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
            SANATÇI YÖNETİMİ
          </h1>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-semibold">
            Portföyünüze yeni DJ ve prodüktörler ekleyin, sıralamalarını düzenleyin.
          </p>
        </div>

        {!formOpen && (
          <button
            onClick={() => {
              setEditingArtist(null);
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
        <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 md:p-8 border border-white/5 space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#FF1E1E] border-b border-white/5 pb-3">
            {editingArtist ? 'Sanatçıyı Düzenle' : 'Yeni Sanatçı Ekle'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Multi-lingual Bios */}
            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6 bg-white/2 border border-white/5 rounded-2xl p-6">
              
              {/* TR */}
              <div className="space-y-4">
                <span className="text-[10px] uppercase font-bold text-[#FF1E1E] tracking-widest flex items-center space-x-1">
                  <Globe size={12} />
                  <span>Türkçe (TR) *</span>
                </span>
                <div>
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Sanatçı Adı *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={fields.name}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Biyografi *</label>
                  <textarea
                    name="bioTr"
                    required
                    rows={4}
                    value={fields.bioTr}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white resize-none"
                  />
                </div>
              </div>

              {/* EN */}
              <div className="space-y-4 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6">
                <span className="text-[10px] uppercase font-bold text-blue-400 tracking-widest flex items-center space-x-1">
                  <Globe size={12} />
                  <span>İngilizce (EN)</span>
                </span>
                <div className="pt-8">
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Biography (EN)</label>
                  <textarea
                    name="bioEn"
                    rows={4}
                    value={fields.bioEn}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white resize-none"
                  />
                </div>
              </div>

              {/* RU */}
              <div className="space-y-4 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6">
                <span className="text-[10px] uppercase font-bold text-purple-400 tracking-widest flex items-center space-x-1">
                  <Globe size={12} />
                  <span>Rusça (RU)</span>
                </span>
                <div className="pt-8">
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Биография (RU)</label>
                  <textarea
                    name="bioRu"
                    rows={4}
                    value={fields.bioRu}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white resize-none"
                  />
                </div>
              </div>

            </div>

            {/* Links and static elements */}
            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Sanatçı Fotoğrafı *</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  name="imageUrl"
                  required
                  value={fields.imageUrl}
                  onChange={handleInputChange}
                  className="flex-grow bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                />
                <label className="bg-white/5 hover:bg-white/10 border border-white/10 p-2.5 rounded-xl flex items-center justify-center cursor-pointer transition-colors duration-300">
                  {uploading ? <RefreshCw size={14} className="animate-spin text-gray-500" /> : <Upload size={14} className="text-gray-400" />}
                  <input type="file" onChange={handleImageUpload} accept="image/*" className="hidden" />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Sıralama Önceliği (Order)</label>
              <input
                type="number"
                name="order"
                value={fields.order}
                onChange={handleInputChange}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
            </div>

            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-white/5">
              <div>
                <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">SoundCloud Link</label>
                <input
                  type="text"
                  name="soundcloud"
                  value={fields.soundcloud}
                  onChange={handleInputChange}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Instagram Link</label>
                <input
                  type="text"
                  name="instagram"
                  value={fields.instagram}
                  onChange={handleInputChange}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Spotify Link</label>
                <input
                  type="text"
                  name="spotify"
                  value={fields.spotify}
                  onChange={handleInputChange}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">YouTube Link</label>
                <input
                  type="text"
                  name="youtube"
                  value={fields.youtube}
                  onChange={handleInputChange}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                />
              </div>
            </div>

          </div>

          <div className="border-t border-white/5 pt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingArtist(null);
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
                  <th className="py-4 px-6">Sanatçı</th>
                  <th className="py-4 px-6">Biyografi (TR)</th>
                  <th className="py-4 px-4 text-center">Sıralama (Order)</th>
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
                ) : artists.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-500 uppercase font-medium">
                      Kayıtlı sanatçı bulunamadı.
                    </td>
                  </tr>
                ) : (
                  artists.map((art) => (
                    <tr key={art.id} className="hover:bg-white/2 transition-colors duration-300">
                      <td className="py-4 px-6 font-medium text-white flex items-center space-x-4">
                        <div className="relative w-10 h-10 rounded-full overflow-hidden border border-white/10 flex-shrink-0">
                          <img src={art.imageUrl} alt={art.name} className="object-cover w-full h-full" />
                        </div>
                        <span className="font-bold text-white uppercase tracking-wide">{art.name}</span>
                      </td>
                      <td className="py-4 px-6 text-gray-400 max-w-sm truncate">
                        {art.bioTr}
                      </td>
                      <td className="py-4 px-4 text-center font-bold text-gray-300">
                        {art.order}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => handleEdit(art)}
                          className="p-2 border border-white/10 text-gray-400 hover:text-white rounded-xl hover:bg-white/5 transition-all duration-300 cursor-pointer"
                          title="Düzenle"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => handleDelete(art.id)}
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
