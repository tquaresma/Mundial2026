import { UserDataFunctions, RayfinContext } from '@microsoft/fabric-user-data-functions';
import type { Mundial2026Schema } from '../../data/schema.js';

const udf = new UserDataFunctions();

// ── Configuração ──────────────────────────────────────────────────────────────
// Workspace Fabric (o mesmo de VITE_FABRIC_WORKSPACE_ID)
const FABRIC_WORKSPACE_ID = 'fc3eed85-e709-4a10-9645-91aceedbc689';

// ID de cada notebook no workspace Fabric.
// Portal Fabric → workspace → notebook → copiar o GUID do URL.
const NOTEBOOK_ITEM_IDS: Record<string, string> = {
  '01_load_teams_and_stadiums': 'COLOCAR_AQUI_O_ITEM_ID_DO_NOTEBOOK',
  '02_sync_fixtures':           'COLOCAR_AQUI_O_ITEM_ID_DO_NOTEBOOK',
  '03_sync_standings':          'COLOCAR_AQUI_O_ITEM_ID_DO_NOTEBOOK',
  '04_sync_match_events':       'COLOCAR_AQUI_O_ITEM_ID_DO_NOTEBOOK',
};

// ── Service principal (client credentials) para a Fabric REST API ─────────────
// Preencher em local.settings.json (dev) ou nas definições da app (prod).
async function getFabricToken(): Promise<string> {
  const tenantId = process.env['FABRIC_TENANT_ID'] ?? '';
  const clientId = process.env['FABRIC_CLIENT_ID'] ?? '';
  const clientSecret = process.env['FABRIC_CLIENT_SECRET'] ?? '';

  const resp = await fetch(
    `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
        scope: 'https://api.fabric.microsoft.com/.default',
      }),
    }
  );
  if (!resp.ok) throw new Error(`Token request failed: ${resp.status}`);
  const json = await resp.json() as { access_token: string };
  return json.access_token;
}

const FABRIC_API = 'https://api.fabric.microsoft.com/v1';

// ── runNotebook ───────────────────────────────────────────────────────────────
// Cria uma linha IngestionRun (status 'running') e dispara o job no Fabric.
udf.func(
  'runNotebook',
  async (
    ctx: RayfinContext<Mundial2026Schema>,
    notebook: string,
    triggeredBy: string
  ): Promise<{ runId: string }> => {
    const itemId = NOTEBOOK_ITEM_IDS[notebook];
    if (!itemId || itemId.startsWith('COLOCAR')) {
      throw new Error(`Item ID não configurado para o notebook: ${notebook}`);
    }

    const data = ctx.getDataClient();
    const run = await data.IngestionRun.create({
      notebook,
      status: 'running',
      trigger: 'manual',
      triggeredBy,
      startedAt: new Date(),
    });

    const token = await getFabricToken();
    const resp = await fetch(
      `${FABRIC_API}/workspaces/${FABRIC_WORKSPACE_ID}/items/${itemId}/jobs/instances?jobType=RunNotebook`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: '{}',
      }
    );

    if (!resp.ok) {
      const errText = await resp.text();
      await data.IngestionRun.update({ id: run.id }, {
        status: 'failed',
        finishedAt: new Date(),
        durationSeconds: 0,
        errorMessage: `Fabric API ${resp.status}: ${errText.slice(0, 900)}`,
      });
      throw new Error(`Fabric trigger failed (${resp.status})`);
    }

    // Location: .../jobs/instances/{jobInstanceId}
    const jobInstanceId = resp.headers.get('Location')?.split('/').pop() ?? null;
    if (jobInstanceId) {
      await data.IngestionRun.update({ id: run.id }, { jobInstanceId });
    }

    return { runId: run.id };
  },
  []
);

// ── refreshRunStatuses ────────────────────────────────────────────────────────
// Reconcilia linhas 'running' com jobInstanceId com o estado real do job no Fabric.
udf.func(
  'refreshRunStatuses',
  async (ctx: RayfinContext<Mundial2026Schema>): Promise<number> => {
    const data = ctx.getDataClient();
    const running = await data.IngestionRun
      .select(['id', 'jobInstanceId', 'notebook', 'startedAt'] as const)
      .where({ status: { eq: 'running' } })
      .execute();

    if (running.length === 0) return 0;

    const token = await getFabricToken();
    let updated = 0;

    for (const run of running) {
      if (!run.jobInstanceId) continue;
      const itemId = NOTEBOOK_ITEM_IDS[run.notebook];
      if (!itemId || itemId.startsWith('COLOCAR')) continue;

      const resp = await fetch(
        `${FABRIC_API}/workspaces/${FABRIC_WORKSPACE_ID}/items/${itemId}/jobs/instances/${run.jobInstanceId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!resp.ok) continue;

      const job = await resp.json() as {
        status: string;
        startTimeUtc?: string;
        endTimeUtc?: string;
        failureReason?: { message: string };
      };

      const terminal = ['Completed', 'Failed', 'Cancelled'];
      if (!terminal.includes(job.status)) continue;

      const finishedAt = new Date();
      const startedAt = new Date((run as { startedAt: Date }).startedAt);
      const durationSeconds = Math.round((finishedAt.getTime() - startedAt.getTime()) / 1000);

      await data.IngestionRun.update({ id: run.id }, {
        status: job.status === 'Completed' ? 'succeeded' : 'failed',
        finishedAt,
        durationSeconds,
        errorMessage: job.failureReason?.message ?? null,
      });
      updated++;
    }

    return updated;
  },
  []
);

// ── listSchedules ─────────────────────────────────────────────────────────────
// Lista os agendamentos de um notebook (read-only; editar no portal Fabric).
udf.func(
  'listSchedules',
  async (
    _ctx: RayfinContext<Mundial2026Schema>,
    notebook: string
  ): Promise<Array<{ id: string; enabled: boolean; config: unknown }>> => {
    const itemId = NOTEBOOK_ITEM_IDS[notebook];
    if (!itemId || itemId.startsWith('COLOCAR')) return [];

    const token = await getFabricToken();
    const resp = await fetch(
      `${FABRIC_API}/workspaces/${FABRIC_WORKSPACE_ID}/items/${itemId}/jobs/RunNotebook/schedules`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!resp.ok) return [];

    const json = await resp.json() as {
      value?: Array<{ id: string; enabled: boolean; configuration: unknown }>;
    };
    return (json.value ?? []).map((s) => ({
      id: s.id,
      enabled: s.enabled,
      config: s.configuration,
    }));
  },
  []
);
