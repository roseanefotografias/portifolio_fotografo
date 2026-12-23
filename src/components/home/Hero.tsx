"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { useRef, useState, useEffect } from "react";

const DEFAULT_SUBTITLE =
  "Transformando momentos em memórias através da Fotografia";
const DEFAULT_DESCRIPTION =
  "Fotografia é sobre contar histórias sem dizer uma palavra. Apenas com o olhar de dentro para fora podemos capturar momentos que não terão replay, mas terão memórias eternizadas em fotos.";
const DEFAULT_COVER_URL = "/images/cover.jpg";

function isExternalUrl(url: string) {
  return /^https?:\/\//i.test(url);
}

export function Hero() {
  const ref = useRef(null);

  const [heroData, setHeroData] = useState({
    title: siteConfig.name || "Roseane Fotografias",
    subtitle: DEFAULT_SUBTITLE,
    description: DEFAULT_DESCRIPTION,
    coverUrl: DEFAULT_COVER_URL,
    profileUrl: siteConfig.images?.profile || "/images/profile.jpg",
  });

  useEffect(() => {
    let active = true;

    const loadHeroSettings = () => {
      fetch("/api/settings", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data) return;
          setHeroData((prev) => ({
            title: data.siteName || prev.title,
            subtitle: data.heroSubtitle || prev.subtitle,
            description: data.heroDescription || prev.description,
            coverUrl: data.heroCoverUrl || prev.coverUrl,
            profileUrl: data.profilePicUrl || prev.profileUrl,
          }));
        })
        .catch((error) => {
          console.error("Erro ao carregar textos da tela inicial:", error);
        });
    };

    loadHeroSettings();

    const handleThemeUpdated = (event: Event) => {
      const detail = (event as CustomEvent)?.detail;
      if (!detail) {
        loadHeroSettings();
        return;
      }
      setHeroData((prev) => ({
        title: detail.siteName || prev.title,
        subtitle: detail.heroSubtitle || prev.subtitle,
        description: detail.heroDescription || prev.description,
        coverUrl: detail.heroCoverUrl || prev.coverUrl,
        profileUrl: detail.profilePicUrl || prev.profileUrl,
      }));
    };

    window.addEventListener("theme-settings-updated", handleThemeUpdated);

    return () => {
      active = false;
      window.removeEventListener("theme-settings-updated", handleThemeUpdated);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // Ajustado os valores para um efeito parallax mais sutil e elegante
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative w-full h-screen flex items-center justify-center overflow-hidden bg-neutral-950"
    >
      {/* Background com Parallax corrigido usando o componente Image do Next.js */}
      <motion.div
        style={{ y: backgroundY }}
        className="absolute inset-0 z-0 w-full h-full"
      >
        <Image
          src={heroData.coverUrl}
          alt="Imagem de Fundo"
          fill
          sizes="100vw"
          unoptimized={isExternalUrl(heroData.coverUrl)}
          className="object-cover opacity-40"
          priority
        />
        {/* Camada de Gradiente por cima da imagem para garantir contraste dos textos */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-neutral-50 z-10" />
      </motion.div>

      {/* Conteúdo Central */}
      <motion.div
        style={{ y: textY, opacity }}
        className="relative z-20 flex flex-col items-center text-center px-4 max-w-3xl mx-auto mt-20"
      >
        {/* Foto de Perfil */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative w-[144px] h-[144px] md:w-[192px] md:h-[192px] rounded-full overflow-hidden border-4 border-white shadow-2xl mb-6"
        >
          <Image
            src={heroData.profileUrl}
            alt={heroData.title}
            fill
            sizes="(max-width: 768px) 144px, 192px"
            unoptimized={isExternalUrl(heroData.profileUrl)}
            className="object-cover"
            priority
          />
        </motion.div>

        {/* Textos com sombras reforçadas para leitura sobre qualquer imagem */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-2 drop-shadow-[0_4px_4px_rgba(0,0,0,0.6)]"
        >
          {heroData.title}
        </motion.h1>

        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-xl md:text-2xl font-light text-neutral-200 mb-6 tracking-wide drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]"
        >
          {heroData.subtitle}
        </motion.h2>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-base md:text-lg text-neutral-200 leading-relaxed max-w-2xl drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]"
        >
          {heroData.description}
        </motion.p>
      </motion.div>
    </section>
  );
}