export interface ApiEnvelope<T> {
  get: string;
  parameters: Record<string, string | number | boolean>;
  errors: string[] | Record<string, string>;
  results: number;
  paging: { current: number; total: number };
  response: T[];
}
export interface League {
  league: { id: number; name: string; type?: string; logo: string };
  country: { name: string; code?: string; flag?: string };
  seasons: Array<{ year: number; current: boolean; coverage?: Record<string, boolean> }>;
}
export interface Team {
  team: {
    id: number; name: string; code?: string | null; country: string;
    founded: number | null; national: boolean; logo: string;
  };
  venue?: {
    id?: number; name: string; address?: string; city: string;
    capacity?: number | null; surface?: string; image?: string | null;
  };
  leagueName?: string;
  source?: "api" | "fallback";
}
export interface Player {
  player: {
    id: number; name: string; firstname?: string; lastname?: string;
    age?: number | null; birth?: { date?: string | null; place?: string | null; country?: string | null };
    nationality?: string | null; height?: string | null; weight?: string | null;
    injured?: boolean; photo: string;
  };
  statistics?: Array<{
    team: { id: number; name: string; logo: string };
    league: { id: number; name: string; logo: string; season: number };
    games: { appearences?: number | null; position?: string | null; rating?: string | null };
    goals: { total?: number | null; assists?: number | null };
  }>;
}
export interface StandingRow {
  rank: number; team: { id: number; name: string; logo: string };
  points: number; goalsDiff: number; all: { played: number; win: number; draw: number; lose: number; goals: { for: number; against: number } };
  form?: string | null; description?: string | null;
}
export interface StandingGroup {
  league: { id: number; name: string; country: string; logo: string; season: number; standings: StandingRow[][] };
}
export interface Fixture {
  fixture: { id: number; date: string; status: { short: string; long: string; elapsed: number | null }; venue?: { name?: string | null; city?: string | null } };
  teams: { home: { id: number; name: string; logo: string; winner?: boolean | null }; away: { id: number; name: string; logo: string; winner?: boolean | null } };
  goals: { home: number | null; away: number | null };
  league: { id: number; name: string; round: string };
}
export interface SavedCollection {
  clubIds: number[];
  playerIds: number[];
}
