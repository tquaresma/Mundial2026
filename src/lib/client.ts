import { RayfinClient } from '@microsoft/rayfin-client';
import type { Mundial2026Schema } from '../../rayfin/data/schema.js';
import type { AppFunctionsSchema } from './functionsSchema.js';

// O Rayfin CLI escreve estas variáveis em .env.fabric após `npx rayfin up`
// VITE_RAYFIN_FUNCTIONS_URL é opcional: quando definido, redireciona chamadas
// de client.functions para um serviço local (local dev functions) em vez de
// usar o endpoint Fabric padrão (${baseUrl}/functions/<name>/invoke).
export const client = new RayfinClient<Mundial2026Schema, AppFunctionsSchema>({
  baseUrl: import.meta.env.VITE_RAYFIN_API_URL,
  publishableKey: import.meta.env.VITE_RAYFIN_PUBLISHABLE_KEY,
  ...(import.meta.env.VITE_RAYFIN_FUNCTIONS_URL
    ? { functionsBaseUrl: import.meta.env.VITE_RAYFIN_FUNCTIONS_URL }
    : {}),
});
