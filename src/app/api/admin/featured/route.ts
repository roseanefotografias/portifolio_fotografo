import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

const MAX_FEATURED_ITEMS = 10;

function isSafeImageSrc(src: unknown): src is string {
  if (typeof src !== "string") return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  // Aceita caminhos relativos locais (/images/...) ou URLs HTTPS válidas (ex: Cloudinary)
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const items = await prisma.featuredWork.findMany({
      orderBy: [{ order: "asc" }, { id: "asc" }],
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error("Erro ao listar destaques no admin:", error);
    return NextResponse.json({ error: "Erro ao buscar destaques" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Não autorizado" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const src = typeof body?.src === "string"
      ? body.src.trim()
      : "";

    const alt = typeof body?.alt === "string"
      ? body.alt.trim().slice(0, 120)
      : "";

    const category = typeof body?.category === "string"
      ? body.category.trim().slice(0, 60)
      : "";

    if (!isSafeImageSrc(src) || !alt || !category) {
      return NextResponse.json(
        { error: "Imagem, título e categoria são obrigatórios." },
        { status: 400 }
      );
    }

    // Busca o limite configurado no painel
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: {
        featuredMaxCount: true,
      },
    });

    // Limite padrão caso não exista configuração
    const maxFeaturedItems = settings?.featuredMaxCount ?? 10;

    // Conta os destaques cadastrados
    const currentCount = await prisma.featuredWork.count();

    if (currentCount >= maxFeaturedItems) {
      return NextResponse.json(
        {
          error: `Limite máximo de ${maxFeaturedItems} trabalhos em destaque atingido. Remova um trabalho ou aumente o limite nas configurações.`,
        },
        { status: 400 }
      );
    }

    const created = await prisma.featuredWork.create({
      data: {
        src,
        alt,
        category,
        order: typeof body?.order === "number"
          ? body.order
          : currentCount,
      },
    });

    return NextResponse.json(created, { status: 201 });

  } catch (error) {
    console.error("Erro ao criar destaque:", error);

    return NextResponse.json(
      { error: "Erro ao salvar destaque" },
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
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const alt = typeof body?.alt === "string" ? body.alt.trim().slice(0, 120) : "";
    const category = typeof body?.category === "string" ? body.category.trim().slice(0, 60) : "";

    if (!id || !alt || !category) {
      return NextResponse.json(
        { error: "ID, título e categoria são obrigatórios para atualizar." },
        { status: 400 }
      );
    }

    const dataToUpdate: { alt: string; category: string; order?: number; src?: string } = {
      alt,
      category,
    };

    if (typeof body?.order === "number" && Number.isFinite(body.order)) {
      dataToUpdate.order = body.order;
    }

    if (body?.src !== undefined) {
      if (!isSafeImageSrc(body.src)) {
        return NextResponse.json({ error: "URL de imagem inválida." }, { status: 400 });
      }
      dataToUpdate.src = body.src.trim();
    }

    const updated = await prisma.featuredWork.update({
      where: { id },
      data: dataToUpdate,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Erro ao atualizar destaque:", error);
    return NextResponse.json({ error: "Erro ao atualizar destaque" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();

    if (!id) {
      return NextResponse.json({ error: "ID é obrigatório para excluir." }, { status: 400 });
    }

    await prisma.featuredWork.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro ao excluir destaque:", error);
    return NextResponse.json({ error: "Erro ao excluir destaque" }, { status: 500 });
  }
}