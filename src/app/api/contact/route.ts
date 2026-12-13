import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const serviceTitle =
      typeof body?.serviceTitle === "string"
        ? body.serviceTitle.trim().slice(0, 120)
        : "Serviço";
    const answers = Array.isArray(body?.answers) ? body.answers : [];

    const validAnswers = answers
      .filter(
        (item: any) =>
          item &&
          typeof item.label === "string" &&
          item.label.trim() &&
          typeof item.value === "string" &&
          item.value.trim()
      )
      .map((item: any) => ({
        label: item.label.trim().slice(0, 100),
        value: item.value.trim().slice(0, 1000),
      }));

    if (validAnswers.length === 0) {
      return NextResponse.json(
        { error: "Preencha ao menos uma informação antes de enviar." },
        { status: 400 }
      );
    }

    const settings = await prisma.siteSettings
      .findUnique({ where: { id: "default" } })
      .catch(() => null);

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const toEmail =
      settings?.contactEmail?.trim() ||
      process.env.CONTACT_EMAIL?.trim() ||
      process.env.ADMIN_EMAIL?.trim();
    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() || "onboarding@resend.dev";

    if (!resendApiKey || !toEmail) {
      return NextResponse.json({
        success: true,
        skippedEmail: true,
        message: "E-mail não configurado; seguindo para o WhatsApp.",
      });
    }

    const textLines = validAnswers
      .map((a: { label: string; value: string }) => `${a.label}: ${a.value}`)
      .join("\n");

    const htmlRows = validAnswers
      .map(
        (a: { label: string; value: string }) =>
          `<tr><td style="padding:8px;border:1px solid #e5e7eb;font-weight:600;">${escapeHtml(
            a.label
          )}</td><td style="padding:8px;border:1px solid #e5e7eb;">${escapeHtml(
            a.value
          ).replace(/\n/g, "<br/>")}</td></tr>`
      )
      .join("");

    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: `Novo Orçamento: ${serviceTitle}`,
        text: `Solicitação de orçamento - ${serviceTitle}\n\n${textLines}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
            <h2>Novo Orçamento — ${escapeHtml(serviceTitle)}</h2>
            <table style="width:100%;border-collapse:collapse;margin-top:16px;">
              <thead>
                <tr style="background:#f9fafb;">
                  <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Campo</th>
                  <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Resposta</th>
                </tr>
              </thead>
              <tbody>${htmlRows}</tbody>
            </table>
          </div>
        `,
      }),
    });

    if (!emailRes.ok) {
      const errData = await emailRes.text();
      console.error("Erro ao enviar e-mail via Resend:", errData);
      return NextResponse.json({
        success: false,
        emailSent: false,
        error: "Não foi possível enviar o e-mail agora.",
      });
    }

    return NextResponse.json({ success: true, emailSent: true });
  } catch (error) {
    console.error("Erro na rota /api/contact:", error);
    return NextResponse.json(
      { error: "Erro ao processar solicitação de contato." },
      { status: 500 }
    );
  }
}