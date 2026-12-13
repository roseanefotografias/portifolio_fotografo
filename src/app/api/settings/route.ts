import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/config/site";

export const DEFAULT_HERO_SUBTITLE =
  "Transformando momentos em memórias através da Fotografia";
export const DEFAULT_HERO_DESCRIPTION =
  "Fotografia é sobre contar histórias sem dizer uma palavra. Apenas com o olhar de dentro para fora podemos capturar momentos que não terão replay, mas terão memórias eternizadas em fotos.";

export async function GET() {
  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });

    const fallbackInstagram =
      siteConfig.links?.instagram
        ?.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
        .replace(/\/+$/, "") || "";

    return NextResponse.json({
      siteName: settings?.siteName || siteConfig.name || "Roseane Fotografias",
      heroSubtitle: settings?.heroSubtitle || DEFAULT_HERO_SUBTITLE,
      heroDescription: settings?.heroDescription || DEFAULT_HERO_DESCRIPTION,
      description:
        settings?.description ||
        "Eternizando momentos únicos e construindo identidades visuais memoráveis através da lente e do design.",
      whatsapp: (settings?.whatsapp || siteConfig.whatsapp || "").replace(/\D/g, ""),
      contactEmail: settings?.contactEmail || "",
      location: settings?.location || "Atendimento em Salvador, BA e região",
      instagram: settings?.instagram || fallbackInstagram,
      primaryColor: settings?.primaryColor || "#000000",
      secondaryColor: settings?.secondaryColor || "#FFFFFF",
      accentColor: settings?.accentColor || "#EA580C",
    });
  } catch (error) {
    console.error("Erro ao buscar configurações públicas:", error);
    return NextResponse.json(
      { error: "Erro ao carregar configurações" },
      { status: 500 }
    );
  }
}