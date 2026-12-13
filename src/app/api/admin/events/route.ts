import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const events = await prisma.event.findMany({
      include: { photos: true },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(events);
  } catch (error) {
    return NextResponse.json({ error: "Erro ao buscar eventos" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const event = await prisma.event.create({
      data: {
        title: body.title,
        date: body.date,
        isLocked: body.isLocked,
        password: body.password || null,
        pricePerPhoto: body.pricePerPhoto,
      }
    });
    return NextResponse.json(event);
  } catch (error) {
    return NextResponse.json({ error: "Erro ao criar evento" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const event = await prisma.event.update({
      where: { id: body.id },
      data: {
        title: body.title,
        date: body.date,
        isLocked: body.isLocked,
        password: body.password || null,
        pricePerPhoto: body.pricePerPhoto,
      }
    });
    return NextResponse.json(event);
  } catch (error) {
    return NextResponse.json({ error: "Erro ao atualizar evento" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    await prisma.event.delete({ where: { id: id! } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Erro ao excluir evento" }, { status: 500 });
  }
}