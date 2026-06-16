import { useState, useEffect, useCallback } from 'react';
import { client } from '../lib/client.js';
import type { IngestionRun } from '../../rayfin/data/IngestionRun.js';

export function useIngestionRuns() {
  const [runs, setRuns] = useState<IngestionRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(() => {
    setLoading(true);
    setError(null);

    client.data.IngestionRun
      .select([
        'id', 'notebook', 'status', 'trigger', 'triggeredBy',
        'jobInstanceId', 'startedAt', 'finishedAt', 'durationSeconds', 'errorMessage',
      ] as const)
      .orderBy({ startedAt: 'desc' })
      .first(100)
      .execute()
      .then((data) => setRuns(data as unknown as IngestionRun[]))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { runs, loading, error, refetch: fetch };
}
