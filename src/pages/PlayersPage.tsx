import { useEffect, useMemo, useState } from 'react';
import { useTeams } from '../hooks/useTeams.js';
import { usePlayers } from '../hooks/usePlayers.js';
import { useMatchEvents } from '../hooks/useMatchEvents.js';
import { TeamFlag } from '../components/TeamFlag.js';
import { PlayerPhoto } from '../components/PlayerPhoto.js';
import { GOAL_DETAILS } from '../lib/matchEvents.js';

const GROUPS = ['A','B','C','D','E','F','G','H','I','J','K','L'];

export function PlayersPage() {
  const [group, setGroup] = useState('A');
  const [teamId, setTeamId] = useState<string | undefined>();

  const { teams, loading: teamsLoading } = useTeams(group);
  const { players, loading: playersLoading } = usePlayers(teamId);
  const { events: goalEvents } = useMatchEvents({ type: 'goal' });
  const { events: cardEvents } = useMatchEvents({ type: 'card' });

  useEffect(() => {
    if (teams.length > 0 && !teams.some((t) => t.id === teamId)) {
      setTeamId(teams[0].id);
    }
  }, [teams, teamId]);

  const stats = useMemo(() => {
    const goals = new Map<string, number>();
    for (const ev of goalEvents) {
      if (!ev.player_id || !GOAL_DETAILS.has(ev.detail)) continue;
      goals.set(ev.player_id, (goals.get(ev.player_id) ?? 0) + 1);
    }

    const yellow = new Map<string, number>();
    const red = new Map<string, number>();
    for (const ev of cardEvents) {
      if (!ev.player_id) continue;
      if (ev.detail === 'Yellow Card') yellow.set(ev.player_id, (yellow.get(ev.player_id) ?? 0) + 1);
      else if (ev.detail === 'Red Card') red.set(ev.player_id, (red.get(ev.player_id) ?? 0) + 1);
    }

    return { goals, yellow, red };
  }, [goalEvents, cardEvents]);

  const selectedTeam = teams.find((t) => t.id === teamId);

  return (
    <div className="page">
      <div className="filter-bar">
        {GROUPS.map((g) => (
          <button
            key={g}
            className={group === g ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setGroup(g)}
          >
            Grupo {g}
          </button>
        ))}
      </div>

      {!teamsLoading && (
        <div className="filter-bar filter-bar-secondary">
          {teams.map((t) => (
            <button
              key={t.id}
              className={teamId === t.id ? 'team-pill active' : 'team-pill'}
              onClick={() => setTeamId(t.id)}
            >
              <TeamFlag className="flag" logoUrl={t.logoUrl} name={t.name} />
              {t.name}
            </button>
          ))}
        </div>
      )}

      {playersLoading && <div className="state-msg">A carregar jogadores…</div>}

      {!playersLoading && players.length === 0 && (
        <div className="state-msg">
          Sem jogadores com eventos registados para {selectedTeam?.name ?? 'esta equipa'}.
        </div>
      )}

      {!playersLoading && players.length > 0 && (
        <div className="player-list">
          {players.map((p) => (
            <div key={p.id} className="player-row">
              <PlayerPhoto className="player-photo" photoUrl={p.photoUrl} name={p.name} />
              <span className="player-name">{p.name}</span>
              <div className="player-stats">
                <span className="player-stat goals">
                  <span className="stat-icon">⚽</span>{stats.goals.get(p.id) ?? 0}
                </span>
                <span className="player-stat yellow">
                  <span className="stat-icon">🟨</span>{stats.yellow.get(p.id) ?? 0}
                </span>
                <span className="player-stat red">
                  <span className="stat-icon">🟥</span>{stats.red.get(p.id) ?? 0}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
