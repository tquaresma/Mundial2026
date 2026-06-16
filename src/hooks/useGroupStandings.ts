import { useState, useEffect } from 'react';
import { client } from '../lib/client.js';
import type { GroupStanding } from '../../rayfin/data/GroupStanding.js';

export type StandingWithTeam = GroupStanding & {
  team?: { name: string; fifaCode: string; logoUrl?: string };
};

export function useGroupStandings(group?: string) {
  const [standings, setStandings] = useState<StandingWithTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const filters = group ? { group: { eq: group } } : {};

    client.data.GroupStanding
      .select([
        'id', 'group', 'team_id', 'played', 'won', 'drawn', 'lost',
        'goalsFor', 'goalsAgainst', 'goalDifference', 'points', 'position',
        'team.name', 'team.fifaCode', 'team.logoUrl',
      ] as const)
      .where(filters)
      .orderBy({ group: 'asc', points: 'desc', goalDifference: 'desc' })
      .execute()
      .then((data) => setStandings(data as unknown as StandingWithTeam[]))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [group]);

  return { standings, loading, error };
}
