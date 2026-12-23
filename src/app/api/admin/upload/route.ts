
import { NextResponse } from "next/server";
import crypto from "crypto";
import { isAdminAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        {
          error:
            "Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY e CLOUDINARY_API_SECRET no .env.",
        },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Arquivo de imagem não enviado." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Formato inválido. Use JPG, PNG, WEBP ou AVIF." },
        { status: 400 }
      );
    }

    // Identifica o tipo de upload
    const rawScope = formData.get("scope");

    const scope: "featured" | "portfolio" | "settings" =
      rawScope === "portfolio" || rawScope === "settings"
        ? rawScope
        : "featured";

    // Busca os limites configurados no banco de dados
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: {
        featuredMaxUploadMb: true,
        portfolioMaxUploadMb: true,
        settingsMaxUploadMb: true,
      },
    });

    // Define o limite conforme o scope
    const maxMb =
      scope === "portfolio"
        ? settings?.portfolioMaxUploadMb ?? 20
        : scope === "settings"
          ? settings?.settingsMaxUploadMb ?? 8
          : settings?.featuredMaxUploadMb ?? 12;

    const maxFileSize = maxMb * 1024 * 1024;

    if (file.size > maxFileSize) {
      return NextResponse.json(
        { error: `Imagem excede o limite de ${maxMb}MB.` },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Data = `data:${file.type};base64,${buffer.toString("base64")}`;

    const timestamp = Math.floor(Date.now() / 1000);

    const rawFolder = formData.get("folder");

    const folder =
      typeof rawFolder === "string" && rawFolder === "settings"
        ? "roseane-fotografias/settings"
        : "roseane-fotografias/featured";

    // Parâmetros assináveis ordenados alfabeticamente
    const paramsToSign: Record<string, string | number> = {
      folder,
      timestamp,
    };

    const signatureBase = Object.keys(paramsToSign)
      .sort()
      .map((key) => `${key}=${paramsToSign[key]}`)
      .join("&");

    const signature = crypto
      .createHash("sha1")
      .update(`${signatureBase}${apiSecret}`)
      .digest("hex");

    const uploadPayload = new FormData();

    uploadPayload.append("file", base64Data);
    uploadPayload.append("api_key", apiKey);
    uploadPayload.append("timestamp", String(timestamp));
    uploadPayload.append("folder", folder);
    uploadPayload.append("signature", signature);

    const cloudinaryRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: uploadPayload,
      }
    );

    const cloudinaryData = await cloudinaryRes.json();

    if (!cloudinaryRes.ok || !cloudinaryData?.secure_url) {
      console.error("Erro Cloudinary:", cloudinaryData);

      return NextResponse.json(
        {
          error:
            cloudinaryData?.error?.message ||
            "Falha ao enviar imagem para o storage.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      url: cloudinaryData.secure_url,
      publicId: cloudinaryData.public_id,
    });
  } catch (error) {
    console.error("Erro no upload:", error);

    return NextResponse.json(
      { error: "Erro interno ao processar upload." },
      { status: 500 }
    );
  }
}
