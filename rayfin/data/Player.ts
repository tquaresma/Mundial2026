import { entity, uuid, text, int, one } from '@microsoft/rayfin-core';
import { Team } from './Team.js';

@entity()
export class Player {
  @uuid() id!: string;

  // ID do jogador na API-Sports — usado para upsert na ingestão
  @int({ optional: true, unique: true }) externalId?: number;

  @text({ max: 100 }) name!: string;

  @uuid() team_id!: string;
  @one(() => Team) team?: Team;

  // URL da foto do jogador (player.photo da API-Sports)
  @text({ max: 200, optional: true }) photoUrl?: string;
}
