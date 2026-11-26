import dotenv from 'dotenv';
import type { Config } from 'drizzle-kit';

// drizzle-kit pre-loads `.env` itself before this config runs, so a stale
// remote DATABASE_URL there would silently win. `override: true` forces
// `.env.local` to take precedence for migrations too.
dotenv.config({ path: '.env.local', override: true });

export default {
  schema: './server/src/db/schema.ts',
  out: './server/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:5433/budgeto',
  },
} satisfies Config;
