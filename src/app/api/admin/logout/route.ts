import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ success: true });
  
  // Exclui o cookie definindo a data de expiração para o passado
  response.cookies.set("admin_token", "", {
    httpOnly: true,
    expires: new Date(0),
  });

  return response;
}