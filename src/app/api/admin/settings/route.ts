import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  DEFAULT_HERO_DESCRIPTION,
  DEFAULT_HERO_SUBTITLE,
} from "@/app/api/settings/route";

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
        siteName: "Roseane Fotografias",
        heroSubtitle: DEFAULT_HERO_SUBTITLE,
        heroDescription: DEFAULT_HERO_DESCRIPTION,
        description:
          "Capturando a essência de cada momento através de fotografia e design autênticos.",
        whatsapp: "5571999999999",
        contactEmail: "contato@roseanefotografias.com",
        location: "Atendimento em Salvador, BA e região",
        instagram: "roseane.fotografias",
        primaryColor: "#000000",
        secondaryColor: "#FFFFFF",
        accentColor: "#EA580C",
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

    const siteName =
      typeof body?.siteName === "string" && body.siteName.trim()
        ? body.siteName.trim().slice(0, 120)
        : "Roseane Fotografias";

    const heroSubtitle =
      typeof body?.heroSubtitle === "string" && body.heroSubtitle.trim()
        ? body.heroSubtitle.trim().slice(0, 200)
        : DEFAULT_HERO_SUBTITLE;

    const heroDescription =
      typeof body?.heroDescription === "string" && body.heroDescription.trim()
        ? body.heroDescription.trim().slice(0, 600)
        : DEFAULT_HERO_DESCRIPTION;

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
        : "#000000";

    const secondaryColor =
      typeof body?.secondaryColor === "string" && body.secondaryColor.trim()
        ? body.secondaryColor.trim().slice(0, 20)
        : "#FFFFFF";

    const accentColor =
      typeof body?.accentColor === "string" && body.accentColor.trim()
        ? body.accentColor.trim().slice(0, 20)
        : "#EA580C";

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
        siteName,
        heroSubtitle,
        heroDescription,
        description,
        whatsapp,
        contactEmail,
        location,
        instagram,
        primaryColor,
        secondaryColor,
        accentColor,
      },
      create: {
        id: "default",
        siteName,
        heroSubtitle,
        heroDescription,
        description,
        whatsapp,
        contactEmail,
        location,
        instagram,
        primaryColor,
        secondaryColor,
        accentColor,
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