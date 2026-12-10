import type { ApiEnvelope, Fixture, League, Player, StandingGroup, Team } from "../types/football";

const BASE_URL = import.meta.env.VITE_API_FOOTBALL_BASE_URL || "https://v3.football.api-sports.io";
const API_KEY = import.meta.env.VITE_API_FOOTBALL_KEY;
export const HAS_API_KEY = Boolean(API_KEY && API_KEY !== "ใส่_API_KEY_ของคุณ");
export const LEAGUE_IDS = { "Premier League": 39, "La Liga": 140, Bundesliga: 78, "Serie A": 135, "Ligue 1": 61 } as const;
export const CURRENT_SEASON = Number(import.meta.env.VITE_API_FOOTBALL_SEASON || 2024);

async function request<T>(path: string, params: Record<string, string | number> = {}): Promise<T[]> {
  if (!HAS_API_KEY) throw new Error("ยังไม่ได้ตั้งค่า API Key — กำลังใช้ข้อมูลสำรอง");
  const url = new URL(`${BASE_URL}/${path}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, String(value)));
  const response = await fetch(url, { headers: { "x-apisports-key": API_KEY as string } });
  if (!response.ok) {
    if (response.status === 401) throw new Error("API Key ไม่ถูกต้องหรือหมดอายุ (HTTP 401)");
    if (response.status === 403) throw new Error("บัญชีนี้ไม่มีสิทธิ์เข้าถึงข้อมูลที่ร้องขอ (HTTP 403)");
    if (response.status === 429) throw new Error("ใช้จำนวนคำขอ API ถึงขีดจำกัดแล้ว กรุณารอให้โควตารีเซ็ต (HTTP 429)");
    throw new Error(`เชื่อมต่อ API ไม่สำเร็จ: HTTP ${response.status} ${response.statusText}`);
  }
  const data = await response.json() as ApiEnvelope<T>;
  if (Array.isArray(data.errors) ? data.errors.length > 0 : Object.keys(data.errors ?? {}).length > 0) {
    throw new Error(`API แจ้งข้อผิดพลาด: ${JSON.stringify(data.errors)} (ตรวจสอบ API Key, โควตา และสิทธิ์ของฤดูกาล)`);
  }
  return data.response ?? [];
}
async function fallback<T>(path: string): Promise<T[]> {
  const response = await fetch(path);
  if (!response.ok) throw new Error("ไม่สามารถโหลดข้อมูลสำรองได้");
  return await response.json() as T[];
}
export async function getTeams(): Promise<Team[]> {
  if (HAS_API_KEY) {
    const entries = Object.entries(LEAGUE_IDS) as Array<[keyof typeof LEAGUE_IDS, number]>;
    const results = await Promise.allSettled(entries.map(async ([leagueName, league]) => ({
      leagueName,
      teams: await request<Team>("teams", { league, season: CURRENT_SEASON }),
    })));
    const unique = new Map<number, Team>();
    results.forEach((result) => {
      if (result.status === "fulfilled") result.value.teams.forEach((item) =>
        unique.set(item.team.id, { ...item, leagueName: result.value.leagueName, source: "api" })
      );
    });
    if (unique.size) return [...unique.values()];
    const failed = results.find((result): result is PromiseRejectedResult => result.status === "rejected");
    if (failed) throw failed.reason instanceof Error ? failed.reason : new Error("ไม่สามารถโหลดข้อมูลสโมสรจาก API-Football ได้");
  }
  return fallback<Team>("/fallback/teams.json");
}
export async function getPlayers(leagueId?: number): Promise<Player[]> {
  if (!HAS_API_KEY) return fallback<Player>("/fallback/players.json");
  const leagueIds: number[] = leagueId ? [leagueId] : Object.values(LEAGUE_IDS);
  const results = await Promise.allSettled(leagueIds.map((league) =>
    request<Player>("players", { league, season: CURRENT_SEASON, page: 1 })
  ));
  const unique = new Map<number, Player>();
  results.forEach((result) => {
    if (result.status === "fulfilled") result.value.forEach((item) => unique.set(item.player.id, item));
  });
  if (unique.size) return [...unique.values()];
  const failed = results.find((result): result is PromiseRejectedResult => result.status === "rejected");
  if (failed) throw failed.reason instanceof Error ? failed.reason : new Error("ไม่สามารถเชื่อมต่อ API-Football ได้");
  throw new Error(`API เชื่อมต่อได้แต่ไม่พบข้อมูลนักฟุตบอลในฤดูกาล ${CURRENT_SEASON} ของลีกที่เลือก กรุณาตรวจสอบ Coverage หรือเปลี่ยนฤดูกาลในไฟล์ .env`);
}
export async function getLeagues(): Promise<League[]> {
  // ใช้รายการลีกจากไฟล์ JSON เพื่อลดจำนวน API requests และประหยัดโควตา
  const raw = await fallback<{id:number;name:string;country:string;logo:string}>("/fallback/leagues.json");
  return raw.map((item) => ({ league: { id:item.id,name:item.name,logo:item.logo }, country: { name:item.country }, seasons: [{ year: CURRENT_SEASON, current: false }] }));
}
export async function getStandings(leagueId: number): Promise<StandingGroup[]> {
  if (!HAS_API_KEY) return [];
  return request<StandingGroup>("standings", { league: leagueId, season: CURRENT_SEASON });
}
export async function getFixtures(leagueId: number): Promise<Fixture[]> {
  if (!HAS_API_KEY) return [];

  // Free plan ไม่รองรับพารามิเตอร์ last จึงค้นหาด้วยช่วงวันที่ของฤดูกาลแทน
  const from = `${CURRENT_SEASON}-08-01`;
  const to = `${CURRENT_SEASON + 1}-05-31`;
  const fixtures = await request<Fixture>("fixtures", {
    league: leagueId,
    season: CURRENT_SEASON,
    from,
    to,
    timezone: "Asia/Bangkok",
  });

  // เรียงนัดล่าสุดก่อน เพื่อให้หน้า Home และ Match Center แสดงผลการแข่งขันช่วงท้ายฤดูกาลก่อน
  return fixtures.sort(
    (a, b) => new Date(b.fixture.date).getTime() - new Date(a.fixture.date).getTime()
  );
}
export async function getTeam(id: number): Promise<Team | undefined> {
  const local = (await fallback<Team>("/fallback/teams.json")).find((item) => item.team.id === id);
  if (HAS_API_KEY) {
    try { return (await request<Team>("teams", { id }))[0] ?? local; }
    catch (error) { console.warn("Team detail API unavailable.", error); }
  }
  return local;
}
export async function getPlayer(id: number): Promise<Player | undefined> {
  if (!HAS_API_KEY) return undefined;
  return (await request<Player>("players", { id, season: CURRENT_SEASON }))[0];
}