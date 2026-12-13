import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MercadoPagoConfig, Payment } from "mercadopago";

// Inicializa o Mercado Pago
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN as string,
});

export async function POST(request: Request) {
  try {
    // O Mercado Pago envia os IDs pela URL (Query Params) no formato Webhook
    const url = new URL(request.url);
    const type = url.searchParams.get("type") || url.searchParams.get("topic");
    const dataId = url.searchParams.get("data.id") || url.searchParams.get("id");

    // Só processamos se for uma notificação de pagamento válido e tiver um ID
    if (type === "payment" && dataId) {
      
      // Busca as informações completas desse pagamento lá no Mercado Pago
      const payment = new Payment(client);
      const paymentInfo = await payment.get({ id: dataId });

      // Verifica se o pagamento foi realmente aprovado
      if (paymentInfo.status === "approved") {
        
        // Pega o ID de transação que geramos no Checkout
        const mpPaymentId = paymentInfo.id?.toString();

        if (mpPaymentId) {
          // Atualiza o pedido no nosso banco de dados para PAGO
          await prisma.order.updateMany({
            where: { paymentId: mpPaymentId },
            data: { status: "PAID" },
          });

          // Aqui é onde (futuramente) entra a lógica de disparar 
          // o e-mail automático com o link das fotos em alta resolução!
          console.log(`✅ Pedido com transação ${mpPaymentId} aprovado com sucesso!`);
        }
      }
    }

    // Sempre devemos retornar 200 (OK) rápido para o Mercado Pago 
    // entender que recebemos o aviso e não tentar enviar de novo.
    return NextResponse.json({ success: true }, { status: 200 });

  } catch (error) {
    console.error("Erro no Webhook do Mercado Pago:", error);
    // Mesmo com erro interno, retornamos 200 para evitar retentativas infinitas do MP
    return NextResponse.json({ error: "Erro processado" }, { status: 200 });
  }
}