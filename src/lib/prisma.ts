import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

// AQUI ESTÁ A CORREÇÃO: Puxando da pasta local gerada em vez de '@prisma/client'
import { PrismaClient } from '../generated/client';

// Puxa a chave do Supabase garantindo que é uma string
const connectionString = process.env.DATABASE_URL as string;

// Configura o pool nativo de conexões
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// Prevenção para o Next.js não esgotar as conexões no modo de desenvolvimento
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;