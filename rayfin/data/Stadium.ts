import { entity, uuid, text, int } from '@microsoft/rayfin-core';

@entity()
export class Stadium {
  @uuid() id!: string;

  // ID do estádio (venue) na API-Sports — usado para upsert na ingestão
  @int({ optional: true, unique: true }) externalId?: number;

  @text({ max: 100 }) name!: string;

  // Dallas, Los Angeles, New York, etc.
  @text({ max: 100 }) city!: string;

  // USA, MEX, CAN
  @text({ max: 3 }) country!: string;

  @int({ min: 0, optional: true }) capacity?: number;
}
