
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Busca o limite configurado no painel administrativo
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: {
        featuredMaxCount: true,
      },
    });

    // Utiliza 10 como padrão caso não exista configuração
    const maxCount = settings?.featuredMaxCount ?? 10;

    // Busca somente a quantidade permitida de destaques
    const items = await prisma.featuredWork.findMany({
      orderBy: [{ order: "asc" }, { id: "asc" }],
      take: maxCount,
      select: {
        id: true,
        src: true,
        alt: true,
        category: true,
        order: true,
      },
    });

    return NextResponse.json(items);

  } catch (error) {
    console.error("Erro ao buscar trabalhos em destaque:", error);

    return NextResponse.json(
      { error: "Erro ao carregar trabalhos em destaque" },
      { status: 500 }
    );
  }
}
