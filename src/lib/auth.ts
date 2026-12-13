import { cookies } from "next/headers";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;

  // Garante que existe um token não-vazio (e não o placeholder antigo)
  return Boolean(token && token.length >= 16 && token !== "sessao_valida_123");
}