import { useState, useEffect } from 'react';
import { client } from '../lib/client.js';
import type { Team } from '../../rayfin/data/Team.js';

export function useTeams(group?: string) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const filters = group ? { group: { eq: group } } : {};

    client.data.Team
      .select(['id', 'externalId', 'name', 'fifaCode', 'group', 'confederation', 'logoUrl'] as const)
      .where(filters)
      .orderBy({ group: 'asc', name: 'asc' })
      .execute()
      .then(setTeams)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [group]);

  return { teams, loading, error };
}
