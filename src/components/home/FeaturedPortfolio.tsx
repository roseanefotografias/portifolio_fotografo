"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Maximize2, X } from "lucide-react";

type PortfolioSample = {
  id: string | number;
  src: string;
  alt: string;
  category: string;
};

const fallbackPortfolioSamples: PortfolioSample[] = [
  { id: 1, src: "/images/portfolio/1.jpg", alt: "Ensaio Casal na Praia", category: "Casal" },
  { id: 2, src: "/images/portfolio/2.jpg", alt: "Identidade Visual Cafeteria", category: "Design" },
  { id: 3, src: "/images/portfolio/3.jpg", alt: "Casamento no Campo", category: "Casamento" },
  { id: 4, src: "/images/portfolio/4.jpg", alt: "Design de Embalagem", category: "Design" },
  { id: 5, src: "/images/portfolio/5.jpg", alt: "Retrato Corporativo", category: "Retrato" },
  { id: 6, src: "/images/portfolio/6.jpg", alt: "Pré-Wedding Urbano", category: "Pré-Wedding" },
];

export function FeaturedPortfolio() {
  const [items, setItems] = useState<PortfolioSample[]>(fallbackPortfolioSamples);
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/featured", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data) && data.length > 0) {
          setItems(data);
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar vitrine da Home:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="py-24 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4 tracking-tight">
            Trabalhos em Destaque
          </h2>
          <p className="text-neutral-600 max-w-2xl mx-auto text-lg">
            Um pequeno recorte das histórias que já contei e das marcas que ajudei a construir.
          </p>
        </motion.div>

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              onClick={() => setExpandedPhoto(item.src)}
              className="break-inside-avoid relative group overflow-hidden rounded-2xl bg-neutral-200 cursor-pointer shadow-sm hover:shadow-md transition-all duration-300"
            >
              <Image
                src={item.src}
                alt={item.alt}
                width={800}
                height={1200}
                className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              
              {/* Overlay Atualizado com Ícone de Expandir */}
              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Maximize2 className="text-white/80 w-10 h-10 transform scale-50 group-hover:scale-100 transition-transform duration-300" />
                </div>
                
                <span className="text-accent text-sm font-bold tracking-wider uppercase mb-1 relative z-10">
                  {item.category}
                </span>
                <h3 className="text-white text-xl font-medium leading-tight relative z-10">
                  {item.alt}
                </h3>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <Link 
            href="/portfolio/fotografia"
            className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-secondary bg-primary rounded-xl hover:bg-accent hover:text-white transition-all duration-300 shadow-md hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Ver Portfólio Completo
          </Link>
        </motion.div>
      </div>

      {/* --- MODAL DO LIGHTBOX GERAL (EXPANSÃO DA FOTO) --- */}
      <AnimatePresence>
        {expandedPhoto && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setExpandedPhoto(null)} 
              className="absolute inset-0 bg-black/90 backdrop-blur-sm" 
            />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }} 
              className="relative z-10 w-full max-w-5xl aspect-[3/4] sm:aspect-square md:aspect-[3/2] bg-neutral-900 rounded-xl overflow-hidden shadow-2xl flex items-center justify-center"
            >
              <button 
                onClick={() => setExpandedPhoto(null)} 
                className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors z-20 bg-black/40 hover:bg-black/60 p-2 rounded-full backdrop-blur-md"
              >
                <X size={24} />
              </button>
              
              <Image
                src={expandedPhoto}
                alt="Trabalho Expandido"
                fill
                sizes="(max-width: 1200px) 100vw, 1200px"
                className="object-contain"
                priority
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}