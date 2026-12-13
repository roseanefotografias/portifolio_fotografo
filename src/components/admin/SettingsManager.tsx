"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, Globe, Phone, Mail, Palette, Shield, MapPin } from "lucide-react";

export function SettingsManager() {
  const [isSaving, setIsSaving] = useState(false);

  const [siteSettings, setSiteSettings] = useState({
    siteName: "Roseane Fotografias",
    heroSubtitle: "Transformando momentos em memórias através da Fotografia",
    heroDescription:
      "Fotografia é sobre contar histórias sem dizer uma palavra. Apenas com o olhar de dentro para fora podemos capturar momentos que não terão replay, mas terão memórias eternizadas em fotos.",
    description:
      "Capturando a essência de cada momento através de fotografia e design autênticos.",
    whatsapp: "5571999999999",
    contactEmail: "contato@roseanefotografias.com",
    location: "Atendimento em Salvador, BA e região",
    instagram: "roseane.fotografias",
  });

  const [themeSettings, setThemeSettings] = useState({
    primary: "#000000",
    secondary: "#FFFFFF",
    accent: "#EA580C",
  });

  const [passwords, setPasswords] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    let active = true;

    fetch("/api/admin/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setSiteSettings({
          siteName: data.siteName || "Roseane Fotografias",
          heroSubtitle:
            data.heroSubtitle ||
            "Transformando momentos em memórias através da Fotografia",
          heroDescription:
            data.heroDescription ||
            "Fotografia é sobre contar histórias sem dizer uma palavra. Apenas com o olhar de dentro para fora podemos capturar momentos que não terão replay, mas terão memórias eternizadas em fotos.",
          description:
            data.description ||
            "Capturando a essência de cada momento através de fotografia e design autênticos.",
          whatsapp: data.whatsapp || "",
          contactEmail: data.contactEmail || "",
          location: data.location || "Atendimento em Salvador, BA e região",
          instagram: (data.instagram || "").replace(/^@+/, ""),
        });
        setThemeSettings({
          primary: data.primaryColor || "#000000",
          secondary: data.secondaryColor || "#FFFFFF",
          accent: data.accentColor || "#EA580C",
        });
      })
      .catch((error) => {
        console.error("Erro ao carregar configurações:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteName: siteSettings.siteName,
          heroSubtitle: siteSettings.heroSubtitle,
          heroDescription: siteSettings.heroDescription,
          description: siteSettings.description,
          whatsapp: siteSettings.whatsapp,
          contactEmail: siteSettings.contactEmail,
          location: siteSettings.location,
          instagram: siteSettings.instagram,
          primaryColor: themeSettings.primary,
          secondaryColor: themeSettings.secondary,
          accentColor: themeSettings.accent,
          newPassword: passwords.newPassword,
          confirmPassword: passwords.confirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data?.error || "Erro ao salvar configurações.");
        return;
      }

      setPasswords({ newPassword: "", confirmPassword: "" });
      alert("Configurações atualizadas com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar configurações:", error);
      alert("Erro de conexão ao salvar configurações.");
    } finally {
      setIsSaving(false);
    }
  };

  const InstagramIcon = ({ size = 24, className = "" }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );

  return (
    <motion.form
      onSubmit={handleSave}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl space-y-8"
    >
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
        <div>
          <h3 className="text-xl font-bold text-primary">Configurações Globais</h3>
          <p className="text-sm text-neutral-500">
            Gerencie informações de contato, redes sociais e aparência do site.
          </p>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-lg hover:bg-accent transition-colors font-bold shadow-sm disabled:opacity-70"
        >
          <Save size={18} /> {isSaving ? "Salvando..." : "Salvar Tudo"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* BLOCO 1: Informações e Contato */}
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
            <h4 className="text-lg font-bold text-primary mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <Globe size={18} className="text-neutral-400" /> Detalhes do Site & Tela Inicial
            </h4>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase">
                  Nome da Marca / Título Principal
                </label>
                <input
                  type="text"
                  value={siteSettings.siteName}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, siteName: e.target.value })
                  }
                  className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase">
                  Subtítulo da Tela Inicial
                </label>
                <input
                  type="text"
                  value={siteSettings.heroSubtitle}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, heroSubtitle: e.target.value })
                  }
                  className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase">
                  Descrição da Tela Inicial
                </label>
                <textarea
                  rows={3}
                  value={siteSettings.heroDescription}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, heroDescription: e.target.value })
                  }
                  className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent resize-none text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase">
                  Descrição SEO / Rodapé
                </label>
                <textarea
                  rows={2}
                  value={siteSettings.description}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, description: e.target.value })
                  }
                  className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent resize-none text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1">
                  <MapPin size={12} /> Área de Atendimento
                </label>
                <input
                  type="text"
                  value={siteSettings.location}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, location: e.target.value })
                  }
                  className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent text-sm"
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
            <h4 className="text-lg font-bold text-primary mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <Phone size={18} className="text-neutral-400" /> Contatos & Links
            </h4>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1">
                  <Phone size={12} /> Número do WhatsApp (Apenas números)
                </label>
                <input
                  type="text"
                  value={siteSettings.whatsapp}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, whatsapp: e.target.value })
                  }
                  className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent"
                />
                <p className="text-[10px] text-neutral-400 mt-1">
                  Este número receberá as mensagens de orçamento e aparecerá no rodapé.
                </p>
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1">
                  <Mail size={12} /> E-mail Profissional
                </label>
                <input
                  type="email"
                  value={siteSettings.contactEmail}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, contactEmail: e.target.value })
                  }
                  className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent"
                />
                <p className="text-[10px] text-neutral-400 mt-1">
                  Usado no rodapé e como destino padrão dos formulários de orçamento.
                </p>
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1">
                  <InstagramIcon size={12} /> @ do Instagram
                </label>
                <div className="flex mt-1">
                  <span className="bg-neutral-100 border border-r-0 border-neutral-300 rounded-l px-3 py-2 text-neutral-500 text-sm">
                    @
                  </span>
                  <input
                    type="text"
                    value={siteSettings.instagram}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, instagram: e.target.value })
                    }
                    className="w-full border border-neutral-300 rounded-r px-3 py-2 focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BLOCO 2: Identidade Visual e Segurança */}
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
            <h4 className="text-lg font-bold text-primary mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <Palette size={18} className="text-neutral-400" /> Identidade Visual
            </h4>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase">
                  Cor Primária (Botões / Destaques Escuros)
                </label>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="color"
                    value={themeSettings.primary}
                    onChange={(e) =>
                      setThemeSettings({ ...themeSettings, primary: e.target.value })
                    }
                    className="w-10 h-10 rounded cursor-pointer border-0 p-0"
                  />
                  <input
                    type="text"
                    value={themeSettings.primary}
                    onChange={(e) =>
                      setThemeSettings({ ...themeSettings, primary: e.target.value })
                    }
                    className="flex-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent font-mono uppercase text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase">
                  Cor Secundária (Textos em Botões / Superfícies Claras)
                </label>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="color"
                    value={themeSettings.secondary}
                    onChange={(e) =>
                      setThemeSettings({ ...themeSettings, secondary: e.target.value })
                    }
                    className="w-10 h-10 rounded cursor-pointer border-0 p-0"
                  />
                  <input
                    type="text"
                    value={themeSettings.secondary}
                    onChange={(e) =>
                      setThemeSettings({ ...themeSettings, secondary: e.target.value })
                    }
                    className="flex-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent font-mono uppercase text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase">
                  Cor de Destaque (Botões / Links)
                </label>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="color"
                    value={themeSettings.accent}
                    onChange={(e) =>
                      setThemeSettings({ ...themeSettings, accent: e.target.value })
                    }
                    className="w-10 h-10 rounded cursor-pointer border-0 p-0"
                  />
                  <input
                    type="text"
                    value={themeSettings.accent}
                    onChange={(e) =>
                      setThemeSettings({ ...themeSettings, accent: e.target.value })
                    }
                    className="flex-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent font-mono uppercase text-sm"
                  />
                </div>
              </div>
              <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-lg mt-4">
                <p className="text-xs text-neutral-500">Preview do Botão:</p>
                <button
                  type="button"
                  className="mt-2 w-full py-2 rounded-md font-bold transition-opacity hover:opacity-90 shadow-sm"
                  style={{
                    backgroundColor: themeSettings.accent,
                    color: themeSettings.secondary,
                  }}
                >
                  Botão de Exemplo
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200 border-l-4 border-l-red-500">
            <h4 className="text-lg font-bold text-primary mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <Shield size={18} className="text-neutral-400" /> Segurança
            </h4>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase">
                  Alterar Senha do Admin
                </label>
                <input
                  type="password"
                  placeholder="Nova senha"
                  value={passwords.newPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, newPassword: e.target.value })
                  }
                  className="w-full mt-1 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent"
                />
                <input
                  type="password"
                  placeholder="Confirme a nova senha"
                  value={passwords.confirmPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, confirmPassword: e.target.value })
                  }
                  className="w-full mt-2 border border-neutral-300 rounded px-3 py-2 focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.form>
  );
}