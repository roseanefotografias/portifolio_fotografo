import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const items = await prisma.featuredWork.findMany({
      orderBy: [{ order: "asc" }, { id: "asc" }],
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