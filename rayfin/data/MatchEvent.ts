import { entity, uuid, text, int, set, one } from '@microsoft/rayfin-core';
import { Match } from './Match.js';
import { Team } from './Team.js';
import { Player } from './Player.js';

// Eventos de um jogo (golos, cartões, substituições) — `/fixtures/events` da
// API-Sports. Uma linha por evento; re-sincronizado por completo a cada
// atualização do jogo (ver 03_sync_match_events.ipynb).
@entity()
export class MatchEvent {
  @uuid() id!: string;

  @uuid() match_id!: string;
  @one(() => Match) match?: Match;

  @uuid() team_id!: string;
  @one(() => Team) team?: Team;

  // Jogador associado ao evento — ausente em alguns eventos (ex: VAR)
  @uuid({ optional: true }) player_id?: string;
  @one(() => Player) player?: Player;

  @set('goal', 'card', 'substitution', 'var') type!: 'goal' | 'card' | 'substitution' | 'var';

  // Detalhe tal como devolvido pela API-Sports: 'Normal Goal', 'Own Goal',
  // 'Penalty', 'Missed Penalty', 'Yellow Card', 'Red Card', 'Substitution 1', etc.
  @text({ max: 30 }) detail!: string;

  // Minuto do jogo (0–90+) e minutos de prolongamento (ex: 90+3 -> minute=90, extraMinute=3)
  @int({ min: 0 }) minute!: number;
  @int({ min: 0, optional: true }) extraMinute?: number;
}
