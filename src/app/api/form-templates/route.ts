import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const defaultTemplates = [
  {
    key: "ensaio",
    name: "Formulário de Ensaio",
    fields: [
      { label: "Nome", type: "text", required: true },
      { label: "Data", type: "date", required: false },
      { label: "E-mail", type: "email", required: true },
      { label: "Observação Importante", type: "textarea", required: true },
      {
        label: "Escolha seu ensaio",
        type: "select",
        required: true,
        options: ["Gestante", "Casal", "Individual", "Outros"],
      },
      { label: "WhatsApp", type: "tel", required: false },
    ],
  },
  {
    key: "evento",
    name: "Formulário de Evento",
    fields: [
      { label: "Nome", type: "text", required: true },
      { label: "Data", type: "date", required: false },
      { label: "WhatsApp", type: "tel", required: false },
      { label: "Tipo do evento", type: "text", required: true },
      { label: "Informações Importantes", type: "textarea", required: false },
    ],
  },
  {
    key: "design",
    name: "Formulário de Design",
    fields: [
      { label: "Nome", type: "text", required: true },
      { label: "E-mail", type: "email", required: true },
      { label: "WhatsApp", type: "tel", required: false },
      { label: "Detalhes do Projeto", type: "textarea", required: false },
    ],
  },
];

export async function GET() {
  try {
    const rows = await prisma.formTemplate.findMany({
      orderBy: { createdAt: "asc" },
    });

    if (rows.length === 0) {
      return NextResponse.json(defaultTemplates);
    }

    return NextResponse.json(
      rows.map((row) => ({
        id: row.id,
        key: row.key,
        name: row.name,
        fields: Array.isArray(row.fields) ? row.fields : [],
      }))
    );
  } catch (error) {
    console.error("Erro ao buscar modelos de formulário:", error);
    return NextResponse.json(
      { error: "Erro ao carregar modelos de formulário" },
      { status: 500 }
    );
  }
}