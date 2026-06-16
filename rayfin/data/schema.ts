import type { Team } from './Team.js';
import type { Stadium } from './Stadium.js';
import type { Match } from './Match.js';
import type { GroupStanding } from './GroupStanding.js';
import type { Player } from './Player.js';
import type { MatchEvent } from './MatchEvent.js';
import type { IngestionRun } from './IngestionRun.js';

export type Mundial2026Schema = {
  Team: Team;
  Stadium: Stadium;
  Match: Match;
  GroupStanding: GroupStanding;
  Player: Player;
  MatchEvent: MatchEvent;
  IngestionRun: IngestionRun;
};
