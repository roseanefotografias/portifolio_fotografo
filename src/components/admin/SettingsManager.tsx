"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Save,
  Globe,
  Phone,
  Mail,
  Palette,
  Shield,
  MapPin,
  Image as ImageIcon,
  Upload,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

type MediaField = "heroCoverUrl" | "profilePicUrl";

const DEFAULT_COVER_URL = "/images/cover.jpg";
const DEFAULT_PROFILE_URL = "/images/profile.jpg";

export function SettingsManager() {
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<MediaField | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [siteSettings, setSiteSettings] = useState({
    siteName: "Roseane Fotografias",
    heroSubtitle: "Transformando momentos em memórias através da Fotografia",
    heroDescription:
      "Fotografia é sobre contar histórias sem dizer uma palavra. Apenas com o olhar de dentro para fora podemos capturar momentos que não terão replay, mas terão memórias eternizadas em fotos.",
    heroCoverUrl: DEFAULT_COVER_URL,
    profilePicUrl: DEFAULT_PROFILE_URL,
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
          heroCoverUrl: data.heroCoverUrl || DEFAULT_COVER_URL,
          profilePicUrl: data.profilePicUrl || DEFAULT_PROFILE_URL,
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

  const handleMediaUpload = async (field: MediaField, file: File) => {
    if (!file) return;
    setFeedback(null);
    setUploadingField(field);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "settings");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const rawText = await res.text();
      let data: { url?: string; error?: string } | null = null;
      try {
        data = JSON.parse(rawText);
      } catch {
        data = null;
      }
      if (!res.ok || !data?.url) {
        setFeedback({
          type: "error",
          message:
            data?.error ||
            rawText?.slice(0, 180) ||
            `Não foi possível enviar a imagem (HTTP ${res.status}).`,
        });
        return;
      }

      setSiteSettings((prev) => ({ ...prev, [field]: data.url }));
      setFeedback({
        type: "success",
        message: "Imagem enviada! Clique em 'Salvar Tudo' para publicar no site.",
      });
    } catch (error) {
      console.error("Erro no upload de mídia:", error);
      setFeedback({
        type: "error",
        message: "Erro de conexão ao enviar a imagem.",
      });
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    setFeedback(null);
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteName: siteSettings.siteName,
          heroSubtitle: siteSettings.heroSubtitle,
          heroDescription: siteSettings.heroDescription,
          heroCoverUrl: siteSettings.heroCoverUrl,
          profilePicUrl: siteSettings.profilePicUrl,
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
        setFeedback({
          type: "error",
          message: data?.error || "Erro ao salvar configurações.",
        });
        return;
      }

      window.dispatchEvent(
        new CustomEvent("theme-settings-updated", {
          detail: {
            siteName: siteSettings.siteName,
            heroSubtitle: siteSettings.heroSubtitle,
            heroDescription: siteSettings.heroDescription,
            heroCoverUrl: siteSettings.heroCoverUrl,
            profilePicUrl: siteSettings.profilePicUrl,
            primaryColor: themeSettings.primary,
            secondaryColor: themeSettings.secondary,
            accentColor: themeSettings.accent,
          },
        })
      );

      setPasswords({ newPassword: "", confirmPassword: "" });
      setFeedback({
        type: "success",
        message: "Configurações atualizadas com sucesso!",
      });
    } catch (error) {
      console.error("Erro ao salvar configurações:", error);
      setFeedback({
        type: "error",
        message: "Erro de conexão ao salvar configurações.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const InstagramIcon = ({ size = 16, className = "" }) => (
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
      className="w-full max-w-5xl space-y-5 sm:space-y-6 pb-8"
    >
      {/* Cabeçalho responsivo */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-neutral-200">
        <div className="min-w-0">
          <h3 className="text-lg sm:text-xl font-bold text-primary truncate">
            Configurações Globais
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500">
            Gerencie contato, redes sociais, fotos da capa e aparência do site.
          </p>
        </div>
        <button
          type="submit"
          disabled={isSaving || uploadingField !== null}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-accent transition-colors font-bold text-sm shadow-sm disabled:opacity-70 shrink-0"
        >
          <Save size={18} />
          {isSaving ? "Salvando..." : "Salvar Tudo"}
        </button>
      </div>

      {/* Feedback inline */}
      {feedback && (
        <div
          className={`flex items-start gap-2.5 p-3.5 sm:p-4 rounded-xl border text-sm ${feedback.type === "success"
            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
            : "bg-red-50 border-red-200 text-red-800"
            }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
          ) : (
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        {/* Coluna 1: Textos e Imagens */}
        <div className="space-y-5 sm:space-y-6 min-w-0">
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-neutral-200 min-w-0">
            <h4 className="text-base sm:text-lg font-bold text-primary mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <Globe size={18} className="text-neutral-400 shrink-0" />
              Detalhes do Site & Tela Inicial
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
                  className="w-full mt-1 border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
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
                  className="w-full mt-1 border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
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
                  className="w-full mt-1 border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent resize-none"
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
                  className="w-full mt-1 border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent resize-none"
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
                  className="w-full mt-1 border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          </div>

          {/* Imagens sem exibir diretório */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-neutral-200 min-w-0">
            <h4 className="text-base sm:text-lg font-bold text-primary mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <ImageIcon size={18} className="text-neutral-400 shrink-0" />
              Imagens da Tela Inicial
            </h4>

            <div className="space-y-5">
              {/* Plano de fundo */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-neutral-600 uppercase">
                    Plano de Fundo (Capa)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSiteSettings((prev) => ({
                          ...prev,
                          heroCoverUrl: DEFAULT_COVER_URL,
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-800"
                    >
                      <RotateCcw size={12} /> Padrão
                    </button>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-accent text-white rounded-lg cursor-pointer text-xs font-semibold transition-colors">
                      <Upload size={13} />
                      {uploadingField === "heroCoverUrl" ? "Enviando..." : "Trocar Foto"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingField !== null}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleMediaUpload("heroCoverUrl", file);
                          e.currentTarget.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-neutral-200 bg-neutral-950">
                  <img
                    src={siteSettings.heroCoverUrl || DEFAULT_COVER_URL}
                    alt="Prévia do plano de fundo"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Foto de perfil */}
              <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={siteSettings.profilePicUrl || DEFAULT_PROFILE_URL}
                    alt="Prévia da foto de perfil"
                    className="w-16 h-16 rounded-full object-cover border-2 border-neutral-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-neutral-600 uppercase">
                      Foto de Perfil
                    </p>
                    <p className="text-xs text-neutral-400">
                      Exibida em destaque no centro da tela inicial.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setSiteSettings((prev) => ({
                        ...prev,
                        profilePicUrl: DEFAULT_PROFILE_URL,
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-neutral-600 hover:text-neutral-900 border border-neutral-200 rounded-lg"
                  >
                    <RotateCcw size={12} /> Padrão
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-accent text-white rounded-lg cursor-pointer text-xs font-semibold transition-colors">
                    <Upload size={13} />
                    {uploadingField === "profilePicUrl" ? "Enviando..." : "Trocar Foto"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleMediaUpload("profilePicUrl", file);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna 2: Contatos, Cores e Segurança */}
        <div className="space-y-5 sm:space-y-6 min-w-0">
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-neutral-200 min-w-0">
            <h4 className="text-base sm:text-lg font-bold text-primary mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <Phone size={18} className="text-neutral-400 shrink-0" />
              Contatos & Links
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
                  className="w-full mt-1 border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
                />
                <p className="text-[11px] text-neutral-400 mt-1">
                  Recebe orçamentos e aparece no rodapé.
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
                  className="w-full mt-1 border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
                />
                <p className="text-[11px] text-neutral-400 mt-1">
                  Usado no rodapé e como destino dos formulários.
                </p>
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1">
                  <InstagramIcon size={12} /> @ do Instagram
                </label>
                <div className="flex mt-1">
                  <span className="bg-neutral-100 border border-r-0 border-neutral-300 rounded-l-lg px-3 py-2 text-neutral-500 text-sm">
                    @
                  </span>
                  <input
                    type="text"
                    value={siteSettings.instagram}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, instagram: e.target.value })
                    }
                    className="w-full min-w-0 border border-neutral-300 rounded-r-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-neutral-200 min-w-0">
            <h4 className="text-base sm:text-lg font-bold text-primary mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <Palette size={18} className="text-neutral-400 shrink-0" />
              Identidade Visual
            </h4>
            <div className="space-y-4">
              {[
                { key: "primary" as const, label: "Cor Primária" },
                { key: "secondary" as const, label: "Cor Secundária" },
                { key: "accent" as const, label: "Cor de Destaque" },
              ].map((item) => (
                <div key={item.key}>
                  <label className="text-xs font-bold text-neutral-500 uppercase">
                    {item.label}
                  </label>
                  <div className="flex items-center gap-2.5 mt-1">
                    <input
                      type="color"
                      value={themeSettings[item.key]}
                      onChange={(e) =>
                        setThemeSettings({
                          ...themeSettings,
                          [item.key]: e.target.value,
                        })
                      }
                      className="w-10 h-10 rounded-lg cursor-pointer border border-neutral-200 p-0.5 shrink-0"
                    />
                    <input
                      type="text"
                      value={themeSettings[item.key]}
                      onChange={(e) =>
                        setThemeSettings({
                          ...themeSettings,
                          [item.key]: e.target.value,
                        })
                      }
                      className="flex-1 min-w-0 border border-neutral-300 rounded-lg px-3 py-2 focus:outline-none focus:border-accent font-mono uppercase text-sm"
                    />
                  </div>
                </div>
              ))}

              <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl mt-3">
                <p className="text-xs text-neutral-500">Preview do Botão:</p>
                <button
                  type="button"
                  className="mt-2 w-full py-2.5 rounded-lg font-bold transition-opacity hover:opacity-90 shadow-sm text-sm"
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

          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-neutral-200 border-l-4 border-l-red-500 min-w-0">
            <h4 className="text-base sm:text-lg font-bold text-primary mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <Shield size={18} className="text-neutral-400 shrink-0" />
              Segurança
            </h4>
            <div className="space-y-3">
              <label className="text-xs font-bold text-neutral-500 uppercase block">
                Alterar Senha do Admin
              </label>
              <input
                type="password"
                placeholder="Nova senha"
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, newPassword: e.target.value })
                }
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
              <input
                type="password"
                placeholder="Confirme a nova senha"
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, confirmPassword: e.target.value })
                }
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>
      </div>
    </motion.form>
  );
}