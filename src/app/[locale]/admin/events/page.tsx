'use client';

import { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, Edit2, Check, X, Upload, Globe, RefreshCw } from 'lucide-react';

interface Event {
  id: string;
  slug: string;
  titleTr: string;
  titleEn: string | null;
  titleRu: string | null;
  descriptionTr: string;
  descriptionEn: string | null;
  descriptionRu: string | null;
  venueTr: string;
  venueEn: string | null;
  venueRu: string | null;
  address: string;
  city: string;
  date: string;
  imageUrl: string;
  lineUp: string;
  ticketUrl: string | null;
  capacity: number;
  isPublished: boolean;
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState<Partial<Event> | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  
  // File upload state
  const [uploading, setUploading] = useState(false);

  // Form Fields
  const [fields, setFields] = useState({
    titleTr: '',
    titleEn: '',
    titleRu: '',
    descriptionTr: '',
    descriptionEn: '',
    descriptionRu: '',
    venueTr: '',
    venueEn: '',
    venueRu: '',
    address: '',
    city: 'Antalya',
    date: '',
    imageUrl: '',
    lineUp: '',
    ticketUrl: '',
    capacity: 500,
    isPublished: false
  });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/events');
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFields((prev) => ({ ...prev, [name]: val }));
  };

  // Image Upload handler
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

  const handleEdit = (evt: Event) => {
    setEditingEvent(evt);
    setFields({
      titleTr: evt.titleTr,
      titleEn: evt.titleEn || '',
      titleRu: evt.titleRu || '',
      descriptionTr: evt.descriptionTr,
      descriptionEn: evt.descriptionEn || '',
      descriptionRu: evt.descriptionRu || '',
      venueTr: evt.venueTr,
      venueEn: evt.venueEn || '',
      venueRu: evt.venueRu || '',
      address: evt.address,
      city: evt.city,
      // convert ISO string to datetime-local value (YYYY-MM-DDThh:mm)
      date: new Date(evt.date).toISOString().slice(0, 16),
      imageUrl: evt.imageUrl,
      lineUp: evt.lineUp,
      ticketUrl: evt.ticketUrl || '',
      capacity: evt.capacity,
      isPublished: evt.isPublished
    });
    setFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu etkinliği silmek istediğinize emin misiniz? Whitelist başvuruları da silinecektir.')) return;

    try {
      const res = await fetch(`/api/admin/events?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setEvents((prev) => prev.filter((e) => e.id !== id));
      } else {
        alert('Etkinlik silinemedi.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const url = '/api/admin/events';
    const method = editingEvent ? 'PUT' : 'POST';
    const payload = editingEvent ? { id: editingEvent.id, ...fields } : fields;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setFormOpen(false);
        setEditingEvent(null);
        setFields({
          titleTr: '',
          titleEn: '',
          titleRu: '',
          descriptionTr: '',
          descriptionEn: '',
          descriptionRu: '',
          venueTr: '',
          venueEn: '',
          venueRu: '',
          address: '',
          city: 'Antalya',
          date: '',
          imageUrl: '',
          lineUp: '',
          ticketUrl: '',
          capacity: 500,
          isPublished: false
        });
        fetchEvents();
      } else {
        const errData = await res.json();
        alert(`Hata: ${errData.error || 'İşlem başarısız.'}`);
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
            ETKİNLİK YÖNETİMİ
          </h1>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-semibold">
            Yeni etkinlikler ekleyin, yayına alın ve afişlerini güncelleyin.
          </p>
        </div>

        {!formOpen && (
          <button
            onClick={() => {
              setEditingEvent(null);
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
        
        /* CREATE / EDIT FORM PANEL */
        <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 md:p-8 border border-white/5 space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#FF1E1E] border-b border-white/5 pb-3">
            {editingEvent ? 'Etkinliği Düzenle' : 'Yeni Etkinlik Oluştur'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Dynamic Multi-lingual fields TR / EN / RU */}
            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6 bg-white/2 border border-white/5 rounded-2xl p-6">
              
              {/* TR Fields (Zorunlu) */}
              <div className="space-y-4">
                <span className="text-[10px] uppercase font-bold text-[#FF1E1E] tracking-widest flex items-center space-x-1">
                  <Globe size={12} />
                  <span>Türkçe (TR - Varsayılan) *</span>
                </span>
                <div>
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Etkinlik Adı *</label>
                  <input
                    type="text"
                    name="titleTr"
                    required
                    value={fields.titleTr}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Açıklama *</label>
                  <textarea
                    name="descriptionTr"
                    required
                    rows={4}
                    value={fields.descriptionTr}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Mekan *</label>
                  <input
                    type="text"
                    name="venueTr"
                    required
                    value={fields.venueTr}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                  />
                </div>
              </div>

              {/* EN Fields */}
              <div className="space-y-4 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6">
                <span className="text-[10px] uppercase font-bold text-blue-400 tracking-widest flex items-center space-x-1">
                  <Globe size={12} />
                  <span>İngilizce (EN - Opsiyonel)</span>
                </span>
                <div>
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Event Name</label>
                  <input
                    type="text"
                    name="titleEn"
                    value={fields.titleEn}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Description</label>
                  <textarea
                    name="descriptionEn"
                    rows={4}
                    value={fields.descriptionEn}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Venue</label>
                  <input
                    type="text"
                    name="venueEn"
                    value={fields.venueEn}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                  />
                </div>
              </div>

              {/* RU Fields */}
              <div className="space-y-4 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6">
                <span className="text-[10px] uppercase font-bold text-purple-400 tracking-widest flex items-center space-x-1">
                  <Globe size={12} />
                  <span>Rusça (RU - Opsiyonel)</span>
                </span>
                <div>
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Название события</label>
                  <input
                    type="text"
                    name="titleRu"
                    value={fields.titleRu}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Описание</label>
                  <textarea
                    name="descriptionRu"
                    rows={4}
                    value={fields.descriptionRu}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Место проведения</label>
                  <input
                    type="text"
                    name="venueRu"
                    value={fields.venueRu}
                    onChange={handleInputChange}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
                  />
                </div>
              </div>

            </div>

            {/* Static Fields */}
            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Adres *</label>
              <input
                type="text"
                name="address"
                required
                value={fields.address}
                onChange={handleInputChange}
                placeholder="Örn: Lara Beach 5. Oba"
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Şehir *</label>
              <input
                type="text"
                name="city"
                required
                value={fields.city}
                onChange={handleInputChange}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Tarih Saat *</label>
              <input
                type="datetime-local"
                name="date"
                required
                value={fields.date}
                onChange={handleInputChange}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Afiş Resmi (URL veya Yükle) *</label>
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
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Line-Up (Virgülle Ayırın)</label>
              <input
                type="text"
                name="lineUp"
                value={fields.lineUp}
                onChange={handleInputChange}
                placeholder="Örn: Jean Marin, Konuk DJ"
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Kapasite *</label>
              <input
                type="number"
                name="capacity"
                required
                value={fields.capacity}
                onChange={handleInputChange}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Harici Bilet Linki (Opsiyonel)</label>
              <input
                type="text"
                name="ticketUrl"
                value={fields.ticketUrl}
                onChange={handleInputChange}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#FF1E1E] text-white"
              />
            </div>

            <div className="flex items-center pt-8">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={fields.isPublished}
                  onChange={(e) => setFields((prev) => ({ ...prev, isPublished: e.target.checked }))}
                  className="rounded border-white/10 bg-black/60 text-[#FF1E1E] focus:ring-0 w-4 h-4"
                />
                <span className="text-xs font-bold uppercase tracking-wider text-gray-300">Yayında mı? (Publish)</span>
              </label>
            </div>

          </div>

          {/* Form Actions */}
          <div className="border-t border-white/5 pt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingEvent(null);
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
        
        /* EVENTS LIST TABLE */
        <div className="glass-card rounded-3xl border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-black/45 text-[10px] text-gray-500 uppercase tracking-widest">
                  <th className="py-4 px-6">Etkinlik</th>
                  <th className="py-4 px-4">Tarih</th>
                  <th className="py-4 px-4">Mekan / Şehir</th>
                  <th className="py-4 px-4 text-center">Kapasite</th>
                  <th className="py-4 px-4">Durum</th>
                  <th className="py-4 px-6 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-500 uppercase font-semibold animate-pulse">
                      Yükleniyor...
                    </td>
                  </tr>
                ) : events.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-500 uppercase font-medium">
                      Kayıtlı etkinlik bulunamadı.
                    </td>
                  </tr>
                ) : (
                  events.map((evt) => (
                    <tr key={evt.id} className="hover:bg-white/2 transition-colors duration-300">
                      <td className="py-4 px-6 font-medium text-white flex items-center space-x-4">
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-white/10 flex-shrink-0">
                          <img src={evt.imageUrl} alt={evt.titleTr} className="object-cover w-full h-full" />
                        </div>
                        <div>
                          <span className="font-bold text-white block uppercase tracking-wide">{evt.titleTr}</span>
                          <span className="block text-[9px] text-gray-500 font-mono mt-0.5">{evt.slug}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-300">
                        {new Date(evt.date).toLocaleString('tr-TR')}
                      </td>
                      <td className="py-4 px-4 text-gray-400">
                        <div>{evt.venueTr}</div>
                        <div className="text-[10px] text-gray-500">{evt.city}</div>
                      </td>
                      <td className="py-4 px-4 text-center font-bold text-gray-300">
                        {evt.capacity}
                      </td>
                      <td className="py-4 px-4">
                        {evt.isPublished ? (
                          <span className="text-[9px] uppercase font-bold text-green-500 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-full">
                            Yayında
                          </span>
                        ) : (
                          <span className="text-[9px] uppercase font-bold text-gray-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full">
                            Taslak
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => handleEdit(evt)}
                          className="p-2 border border-white/10 text-gray-400 hover:text-white rounded-xl hover:bg-white/5 transition-all duration-300 cursor-pointer"
                          title="Düzenle"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => handleDelete(evt.id)}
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
