import { useState, useEffect } from 'react';
import { client } from '../lib/client.js';
import type { MatchEvent } from '../../rayfin/data/MatchEvent.js';

export type MatchEventWithRelations = MatchEvent & {
  player?: { name: string; photoUrl?: string };
  team?: { name: string; fifaCode: string; logoUrl?: string };
};

type MatchEventFilters = {
  type?: MatchEvent['type'];
  matchId?: string;
};

export function useMatchEvents(filters: MatchEventFilters = {}) {
  const { type, matchId } = filters;
  const [events, setEvents] = useState<MatchEventWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const where: Record<string, { eq: string }> = {};
    if (type) where.type = { eq: type };
    if (matchId) where.match_id = { eq: matchId };

    client.data.MatchEvent
      .select([
        'id', 'match_id', 'team_id', 'player_id', 'type', 'detail', 'minute', 'extraMinute',
        'player.name', 'player.photoUrl',
        'team.name', 'team.fifaCode', 'team.logoUrl',
      ] as const)
      .where(where)
      .execute()
      .then((data) => setEvents(data as unknown as MatchEventWithRelations[]))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [type, matchId]);

  return { events, loading, error };
}
