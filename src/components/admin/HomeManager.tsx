"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  Maximize2,
  X,
  Eye,
  EyeOff,
  Upload,
  SlidersHorizontal,
} from "lucide-react";
import Image from "next/image";

type FeaturedWorkItem = {
  id: string;
  src: string;
  alt: string;
  category: string;
  order?: number;
};

type ServiceItem = {
  id: string;
  title: string;
  formType: string;
  description: string;
  isActive: boolean;
  order?: number;
};

type UploadLimits = {
  featuredMaxCount: number;
  featuredMaxUploadMb: number;
  portfolioMaxUploadMb: number;
  settingsMaxUploadMb: number;
};

const DEFAULT_LIMITS: UploadLimits = {
  featuredMaxCount: 10,
  featuredMaxUploadMb: 12,
  portfolioMaxUploadMb: 20,
  settingsMaxUploadMb: 8,
};

export function HomeManager({ formTemplates }: { formTemplates: any }) {
  const [featuredWorks, setFeaturedWorks] = useState<FeaturedWorkItem[]>([]);
  const [isLoadingFeatured, setIsLoadingFeatured] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isSavingFeatured, setIsSavingFeatured] = useState(false);
  const [editingFeaturedId, setEditingFeaturedId] = useState<string | null>(null);
  const [draftFeatured, setDraftFeatured] = useState<{ alt: string; category: string }>({
    alt: "",
    category: "",
  });
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);

  const [limits, setLimits] = useState<UploadLimits>(DEFAULT_LIMITS);
  const [isSavingLimits, setIsSavingLimits] = useState(false);

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const [isSavingService, setIsSavingService] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [draftService, setDraftService] = useState<{
    title: string;
    formType: string;
    description: string;
  }>({
    title: "",
    formType: "ensaio",
    description: "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchLimits = async () => {
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setLimits({
          featuredMaxCount: Number(data?.featuredMaxCount) || DEFAULT_LIMITS.featuredMaxCount,
          featuredMaxUploadMb: Number(data?.featuredMaxUploadMb) || DEFAULT_LIMITS.featuredMaxUploadMb,
          portfolioMaxUploadMb: Number(data?.portfolioMaxUploadMb) || DEFAULT_LIMITS.portfolioMaxUploadMb,
          settingsMaxUploadMb: Number(data?.settingsMaxUploadMb) || DEFAULT_LIMITS.settingsMaxUploadMb,
        });
      }
    } catch (error) {
      console.error("Erro ao carregar limites de upload:", error);
    }
  };

  const fetchFeaturedWorks = async () => {
    try {
      setIsLoadingFeatured(true);
      const res = await fetch("/api/admin/featured", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setFeaturedWorks(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Erro ao carregar trabalhos em destaque:", error);
    } finally {
      setIsLoadingFeatured(false);
    }
  };

  const fetchServices = async () => {
    try {
      setIsLoadingServices(true);
      const res = await fetch("/api/admin/services", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setServices(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Erro ao carregar serviços:", error);
    } finally {
      setIsLoadingServices(false);
    }
  };

  useEffect(() => {
    fetchLimits();
    fetchFeaturedWorks();
    fetchServices();
  }, []);

  const handleSaveLimits = async () => {
    try {
      setIsSavingLimits(true);
      const payload = {
        featuredMaxCount: Math.min(30, Math.max(1, Number(limits.featuredMaxCount) || 10)),
        featuredMaxUploadMb: Math.min(50, Math.max(1, Number(limits.featuredMaxUploadMb) || 12)),
        portfolioMaxUploadMb: Math.min(100, Math.max(1, Number(limits.portfolioMaxUploadMb) || 20)),
        settingsMaxUploadMb: limits.settingsMaxUploadMb,
      };

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data?.error || "Erro ao salvar parâmetros de upload.");
        return;
      }

      setLimits(payload);
      window.dispatchEvent(
        new CustomEvent("theme-settings-updated", { detail: payload })
      );
      alert("Parâmetros de limite salvos com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar parâmetros:", error);
      alert("Erro de conexão ao salvar parâmetros.");
    } finally {
      setIsSavingLimits(false);
    }
  };

  const triggerImageSelect = () => {
    if (featuredWorks.length >= limits.featuredMaxCount || isUploading) return;
    fileInputRef.current?.click();
  };

  const handleImageSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (featuredWorks.length >= limits.featuredMaxCount) {
      alert(`Limite máximo de ${limits.featuredMaxCount} fotos atingido.`);
      return;
    }

    const maxBytes = limits.featuredMaxUploadMb * 1024 * 1024;
    if (file.size > maxBytes) {
      alert(`A imagem excede o limite de ${limits.featuredMaxUploadMb}MB.`);
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("scope", "featured");

      const uploadRes = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData?.url) {
        alert(uploadData?.error || "Erro ao fazer upload da imagem.");
        return;
      }

      const createRes = await fetch("/api/admin/featured", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          src: uploadData.url,
          alt: "Novo Trabalho",
          category: "Nova Tag",
          order: featuredWorks.length,
        }),
      });

      const createdItem = await createRes.json();
      if (!createRes.ok) {
        alert(createdItem?.error || "Erro ao salvar destaque no banco.");
        return;
      }

      await fetchFeaturedWorks();
      setEditingFeaturedId(createdItem.id);
      setDraftFeatured({
        alt: createdItem.alt,
        category: createdItem.category,
      });
    } catch (error) {
      console.error("Erro ao adicionar destaque:", error);
      alert("Erro de conexão ao enviar imagem.");
    } finally {
      setIsUploading(false);
    }
  };

  const startEditingFeatured = (work: FeaturedWorkItem) => {
    setEditingFeaturedId(work.id);
    setDraftFeatured({
      alt: work.alt,
      category: work.category,
    });
  };

  const handleSaveFeatured = async (id: string) => {
    if (!draftFeatured.alt.trim() || !draftFeatured.category.trim()) {
      alert("Preencha a categoria e o título principal.");
      return;
    }

    try {
      setIsSavingFeatured(true);
      const res = await fetch("/api/admin/featured", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          alt: draftFeatured.alt.trim(),
          category: draftFeatured.category.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data?.error || "Erro ao atualizar destaque.");
        return;
      }

      await fetchFeaturedWorks();
      setEditingFeaturedId(null);
    } catch (error) {
      console.error("Erro ao salvar destaque:", error);
      alert("Erro de conexão ao salvar alterações.");
    } finally {
      setIsSavingFeatured(false);
    }
  };

  const removeFeatured = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/featured?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data?.error || "Erro ao excluir destaque.");
        return;
      }

      if (editingFeaturedId === id) {
        setEditingFeaturedId(null);
      }
      await fetchFeaturedWorks();
    } catch (error) {
      console.error("Erro ao excluir destaque:", error);
      alert("Erro de conexão ao excluir item.");
    }
  };

  const handleAddService = async () => {
    const defaultFormKey = Object.keys(formTemplates || {})[0] || "ensaio";
    try {
      setIsSavingService(true);
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Novo Serviço",
          formType: defaultFormKey,
          description: "Descrição do serviço...",
          isActive: true,
          order: services.length,
        }),
      });

      const created = await res.json();
      if (!res.ok) {
        alert(created?.error || "Erro ao criar serviço.");
        return;
      }

      await fetchServices();
      setEditingServiceId(created.id);
      setDraftService({
        title: created.title,
        formType: created.formType,
        description: created.description,
      });
    } catch (error) {
      console.error("Erro ao adicionar serviço:", error);
      alert("Erro de conexão ao criar serviço.");
    } finally {
      setIsSavingService(false);
    }
  };

  const startEditingService = (service: ServiceItem) => {
    setEditingServiceId(service.id);
    setDraftService({
      title: service.title,
      formType: service.formType,
      description: service.description,
    });
  };

  const handleSaveService = async (id: string) => {
    if (!draftService.title.trim() || !draftService.description.trim()) {
      alert("Preencha o título e a descrição do serviço.");
      return;
    }

    try {
      setIsSavingService(true);
      const res = await fetch("/api/admin/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          title: draftService.title.trim(),
          formType: draftService.formType,
          description: draftService.description.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data?.error || "Erro ao salvar serviço.");
        return;
      }

      await fetchServices();
      setEditingServiceId(null);
    } catch (error) {
      console.error("Erro ao salvar serviço:", error);
      alert("Erro de conexão ao salvar serviço.");
    } finally {
      setIsSavingService(false);
    }
  };

  const toggleServiceStatus = async (service: ServiceItem) => {
    try {
      const res = await fetch("/api/admin/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: service.id,
          isActive: !service.isActive,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data?.error || "Erro ao alterar status do serviço.");
        return;
      }

      await fetchServices();
    } catch (error) {
      console.error("Erro ao alternar status do serviço:", error);
      alert("Erro de conexão ao alterar status.");
    }
  };

  const removeService = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/services?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data?.error || "Erro ao excluir serviço.");
        return;
      }

      if (editingServiceId === id) {
        setEditingServiceId(null);
      }
      await fetchServices();
    } catch (error) {
      console.error("Erro ao excluir serviço:", error);
      alert("Erro de conexão ao excluir serviço.");
    }
  };

  const isAtFeaturedLimit = featuredWorks.length >= limits.featuredMaxCount;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
      {/* SEÇÃO: Destaques */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200 space-y-6">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 border-b border-neutral-100 pb-4">
          <div>
            <h3 className="text-xl font-bold text-primary">Trabalhos em Destaque</h3>
            <p className="text-sm text-neutral-500">
              Vitrine da Home (Limite: {limits.featuredMaxCount} fotos • Até{" "}
              <strong className="text-neutral-700">{limits.featuredMaxUploadMb} MB</strong> por imagem).
            </p>
          </div>
          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageSelected} className="hidden" />
          <button
            type="button"
            onClick={triggerImageSelect}
            className="flex items-center justify-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-accent transition-colors text-sm font-medium disabled:opacity-50 shrink-0"
            disabled={isAtFeaturedLimit || isUploading}
          >
            <Upload size={16} />
            {isUploading
              ? "Enviando..."
              : `Selecionar Imagem (${featuredWorks.length}/${limits.featuredMaxCount})`}
          </button>
        </div>

        {/* Parâmetros de Quantidade e Tamanho Máximo */}
        <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold uppercase text-neutral-600 flex items-center gap-1.5">
              <SlidersHorizontal size={14} /> Parâmetros de Limite (Destaques & Portfólio)
            </span>
            <button
              type="button"
              onClick={handleSaveLimits}
              disabled={isSavingLimits}
              className="inline-flex items-center justify-center gap-1.5 bg-neutral-900 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-accent transition-colors disabled:opacity-50"
            >
              <Save size={14} /> {isSavingLimits ? "Salvando..." : "Salvar Limites"}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-bold text-neutral-500 uppercase">
                Qtd. Máx. Destaques
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={limits.featuredMaxCount}
                onChange={(e) =>
                  setLimits((prev) => ({
                    ...prev,
                    featuredMaxCount: Number(e.target.value) || 1,
                  }))
                }
                className="w-full mt-1 border border-neutral-300 rounded-lg px-3 py-1.5 text-sm bg-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-neutral-500 uppercase">
                Máx. MB por Foto (Destaques)
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={limits.featuredMaxUploadMb}
                onChange={(e) =>
                  setLimits((prev) => ({
                    ...prev,
                    featuredMaxUploadMb: Number(e.target.value) || 1,
                  }))
                }
                className="w-full mt-1 border border-neutral-300 rounded-lg px-3 py-1.5 text-sm bg-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-neutral-500 uppercase">
                Máx. MB por Foto (Portfólio)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={limits.portfolioMaxUploadMb}
                onChange={(e) =>
                  setLimits((prev) => ({
                    ...prev,
                    portfolioMaxUploadMb: Number(e.target.value) || 1,
                  }))
                }
                className="w-full mt-1 border border-neutral-300 rounded-lg px-3 py-1.5 text-sm bg-white"
              />
            </div>
          </div>
          <p className="text-[11px] text-neutral-500 mt-2">
            Tela inicial (capa/perfil) mantém o limite padrão de {limits.settingsMaxUploadMb} MB.
          </p>
        </div>

        {isLoadingFeatured ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((skeleton) => (
              <div
                key={skeleton}
                className="aspect-[3/4] bg-neutral-100 rounded-lg border border-neutral-200 animate-pulse"
              />
            ))}
          </div>
        ) : featuredWorks.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-neutral-200 rounded-lg text-sm text-neutral-500">
            Nenhuma foto cadastrada na vitrine ainda. Clique em &ldquo;Selecionar Imagem&rdquo; para adicionar.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featuredWorks.map((work) => (
              <div key={work.id} className="relative aspect-[3/4] bg-neutral-100 rounded-lg overflow-hidden group border border-neutral-200">
                <Image src={work.src} alt={work.alt} fill className="object-cover" />
                {editingFeaturedId === work.id ? (
                  <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 flex flex-col justify-center p-4">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">Categoria / Tag</label>
                    <input
                      type="text"
                      value={draftFeatured.category}
                      onChange={(e) => setDraftFeatured((prev) => ({ ...prev, category: e.target.value }))}
                      className="w-full border-b border-neutral-300 bg-transparent text-accent font-bold mb-3 focus:outline-none text-sm"
                    />
                    <label className="text-[10px] font-bold text-neutral-500 uppercase mt-2">Título Principal</label>
                    <input
                      type="text"
                      value={draftFeatured.alt}
                      onChange={(e) => setDraftFeatured((prev) => ({ ...prev, alt: e.target.value }))}
                      className="w-full border-b border-neutral-300 bg-transparent text-primary font-medium mb-4 focus:outline-none text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveFeatured(work.id)}
                      disabled={isSavingFeatured}
                      className="bg-accent text-white py-2 rounded-md font-medium text-sm flex items-center justify-center gap-2 mt-auto disabled:opacity-50"
                    >
                      <Save size={16} /> {isSavingFeatured ? "Salvando..." : "Salvar"}
                    </button>
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4 z-10">
                    <div className="flex justify-between items-start">
                      <button type="button" onClick={() => setExpandedPhoto(work.src)} className="bg-white/20 text-white p-2 rounded-full hover:bg-accent transition-colors backdrop-blur-sm"><Maximize2 size={16} /></button>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => startEditingFeatured(work)} className="bg-white text-primary p-2 rounded-full hover:bg-neutral-200 transition-colors"><Edit2 size={16} /></button>
                        <button type="button" onClick={() => removeFeatured(work.id)} className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"><Trash2 size={16} /></button>
                      </div>
                    </div>
                    <div>
                      <span className="text-accent text-[10px] font-bold uppercase bg-white/90 px-2 py-1 rounded">{work.category}</span>
                      <p className="text-white text-sm font-medium mt-2 leading-tight">{work.alt}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SEÇÃO: Serviços */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
        <div className="flex justify-between items-center mb-6 border-b border-neutral-100 pb-4">
          <div>
            <h3 className="text-xl font-bold text-primary">Serviços Oferecidos</h3>
            <p className="text-sm text-neutral-500">Altere textos, pause ou vincule formulários aos cartões.</p>
          </div>
          <button
            type="button"
            onClick={handleAddService}
            disabled={isSavingService}
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-accent transition-colors text-sm font-medium disabled:opacity-50"
          >
            <Plus size={16} /> Novo Serviço
          </button>
        </div>

        {isLoadingServices ? (
          <div className="space-y-4">
            {[0, 1].map((skeleton) => (
              <div key={skeleton} className="h-24 bg-neutral-100 rounded-lg border border-neutral-200 animate-pulse" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-neutral-200 rounded-lg text-sm text-neutral-500">
            Nenhum serviço cadastrado ainda. Clique em &ldquo;Novo Serviço&rdquo; para adicionar.
          </div>
        ) : (
          <div className="space-y-4">
            {services.map((service) => (
              <div key={service.id} className={`border rounded-lg p-5 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between transition-colors ${!service.isActive ? 'bg-neutral-50 border-neutral-200 opacity-75' : 'border-neutral-200 hover:border-accent'}`}>
                {editingServiceId === service.id ? (
                  <div className="flex-1 w-full space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-neutral-500 uppercase">Título do Serviço</label>
                        <input
                          type="text"
                          value={draftService.title}
                          onChange={(e) => setDraftService((prev) => ({ ...prev, title: e.target.value }))}
                          className="w-full font-bold border border-neutral-300 rounded px-3 py-2 mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-neutral-500 uppercase">Vincular Formulário</label>
                        <select
                          value={draftService.formType}
                          onChange={(e) => setDraftService((prev) => ({ ...prev, formType: e.target.value }))}
                          className="w-full border border-neutral-300 rounded px-3 py-2 mt-1 bg-white font-medium"
                        >
                          {Object.entries(formTemplates).map(([key, template]: any) => (
                            <option key={key} value={key}>{template.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-neutral-500 uppercase">Descrição Curta</label>
                      <textarea
                        value={draftService.description}
                        onChange={(e) => setDraftService((prev) => ({ ...prev, description: e.target.value }))}
                        rows={2}
                        className="w-full text-sm text-neutral-600 border border-neutral-300 rounded px-3 py-2 resize-none mt-1"
                      />
                    </div>
                    <div className="flex gap-2 pt-2 border-t border-neutral-100">
                      <button
                        type="button"
                        onClick={() => handleSaveService(service.id)}
                        disabled={isSavingService}
                        className="flex items-center gap-1 bg-accent text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
                      >
                        <Save size={16} /> {isSavingService ? "Salvando..." : "Salvar"}
                      </button>
                      <button type="button" onClick={() => removeService(service.id)} className="flex items-center gap-1 bg-red-50 text-red-600 px-4 py-2 rounded-md text-sm font-medium"><Trash2 size={16} /> Excluir</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className={`font-bold text-lg ${!service.isActive ? 'text-neutral-500 line-through' : 'text-primary'}`}>{service.title}</h4>
                        <span className="bg-accent/10 text-accent text-[10px] px-2 py-0.5 rounded-md uppercase font-bold">Form: {formTemplates[service.formType]?.name || service.formType}</span>
                        {!service.isActive && <span className="flex items-center gap-1 text-[10px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded border border-red-100"><EyeOff size={12} /> Desativado</span>}
                      </div>
                      <p className="text-sm text-neutral-600 leading-relaxed">{service.description}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                      <button type="button" onClick={() => toggleServiceStatus(service)} className={`flex items-center justify-center gap-2 border px-4 py-2 rounded-lg text-sm font-medium ${service.isActive ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'}`}>
                        {service.isActive ? <EyeOff size={16} /> : <Eye size={16} />} {service.isActive ? "Pausar" : "Ativar"}
                      </button>
                      <button type="button" onClick={() => startEditingService(service)} className="flex items-center justify-center gap-2 border border-neutral-300 text-neutral-600 px-4 py-2 rounded-lg hover:bg-neutral-100 text-sm font-medium"><Edit2 size={16} /> Editar</button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* LIGHTBOX GERAL */}
      <AnimatePresence>
        {expandedPhoto && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setExpandedPhoto(null)} className="absolute inset-0 bg-black/90 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 w-full max-w-4xl aspect-[3/4] sm:aspect-square md:aspect-[3/2] bg-neutral-900 rounded-xl overflow-hidden shadow-2xl flex items-center justify-center">
              <button type="button" onClick={() => setExpandedPhoto(null)} className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors z-20 bg-black/40 p-2 rounded-full backdrop-blur-md"><X size={24} /></button>
              <Image src={expandedPhoto} alt="Expandido" fill className="object-contain" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}