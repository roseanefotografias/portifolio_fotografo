import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MercadoPagoConfig, Preference } from "mercadopago";

// Inicializa o Mercado Pago com o seu Token
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN as string,
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // 1. Recebe os dados do Frontend
    const { eventId, customer, selectedPhotoIds } = body;

    if (!eventId || !customer || !selectedPhotoIds || selectedPhotoIds.length === 0) {
      return NextResponse.json({ error: "Dados incompletos." }, { status: 400 });
    }

    // 2. Busca o preço REAL do evento direto no Banco de Dados (Supabase)
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { photos: true },
    });

    if (!event) {
      return NextResponse.json({ error: "Evento não encontrado." }, { status: 404 });
    }

    // 3. Filtra para garantir que o cliente não enviou IDs de fotos falsas ou de cortesia
    const validPhotos = event.photos.filter((photo) => selectedPhotoIds.includes(photo.id));
    const paidPhotos = validPhotos.filter((photo) => !photo.isFree);

    // 4. Calcula o valor total seguro (Quantidade de fotos pagas x Preço do Banco)
    const totalAmount = paidPhotos.length * event.pricePerPhoto;

    if (totalAmount <= 0) {
      return NextResponse.json({ error: "O valor deve ser maior que zero." }, { status: 400 });
    }

    // 5. Salva o pedido no banco de dados como "PENDENTE"
    const order = await prisma.order.create({
      data: {
        eventId: event.id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerCpf: customer.cpf,
        totalAmount: totalAmount,
        status: "PENDING",
        items: {
          create: paidPhotos.map((photo) => ({
            photoId: photo.id,
          })),
        },
      },
    });

    // 6. Cria o link de pagamento no Mercado Pago
    const preference = new Preference(client);
    const paymentResponse = await preference.create({
      body: {
        items: [{
          id: order.id,
          title: `Fotos Extras - ${event.title}`,
          quantity: 1,
          unit_price: totalAmount,
          currency_id: "BRL",
        }],
        payer: {
          name: customer.name,
          email: customer.email,
          identification: { type: "CPF", number: customer.cpf.replace(/\D/g, "") }, // CPF limpo
        },
        // O Mercado Pago chamará esta URL silenciosamente quando o PIX cair
        notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`,
        back_urls: {
          success: `${process.env.NEXT_PUBLIC_APP_URL}/status/sucesso`,
          failure: `${process.env.NEXT_PUBLIC_APP_URL}/status/erro`,
        },
        auto_return: "approved",
      },
    });

    // 7. Atualiza o pedido com o ID da transação gerada
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentId: paymentResponse.id },
    });

    // 8. Devolve o link do PIX/Cartão para o Frontend redirecionar o cliente
    return NextResponse.json({ 
      orderId: order.id, 
      initPoint: paymentResponse.init_point // Link oficial do checkout do Mercado Pago
    });

  } catch (error) {
    console.error("Erro na rota de checkout:", error);
    return NextResponse.json({ error: "Erro interno ao processar pagamento." }, { status: 500 });
  }
}