 import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

const ALLOWED_FIELD_TYPES = new Set([
  "text",
  "textarea",
  "email",
  "tel",
  "number",
  "date",
  "select",
]);

function sanitizeFields(rawFields: unknown) {
  if (!Array.isArray(rawFields)) return [];

  return rawFields
    .map((item: any) => {
      const label = typeof item?.label === "string" ? item.label.trim().slice(0, 100) : "";
      const rawType = typeof item?.type === "string" ? item.type.trim() : "text";
      const type = ALLOWED_FIELD_TYPES.has(rawType) ? rawType : "text";

      if (!label) return null;

      const field: {
        label: string;
        type: string;
        required?: boolean;
        options?: string[];
      } = {
        label,
        type,
        required: typeof item?.required === "boolean" ? item.required : true,
      };

      if (type === "select") {
        const opts = Array.isArray(item?.options)
          ? item.options.map((o: unknown) => String(o).trim()).filter(Boolean)
          : [];
        field.options = opts.length > 0 ? opts : ["Opção 1", "Opção 2"];
      }

      return field;
    })
    .filter(Boolean);
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const rows = await prisma.formTemplate.findMany({
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(rows);
  } catch (error) {
    console.error("Erro ao listar templates no admin:", error);
    return NextResponse.json({ error: "Erro ao buscar formulários" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 100) : "";
    const rawKey = typeof body?.key === "string" ? body.key.trim().toLowerCase() : "";
    const sanitizedKey = rawKey
      .replace(/[^a-z0-9_]/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 50);
    const key = sanitizedKey || `custom_${Date.now()}`;

    if (!name) {
      return NextResponse.json({ error: "Nome do formulário é obrigatório." }, { status: 400 });
    }

    const fields = sanitizeFields(body?.fields);
    const finalFields =
      fields.length > 0
        ? fields
        : [
            { label: "Nome", type: "text", required: true },
            { label: "WhatsApp", type: "tel", required: false },
          ];

    const created = await prisma.formTemplate.upsert({
      where: { key },
      update: { name, fields: finalFields },
      create: { key, name, fields: finalFields },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar template:", error);
    return NextResponse.json({ error: "Erro ao salvar formulário" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const key = typeof body?.key === "string" ? body.key.trim() : "";

    if (!key) {
      return NextResponse.json({ error: "Chave do formulário é obrigatória." }, { status: 400 });
    }

    const existing = await prisma.formTemplate.findUnique({ where: { key } });
    if (!existing) {
      return NextResponse.json({ error: "Modelo de formulário não encontrado." }, { status: 404 });
    }

    const name =
      typeof body?.name === "string" && body.name.trim()
        ? body.name.trim().slice(0, 100)
        : existing.name;

    const fields =
      body?.fields !== undefined ? sanitizeFields(body.fields) : sanitizeFields(existing.fields);

    const updated = await prisma.formTemplate.update({
      where: { key },
      data: { name, fields },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Erro ao atualizar template:", error);
    return NextResponse.json({ error: "Erro ao atualizar formulário" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key")?.trim();

    if (!key) {
      return NextResponse.json({ error: "Chave é obrigatória para excluir." }, { status: 400 });
    }

    if (["ensaio", "evento", "design"].includes(key)) {
      return NextResponse.json(
        { error: "Modelos pre-setados não podem ser excluídos." },
        { status: 400 }
      );
    }

    await prisma.formTemplate.delete({ where: { key } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro ao excluir template:", error);
    return NextResponse.json({ error: "Erro ao excluir formulário" }, { status: 500 });
  }
}