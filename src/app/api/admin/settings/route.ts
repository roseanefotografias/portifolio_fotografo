import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { siteConfig } from "@/config/site";
import {
  DEFAULT_HERO_DESCRIPTION,
  DEFAULT_HERO_SUBTITLE,
} from "@/app/api/settings/route";

function normalizeMediaUrl(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("/")) return trimmed.slice(0, 500);
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString().slice(0, 500);
    }
  } catch {
    // URL inválida cai no fallback
  }
  return fallback;
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });

    return NextResponse.json(
      settings || {
        id: "default",
        siteName: siteConfig.name || "Roseane Fotografias",
        heroSubtitle: DEFAULT_HERO_SUBTITLE,
        heroDescription: DEFAULT_HERO_DESCRIPTION,
        heroCoverUrl: "/images/cover.jpg",
        profilePicUrl: siteConfig.images?.profile || "/images/profile.jpg",
        logoUrl: siteConfig.images?.logo || "/images/logo.png",
        description:
          "Capturando a essência de cada momento através de fotografia e design autênticos.",
        whatsapp: (siteConfig.whatsapp || "").replace(/\D/g, ""),
        contactEmail: "",
        resendFromEmail: "",
        location: "Atendimento em Salvador, BA e região",
        instagram: "roseane.fotografias",
        primaryColor: siteConfig.colors?.primary || "#000000",
        secondaryColor: siteConfig.colors?.secondary || "#FFFFFF",
        accentColor: siteConfig.colors?.accent || "#EA580C",
        featuredMaxCount: 10,
        featuredMaxUploadMb: 10,
        portfolioMaxUploadMb: 10,
        settingsMaxUploadMb: 8,
      }
    );
  } catch (error) {
    console.error("Erro ao carregar configurações no admin:", error);
    return NextResponse.json(
      { error: "Erro ao buscar configurações" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();

    const clampInt = (val: unknown, fallback: number, min: number, max: number) => {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(max, Math.max(min, Math.round(n)));
    };

    const featuredMaxCount = clampInt(body?.featuredMaxCount, 10, 1, 30);
    const featuredMaxUploadMb = clampInt(body?.featuredMaxUploadMb, 10, 1, 50);
    const portfolioMaxUploadMb = clampInt(body?.portfolioMaxUploadMb, 10, 1, 100);
    const settingsMaxUploadMb = clampInt(body?.settingsMaxUploadMb, 8, 1, 30);

    const siteName =
      typeof body?.siteName === "string" && body.siteName.trim()
        ? body.siteName.trim().slice(0, 120)
        : siteConfig.name || "Roseane Fotografias";

    const heroSubtitle =
      typeof body?.heroSubtitle === "string" && body.heroSubtitle.trim()
        ? body.heroSubtitle.trim().slice(0, 200)
        : DEFAULT_HERO_SUBTITLE;

    const heroDescription =
      typeof body?.heroDescription === "string" && body.heroDescription.trim()
        ? body.heroDescription.trim().slice(0, 600)
        : DEFAULT_HERO_DESCRIPTION;

    const heroCoverUrl = normalizeMediaUrl(
      body?.heroCoverUrl,
      "/images/cover.jpg"
    );

    const profilePicUrl = normalizeMediaUrl(
      body?.profilePicUrl,
      siteConfig.images?.profile || "/images/profile.jpg"
    );

    const logoUrl = normalizeMediaUrl(
      body?.logoUrl,
      siteConfig.images?.logo || "/images/logo.png"
    );

    const description =
      typeof body?.description === "string"
        ? body.description.trim().slice(0, 400)
        : null;

    const whatsapp =
      typeof body?.whatsapp === "string"
        ? body.whatsapp.replace(/\D/g, "").slice(0, 20)
        : null;

    const contactEmail =
      typeof body?.contactEmail === "string"
        ? body.contactEmail.trim().slice(0, 150)
        : null;

    const resendFromEmail =
      typeof body?.resendFromEmail === "string"
        ? body.resendFromEmail.trim().slice(0, 180)
        : null;

    const location =
      typeof body?.location === "string" && body.location.trim()
        ? body.location.trim().slice(0, 160)
        : "Atendimento em Salvador, BA e região";

    const instagram =
      typeof body?.instagram === "string"
        ? body.instagram.replace(/^@+/, "").trim().slice(0, 100)
        : null;

    const primaryColor =
      typeof body?.primaryColor === "string" && body.primaryColor.trim()
        ? body.primaryColor.trim().slice(0, 20)
        : siteConfig.colors?.primary || "#000000";

    const secondaryColor =
      typeof body?.secondaryColor === "string" && body.secondaryColor.trim()
        ? body.secondaryColor.trim().slice(0, 20)
        : siteConfig.colors?.secondary || "#FFFFFF";

    const accentColor =
      typeof body?.accentColor === "string" && body.accentColor.trim()
        ? body.accentColor.trim().slice(0, 20)
        : siteConfig.colors?.accent || "#EA580C";

    const newPassword =
      typeof body?.newPassword === "string" ? body.newPassword : "";
    const confirmPassword =
      typeof body?.confirmPassword === "string" ? body.confirmPassword : "";


    if (newPassword || confirmPassword) {
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "A nova senha deve ter pelo menos 6 caracteres." },
          { status: 400 }
        );
      }
      if (newPassword !== confirmPassword) {
        return NextResponse.json(
          { error: "A confirmação da senha não confere." },
          { status: 400 }
        );
      }

      const adminUser = await prisma.adminUser.findFirst();
      if (adminUser) {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await prisma.adminUser.update({
          where: { id: adminUser.id },
          data: { password: hashedPassword },
        });
      }
    }

    const updated = await prisma.siteSettings.upsert({
  where: { id: "default" },

  update: {
    // Atualiza somente os campos enviados pelo frontend
    ...(Object.prototype.hasOwnProperty.call(body, "siteName") && { siteName }),
    ...(Object.prototype.hasOwnProperty.call(body, "heroSubtitle") && { heroSubtitle }),
    ...(Object.prototype.hasOwnProperty.call(body, "heroDescription") && { heroDescription }),
    ...(Object.prototype.hasOwnProperty.call(body, "heroCoverUrl") && { heroCoverUrl }),
    ...(Object.prototype.hasOwnProperty.call(body, "profilePicUrl") && { profilePicUrl }),
    ...(Object.prototype.hasOwnProperty.call(body, "logoUrl") && { logoUrl }),
    ...(Object.prototype.hasOwnProperty.call(body, "description") && { description }),
    ...(Object.prototype.hasOwnProperty.call(body, "whatsapp") && { whatsapp }),
    ...(Object.prototype.hasOwnProperty.call(body, "contactEmail") && { contactEmail }),
    ...(Object.prototype.hasOwnProperty.call(body, "resendFromEmail") && { resendFromEmail }),
    ...(Object.prototype.hasOwnProperty.call(body, "location") && { location }),
    ...(Object.prototype.hasOwnProperty.call(body, "instagram") && { instagram }),
    ...(Object.prototype.hasOwnProperty.call(body, "primaryColor") && { primaryColor }),
    ...(Object.prototype.hasOwnProperty.call(body, "secondaryColor") && { secondaryColor }),
    ...(Object.prototype.hasOwnProperty.call(body, "accentColor") && { accentColor }),

    // Limites de upload
    ...(Object.prototype.hasOwnProperty.call(body, "featuredMaxCount") && {
      featuredMaxCount,
    }),
    ...(Object.prototype.hasOwnProperty.call(body, "featuredMaxUploadMb") && {
      featuredMaxUploadMb,
    }),
    ...(Object.prototype.hasOwnProperty.call(body, "portfolioMaxUploadMb") && {
      portfolioMaxUploadMb,
    }),
    ...(Object.prototype.hasOwnProperty.call(body, "settingsMaxUploadMb") && {
      settingsMaxUploadMb,
    }),
  },

  create: {
    id: "default",
    siteName,
    heroSubtitle,
    heroDescription,
    heroCoverUrl,
    profilePicUrl,
    logoUrl,
    description,
    whatsapp,
    contactEmail,
    resendFromEmail,
    location,
    instagram,
    primaryColor,
    secondaryColor,
    accentColor,

    featuredMaxCount,
    featuredMaxUploadMb,
    portfolioMaxUploadMb,
    settingsMaxUploadMb,
  },
});

return NextResponse.json(updated);
  } catch (error) {
    console.error("Erro ao salvar configurações:", error);
    return NextResponse.json(
      { error: "Erro ao salvar configurações" },
      { status: 500 }
    );
  }
}