import { defineConfig } from '@prisma/config';
import { config } from 'dotenv';

// 1. Força o carregamento do arquivo .env antes de tudo
config();

// 2. Exporta a configuração com a URL garantida
export default defineConfig({
  datasource: {
    // Adicionei um fallback (||) de segurança
    url: process.env.DIRECT_URL || process.env.DATABASE_URL,
  },
});