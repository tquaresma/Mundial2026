import { useState, useEffect } from 'react';
import { client } from '../lib/client.js';
import type { Player } from '../../rayfin/data/Player.js';

export function usePlayers(teamId?: string) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teamId) {
      setPlayers([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    client.data.Player
      .select(['id', 'externalId', 'name', 'team_id', 'photoUrl'] as const)
      .where({ team_id: { eq: teamId } })
      .orderBy({ name: 'asc' })
      .execute()
      .then(setPlayers)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [teamId]);

  return { players, loading, error };
}
