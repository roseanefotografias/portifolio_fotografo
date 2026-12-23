"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [brand, setBrand] = useState({
    name: siteConfig.name || "Fotografia & Design",
    logo: siteConfig.images?.logo || "/images/logo.png",
  });
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    let active = true;

    const loadBrand = () => {
      fetch("/api/settings", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data) return;
          setBrand({
            name: data.siteName || siteConfig.name || "Fotografia & Design",
            logo: data.logoUrl || siteConfig.images?.logo || "/images/logo.png",
          });
        })
        .catch(() => {
          // Mantém o fallback imediato sem travar a renderização
        });
    };

    loadBrand();

    const handleThemeUpdated = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail?.siteName || customEvent.detail?.logoUrl) {
        setBrand((prev) => ({
          name: customEvent.detail.siteName || prev.name,
          logo: customEvent.detail.logoUrl || prev.logo,
        }));
      } else {
        loadBrand();
      }
    };

    window.addEventListener("theme-settings-updated", handleThemeUpdated);

    return () => {
      active = false;
      window.removeEventListener("theme-settings-updated", handleThemeUpdated);
    };
  }, []);

  if (pathname.startsWith("/admin")) return null;

  const navLinks = [
    { name: "Início", href: "/" },
    { name: "Serviços", href: "/#servicos" },
    { name: "Fotografia", href: "/portfolio/fotografia" },
    { name: "Design", href: "/portfolio/design" },
  ];

  // Fica sólida se o usuário der scroll OU se NÃO estiver na Home
  const isHomePage = pathname === "/";
  const isSolid = !isHomePage || isScrolled;

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isSolid
          ? "bg-white/95 backdrop-blur-md shadow-sm py-4 text-primary"
          : "bg-transparent py-6 text-white"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-xl font-bold tracking-tighter hover:text-accent transition-colors"
        >
          <span>{brand.name}</span>
        </Link>

        <nav className="hidden md:flex gap-8 font-medium">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="hover:text-accent transition-colors duration-200"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          aria-label="Abrir menu"
          className="md:hidden p-2 hover:text-accent transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-white shadow-lg md:hidden"
          >
            <nav className="flex flex-col py-4 px-6 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-lg font-medium text-neutral-900 hover:text-accent transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}