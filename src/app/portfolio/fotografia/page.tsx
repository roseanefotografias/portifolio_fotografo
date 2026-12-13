"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Lock, Unlock, Eye, X, ArrowRight, Maximize2 } from "lucide-react";

// --- MOCKS SEGUROS ---
const portfolioSamples = [
  { id: 1, src: "/images/portfolio/1.jpg", category: "Casamento" },
  { id: 2, src: "/images/portfolio/2.jpg", category: "Pré-Wedding" },
  { id: 3, src: "/images/portfolio/3.jpg", category: "Casal" },
];

const clientEvents = [
  {
    id: "evt_123",
    title: "Pré-wedding de Álex e Isabelle",
    category: "Pré-Wedding",
    date: "15 Mai 2026",
    isLocked: true,
    coverUrl: "/images/portfolio/cover-alex-isa.jpg",
    teaserPhotos: [
      "/images/portfolio/teaser1.jpg",
      "/images/portfolio/teaser2.jpg",
      "/images/portfolio/teaser3.jpg",
    ],
  },
  {
    id: "evt_124",
    title: "Casamento Civil de Ana e Carlos",
    category: "Casamento",
    date: "10 Abr 2026",
    isLocked: false,
    coverUrl: "/images/portfolio/cover-ana-carlos.jpg",
    teaserPhotos: [],
  }
];

const categories = ["Todos", "Casamento", "Pré-Wedding", "Casal", "Retrato"];

