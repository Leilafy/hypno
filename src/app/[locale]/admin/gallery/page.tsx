'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Upload, RefreshCw } from 'lucide-react';

interface GalleryItem {
  id: string;
  imageUrl: string;
  order: number;
}

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<Partial<GalleryItem> | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Form Fields
  const [fields, setFields] = useState({
    imageUrl: '',
    order: 0
  });

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/gallery');
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleEdit = (item: GalleryItem) => {
    setEditingItem(item);
    setFields({
      imageUrl: item.imageUrl,
      order: item.order
    });
    setFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu görseli silmek istediğinize emin misiniz?')) return;

    try {
      const res = await fetch(`/api/admin/gallery?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== id));
      } else {
        alert('Görsel silinemedi.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const url = '/api/admin/gallery';
    const method = editingItem ? 'PUT' : 'POST';
    const payload = editingItem ? { id: editingItem.id, ...fields } : fields;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setFormOpen(false);
        setEditingItem(null);
        setFields({
          imageUrl: '',
          order: 0
        });
        fetchItems();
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
            GALERİ YÖNETİMİ
          </h1>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-semibold">
            Galeriye yeni fotoğraflar yükleyin ve sıralamalarını düzenleyin.
          </p>
        </div>

        {!formOpen && (
          <button
            onClick={() => {
              setEditingItem(null);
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
            {editingItem ? 'Görseli Düzenle' : 'Yeni Görsel Ekle'}
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase text-gray-400 font-bold mb-1.5">Görsel (URL veya Yükle) *</label>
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
          </div>

          <div className="border-t border-white/5 pt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingItem(null);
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
        
        /* GRID LIST WITH LARGE IMAGE PREVIEWS */
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {loading ? (
            <div className="col-span-4 text-center py-12 text-xs text-gray-500 uppercase tracking-widest animate-pulse font-semibold">
              Yükleniyor...
            </div>
          ) : items.length === 0 ? (
            <div className="col-span-4 text-center py-12 text-xs text-gray-500 uppercase tracking-widest font-semibold">
              Galeriye yüklenmiş görsel bulunamadı.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="glass-card rounded-2xl border border-white/5 overflow-hidden group flex flex-col justify-between"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black border-b border-white/5">
                  <img src={item.imageUrl} alt="Gallery thumb" className="object-cover w-full h-full" />
                </div>
                
                <div className="p-4 flex items-center justify-between text-xs">
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                    Sıra: {item.order}
                  </span>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-1.5 border border-white/10 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors duration-300 cursor-pointer"
                      title="Düzenle"
                    >
                      <Edit2 size={10} />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 border border-red-500/20 text-[#FF1E1E] hover:text-white rounded-lg hover:bg-[#FF1E1E]/20 transition-colors duration-300 cursor-pointer"
                      title="Sil"
                    >
                      <Trash2 size={10} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
