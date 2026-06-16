/**
 * Function schema types for RayfinClient.
 *
 * AUTO-GENERATED por `rayfin functions typegen` — não editar manualmente.
 * Para regenerar: npx rayfin functions typegen
 *
 * IMPORTANTE: Este ficheiro não deve importar pacotes Node.js — é
 * resolvido pelo compilador TypeScript da aplicação frontend.
 */

export type AppFunctionsSchema = {
  runNotebook: {
    input: { notebook: string; triggeredBy: string };
    output: { runId: string };
  };
  refreshRunStatuses: {
    input: Record<string, never>;
    output: number;
  };
  listSchedules: {
    input: { notebook: string };
    output: Array<{ id: string; enabled: boolean; config: unknown }>;
  };
};