export default function FotografiaPage() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  
  // Estados para o Modal de Senha do Evento (Teaser)
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [password, setPassword] = useState("");
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Estado para o Lightbox Geral (Expansão de fotos do portfólio ou do teaser)
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);

  const filteredSamples = activeCategory === "Todos" 
    ? portfolioSamples 
    : portfolioSamples.filter(s => s.category === activeCategory);

  const filteredEvents = activeCategory === "Todos"
    ? clientEvents
    : clientEvents.filter(e => e.category === activeCategory);

  const handleEventClick = (evento: any) => {
    if (!evento.isLocked) {
      window.location.href = `/evento/${evento.id}`;
      return;
    }
    setSelectedEvent(evento);
    setErrorMsg("");
    setPassword("");
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUnlocking(true);
    setErrorMsg("");

    setTimeout(() => {
      if (password === "1234") {
        window.location.href = `/evento/${selectedEvent.id}?unlocked=true`;
      } else {
        setErrorMsg("Senha incorreta. Tente novamente.");
        setIsUnlocking(false);
      }
    }, 1000);
  };

  return (
    <main className="min-h-screen bg-neutral-50 pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Cabeçalho da Página */}
        <div className="text-center mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-primary mb-4 tracking-tight uppercase"
          >
            Portfólio de Fotografia
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-neutral-600 max-w-2xl mx-auto text-lg"
          >
            Explore meus melhores trabalhos ou acesse a galeria privada do seu evento.
          </motion.p>
        </div>

        {/* Filtros de Categoria */}
        <div className="flex flex-wrap justify-center gap-3 mb-16">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                activeCategory === cat 
                  ? "bg-accent text-white shadow-md" 
                  : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* SESSÃO 1: Amostras de Portfólio Geral (Primeiro) */}
        <div className="mb-24">
          <h2 className="text-2xl font-bold text-primary mb-8 border-b border-neutral-200 pb-4">
            Amostras do Portfólio
          </h2>
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredSamples.map((item) => (
              <div 
                key={item.id} 
                onClick={() => setExpandedPhoto(item.src)}
                className="break-inside-avoid relative rounded-xl overflow-hidden bg-neutral-200 group aspect-auto min-h-[300px] cursor-pointer shadow-sm hover:shadow-md transition-all duration-300"
              >
                 <div className="absolute inset-0 flex items-center justify-center text-neutral-400 text-sm">
                   [Amostra: {item.src}]
                 </div>
                 <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <Maximize2 className="text-white w-8 h-8" />
                 </div>
              </div>
            ))}
          </div>
        </div>

        {/* SESSÃO 2: Galerias de Clientes (Segundo) */}
        {filteredEvents.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-primary mb-8 border-b border-neutral-200 pb-4">
              Galerias de Clientes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredEvents.map((evento, index) => (
                <motion.div
                  key={evento.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  onClick={() => handleEventClick(evento)}
                  className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer border border-neutral-100 flex flex-col"
                >
                  <div className="aspect-[4/3] relative overflow-hidden bg-neutral-200 w-full">
                    <div className="absolute inset-0 bg-neutral-300 flex items-center justify-center text-neutral-500 text-sm">
                      [Capa: {evento.coverUrl}]
                    </div>
                    <div className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 backdrop-blur-sm shadow-sm text-primary">
                      {evento.isLocked ? <Lock size={18} /> : <Unlock size={18} />}
                    </div>
                  </div>
                  
                  <div className="p-6 bg-white flex-grow flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-bold text-accent uppercase tracking-wider mb-2 block">
                        {evento.category} • {evento.date}
                      </span>
                      <h3 className="text-lg font-bold text-primary mb-2 line-clamp-2">
                        {evento.title}
                      </h3>
                    </div>
                    <div className="flex items-center text-sm text-neutral-500 font-medium group-hover:text-accent transition-colors mt-4">
                      {evento.isLocked ? "Acessar galeria privada" : "Ver galeria completa"}
                      <ArrowRight size={16} className="ml-2" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODAL DO TEASER (SOLICITAÇÃO DE SENHA) */}
      <AnimatePresence>
        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedEvent(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl z-10 custom-scrollbar max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setSelectedEvent(null)}
                className="absolute top-4 right-4 z-20 p-2 text-white hover:text-accent transition-colors bg-primary/50 hover:bg-primary/80 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-8 text-center bg-white">
                <h3 className="text-2xl font-bold text-primary mb-2">
                  {selectedEvent.title}
                </h3>
                <p className="text-neutral-500 mb-8 text-sm">
                  Esta é uma galeria privada. Insira a senha fornecida pelo fotógrafo para visualizar e comprar suas fotos.
                </p>

                {/* Grid do Teaser Expansível */}
                <div className="grid grid-cols-3 gap-3 mb-10 max-w-sm mx-auto">
                  {selectedEvent.teaserPhotos.map((photo: string, idx: number) => (
                    <div 
                      key={idx} 
                      onClick={(e) => {
                        e.stopPropagation(); // Impede fechar o modal pai
                        setExpandedPhoto(photo);
                      }}
                      className="aspect-[3/4] relative rounded-lg overflow-hidden bg-neutral-200 group cursor-pointer border border-neutral-200"
                    >
                      <div className="absolute inset-0 flex items-center justify-center text-xs text-neutral-400">
                        [Teaser {idx+1}]
                      </div>
                      <div className="absolute inset-0 bg-accent/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <Maximize2 className="text-white w-5 h-5" />
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleUnlock} className="max-w-sm mx-auto space-y-4">
                  <div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Digite a senha do evento"
                      className="w-full px-4 py-3 text-center tracking-[0.2em] border border-neutral-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-accent focus:outline-none transition-all"
                    />
                    {errorMsg && (
                      <p className="text-red-500 text-sm mt-2 font-medium">{errorMsg}</p>
                    )}
                  </div>
                  
                  <button
                    type="submit"
                    disabled={isUnlocking}
                    className="w-full py-3 bg-primary hover:bg-accent text-white font-bold tracking-wide rounded-lg transition-all shadow-md uppercase text-sm disabled:opacity-70 flex justify-center items-center gap-2"
                  >
                    {isUnlocking ? "Verificando..." : "Liberar Galeria"}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- LIGHTBOX GLOBAL (EXPANDIR FOTOS DO PORTFÓLIO OU DO TEASER) --- */}
      <AnimatePresence>
        {expandedPhoto && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setExpandedPhoto(null)} className="absolute inset-0 bg-black/90 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 w-full max-w-4xl aspect-[3/2] md:aspect-video bg-neutral-900 rounded-xl overflow-hidden flex items-center justify-center shadow-2xl">
              <button onClick={() => setExpandedPhoto(null)} className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors z-20 bg-black/20 p-2 rounded-full backdrop-blur-md">
                <X size={24} />
              </button>
              <div className="absolute inset-0 flex items-center justify-center text-neutral-400">
                [Foto Expandida com Marca d'água: {expandedPhoto}]
              </div>
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center p-4 pointer-events-none">
                <p className="text-xs font-semibold text-white/40 uppercase tracking-widest text-center">
                  Amostra Protegida • Roseane Fotografias
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}