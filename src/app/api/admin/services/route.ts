import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const services = await prisma.service.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json(services);
  } catch (error) {
    console.error("Erro ao listar serviços no admin:", error);
    return NextResponse.json({ error: "Erro ao buscar serviços" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = typeof body?.title === "string" ? body.title.trim().slice(0, 120) : "";
    const formType = typeof body?.formType === "string" ? body.formType.trim().slice(0, 60) : "ensaio";
    const description =
      typeof body?.description === "string" ? body.description.trim().slice(0, 600) : "";
    const isActive = typeof body?.isActive === "boolean" ? body.isActive : true;

    if (!title || !description) {
      return NextResponse.json(
        { error: "Título e descrição são obrigatórios." },
        { status: 400 }
      );
    }

    const currentCount = await prisma.service.count();

    const created = await prisma.service.create({
      data: {
        title,
        formType: formType || "ensaio",
        description,
        isActive,
        order: typeof body?.order === "number" ? body.order : currentCount,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar serviço:", error);
    return NextResponse.json({ error: "Erro ao criar serviço" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id.trim() : "";

    if (!id) {
      return NextResponse.json({ error: "ID do serviço é obrigatório." }, { status: 400 });
    }

    const dataToUpdate: {
      title?: string;
      formType?: string;
      description?: string;
      isActive?: boolean;
      order?: number;
    } = {};

    if (typeof body?.title === "string") {
      const title = body.title.trim().slice(0, 120);
      if (!title) {
        return NextResponse.json({ error: "Título não pode ficar vazio." }, { status: 400 });
      }
      dataToUpdate.title = title;
    }

    if (typeof body?.formType === "string" && body.formType.trim()) {
      dataToUpdate.formType = body.formType.trim().slice(0, 60);
    }

    if (typeof body?.description === "string") {
      const description = body.description.trim().slice(0, 600);
      if (!description) {
        return NextResponse.json({ error: "Descrição não pode ficar vazia." }, { status: 400 });
      }
      dataToUpdate.description = description;
    }

    if (typeof body?.isActive === "boolean") {
      dataToUpdate.isActive = body.isActive;
    }

    if (typeof body?.order === "number" && Number.isFinite(body.order)) {
      dataToUpdate.order = body.order;
    }

    const updated = await prisma.service.update({
      where: { id },
      data: dataToUpdate,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Erro ao atualizar serviço:", error);
    return NextResponse.json({ error: "Erro ao atualizar serviço" }, { status: 500 });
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

    await prisma.service.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro ao excluir serviço:", error);
    return NextResponse.json({ error: "Erro ao excluir serviço" }, { status: 500 });
  }
}