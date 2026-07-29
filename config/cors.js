import path from 'path';
import dotenv from 'dotenv';

const rootDir = process.cwd();
const mode = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.development';

for (const envFile of ['.env', mode]) {
  dotenv.config({ path: path.resolve(rootDir, envFile) });
}

const normalizeOrigins = (value) =>
  (value || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const getFrontendPort = () => {
  const raw = process.env.VITE_PORT || process.env.FRONTEND_PORT || process.env.PORT || 5173;
  const port = Number(raw);
  return Number.isFinite(port) && port > 0 ? port : 5173;
};

const getCorsOrigins = () => {
  const configuredOrigins = normalizeOrigins(process.env.CORS_ORIGIN);
  if (configuredOrigins.length > 0) {
    return configuredOrigins;
  }

  const port = getFrontendPort();
  return [`http://localhost:${port}`, `http://127.0.0.1:${port}`];
};

const corsConfig = {
  origin: getCorsOrigins(),
  methods: ['GET', 'POST', 'OPTIONS'],
  credentials: true,
};

export { corsConfig, getCorsOrigins, getFrontendPort };
export default corsConfig;
