import { useState, useEffect } from 'react';
import { useFabricAuth } from '../hooks/useFabricAuth.js';
import { useIngestionRuns } from '../hooks/useIngestionRuns.js';
import { client } from '../lib/client.js';
import type { ScheduleInfo } from '../lib/functionsSchema.js';
import type { IngestionRun } from '../../rayfin/data/IngestionRun.js';

const NOTEBOOKS: { id: string; label: string }[] = [
  { id: '01_load_teams_and_stadiums', label: '01 — Equipas & Estádios' },
  { id: '02_sync_fixtures',           label: '02 — Jogos & Resultados' },
  { id: '03_sync_standings',          label: '03 — Classificações' },
  { id: '04_sync_match_events',       label: '04 — Eventos do Jogo' },
];

function StatusBadge({ status }: { status: IngestionRun['status'] }) {
  const cls =
    status === 'succeeded' ? 'admin-badge succeeded'
    : status === 'failed'  ? 'admin-badge failed'
    :                        'admin-badge running';
  const label =
    status === 'succeeded' ? 'OK'
    : status === 'failed'  ? 'Erro'
    :                        'A correr';
  return <span className={cls}>{label}</span>;
}

function formatDuration(s?: number | null): string {
  if (s == null) return '—';
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

function formatDate(d?: Date | string | null): string {
  if (!d) return '—';
  return new Date(d).toLocaleString('pt-PT', {
    day: '2-digit', month: '2-digit', year: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });
}

function NotebookRow({ notebook, userEmail }: { notebook: { id: string; label: string }; userEmail: string }) {
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [runOk, setRunOk] = useState(false);
  const [schedules, setSchedules] = useState<ScheduleInfo[] | null>(null);
  const [scheduleError, setScheduleError] = useState(false);

  useEffect(() => {
    client.functions.listSchedules
      .invoke({ notebook: notebook.id })
      .then(setSchedules)
      .catch(() => setScheduleError(true));
  }, [notebook.id]);

  async function handleRun() {
    setRunning(true);
    setRunError(null);
    setRunOk(false);
    try {
      await client.functions.runNotebook.invoke({ notebook: notebook.id, triggeredBy: userEmail });
      setRunOk(true);
    } catch (err) {
      setRunError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="admin-notebook-row">
      <div className="admin-notebook-header">
        <span className="admin-notebook-label">{notebook.label}</span>
        <button
          className={`nav-btn${running ? ' active' : ''}`}
          onClick={handleRun}
          disabled={running}
        >
          {running ? 'A executar…' : 'Executar agora'}
        </button>
      </div>

      {runOk && (
        <p className="admin-run-feedback ok">
          Job submetido. O histórico será atualizado quando o notebook iniciar.
        </p>
      )}
      {runError && (
        <p className="admin-run-feedback error">
          {runError.includes('404') || runError.includes('invoke')
            ? 'Backend de funções não configurado — consulta a secção de setup no README.'
            : runError}
        </p>
      )}

      <div className="admin-schedule-info">
        {schedules === null && !scheduleError && (
          <span className="admin-schedule-loading">A carregar agendamentos…</span>
        )}
        {scheduleError && (
          <span className="admin-schedule-none">
            Agendamentos: backend não disponível.{' '}
            <a href="https://app.fabric.microsoft.com" target="_blank" rel="noreferrer">
              Gerir no portal Fabric
            </a>
          </span>
        )}
        {schedules !== null && schedules.length === 0 && (
          <span className="admin-schedule-none">
            Sem agendamento ativo.{' '}
            <a href="https://app.fabric.microsoft.com" target="_blank" rel="noreferrer">
              Configurar no portal Fabric
            </a>
          </span>
        )}
        {schedules !== null && schedules.length > 0 && (
          <ul className="admin-schedule-list">
            {schedules.map((s) => (
              <li key={s.id}>
                {s.enabled ? 'Ativo' : 'Inativo'} — {JSON.stringify(s.config)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function AdminPage() {
  const { session } = useFabricAuth();
  const { runs, loading, error, refetch } = useIngestionRuns();
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefreshStatuses() {
    setRefreshing(true);
    try {
      await client.functions.refreshRunStatuses.invoke({});
    } catch {
      // best-effort — se o backend não estiver disponível, apenas refaz o fetch local
    } finally {
      await refetch();
      setRefreshing(false);
    }
  }

  const userEmail = session?.user?.email ?? '';

  return (
    <div className="page">
      <section className="admin-section">
        <h2 className="admin-section-title">Notebooks de Ingestão</h2>
        <div className="admin-notebooks">
          {NOTEBOOKS.map((nb) => (
            <NotebookRow key={nb.id} notebook={nb} userEmail={userEmail} />
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-history-header">
          <h2 className="admin-section-title">Histórico de Execuções</h2>
          <button
            className="nav-btn"
            onClick={handleRefreshStatuses}
            disabled={refreshing}
          >
            {refreshing ? 'A atualizar…' : 'Atualizar estados'}
          </button>
        </div>

        {loading && <div className="state-msg">A carregar histórico…</div>}
        {error && <div className="state-msg error">Erro: {error}</div>}

        {!loading && !error && runs.length === 0 && (
          <div className="state-msg">
            Sem execuções registadas. Corre um notebook para começar.
          </div>
        )}

        {runs.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Notebook</th>
                  <th>Estado</th>
                  <th>Origem</th>
                  <th>Por</th>
                  <th>Início</th>
                  <th>Duração</th>
                  <th>Erro</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id}>
                    <td className="admin-td-notebook">{r.notebook}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>{r.trigger === 'manual' ? 'Manual' : 'Agendado'}</td>
                    <td className="admin-td-email">{r.triggeredBy ?? '—'}</td>
                    <td>{formatDate(r.startedAt)}</td>
                    <td>{formatDuration(r.durationSeconds)}</td>
                    <td
                      className="admin-td-error"
                      title={r.errorMessage ?? undefined}
                    >
                      {r.errorMessage ? r.errorMessage.slice(0, 60) + (r.errorMessage.length > 60 ? '…' : '') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
