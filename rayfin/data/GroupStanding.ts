import { entity, uuid, text, int, one } from '@microsoft/rayfin-core';
import { Team } from './Team.js';

// Tabela de classificação da fase de grupos.
// Actualizada pelo pipeline de ingestão após cada jogo.
// Uma linha por (grupo, equipa).
@entity()
export class GroupStanding {
  @uuid() id!: string;

  // Grupo: 'A' … 'L'
  @text({ max: 1 }) group!: string;

  @uuid() team_id!: string;
  @one(() => Team) team?: Team;

  @int({ min: 0, default: 0 }) played!: number;
  @int({ min: 0, default: 0 }) won!: number;
  @int({ min: 0, default: 0 }) drawn!: number;
  @int({ min: 0, default: 0 }) lost!: number;
  @int({ min: 0, default: 0 }) goalsFor!: number;
  @int({ min: 0, default: 0 }) goalsAgainst!: number;
  @int({ default: 0 }) goalDifference!: number;
  @int({ min: 0, default: 0 }) points!: number;

  // Posição dentro do grupo (1–4), calculada no pipeline
  @int({ min: 1, max: 4, optional: true }) position?: number;
}
