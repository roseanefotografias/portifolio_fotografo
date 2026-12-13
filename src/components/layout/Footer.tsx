"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { Mail, MapPin, Phone } from "lucide-react";

type FooterSettings = {
  siteName: string;
  description: string;
  whatsapp: string;
  contactEmail: string;
  location: string;
  instagram: string;
};

export function Footer() {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  const defaultInstagramHandle =
    siteConfig.links?.instagram
      ?.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
      .replace(/\/+$/, "") || "";

  const [settings, setSettings] = useState<FooterSettings>({
    siteName: siteConfig.name || "Fotografia & Design",
    description:
      "Eternizando momentos únicos e construindo identidades visuais memoráveis através da lente e do design.",
    whatsapp: (siteConfig.whatsapp || "").replace(/\D/g, ""),
    contactEmail: "contato@seuemail.com.br",
    location: "Atendimento em Salvador, BA e região",
    instagram: defaultInstagramHandle,
  });

  useEffect(() => {
    let active = true;

    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setSettings((prev) => ({
          siteName: data.siteName || prev.siteName,
          description: data.description || prev.description,
          whatsapp:
            typeof data.whatsapp === "string"
              ? data.whatsapp.replace(/\D/g, "")
              : prev.whatsapp,
          contactEmail: data.contactEmail || prev.contactEmail,
          location: data.location || prev.location,
          instagram:
            typeof data.instagram === "string"
              ? data.instagram.replace(/^@+/, "").trim()
              : prev.instagram,
        }));
      })
      .catch((error) => {
        console.error("Erro ao carregar dados do rodapé:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  if (pathname.startsWith("/admin")) return null;

  const instagramHref = settings.instagram
    ? settings.instagram.startsWith("http")
      ? settings.instagram
      : `https://instagram.com/${settings.instagram}`
    : siteConfig.links?.instagram || "#";

  const whatsappHref = settings.whatsapp
    ? `https://wa.me/${settings.whatsapp}`
    : "#";

  return (
    <footer className="bg-neutral-950 text-neutral-300 py-12 border-t border-neutral-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
          <div>
            <h3 className="text-xl font-bold text-white mb-4 tracking-tight">
              {settings.siteName}
            </h3>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              {settings.description}
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-6 uppercase text-xs tracking-wider">
              Navegação
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/" className="hover:text-accent transition-colors duration-200">
                  Início
                </Link>
              </li>
              <li>
                <Link
                  href="/servicos"
                  className="hover:text-accent transition-colors duration-200"
                >
                  Serviços
                </Link>
              </li>
              <li>
                <Link
                  href="/portfolio/fotografia"
                  className="hover:text-accent transition-colors duration-200"
                >
                  Portfólio de Fotografia
                </Link>
              </li>
              <li>
                <Link
                  href="/portfolio/design"
                  className="hover:text-accent transition-colors duration-200"
                >
                  Identidade Visual
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-6 uppercase text-xs tracking-wider">
              Contato
            </h4>
            <ul className="space-y-4 text-sm text-neutral-400">
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-accent" />
                <span>{settings.contactEmail}</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-accent" />
                <span>{settings.location}</span>
              </li>
              <li className="flex items-center gap-3 mt-6">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-neutral-900 hover:bg-accent hover:text-white transition-all duration-300 shadow-sm"
                  aria-label="WhatsApp"
                >
                  <Phone className="w-4 h-4" />
                </a>
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-neutral-900 hover:bg-accent hover:text-white transition-all duration-300 shadow-sm"
                  aria-label="Instagram"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-neutral-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>
            &copy; {currentYear} {settings.siteName}. Todos os direitos reservados.
          </p>
          <p>
            Desenvolvido por <span className="text-neutral-400 font-medium">Álex</span>
          </p>
        </div>
      </div>
    </footer>
  );
}