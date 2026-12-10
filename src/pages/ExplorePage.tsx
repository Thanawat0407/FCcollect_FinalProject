import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePlayers, useTeams } from "../hooks/useFootball";
import { TeamCard } from "../components/TeamCard";
import { PlayerCard } from "../components/PlayerCard";
import { ErrorState, LoadingGrid, EmptyState } from "../components/Feedback";
import { CURRENT_SEASON, LEAGUE_IDS } from "../api/footballApi";

type Kind = "all" | "clubs" | "players";
const leagueEntries = Object.entries(LEAGUE_IDS) as Array<[keyof typeof LEAGUE_IDS, number]>;

export function ExplorePage() {
  const navigate = useNavigate();
  const { kind: routeKind } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const kind: Kind = routeKind === "players" || routeKind === "clubs" ? routeKind : "all";
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [league, setLeague] = useState("Premier League");
  const [country, setCountry] = useState("All");
  const [sort, setSort] = useState("az");
  const selectedLeagueId = league === "All" ? undefined : LEAGUE_IDS[league as keyof typeof LEAGUE_IDS];
  const teams = useTeams();
  const players = usePlayers(selectedLeagueId);

  useEffect(() => setSearch(searchParams.get("search") ?? ""), [searchParams]);

  const countryOptions = useMemo(() => {
    const clubCountries = (teams.data ?? []).map((team) => team.team.country);
    const playerCountries = (players.data ?? []).map((player) => player.player.nationality).filter((value): value is string => Boolean(value));
    const values = kind === "clubs" ? clubCountries : kind === "players" ? playerCountries : [...clubCountries, ...playerCountries];
    return [...new Set(values)].sort((a, b) => a.localeCompare(b));
  }, [teams.data, players.data, kind]);

  const filteredTeams = useMemo(() => (teams.data ?? [])
    .filter((team) => (league === "All" || team.leagueName === league)
      && (country === "All" || team.team.country === country)
      && team.team.name.toLowerCase().includes(search.toLowerCase().trim()))
    .sort((a, b) => sort === "za" ? b.team.name.localeCompare(a.team.name)
      : sort === "old" ? (a.team.founded ?? 9999) - (b.team.founded ?? 9999)
      : sort === "new" ? (b.team.founded ?? 0) - (a.team.founded ?? 0)
      : a.team.name.localeCompare(b.team.name)), [teams.data, league, country, search, sort]);

  const filteredPlayers = useMemo(() => (players.data ?? [])
    .filter((player) => (country === "All" || player.player.nationality === country)
      && player.player.name.toLowerCase().includes(search.toLowerCase().trim()))
    .sort((a, b) => sort === "goals"
      ? (b.statistics?.[0]?.goals.total ?? 0) - (a.statistics?.[0]?.goals.total ?? 0)
      : a.player.name.localeCompare(b.player.name)), [players.data, country, search, sort]);

  const changeKind = (next: Kind) => { setCountry("All"); setSort("az"); navigate(next === "all" ? "/explore" : `/explore/${next}`); };
  const updateSearch = (value: string) => {
    setSearch(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set("search", value); else next.delete("search");
    setSearchParams(next, { replace: true });
  };

  return <div className="space-y-7">
    <section className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow">Discover the archive</p><h1 className="page-title">Football <span className="text-[#E10600]">Explore</span></h1><p className="mt-2 max-w-2xl text-sm leading-7 text-white/60">ค้นหาและสำรวจข้อมูลสโมสรและนักฟุตบอลจาก 5 ลีกชั้นนำ · ข้อมูลย้อนหลังฤดูกาล {CURRENT_SEASON}</p></div>
      <div className="rounded-full border border-white/10 bg-[#191919] px-4 py-2 text-xs text-white/55"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#E10600]"/> SEASON ARCHIVE <strong className="ml-1 font-display text-white">{CURRENT_SEASON}</strong></div>
    </section>

    <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-4">
      {(["all", "players", "clubs"] as Kind[]).map((value) => <button key={value} className={`tab-btn ${kind === value ? "tab-active" : ""}`} onClick={() => changeKind(value)}>{value === "all" ? "All" : value === "players" ? "Players" : "Clubs"}</button>)}
      <span className="ml-auto text-xs text-white/45">{kind === "all" ? `${filteredPlayers.length + filteredTeams.length} results` : kind === "players" ? `${filteredPlayers.length} players` : `${filteredTeams.length} clubs`}</span>
    </div>

    <section className="grid gap-3 rounded-2xl border border-white/10 bg-[#151515] p-4 lg:grid-cols-[minmax(260px,1fr)_190px_170px_180px]">
      <label className="input-wrap"><Search size={18}/><input aria-label="Search football archive" value={search} onChange={(event) => updateSearch(event.target.value)} placeholder="ค้นหานักเตะหรือสโมสร..."/>{search && <button type="button" aria-label="Clear search" onClick={() => updateSearch("")} className="text-white/55 hover:text-white"><X size={16}/></button>}</label>
      <label className="flex items-center gap-2"><span className="hidden text-white/40 sm:inline"><SlidersHorizontal size={15}/></span><select aria-label="Filter by league" className="select-control w-full" value={league} onChange={(event) => setLeague(event.target.value)}><option value="All">All leagues</option>{leagueEntries.map(([name]) => <option key={name} value={name}>{name}</option>)}</select></label>
      <select aria-label={kind === "players" ? "Filter players by nationality" : "Filter clubs by country"} className="select-control w-full" value={country} onChange={(event) => setCountry(event.target.value)}><option value="All">All countries</option>{countryOptions.map((name) => <option key={name}>{name}</option>)}</select>
      {kind === "players" ? <select aria-label="Sort players" className="select-control w-full" value={sort} onChange={(event) => setSort(event.target.value)}><option value="az">Name A–Z</option><option value="goals">Most goals</option></select> : <select aria-label="Sort clubs" className="select-control w-full" value={sort === "goals" ? "az" : sort} onChange={(event) => setSort(event.target.value)}><option value="az">Name A–Z</option><option value="za">Name Z–A</option><option value="old">Oldest founded</option><option value="new">Newest founded</option></select>}
    </section>

    {(kind === "all" || kind === "players") && <section className="space-y-4">
      {kind === "all" && <div className="flex items-end justify-between"><div><p className="eyebrow">01 / Players</p><h2 className="section-title">Players</h2></div><span className="text-xs text-white/40">{filteredPlayers.length} results</span></div>}
      {players.isLoading ? <LoadingGrid/> : players.isError ? <ErrorState message={players.error instanceof Error ? players.error.message : "โหลดข้อมูลนักฟุตบอลไม่สำเร็จ"} retry={() => void players.refetch()}/> : filteredPlayers.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{filteredPlayers.map((player) => <PlayerCard key={player.player.id} item={player}/>)}</div> : <EmptyState title={`ไม่พบข้อมูลนักฟุตบอลใน ${league} ฤดูกาล ${CURRENT_SEASON} ตรวจสอบ API Key และ Coverage ของลีกนี้`}/>}
    </section>}

    {(kind === "all" || kind === "clubs") && <section className="space-y-4">
      {kind === "all" && <div className="flex items-end justify-between"><div><p className="eyebrow">02 / Clubs</p><h2 className="section-title">Clubs</h2></div><span className="text-xs text-white/40">{filteredTeams.length} results</span></div>}
      {teams.isLoading ? <LoadingGrid/> : teams.isError ? <ErrorState message={teams.error instanceof Error ? teams.error.message : "โหลดข้อมูลสโมสรไม่สำเร็จ"} retry={() => void teams.refetch()}/> : filteredTeams.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{filteredTeams.map((team) => <TeamCard key={team.team.id} item={team}/>)}</div> : <EmptyState title="ไม่พบสโมสรที่ตรงกับคำค้นหา"/>}
    </section>}

    <p className="text-xs leading-6 text-white/35">ข้อมูลสโมสรและนักฟุตบอลมาจาก API-Football เมื่อเชื่อมต่อสำเร็จ ระบบจะใช้สถิติของฤดูกาล {CURRENT_SEASON} รูปโปรไฟล์นักเตะเป็นภาพที่ API ให้บริการ ซึ่งอาจไม่ใช่ภาพถ่ายจากฤดูกาลนั้นโดยตรง</p>
  </div>;
}
