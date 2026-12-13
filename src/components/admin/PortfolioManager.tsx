import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Edit2, Save, Maximize2, X, Upload, Image as ImageIcon, PenTool } from "lucide-react";
import Image from "next/image";

// --- MOCKS DO PORTFÓLIO ---
const mockPortfolio = [
  { id: "pf_1", src: "/images/portfolio/1.jpg", category: "Casamento", type: "fotografia" },
  { id: "pf_2", src: "/images/portfolio/2.jpg", category: "Pré-Wedding", type: "fotografia" },
  { id: "pf_3", src: "/images/portfolio/3.jpg", category: "Casal", type: "fotografia" },
  { id: "pd_1", src: "/images/portfolio/design1.jpg", category: "Identidade Visual", type: "design" },
  { id: "pd_2", src: "/images/portfolio/design2.jpg", category: "Social Media", type: "design" },
];

export function PortfolioManager() {
  const [portfolioItems, setPortfolioItems] = useState(mockPortfolio);
  
  // Controle de qual aba do portfólio estamos vendo (Fotografia ou Design)
  const [activeView, setActiveView] = useState<"fotografia" | "design">("fotografia");
  
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filtra os itens com base na aba ativa
  const filteredItems = portfolioItems.filter(item => item.type === activeView);

  // --- LÓGICAS DE AÇÃO ---
  const handleUploadSimulado = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newItems = Array.from(files).map((file, i) => ({
        id: `pf_new_${Date.now()}_${i}`,
        src: URL.createObjectURL(file),
        category: "Nova Categoria",
        type: activeView // Salva no tipo que estiver aberto no momento
      }));
      setPortfolioItems([...newItems, ...portfolioItems]);
    }
    // Limpa o input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeItem = (id: string) => {
    if(confirm("Remover esta imagem do portfólio público?")) {
      setPortfolioItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleCategoryChange = (id: string, newCategory: string) => {
    setPortfolioItems(prev => prev.map(item => item.id === id ? { ...item, category: newCategory } : item));
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER DO PORTFÓLIO */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-xl font-bold text-primary">Gerenciador de Portfólio</h3>
            <p className="text-sm text-neutral-500">Adicione as melhores amostras do seu trabalho para as páginas públicas.</p>
          </div>
          
          {/* Sub-navegação (Fotografia vs Design) */}
          <div className="flex bg-neutral-100 p-1 rounded-lg border border-neutral-200">
            <button 
              onClick={() => setActiveView("fotografia")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-all ${activeView === "fotografia" ? "bg-white text-primary shadow-sm" : "text-neutral-500 hover:text-primary"}`}
            >
              <ImageIcon size={16} /> Fotografia
            </button>
            <button 
              onClick={() => setActiveView("design")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-all ${activeView === "design" ? "bg-white text-primary shadow-sm" : "text-neutral-500 hover:text-primary"}`}
            >
              <PenTool size={16} /> Design Gráfico
            </button>
          </div>
        </div>
      </div>

      {/* GRID DE IMAGENS */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
        <div className="flex justify-between items-center mb-6 border-b border-neutral-100 pb-4">
          <h3 className="text-lg font-bold text-primary capitalize flex items-center gap-2">
            {activeView === "fotografia" ? <ImageIcon size={20}/> : <PenTool size={20}/>}
            Acervo de {activeView} ({filteredItems.length})
          </h3>
          
          <input type="file" multiple accept="image/*" ref={fileInputRef} onChange={handleUploadSimulado} className="hidden" />
          <button 
            onClick={() => fileInputRef.current?.click()} 
            className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition-colors text-sm font-bold shadow-sm"
          >
            <Upload size={16} /> Fazer Upload
          </button>
        </div>

        {filteredItems.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-neutral-200 rounded-xl bg-neutral-50">
            <ImageIcon className="mx-auto h-12 w-12 text-neutral-300 mb-3" />
            <p className="text-neutral-500 font-medium">Nenhuma amostra de {activeView} encontrada.</p>
            <p className="text-sm text-neutral-400">Faça o upload da sua primeira imagem para montar o portfólio.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredItems.map(item => (
              <div key={item.id} className="relative aspect-[3/4] bg-neutral-100 rounded-lg overflow-hidden group border border-neutral-200">
                <Image src={item.src} alt="Portfólio" fill className="object-cover" />
                
                {/* Badge Visual da Categoria */}
                <div className="absolute top-2 left-2 px-2 py-1 bg-white/90 backdrop-blur-sm text-primary text-[10px] font-bold uppercase rounded shadow-sm z-10">
                  {item.category}
                </div>

                {editingItemId === item.id ? (
                  <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 flex flex-col justify-center p-4 text-center">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase mb-2">Categoria da Imagem</label>
                    <input 
                      type="text" 
                      defaultValue={item.category} 
                      onChange={(e) => handleCategoryChange(item.id, e.target.value)}
                      className="w-full border-b border-neutral-300 bg-transparent text-accent font-bold mb-4 focus:outline-none focus:border-accent text-sm text-center" 
                    />
                    <button onClick={() => setEditingItemId(null)} className="bg-accent text-white py-2 rounded-md font-medium text-sm flex items-center justify-center gap-2 mt-auto">
                      <Save size={16} /> Salvar
                    </button>
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-center items-center gap-3 z-10">
                    <button onClick={() => setExpandedPhoto(item.src)} className="px-3 py-2 rounded text-xs font-bold w-28 flex items-center justify-center gap-2 bg-white text-primary hover:bg-neutral-200 transition-colors">
                      <Maximize2 size={14} /> Expandir
                    </button>
                    <button onClick={() => setEditingItemId(item.id)} className="px-3 py-2 rounded text-xs font-bold w-28 flex items-center justify-center gap-2 bg-neutral-600 text-white hover:bg-neutral-500 transition-colors">
                      <Edit2 size={14} /> Categoria
                    </button>
                    <button onClick={() => removeItem(item.id)} className="px-3 py-2 rounded text-xs font-bold w-28 flex items-center justify-center gap-2 bg-red-500 text-white hover:bg-red-600 transition-colors mt-2">
                      <Trash2 size={14} /> Excluir
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL DO LIGHTBOX GERAL */}
      <AnimatePresence>
        {expandedPhoto && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setExpandedPhoto(null)} className="absolute inset-0 bg-black/90 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 w-full max-w-4xl aspect-[3/4] sm:aspect-square md:aspect-[3/2] bg-neutral-900 rounded-xl overflow-hidden shadow-2xl flex items-center justify-center">
              <button onClick={() => setExpandedPhoto(null)} className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors z-20 bg-black/40 p-2 rounded-full backdrop-blur-md">
                <X size={24} />
              </button>
              <Image src={expandedPhoto} alt="Trabalho Expandido" fill className="object-contain" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}