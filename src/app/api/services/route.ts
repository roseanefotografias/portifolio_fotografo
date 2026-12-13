import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        title: true,
        formType: true,
        description: true,
        isActive: true,
        order: true,
      },
    });

    return NextResponse.json(services);
  } catch (error) {
    console.error("Erro ao buscar serviços públicos:", error);
    return NextResponse.json(
      { error: "Erro ao carregar serviços" },
      { status: 500 }
    );
  }
}