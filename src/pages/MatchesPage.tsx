import { useMemo, useState } from 'react';
import { useMatches } from '../hooks/useMatches.js';
import { useTeams } from '../hooks/useTeams.js';
import { TeamFlag } from '../components/TeamFlag.js';
import { MatchDetailModal } from '../components/MatchDetailModal.js';
import { formatKickoff } from '../lib/format.js';
import type { Match } from '../../rayfin/data/Match.js';

const PHASES: { value: Match['phase'] | 'all'; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'group', label: 'Fase de Grupos' },
  { value: 'round_of_32', label: 'Oitavos (32)' },
  { value: 'round_of_16', label: 'Oitavos' },
  { value: 'quarter_final', label: 'Quartos' },
  { value: 'semi_final', label: 'Meias' },
  { value: 'third_place', label: '3.º Lugar' },
  { value: 'final', label: 'Final' },
];

const GROUPS = ['A','B','C','D','E','F','G','H','I','J','K','L'];

export function MatchesPage() {
  const [phase, setPhase] = useState<Match['phase'] | 'all'>('all');
  const [group, setGroup] = useState<string | 'all'>('all');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const showGroupFilter = phase === 'all' || phase === 'group';

  const { matches, loading, error } = useMatches({
    ...(phase !== 'all' ? { phase } : {}),
    ...(showGroupFilter && group !== 'all' ? { group } : {}),
  });
  const { teams } = useTeams();
  const teamsById = useMemo(
    () => new Map(teams.map((t) => [t.id, t])),
    [teams]
  );

  return (
    <div className="page">
      <div className="filter-bar">
        {PHASES.map((p) => (
          <button
            key={p.value}
            className={phase === p.value ? 'filter-btn active' : 'filter-btn'}
            onClick={() => {
              setPhase(p.value);
              if (p.value !== 'all' && p.value !== 'group') setGroup('all');
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {showGroupFilter && (
        <div className="filter-bar filter-bar-secondary">
          <button
            className={group === 'all' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setGroup('all')}
          >
            Todos os Grupos
          </button>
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
      )}

      {loading && <div className="state-msg">A carregar jogos…</div>}
      {error && <div className="state-msg error">Erro: {error}</div>}

      <div className="match-list">
        {matches.map((m) => {
          const homeTeam = teamsById.get(m.homeTeam_id);
          const awayTeam = teamsById.get(m.awayTeam_id);

          const hasEvents = m.status === 'live' || m.status === 'finished';

          return (
            <div
              key={m.id}
              className={`match-card ${m.status === 'live' ? 'live' : ''} ${m.status === 'finished' ? 'finished' : ''} ${hasEvents ? 'clickable' : ''}`}
              onClick={hasEvents ? () => setSelectedMatch(m) : undefined}
            >
              <div className="team home">
                <TeamFlag className="flag" logoUrl={homeTeam?.logoUrl} name={homeTeam?.name} />
                <span className="team-name">{homeTeam?.name ?? '?'}</span>
              </div>

              <div className="match-center">
                {m.status === 'finished' || m.status === 'live' ? (
                  <span className="score">{m.homeScore ?? 0} — {m.awayScore ?? 0}</span>
                ) : (
                  <span className="kickoff">{formatKickoff(m.kickoff)}</span>
                )}
                {m.status === 'live' && <span className="live-badge">LIVE</span>}
                {m.group && <span className="match-meta">Grupo {m.group}</span>}
              </div>

              <div className="team away">
                <span className="team-name">{awayTeam?.name ?? '?'}</span>
                <TeamFlag className="flag" logoUrl={awayTeam?.logoUrl} name={awayTeam?.name} />
              </div>
            </div>
          );
        })}
      </div>

      {selectedMatch && (
        <MatchDetailModal
          match={selectedMatch}
          homeTeam={teamsById.get(selectedMatch.homeTeam_id)}
          awayTeam={teamsById.get(selectedMatch.awayTeam_id)}
          onClose={() => setSelectedMatch(null)}
        />
      )}
    </div>
  );
}
