import { useMemo } from 'react';
import { useMatchEvents, type MatchEventWithRelations } from '../hooks/useMatchEvents.js';
import { TeamFlag } from './TeamFlag.js';
import { PlayerPhoto } from './PlayerPhoto.js';
import { formatKickoff } from '../lib/format.js';
import type { Match } from '../../rayfin/data/Match.js';
import type { Team } from '../../rayfin/data/Team.js';

const DETAIL_LABELS: Record<string, string> = {
  'Normal Goal': 'Golo',
  'Penalty': 'Golo (Pen.)',
  'Missed Penalty': 'Penálti Falhado',
  'Own Goal': 'Golo Próprio',
  'Yellow Card': 'Cartão Amarelo',
  'Red Card': 'Cartão Vermelho',
};

function eventIcon(ev: MatchEventWithRelations): string {
  switch (ev.type) {
    case 'goal':
      return ev.detail === 'Own Goal' ? '⚽ (PP)' : '⚽';
    case 'card':
      return ev.detail === 'Red Card' ? '🟥' : '🟨';
    case 'substitution':
      return '🔄';
    default:
      return '📺';
  }
}

function eventDetailLabel(ev: MatchEventWithRelations): string {
  return DETAIL_LABELS[ev.detail] ?? ev.detail;
}

function eventMinuteLabel(ev: MatchEventWithRelations): string {
  return ev.extraMinute ? `${ev.minute}+${ev.extraMinute}'` : `${ev.minute}'`;
}

type MatchDetailModalProps = {
  match: Match;
  homeTeam?: Team;
  awayTeam?: Team;
  onClose: () => void;
};

export function MatchDetailModal({ match, homeTeam, awayTeam, onClose }: MatchDetailModalProps) {
  const { events, loading } = useMatchEvents({ matchId: match.id });

  const sorted = useMemo(
    () => [...events].sort((a, b) => (a.minute - b.minute) || ((a.extraMinute ?? 0) - (b.extraMinute ?? 0))),
    [events]
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Fechar">✕</button>

        <div className="modal-header">
          <div className="team home">
            <TeamFlag className="flag" logoUrl={homeTeam?.logoUrl} name={homeTeam?.name} />
            <span className="team-name">{homeTeam?.name ?? '?'}</span>
          </div>
          <div className="match-center">
            {match.status === 'finished' || match.status === 'live' ? (
              <span className="score">{match.homeScore ?? 0} — {match.awayScore ?? 0}</span>
            ) : (
              <span className="kickoff">{formatKickoff(match.kickoff)}</span>
            )}
            {match.status === 'live' && <span className="live-badge">LIVE</span>}
          </div>
          <div className="team away">
            <span className="team-name">{awayTeam?.name ?? '?'}</span>
            <TeamFlag className="flag" logoUrl={awayTeam?.logoUrl} name={awayTeam?.name} />
          </div>
        </div>

        <div className="modal-body">
          {loading && <div className="state-msg">A carregar eventos…</div>}
          {!loading && sorted.length === 0 && <div className="state-msg">Sem eventos registados para este jogo.</div>}
          {!loading && sorted.length > 0 && (
            <div className="timeline">
              {sorted.map((ev) => (
                <div key={ev.id} className={`timeline-row ${ev.team_id === match.homeTeam_id ? 'home' : 'away'}`}>
                  <div className="timeline-content">
                    <PlayerPhoto className="player-photo" photoUrl={ev.player?.photoUrl} name={ev.player?.name} />
                    <div className="timeline-info">
                      <span className="timeline-player">{ev.player?.name ?? ev.team?.name ?? '?'}</span>
                      <span className="timeline-detail">{eventDetailLabel(ev)}</span>
                    </div>
                  </div>
                  <div className="timeline-minute">
                    <span className="timeline-icon">{eventIcon(ev)}</span>
                    <span>{eventMinuteLabel(ev)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
