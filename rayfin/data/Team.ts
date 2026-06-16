import { entity, uuid, text, int } from '@microsoft/rayfin-core';

@entity()
export class Team {
  @uuid() id!: string;

  // ID da equipa na API-Sports (API-Football) — usado para upsert na ingestão
  @int({ optional: true, unique: true }) externalId?: number;

  @text({ max: 100 }) name!: string;

  // Código FIFA de 3 letras: 'POR', 'BRA', 'ARG', etc.
  @text({ max: 3, unique: true }) fifaCode!: string;

  // Grupo da fase de grupos: 'A' … 'L'
  @text({ max: 1 }) group!: string;

  // UEFA, CONMEBOL, CONCACAF, CAF, AFC, OFC
  @text({ max: 20 }) confederation!: string;

  // URL da imagem da bandeira/emblema (team.logo da API-Sports)
  @text({ max: 200, optional: true }) logoUrl?: string;

  // Deprecated: substituido por logoUrl. Mantido para evitar DROP COLUMN
  // destrutivo (o workload DAB do Fabric devolve 500 ao tentar dropar
  // colunas com --force). Nao usado no frontend.
  @text({ max: 10, optional: true }) flag?: string;
}
