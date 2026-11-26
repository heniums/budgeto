import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

export interface Config {
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: number;
  refreshTokenExpiresIn: number;
  cookieSecure: boolean;
  cookieSameSite: 'lax' | 'strict' | 'none';
  corsOrigins: string[];
  port: number;
  nodeEnv: string;
}

let cached: Config | null = null;

/**
 * Resolves runtime configuration from environment variables. `DATABASE_URL`
 * defaults to the local Docker PostgreSQL instance (compose.yaml, port 5433)
 * so the app runs without a `.env.local` file in development; set it
 * explicitly for test/remote environments.
 */
export function getConfig(): Config {
  const isTest = process.env.NODE_ENV === 'test';
  if (cached && !isTest) {
    return cached;
  }
  const databaseUrl =
    process.env.DATABASE_URL ??
    'postgresql://postgres:postgres@localhost:5433/budgeto';
  const jwtSecret =
    process.env.JWT_SECRET ?? 'dev-only-insecure-secret-change-me';
  const jwtExpiresIn = Number(process.env.JWT_EXPIRES_IN ?? '900');
  const refreshTokenExpiresIn = Number(
    process.env.REFRESH_TOKEN_EXPIRES_IN ?? '604800',
  );
  const port = Number(process.env.PORT ?? '3000');
  const nodeEnv = process.env.NODE_ENV ?? 'development';
  if (nodeEnv === 'production') {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new Error(
        'JWT_SECRET must be set to a random string of at least 32 characters in production',
      );
    }
  }
  const cookieSecure =
    process.env.COOKIE_SECURE === 'true' || nodeEnv === 'production';
  // Browsers REQUIRE the Secure flag when SameSite=None. If the caller
  // requested SameSite=None (e.g. for cross-site deployment) but Secure is
  // off (typical in local HTTP dev), fall back to Lax so cookies aren't
  // silently rejected by the browser.
  const rawSameSite: 'lax' | 'strict' | 'none' =
    process.env.COOKIE_SAMESITE === 'strict' ||
    process.env.COOKIE_SAMESITE === 'none' ||
    process.env.COOKIE_SAMESITE === 'lax'
      ? process.env.COOKIE_SAMESITE
      : 'lax';
  const cookieSameSite: 'lax' | 'strict' | 'none' =
    rawSameSite === 'none' && !cookieSecure ? 'lax' : rawSameSite;
  const corsOrigins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  cached = {
    databaseUrl,
    jwtSecret,
    jwtExpiresIn,
    refreshTokenExpiresIn,
    cookieSecure,
    cookieSameSite,
    corsOrigins,
    port,
    nodeEnv,
  };
  return cached;
}

/**
 * Resets the cached configuration. Used in tests to reload config after
 * environment variables change.
 */
export function resetConfig(): void {
  cached = null;
}
