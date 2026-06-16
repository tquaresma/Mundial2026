import { useState, useEffect } from 'react';
import type { FilterInput } from '@microsoft/rayfin-data';
import { client } from '../lib/client.js';
import type { Match } from '../../rayfin/data/Match.js';

export type MatchWithTeams = Match & {
  stadium?: { name: string; city: string; country: string };
};

type UseMatchesOptions = {
  phase?: Match['phase'];
  group?: string;
  status?: Match['status'];
};

export function useMatches(options: UseMatchesOptions = {}) {
  const [matches, setMatches] = useState<MatchWithTeams[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const filters: FilterInput<Match> = {};
    if (options.phase) filters.phase = { eq: options.phase };
    if (options.group) filters.group = { eq: options.group };
    if (options.status) filters.status = { eq: options.status };

    client.data.Match
      .select([
        'id', 'homeTeam_id', 'awayTeam_id', 'stadium_id', 'kickoff',
        'homeScore', 'awayScore', 'homeScoreHT', 'awayScoreHT',
        'phase', 'group', 'matchday', 'status',
        'stadium.name', 'stadium.city', 'stadium.country',
      ] as const)
      .where(filters)
      .orderBy({ kickoff: 'asc' })
      .execute()
      .then((data) => setMatches(data as unknown as MatchWithTeams[]))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [options.phase, options.group, options.status]);

  return { matches, loading, error };
}
