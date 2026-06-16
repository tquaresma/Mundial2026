export type ScheduleInfo = {
  id: string;
  enabled: boolean;
  config: unknown;
};

export type AppFunctionsSchema = {
  runNotebook: {
    input: { notebook: string; triggeredBy: string };
    output: { runId: string };
  };
  refreshRunStatuses: {
    input: Record<string, never>;
    output: number;
  };
  listSchedules: {
    input: { notebook: string };
    output: ScheduleInfo[];
  };
};
