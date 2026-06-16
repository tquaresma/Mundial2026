import { useMemo } from 'react';
import { useMatches } from '../hooks/useMatches.js';
import { useTeams } from '../hooks/useTeams.js';
import { useMatchEvents, type MatchEventWithRelations } from '../hooks/useMatchEvents.js';
import { TeamFlag } from '../components/TeamFlag.js';
import { PlayerPhoto } from '../components/PlayerPhoto.js';
import { formatKickoff } from '../lib/format.js';
import { GOAL_DETAILS } from '../lib/matchEvents.js';

const FORM_LABELS: Record<'W' | 'D' | 'L', string> = { W: 'V', D: 'E', L: 'D' };

export function HomePage() {
  const { matches, loading } = useMatches();
  const { teams } = useTeams();
  const { events: goalEvents } = useMatchEvents({ type: 'goal' });
  const { events: cardEvents } = useMatchEvents({ type: 'card' });
  const teamsById = useMemo(
    () => new Map(teams.map((t) => [t.id, t])),
    [teams]
  );

  const stats = useMemo(() => {
    const finished = matches.filter((m) => m.status === 'finished');
    const live = matches.filter((m) => m.status === 'live');
    const scheduled = matches.filter((m) => m.status === 'scheduled');

    const totalGoals = finished.reduce(
      (sum, m) => sum + (m.homeScore ?? 0) + (m.awayScore ?? 0), 0
    );
    const avgGoals = finished.length ? totalGoals / finished.length : 0;

    const goalsByTeam = new Map<string, number>();
    for (const m of finished) {
      goalsByTeam.set(m.homeTeam_id, (goalsByTeam.get(m.homeTeam_id) ?? 0) + (m.homeScore ?? 0));
      goalsByTeam.set(m.awayTeam_id, (goalsByTeam.get(m.awayTeam_id) ?? 0) + (m.awayScore ?? 0));
    }
    const topScoringTeams = [...goalsByTeam.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    let biggestWin: typeof finished[number] | undefined;
    let biggestMargin = -1;
    for (const m of finished) {
      const margin = Math.abs((m.homeScore ?? 0) - (m.awayScore ?? 0));
      if (margin > biggestMargin) {
        biggestMargin = margin;
        biggestWin = m;
      }
    }

    const nextMatches = [...scheduled]
      .sort((a, b) => new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime())
      .slice(0, 4);

    return { finished, live, totalGoals, avgGoals, topScoringTeams, biggestWin, nextMatches };
  }, [matches]);

  const formByTeam = useMemo(() => {
    const map = new Map<string, ('W' | 'D' | 'L')[]>();
    for (const [teamId] of stats.topScoringTeams) {
      const form = [...stats.finished]
        .filter((m) => m.homeTeam_id === teamId || m.awayTeam_id === teamId)
        .sort((a, b) => new Date(b.kickoff).getTime() - new Date(a.kickoff).getTime())
        .slice(0, 3)
        .map((m): 'W' | 'D' | 'L' => {
          const isHome = m.homeTeam_id === teamId;
          const own = (isHome ? m.homeScore : m.awayScore) ?? 0;
          const opp = (isHome ? m.awayScore : m.homeScore) ?? 0;
          if (own > opp) return 'W';
          if (own < opp) return 'L';
          return 'D';
        })
        .reverse();
      map.set(teamId, form);
    }
    return map;
  }, [stats.finished, stats.topScoringTeams]);

  const topScorers = useMemo(() => {
    const counts = new Map<string, { name: string; photoUrl?: string; team?: MatchEventWithRelations['team']; goals: number }>();
    for (const ev of goalEvents) {
      if (!ev.player_id || !GOAL_DETAILS.has(ev.detail)) continue;
      const existing = counts.get(ev.player_id);
      if (existing) existing.goals += 1;
      else counts.set(ev.player_id, { name: ev.player?.name ?? ev.player_id, photoUrl: ev.player?.photoUrl, team: ev.team, goals: 1 });
    }
    return [...counts.values()].sort((a, b) => b.goals - a.goals).slice(0, 5);
  }, [goalEvents]);

  const disciplineStats = useMemo(() => {
    const counts = new Map<string, { yellow: number; red: number }>();
    for (const ev of cardEvents) {
      const entry = counts.get(ev.team_id) ?? { yellow: 0, red: 0 };
      if (ev.detail === 'Yellow Card') entry.yellow += 1;
      else if (ev.detail === 'Red Card') entry.red += 1;
      counts.set(ev.team_id, entry);
    }
    return [...counts.entries()]
      .map(([teamId, c]) => ({ teamId, ...c, total: c.yellow + c.red }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [cardEvents]);

  const cardCounts = useMemo(() => {
    let yellow = 0;
    let red = 0;
    for (const ev of cardEvents) {
      if (ev.detail === 'Yellow Card') yellow += 1;
      else if (ev.detail === 'Red Card') red += 1;
    }
    return { yellow, red };
  }, [cardEvents]);

  if (loading) return <div className="state-msg">A carregar…</div>;

  return (
    <div className="page">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-value">
            {stats.finished.length}<span className="kpi-total">/{matches.length}</span>
          </span>
          <span className="kpi-label">Jogos Terminados</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-value">{stats.totalGoals}</span>
          <span className="kpi-label">Golos Marcados</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-value">{stats.avgGoals.toFixed(2)}</span>
          <span className="kpi-label">Média de Golos / Jogo</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-value">{stats.live.length}</span>
          <span className="kpi-label">Jogos em Direto</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-value kpi-value-yellow">{cardCounts.yellow}</span>
          <span className="kpi-label">Cartões Amarelos</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-value kpi-value-red">{cardCounts.red}</span>
          <span className="kpi-label">Cartões Vermelhos</span>
        </div>
      </div>

      <div className="home-grid">
        {stats.nextMatches.length > 0 && (
          <div className="info-card">
            <div className="info-card-title">Próximos Jogos</div>
            <ol className="upcoming-list">
              {stats.nextMatches.map((m) => {
                const home = teamsById.get(m.homeTeam_id);
                const away = teamsById.get(m.awayTeam_id);
                return (
                  <li key={m.id} className="upcoming-row">
                    <div className="upcoming-teams">
                      <TeamFlag className="flag" logoUrl={home?.logoUrl} name={home?.name} />
                      <span className="upcoming-code">{home?.fifaCode ?? '?'}</span>
                      <span className="vs">vs</span>
                      <span className="upcoming-code">{away?.fifaCode ?? '?'}</span>
                      <TeamFlag className="flag" logoUrl={away?.logoUrl} name={away?.name} />
                    </div>
                    <div className="upcoming-meta">
                      {formatKickoff(m.kickoff)}
                      {m.group && ` · Grupo ${m.group}`}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {stats.biggestWin && (
          <div className="info-card">
            <div className="info-card-title">Maior Goleada</div>
            <div className="biggest-win">
              <span className="team-name">{teamsById.get(stats.biggestWin.homeTeam_id)?.name ?? '?'}</span>
              <span className="score">{stats.biggestWin.homeScore} — {stats.biggestWin.awayScore}</span>
              <span className="team-name">{teamsById.get(stats.biggestWin.awayTeam_id)?.name ?? '?'}</span>
            </div>
          </div>
        )}

        <div className="info-card">
          <div className="info-card-title">Equipas Mais Goleadoras</div>
          <ol className="top-scorers-list">
            {stats.topScoringTeams.map(([teamId, goals]) => {
              const team = teamsById.get(teamId);
              return (
                <li key={teamId}>
                  <TeamFlag className="flag" logoUrl={team?.logoUrl} name={team?.name} />
                  <span className="team-name">{team?.name ?? teamId}</span>
                  <span className="form-badges">
                    {(formByTeam.get(teamId) ?? []).map((r, i) => (
                      <span key={i} className={`form-badge form-${r.toLowerCase()}`}>{FORM_LABELS[r]}</span>
                    ))}
                  </span>
                  <span className="top-scorer-goals">{goals}</span>
                </li>
              );
            })}
          </ol>
        </div>

        {disciplineStats.length > 0 && (
          <div className="info-card">
            <div className="info-card-title">Disciplina</div>
            <ol className="top-scorers-list">
              {disciplineStats.map((d) => {
                const team = teamsById.get(d.teamId);
                return (
                  <li key={d.teamId}>
                    <TeamFlag className="flag" logoUrl={team?.logoUrl} name={team?.name} />
                    <span className="team-name">{team?.name ?? d.teamId}</span>
                    <span className="discipline-cards">
                      {d.yellow > 0 && (
                        <span className="player-stat yellow"><span className="stat-icon">🟨</span>{d.yellow}</span>
                      )}
                      {d.red > 0 && (
                        <span className="player-stat red"><span className="stat-icon">🟥</span>{d.red}</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {topScorers.length > 0 && (
          <div className="info-card">
            <div className="info-card-title">Top Marcadores</div>
            <ol className="top-scorers-list">
              {topScorers.map((s, idx) => (
                <li key={idx}>
                  <PlayerPhoto className="player-photo" photoUrl={s.photoUrl} name={s.name} />
                  <TeamFlag className="flag" logoUrl={s.team?.logoUrl} name={s.team?.name} />
                  <span className="team-name">{s.name}</span>
                  <span className="top-scorer-goals">{s.goals}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
