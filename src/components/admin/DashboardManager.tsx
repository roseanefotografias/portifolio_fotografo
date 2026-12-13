import { motion } from "framer-motion";
import { Users, Image as ImageIcon, DollarSign, Activity, Plus, ArrowRight, Camera } from "lucide-react";

export function DashboardManager({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  
  // Mocks de Atividades Recentes
  const recentActivities = [
    { id: 1, action: "Nova venda confirmada", details: "Galeria: Casamento João e Maria (5 fotos)", time: "Há 2 horas", type: "sale" },
    { id: 2, action: "Evento criado", details: "Pré-wedding Álex e Isabelle", time: "Há 5 horas", type: "event" },
    { id: 3, action: "Atualização de Portfólio", details: "3 novas fotos adicionadas", time: "Ontem", type: "portfolio" },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      
      {/* Cartões de Resumo (Métricas) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
          <div className="flex justify-between items-start mb-2">
            <h4 className="text-neutral-500 font-semibold">Eventos & Galerias</h4>
            <div className="p-2 bg-emerald-50 text-emerald-500 rounded-lg"><Users size={20} /></div>
          </div>
          <p className="text-3xl font-bold text-primary mb-1">12</p>
          <p className="text-xs text-neutral-400">+2 eventos ativos esta semana</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-accent" />
          <div className="flex justify-between items-start mb-2">
            <h4 className="text-neutral-500 font-semibold">Vendas de Fotos Extras</h4>
            <div className="p-2 bg-accent/10 text-accent rounded-lg"><DollarSign size={20} /></div>
          </div>
          <p className="text-3xl font-bold text-primary mb-1">R$ 450,00</p>
          <p className="text-xs text-neutral-400">Pendente de transferência no Mercado Pago</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
          <div className="flex justify-between items-start mb-2">
            <h4 className="text-neutral-500 font-semibold">Portfólio Público</h4>
            <div className="p-2 bg-blue-50 text-blue-500 rounded-lg"><ImageIcon size={20} /></div>
          </div>
          <p className="text-3xl font-bold text-primary mb-1">128</p>
          <p className="text-xs text-neutral-400">Amostras visíveis no site</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Painel de Ações Rápidas */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
            <h3 className="text-lg font-bold text-primary mb-4 border-b border-neutral-100 pb-3">Ações Rápidas</h3>
            <div className="space-y-3">
              <button onClick={() => setActiveTab("eventos")} className="w-full flex items-center justify-between bg-primary text-white px-4 py-3 rounded-lg hover:bg-accent transition-colors shadow-sm text-sm font-medium">
                <span className="flex items-center gap-2"><Plus size={16} /> Nova Galeria de Cliente</span>
                <ArrowRight size={16} />
              </button>
              <button onClick={() => setActiveTab("portfolio")} className="w-full flex items-center justify-between bg-neutral-100 text-primary px-4 py-3 rounded-lg hover:bg-neutral-200 transition-colors border border-neutral-300 text-sm font-medium">
                <span className="flex items-center gap-2"><ImageIcon size={16} /> Atualizar Portfólio</span>
                <ArrowRight size={16} />
              </button>
              <button onClick={() => setActiveTab("forms")} className="w-full flex items-center justify-between bg-neutral-100 text-primary px-4 py-3 rounded-lg hover:bg-neutral-200 transition-colors border border-neutral-300 text-sm font-medium">
                <span className="flex items-center gap-2"><Camera size={16} /> Criar Formulário</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Histórico de Atividades */}
        <div className="lg:col-span-2">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200 h-full">
            <h3 className="text-lg font-bold text-primary mb-6 border-b border-neutral-100 pb-3 flex items-center gap-2">
              <Activity size={20} className="text-neutral-400" /> Histórico Recente
            </h3>
            
            <div className="space-y-6">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex gap-4 items-start">
                  <div className={`p-2 rounded-full mt-1 shrink-0 ${act.type === 'sale' ? 'bg-accent/10 text-accent' : act.type === 'event' ? 'bg-emerald-50 text-emerald-500' : 'bg-blue-50 text-blue-500'}`}>
                    {act.type === 'sale' ? <DollarSign size={16} /> : act.type === 'event' ? <Users size={16} /> : <ImageIcon size={16} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-primary text-sm">{act.action}</h4>
                    <p className="text-sm text-neutral-500 mt-0.5">{act.details}</p>
                    <span className="text-xs text-neutral-400 block mt-1">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

    </motion.div>
  );
}