import { entity, uuid, text, int, date, set, one } from '@microsoft/rayfin-core';
import { Team } from './Team.js';
import { Stadium } from './Stadium.js';

@entity()
export class Match {
  @uuid() id!: string;

  // ID do fixture na API-Sports — usado para upsert na ingestão
  @int({ optional: true, unique: true }) externalId?: number;

  // Relações com equipas
  @uuid() homeTeam_id!: string;
  @one(() => Team) homeTeam?: Team;

  @uuid() awayTeam_id!: string;
  @one(() => Team) awayTeam?: Team;

  // Estádio
  @uuid({ optional: true }) stadium_id?: string;
  @one(() => Stadium) stadium?: Stadium;

  // Data e hora UTC do pontapé de saída
  @date() kickoff!: Date;

  // Resultado — null enquanto o jogo não começou
  @int({ min: 0, optional: true }) homeScore?: number;
  @int({ min: 0, optional: true }) awayScore?: number;

  // Resultado ao intervalo
  @int({ min: 0, optional: true }) homeScoreHT?: number;
  @int({ min: 0, optional: true }) awayScoreHT?: number;

  // Fase do torneio
  @set(
    'group',
    'round_of_32',
    'round_of_16',
    'quarter_final',
    'semi_final',
    'third_place',
    'final'
  )
  phase!:
    | 'group'
    | 'round_of_32'
    | 'round_of_16'
    | 'quarter_final'
    | 'semi_final'
    | 'third_place'
    | 'final';

  // Grupo apenas na fase de grupos: 'A' … 'L'
  @text({ max: 1, optional: true }) group?: string;

  // Jornada dentro do grupo (1, 2, 3)
  @int({ min: 1, max: 3, optional: true }) matchday?: number;

  // Estado do jogo
  @set('scheduled', 'live', 'finished', 'postponed') status!:
    | 'scheduled'
    | 'live'
    | 'finished'
    | 'postponed';
}
