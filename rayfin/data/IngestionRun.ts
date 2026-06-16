import { entity, uuid, text, int, date, set } from '@microsoft/rayfin-core';

// Histórico de execuções dos notebooks de ingestão (fabric/notebooks/01-04).
// As linhas são criadas/atualizadas pelos próprios notebooks via
// start_run/finish_run (00_shared_connections) e, para execuções manuais
// disparadas pela área Admin, reconciliadas pela função refreshRunStatuses.
@entity()
export class IngestionRun {
  @uuid() id!: string;

  @text({ max: 60 }) notebook!: string;

  @set('running', 'succeeded', 'failed') status!: 'running' | 'succeeded' | 'failed';
  @set('manual', 'scheduled') trigger!: 'manual' | 'scheduled';

  @text({ max: 200, optional: true }) triggeredBy?: string;
  @text({ max: 100, optional: true }) jobInstanceId?: string;

  @date() startedAt!: Date;
  @date({ optional: true }) finishedAt?: Date;
  @int({ min: 0, optional: true }) durationSeconds?: number;
  @text({ max: 1000, optional: true }) errorMessage?: string;
}
