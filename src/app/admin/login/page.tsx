"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";

const initialFormTemplates = {
  ensaio: { name: "Formulário de Ensaio", fields: [{ label: "Nome Completo", type: "text" }, { label: "Data Prevista", type: "date" }, { label: "Tipo de Ensaio", type: "select", options: ["Gestante", "Casal", "Individual"] }] },
  evento: { name: "Formulário de Evento", fields: [{ label: "Nome", type: "text" }, { label: "Data do Evento", type: "date" }, { label: "Informações", type: "textarea" }] },
  design: { name: "Formulário de Design", fields: [{ label: "Nome da Marca", type: "text" }, { label: "WhatsApp", type: "tel" }, { label: "Detalhes do Projeto", type: "textarea" }] },
};

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Verifica se o usuário já está logado ao carregar a página
  useEffect(() => {
    const checkSession = async () => {
      const res = await fetch("/api/admin/check");
      if (res.ok) {
        setIsAuthenticated(true);
        router.push("/admin");
      }
    };
    checkSession();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        setIsAuthenticated(true);
        router.push("/admin");
      } else {
        const data = await res.json();
        alert(data.error || "Erro ao fazer login");
      }
    } catch (error) {
      alert("Erro de conexão com o servidor");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-neutral-900 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden p-8">
          <div className="text-center mb-8">
            <Lock className="text-primary w-10 h-10 mx-auto mb-2" />
            <h1 className="text-2xl font-bold text-primary uppercase">Acesso Restrito</h1>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:ring-accent outline-none" placeholder="admin@roseane.com" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:ring-accent outline-none" placeholder="Senha" />
            <button type="submit" disabled={isLoading} className="w-full py-3 bg-primary text-white font-bold rounded-lg hover:bg-accent transition-colors">Entrar</button>
          </form>
        </motion.div>
      </main>
    );
  }
}