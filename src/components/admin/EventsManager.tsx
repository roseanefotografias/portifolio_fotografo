import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Unlock, Plus, Trash2, Edit2, Save, Upload, Image as ImageIcon, DollarSign, Gift, ArrowLeft, Star, X } from "lucide-react";
import Image from "next/image";

type Photo = { id: string; src: string; is_free: boolean; is_teaser?: boolean };
type EventObj = { id: string; title: string; date: string; isLocked: boolean; password?: string; pricePerPhoto: number; photos: Photo[] };

export function EventsManager() {
  const [events, setEvents] = useState<EventObj[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEventData, setEditingEventData] = useState<Partial<EventObj>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- BUSCA DADOS DO BANCO ---
  const fetchEvents = async () => {
    const res = await fetch("/api/admin/events");
    const data = await res.json();
    setEvents(data);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // --- LÓGICA DO MODAL DE EVENTO ---
  const handleOpenCreateModal = () => {
    setEditingEventData({ title: "", date: "", isLocked: true, password: "", pricePerPhoto: 15.00 });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (ev: EventObj) => {
    setEditingEventData({ ...ev });
    setIsModalOpen(true);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingEventData.id ? "PUT" : "POST";

    await fetch("/api/admin/events", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingEventData)
    });

    await fetchEvents(); // Atualiza a lista após salvar
    setIsModalOpen(false);
  };

  const handleDeleteEvent = async (id: string) => {
    if(confirm("Tem certeza que deseja excluir esta galeria inteira?")) {
      await fetch(`/api/admin/events?id=${id}`, { method: "DELETE" });
      await fetchEvents();
      if (selectedEventId === id) setSelectedEventId(null);
    }
  };

  // --- LÓGICA DAS FOTOS ---
  const handleUploadSimulado = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newPhotos = Array.from(files).map((file, i) => ({
        id: `up_${Date.now()}_${i}`,
        src: URL.createObjectURL(file),
        is_free: false,
        is_teaser: false
      }));
      setEvents(prev => prev.map(ev => ev.id === selectedEventId ? { ...ev, photos: [...ev.photos, ...newPhotos] } : ev));
    }
  };

  const togglePhotoType = (photoId: string) => {
    setEvents(prev => prev.map(ev => {
      if (ev.id !== selectedEventId) return ev;
      return { ...ev, photos: ev.photos.map(p => p.id === photoId ? { ...p, is_free: !p.is_free } : p) };
    }));
  };

  const toggleTeaser = (photoId: string) => {
    setEvents(prev => prev.map(ev => {
      if (ev.id !== selectedEventId) return ev;
      const photo = ev.photos.find(p => p.id === photoId);
      if (!photo) return ev;
      const currentTeasers = ev.photos.filter(p => p.is_teaser).length;
      if (!photo.is_teaser && currentTeasers >= 3) {
        alert("Você só pode definir até 3 fotos como teaser para a tela de bloqueio.");
        return ev;
      }
      return { ...ev, photos: ev.photos.map(p => p.id === photoId ? { ...p, is_teaser: !p.is_teaser } : p) };
    }));
  };

  const deletePhoto = (photoId: string) => {
    setEvents(prev => prev.map(ev => {
      if (ev.id !== selectedEventId) return ev;
      return { ...ev, photos: ev.photos.filter(p => p.id !== photoId) };
    }));
  };

  // --- RENDERIZAÇÃO: LISTA DE EVENTOS ---
  if (!selectedEventId) {
    return (
      <div className="space-y-6 relative">
        <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
          <div>
            <h3 className="text-xl font-bold text-primary">Gerenciador de Galerias</h3>
            <p className="text-sm text-neutral-500">Crie eventos, gere senhas e faça o upload das fotos entregues.</p>
          </div>
          <button onClick={handleOpenCreateModal} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-accent transition-colors text-sm font-medium">
            <Plus size={16} /> Novo Evento
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(ev => (
            <div key={ev.id} className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden flex flex-col">
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase flex items-center gap-1 ${ev.isLocked ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {ev.isLocked ? <><Lock size={12}/> Protegida</> : <><Unlock size={12}/> Pública</>}
                  </span>
                  <span className="text-xs text-neutral-400 font-medium">{ev.date}</span>
                </div>
                <h4 className="font-bold text-lg text-primary mb-1">{ev.title}</h4>
                <p className="text-sm text-neutral-500 flex items-center gap-1">
                  <ImageIcon size={14}/> {ev.photos.length} fotos carregadas
                </p>
                <p className="text-sm text-neutral-500 flex items-center gap-1 mt-1">
                  <DollarSign size={14}/> R$ {ev.pricePerPhoto.toFixed(2)} / foto extra
                </p>
              </div>
              <div className="border-t border-neutral-100 p-3 bg-neutral-50 flex gap-2">
                <button onClick={() => setSelectedEventId(ev.id)} className="flex-1 bg-white border border-neutral-200 text-primary py-2 rounded font-medium text-sm hover:border-accent hover:text-accent transition-colors">
                  Gerenciar Fotos
                </button>
                <button onClick={() => handleOpenEditModal(ev)} className="px-3 bg-white border border-neutral-200 text-neutral-600 rounded hover:bg-neutral-100 transition-colors"><Edit2 size={16}/></button>
                <button onClick={() => handleDeleteEvent(ev.id)} className="px-3 bg-white border border-neutral-200 text-red-500 rounded hover:bg-red-50 transition-colors"><Trash2 size={16}/></button>
              </div>
            </div>
          ))}
        </div>

        <EventModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} eventData={editingEventData} setEventData={setEditingEventData} onSave={handleSaveEvent} />
      </div>
    );
  }

  // --- RENDERIZAÇÃO: GERENCIAMENTO DE FOTOS DO EVENTO SELECIONADO ---
  const event = events.find(e => e.id === selectedEventId)!;
  const teaserCount = event.photos.filter(p => p.is_teaser).length;

  return (
    <div className="space-y-6 relative">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
        <button onClick={() => setSelectedEventId(null)} className="flex items-center gap-2 text-neutral-500 hover:text-accent font-medium text-sm mb-4">
          <ArrowLeft size={16} /> Voltar para Eventos
        </button>
        <div className="flex justify-between items-end flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold text-primary">{event.title}</h2>
            <div className="flex flex-wrap gap-4 mt-2 text-sm text-neutral-600">
              <span className="flex items-center gap-1"><Lock size={14}/> Senha: <strong>{event.isLocked ? event.password : 'Galeria Pública'}</strong></span>
              <span className="flex items-center gap-1"><DollarSign size={14}/> Preço/Foto: <strong>R$ {event.pricePerPhoto.toFixed(2)}</strong></span>
            </div>
          </div>
          <button onClick={() => handleOpenEditModal(event)} className="flex items-center gap-2 border border-neutral-300 text-neutral-700 px-4 py-2 rounded hover:bg-neutral-50 text-sm font-medium">
            <Edit2 size={16} /> Editar Configurações
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
        <div className="flex flex-wrap justify-between items-center mb-6 border-b border-neutral-100 pb-4 gap-4">
          <div>
            <h3 className="text-lg font-bold text-primary flex items-center gap-2">
              <ImageIcon size={20}/> Acervo de Fotos ({event.photos.length})
            </h3>
            <p className="text-sm text-neutral-500 mt-1">Fotos marcadas com a estrela formam o Teaser da página de bloqueio ({teaserCount}/3).</p>
          </div>
          <input type="file" multiple accept="image/*" ref={fileInputRef} onChange={handleUploadSimulado} className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition-colors text-sm font-bold shadow-sm">
            <Upload size={16} /> Fazer Upload
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {event.photos.map(photo => (
            <div key={photo.id} className={`relative aspect-[3/4] rounded-lg overflow-hidden border-2 transition-all group ${photo.is_free ? 'border-emerald-400 shadow-md' : 'border-neutral-200'}`}>
              <Image src={photo.src} alt="Foto" fill className="object-cover" />
              
              <div className="absolute top-2 left-2 flex flex-col gap-1 z-20">
                <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 shadow-sm ${photo.is_free ? 'bg-emerald-500 text-white' : 'bg-white/90 text-neutral-500'}`}>
                  {photo.is_free ? <><Gift size={10}/> Cortesia</> : <><DollarSign size={10}/> Paga</>}
                </div>
                {photo.is_teaser && (
                  <div className="bg-amber-400 text-white px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 shadow-sm">
                    <Star size={10} className="fill-white" /> Teaser
                  </div>
                )}
              </div>

              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-center items-center gap-2 z-10">
                <button 
                  onClick={() => toggleTeaser(photo.id)}
                  className={`px-3 py-1.5 rounded text-xs font-bold w-36 flex items-center justify-center gap-2 transition-colors ${photo.is_teaser ? 'bg-amber-400 text-white hover:bg-amber-500' : 'bg-neutral-600 text-white hover:bg-amber-400'}`}
                >
                  <Star size={14} className={photo.is_teaser ? "fill-white" : ""} /> {photo.is_teaser ? "Remover Teaser" : "Definir Teaser"}
                </button>
                <button 
                  onClick={() => togglePhotoType(photo.id)}
                  className={`px-3 py-1.5 rounded text-xs font-bold w-36 flex items-center justify-center gap-2 transition-colors ${photo.is_free ? 'bg-white text-primary hover:bg-neutral-200' : 'bg-emerald-500 text-white hover:bg-emerald-600'}`}
                >
                  {photo.is_free ? "Tornar Paga" : "Dar Cortesia"}
                </button>
                <button onClick={() => deletePhoto(photo.id)} className="px-3 py-1.5 rounded text-xs font-bold w-36 flex items-center justify-center gap-2 bg-red-500 text-white hover:bg-red-600 transition-colors mt-2">
                  <Trash2 size={14} /> Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <EventModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} eventData={editingEventData} setEventData={setEditingEventData} onSave={handleSaveEvent} />
    </div>
  );
}

function EventModal({ isOpen, onClose, eventData, setEventData, onSave }: any) {
  if (!isOpen) return null;
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden z-10">
          <div className="bg-primary p-4 flex justify-between items-center text-white">
            <h3 className="font-bold">{eventData.id ? "Editar Configurações" : "Criar Novo Evento"}</h3>
            <button onClick={onClose} className="hover:text-accent transition-colors"><X size={20}/></button>
          </div>
          <form onSubmit={onSave} className="p-6 space-y-4">
            <div>
              <label className="text-xs font-bold text-neutral-500 uppercase">Título da Galeria</label>
              <input type="text" required value={eventData.title || ""} onChange={e => setEventData({...eventData, title: e.target.value})} className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase">Data do Evento</label>
                <input type="text" required value={eventData.date || ""} onChange={e => setEventData({...eventData, date: e.target.value})} className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent" />
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase">Preço p/ Foto Extra (R$)</label>
                <input type="number" step="0.01" required value={eventData.pricePerPhoto || ""} onChange={e => setEventData({...eventData, pricePerPhoto: parseFloat(e.target.value)})} className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent" />
              </div>
            </div>
            <div className="p-4 border border-neutral-200 rounded-lg bg-neutral-50 space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={eventData.isLocked || false} onChange={e => setEventData({...eventData, isLocked: e.target.checked})} className="w-4 h-4 text-accent border-gray-300 rounded focus:ring-accent" />
                <span className="text-sm font-bold text-primary flex items-center gap-1"><Lock size={14}/> Galeria Protegida por Senha</span>
              </label>
              {eventData.isLocked && (
                <div>
                  <label className="text-xs font-bold text-neutral-500 uppercase">Senha de Acesso</label>
                  <input type="text" value={eventData.password || ""} onChange={e => setEventData({...eventData, password: e.target.value})} className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent" />
                </div>
              )}
            </div>
            <div className="pt-4 flex justify-end gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-neutral-500 hover:text-neutral-700 font-medium">Cancelar</button>
              <button type="submit" className="px-6 py-2 bg-primary text-white rounded text-sm font-bold hover:bg-accent transition-colors flex items-center gap-2"><Save size={16}/> Salvar Galeria</button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}