import { 
  Camera, LayoutDashboard, Home, FileText, 
  Users, Image as ImageIcon, Settings, LogOut, ChevronLeft, ChevronRight 
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  handleLogout: () => void;
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
}

export function AdminSidebar({ activeTab, setActiveTab, handleLogout, isCollapsed, setIsCollapsed }: SidebarProps) {
  
  const menuItems = [
    { id: "dashboard", icon: LayoutDashboard, label: "Visão Geral" },
    { id: "home", icon: Home, label: "Página Inicial" },
    { id: "forms", icon: FileText, label: "Formulários & Captação" },
    { id: "eventos", icon: Users, label: "Eventos & Galerias" },
    { id: "portfolio", icon: ImageIcon, label: "Portfólio Público" },
    { id: "configs", icon: Settings, label: "Configurações" },
  ];

  return (
    <aside 
      className={`${isCollapsed ? 'w-20' : 'w-64'} bg-primary text-neutral-400 flex flex-col fixed h-full z-20 transition-all duration-300 shadow-2xl`}
    >
      <div className={`p-6 border-b border-white/10 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
          <Camera className="text-accent shrink-0 w-8 h-8" />
          {!isCollapsed && <span className="text-white font-bold tracking-widest uppercase text-sm">Painel Admin</span>}
        </div>
      </div>

      {/* Botão de Minimizar */}
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-4 top-8 bg-accent text-white p-1.5 rounded-full shadow-md hover:scale-110 transition-transform"
      >
        {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              title={isCollapsed ? item.label : ""}
              className={`flex items-center gap-3 px-4 py-3 w-full rounded-lg transition-all duration-200 font-medium ${
                isActive ? "bg-accent text-white shadow-md" : "hover:bg-white/10 hover:text-white"
              } ${isCollapsed ? 'justify-center' : 'justify-start'}`}
            >
              <Icon size={20} className={`shrink-0 ${isActive ? "text-white" : "text-neutral-400"}`} /> 
              {!isCollapsed && <span className="whitespace-nowrap">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button 
          onClick={handleLogout} 
          title={isCollapsed ? "Sair" : ""}
          className={`flex items-center gap-3 px-4 py-3 w-full rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors font-medium ${isCollapsed ? 'justify-center' : 'justify-start'}`}
        >
          <LogOut size={20} className="shrink-0" /> 
          {!isCollapsed && <span>Sair do Sistema</span>}
        </button>
      </div>
    </aside>
  );
}