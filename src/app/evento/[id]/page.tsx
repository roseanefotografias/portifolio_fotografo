"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { CheckCircle, ShoppingCart, X, ArrowLeft, LockKeyhole, Maximize2, Download } from "lucide-react";

// --- MOCK ATUALIZADO (Com fotos gratuitas/cortesia) ---
const MOCK_EVENT = {
  id: "evt_123",
  title: "Pré-wedding de Álex e Isabelle",
  date: "15 Mai 2026",
  visualPricePerPhoto: 15.00, 
  photos: [
    { id: "img_001", watermark_url: "foto_com_marca_1.jpg", is_free: false },
    { id: "img_002", watermark_url: "foto_cortesia_1.jpg", is_free: true }, // Cortesia!
    { id: "img_003", watermark_url: "foto_com_marca_3.jpg", is_free: false },
    { id: "img_004", watermark_url: "foto_cortesia_2.jpg", is_free: true }, // Cortesia!
    { id: "img_005", watermark_url: "foto_com_marca_5.jpg", is_free: false },
    { id: "img_006", watermark_url: "foto_com_marca_6.jpg", is_free: false },
  ]
};

export default function EventoPage({ params }: { params: { id: string } }) {
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [expandedPhoto, setExpandedPhoto] = useState<any | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerCpf, setCustomerCpf] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Lógica para adicionar ao carrinho (Apenas fotos pagas)
  const togglePhoto = (e: React.MouseEvent, photoId: string) => {
    e.stopPropagation();
    setSelectedPhotos(prev => 
      prev.includes(photoId) ? prev.filter(id => id !== photoId) : [...prev, photoId]
    );
  };

  // Simulação de Download Direto
  const handleDirectDownload = (e: React.MouseEvent, photo: any) => {
    e.stopPropagation();
    alert(`No backend, isso chamaria uma API segura gerando o download da foto original: ${photo.id}`);
  };

  const totalVisualPrice = selectedPhotos.length * MOCK_EVENT.visualPricePerPhoto;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    const checkoutPayload = {
      eventId: MOCK_EVENT.id,
      customer: { name: customerName, email: customerEmail, cpf: customerCpf },
      selectedPhotoIds: selectedPhotos // Vai pro Backend validar e precificar
    };

    console.log("🚀 Enviando Checkout:", checkoutPayload);

    setTimeout(() => {
      setIsProcessing(false);
      alert("Pagamento gerado com sucesso no Mercado Pago!");
      setIsCheckoutOpen(false);
      setIsCartOpen(false);
      setSelectedPhotos([]);
    }, 2000);
  };

  return (
    <main className="min-h-screen bg-neutral-50 pb-24 pt-[72px]">
      <header className="sticky top-[72px] z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/portfolio/fotografia" className="text-neutral-500 hover:text-accent transition-colors p-2 -ml-2 rounded-full hover:bg-neutral-100">
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-primary">{MOCK_EVENT.title}</h1>
              <p className="text-xs text-neutral-500 flex items-center gap-1">
                <LockKeyhole size={12} /> Galeria Protegida • {MOCK_EVENT.date}
              </p>
            </div>
          </div>

          <button 
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center gap-2 px-4 py-2 bg-primary text-secondary rounded-lg hover:bg-accent transition-colors shadow-sm"
          >
            <ShoppingCart size={18} />
            <span className="font-semibold text-sm hidden sm:block">Ver Seleção</span>
            {selectedPhotos.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-accent text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full shadow-md">
                {selectedPhotos.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {MOCK_EVENT.photos.map((photo) => {
            const isSelected = selectedPhotos.includes(photo.id);

            return (
              <div 
                key={photo.id}
                onClick={() => setExpandedPhoto(photo)}
                className={`relative aspect-[3/4] bg-neutral-200 rounded-xl overflow-hidden cursor-pointer group transition-all duration-300 ${
                  isSelected ? "ring-4 ring-accent shadow-lg scale-[0.98]" : "hover:shadow-md"
                }`}
              >
                {/* Visualização de Baixa Resolução */}
                <div className={`absolute inset-0 flex items-center justify-center text-xs bg-neutral-100 ${photo.is_free ? "text-accent font-medium" : "text-neutral-400"}`}>
                  [{photo.is_free ? "Foto Alta Resolução (Cortesia)" : `Img_Baixa_Res: ${photo.watermark_url}`}]
                </div>

                {/* Badge de Cortesia */}
                {photo.is_free && (
                  <div className="absolute top-3 left-3 bg-accent text-white text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-md z-20 shadow-sm">
                    Cortesia
                  </div>
                )}

                {/* Overlays de Interação */}
                <div className={`absolute inset-0 transition-opacity duration-300 flex items-center justify-center ${isSelected ? "bg-accent/10" : "bg-black/0 group-hover:bg-black/40"}`}>
                  
                  {/* Ícone central de Expandir no hover */}
                  {!isSelected && (
                     <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-white flex flex-col items-center">
                       <Maximize2 size={32} />
                     </div>
                  )}

                  {/* AÇÃO: Download vs Carrinho */}
                  {photo.is_free ? (
                    // Botão de Download Direto
                    <button 
                      onClick={(e) => handleDirectDownload(e, photo)}
                      className="absolute top-3 right-3 rounded-full bg-white/90 text-primary hover:text-accent p-2 scale-90 opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 shadow-sm"
                      title="Baixar Arquivo Original"
                    >
                      <Download size={20} />
                    </button>
                  ) : (
                    // Botão de Compra
                    <button 
                      onClick={(e) => togglePhoto(e, photo.id)}
                      className={`absolute top-3 right-3 rounded-full transition-all duration-300 z-20 ${
                        isSelected 
                          ? "bg-white text-accent shadow-md scale-100 opacity-100" 
                          : "bg-white/50 text-white hover:bg-white hover:text-accent scale-90 opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      <CheckCircle size={28} className={isSelected ? "fill-accent text-white" : "fill-transparent"} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- LIGHTBOX (EXPANDIR FOTO NO EVENTO) --- */}
      <AnimatePresence>
        {expandedPhoto && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setExpandedPhoto(null)} className="absolute inset-0 bg-black/90 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 w-full max-w-4xl aspect-[3/4] sm:aspect-[3/2] md:aspect-video bg-neutral-900 rounded-xl overflow-hidden flex flex-col items-center justify-center shadow-2xl">
              
              <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-center z-20 bg-gradient-to-b from-black/60 to-transparent">
                
                {/* AÇÃO NO LIGHTBOX: Download vs Carrinho */}
                {expandedPhoto.is_free ? (
                  <button 
                    onClick={(e) => handleDirectDownload(e, expandedPhoto)}
                    className="flex items-center gap-2 bg-accent hover:bg-opacity-90 backdrop-blur-md px-4 py-2 rounded-full text-white transition-colors shadow-lg font-medium text-sm"
                  >
                     <Download size={18} /> Baixar Original (Grátis)
                  </button>
                ) : (
                  <button 
                    onClick={(e) => togglePhoto(e, expandedPhoto.id)}
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/30 backdrop-blur-md px-4 py-2 rounded-full text-white transition-colors"
                  >
                     {selectedPhotos.includes(expandedPhoto.id) 
                       ? <><CheckCircle size={18} className="text-accent fill-white"/> Selecionada</>
                       : <><CheckCircle size={18} /> Selecionar para Compra</>
                     }
                  </button>
                )}

                <button onClick={() => setExpandedPhoto(null)} className="text-white hover:text-accent transition-colors">
                  <X size={28} />
                </button>
              </div>

              <div className={`flex-1 w-full flex items-center justify-center ${expandedPhoto.is_free ? "text-accent" : "text-neutral-400"}`}>
                [{expandedPhoto.is_free ? "Foto Sem Marca d'Água (High Res)" : `Foto com Marca d'Água Expandida: ${expandedPhoto.watermark_url}`}]
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CARRINHO E CHECKOUT (Omitido por brevidade - Pode manter o código exato anterior para a Sidebar e o Form de Pagamento) */}
      {/* ... */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsCartOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col">
              <div className="p-6 border-b border-neutral-100 flex items-center justify-between bg-primary text-secondary">
                <h2 className="text-xl font-bold flex items-center gap-2"><ShoppingCart size={20} /> Sua Seleção</h2>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:text-accent transition-colors"><X size={24} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 bg-neutral-50">
                {selectedPhotos.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-neutral-400">
                    <ShoppingCart size={64} className="mb-4 opacity-20" />
                    <p>Nenhuma foto selecionada.</p>
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {selectedPhotos.map(id => (
                      <li key={id} className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm border border-neutral-100">
                        <span className="text-sm font-medium text-neutral-700 font-mono">Foto: {id}</span>
                        <button onClick={(e) => togglePhoto(e, id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Remover</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {selectedPhotos.length > 0 && (
                <div className="p-6 bg-white border-t border-neutral-200">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-neutral-500 font-medium">Total Estimado</span>
                    <span className="text-2xl font-bold text-primary">R$ {totalVisualPrice.toFixed(2).replace('.', ',')}</span>
                  </div>
                  <button onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }} className="w-full py-4 bg-accent hover:opacity-90 text-white font-bold rounded-xl transition-all shadow-lg uppercase tracking-wide">
                    Prosseguir para Pagamento
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsCheckoutOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl z-10">
              <div className="bg-primary p-6 text-secondary flex justify-between items-center">
                <h3 className="text-xl font-bold">Finalizar Pedido</h3>
                <button onClick={() => setIsCheckoutOpen(false)} className="hover:text-accent"><X size={20} /></button>
              </div>
              <form onSubmit={handleCheckout} className="p-6 space-y-4">
                <p className="text-sm text-neutral-500 mb-6 border-b pb-4">
                  Você está adquirindo <strong className="text-primary">{selectedPhotos.length} fotos</strong> em alta resolução. O link para download sem marca d'água será enviado para o seu e-mail após a confirmação.
                </p>
                <div>
                  <label className="block text-sm font-semibold text-neutral-800 mb-1">Nome Completo</label>
                  <input type="text" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-neutral-800 mb-1">E-mail</label>
                  <input type="email" required value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-neutral-800 mb-1">CPF</label>
                  <input type="text" required value={customerCpf} onChange={(e) => setCustomerCpf(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent outline-none" />
                </div>
                <button type="submit" disabled={isProcessing} className="w-full mt-4 py-4 bg-[#009EE3] hover:bg-[#0089C5] text-white font-bold rounded-xl transition-all shadow-md flex justify-center items-center gap-2">
                  {isProcessing ? "Gerando Pagamento Seguro..." : "Pagar com Mercado Pago"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}