"use client";

import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { EventsManager } from "@/components/admin/EventsManager";
import { HomeManager } from "@/components/admin/HomeManager";
import { FormsManager } from "@/components/admin/FormsManager";
import { PortfolioManager } from "@/components/admin/PortfolioManager";
import { DashboardManager } from "@/components/admin/DashboardManager";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type FormFieldConfig = {
  label: string;
  type: string;
  required?: boolean;
  options?: string[];
};

type FormTemplateMap = Record<string, { name: string; fields: FormFieldConfig[] }>;

const initialFormTemplates: FormTemplateMap = {
  ensaio: {
    name: "Formulário de Ensaio",
    fields: [
      { label: "Nome Completo", type: "text", required: true },
      { label: "Data Prevista", type: "date", required: false },
      {
        label: "Tipo de Ensaio",
        type: "select",
        required: true,
        options: ["Gestante", "Casal", "Individual"],
      },
    ],
  },
  evento: {
    name: "Formulário de Evento",
    fields: [
      { label: "Nome", type: "text", required: true },
      { label: "Data do Evento", type: "date", required: false },
      { label: "Informações", type: "textarea", required: false },
    ],
  },
  design: {
    name: "Formulário de Design",
    fields: [
      { label: "Nome da Marca", type: "text", required: true },
      { label: "WhatsApp", type: "tel", required: false },
      { label: "Detalhes do Projeto", type: "textarea", required: false },
    ],
  },
};

export default function AdminPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Estado do Sidebar
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Estado Global dos Formulários
  const [formTemplates, setFormTemplates] = useState<FormTemplateMap>(initialFormTemplates);

  // Verifica sessão e carrega os modelos de formulário salvos no banco
  useEffect(() => {
    let active = true;

    const initAdmin = async () => {
      try {
        const res = await fetch("/api/admin/check", { cache: "no-store" });
        if (!active) return;

        if (!res.ok) {
          router.replace("/admin/login");
          return;
        }

        setIsAuthenticated(true);

        const templatesRes = await fetch("/api/admin/form-templates", { cache: "no-store" });
        if (!active || !templatesRes.ok) return;

        const rows = await templatesRes.json();
        if (Array.isArray(rows) && rows.length > 0) {
          const mapped: FormTemplateMap = {};
          for (const row of rows) {
            if (row?.key && row?.name) {
              mapped[row.key] = {
                name: row.name,
                fields: Array.isArray(row.fields) ? row.fields : [],
              };
            }
          }
          if (Object.keys(mapped).length > 0) {
            setFormTemplates(mapped);
          }
        }
      } catch (error) {
        console.error("Erro ao inicializar painel admin:", error);
      }
    };

    initAdmin();

    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      setIsAuthenticated(false);
      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      console.error("Erro ao sair:", error);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-neutral-100 flex items-center justify-center text-sm text-neutral-500">
        Verificando sessão...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-100 flex">
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        handleLogout={handleLogout}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      <main
        className={`flex-1 p-8 transition-all duration-300 ${
          isSidebarCollapsed ? "ml-20" : "ml-64"
        }`}
      >
        <header className="flex justify-between items-center mb-10 bg-white p-4 rounded-xl shadow-sm border border-neutral-200">
          <h2 className="text-2xl font-bold text-primary capitalize">
            {activeTab.replace("-", " ")}
          </h2>
          <div className="w-8 h-8 bg-accent text-white rounded-full flex items-center justify-center font-bold">
            R
          </div>
        </header>

        {/* Renderização Componentizada e Limpa! */}
        {activeTab === "dashboard" && <DashboardManager setActiveTab={setActiveTab} />}
        {activeTab === "home" && <HomeManager formTemplates={formTemplates} />}
        {activeTab === "forms" && (
          <FormsManager
            formTemplates={formTemplates}
            setFormTemplates={setFormTemplates}
          />
        )}
        {activeTab === "eventos" && <EventsManager />}
        {activeTab === "portfolio" && <PortfolioManager />}
        {activeTab === "configs" && <SettingsManager />}
      </main>
    </div>
  );
}