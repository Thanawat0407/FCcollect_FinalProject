import { useMemo, useState } from "react";
import { Bookmark, Shield, Trash2, Users } from "lucide-react";
import { usePlayers, useTeams } from "../hooks/useFootball";
import { useCollectionStore } from "../store/collectionStore";
import { TeamCard } from "../components/TeamCard";
import { PlayerCard } from "../components/PlayerCard";
import { EmptyState, ErrorState, LoadingGrid } from "../components/Feedback";

type Filter = "all" | "clubs" | "players";
export function CollectionPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const teams = useTeams();
  const players = usePlayers();
  const clubIds = useCollectionStore((state) => state.clubIds);
  const playerIds = useCollectionStore((state) => state.playerIds);
  const clearAll = useCollectionStore((state) => state.clearAll);
  const savedTeams = useMemo(() => (teams.data ?? []).filter((team) => clubIds.includes(team.team.id)), [teams.data, clubIds]);
  const savedPlayers = useMemo(() => (players.data ?? []).filter((player) => playerIds.includes(player.player.id)), [players.data, playerIds]);
  const visibleClubs = filter !== "players";
  const visiblePlayers = filter !== "clubs";
  const needsLoading = (visibleClubs && teams.isLoading) || (visiblePlayers && players.isLoading);

  return <div className="space-y-7">
    <section className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Your football shortlist</p><h1 className="page-title">My <span className="text-[#E10600]">Collection</span></h1><p className="mt-2 text-sm text-white/55">รายการสโมสรและนักฟุตบอลที่คุณบันทึกไว้ในอุปกรณ์นี้</p></div><button className="btn btn-secondary px-4" disabled={!clubIds.length && !playerIds.length} onClick={() => { if (window.confirm("ต้องการลบรายการที่บันทึกไว้ทั้งหมดหรือไม่?")) clearAll(); }}><Trash2 size={15}/> Clear all</button></section>

    <section className="grid grid-cols-2 gap-3 sm:grid-cols-3"><div className="stat-card"><div className="flex items-center justify-between"><p className="text-xs text-white/45">Total saved</p><Bookmark size={16} className="text-[#FF6B6B]"/></div><p className="mt-2 font-display text-3xl font-extrabold text-white">{clubIds.length + playerIds.length}</p><p className="mt-1 text-xs text-white/40">รายการทั้งหมด</p></div><div className="stat-card"><div className="flex items-center justify-between"><p className="text-xs text-white/45">My clubs</p><Shield size={16} className="text-[#FF6B6B]"/></div><p className="mt-2 font-display text-3xl font-extrabold text-white">{clubIds.length}</p><p className="mt-1 text-xs text-white/40">สโมสรที่บันทึก</p></div><div className="stat-card col-span-2 sm:col-span-1"><div className="flex items-center justify-between"><p className="text-xs text-white/45">Dream squad</p><Users size={16} className="text-[#FF6B6B]"/></div><p className="mt-2 font-display text-3xl font-extrabold text-white">{playerIds.length}</p><p className="mt-1 text-xs text-white/40">นักเตะที่บันทึก</p></div></section>

    <div className="flex flex-wrap gap-2">{(["all", "clubs", "players"] as Filter[]).map((value) => <button key={value} onClick={() => setFilter(value)} className={`tab-btn ${filter === value ? "tab-active" : ""}`}>{value === "all" ? "All saved" : value === "clubs" ? "Clubs" : "Players"}</button>)}</div>

    {needsLoading ? <LoadingGrid/> : <div className="space-y-9">
      {visibleClubs && <section><div className="mb-4 flex items-end justify-between"><div><p className="eyebrow">01 / Teams</p><h2 className="section-title">My Clubs</h2></div><span className="text-xs text-white/40">{clubIds.length} saved</span></div>{teams.isError ? <ErrorState message={teams.error instanceof Error ? teams.error.message : "โหลดสโมสรที่บันทึกไม่สำเร็จ"} retry={() => void teams.refetch()}/> : savedTeams.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{savedTeams.map((team) => <TeamCard key={team.team.id} item={team}/>)}</div> : <EmptyState title="ยังไม่มีสโมสรที่บันทึกไว้ ไปที่ Explore เพื่อเลือกทีมที่คุณสนใจ"/>}</section>}
      {visiblePlayers && <section><div className="mb-4 flex items-end justify-between"><div><p className="eyebrow">02 / Players</p><h2 className="section-title">Dream Squad</h2></div><span className="text-xs text-white/40">{playerIds.length} saved</span></div>{players.isError ? <ErrorState message={players.error instanceof Error ? players.error.message : "โหลดนักเตะที่บันทึกไม่สำเร็จ"} retry={() => void players.refetch()}/> : savedPlayers.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{savedPlayers.map((player) => <PlayerCard key={player.player.id} item={player}/>)}</div> : <EmptyState title={playerIds.length ? "ไม่พบข้อมูลนักเตะที่บันทึกไว้ในข้อมูลที่โหลดได้" : "ยังไม่มีนักเตะในทีมในฝัน ไปที่ Players เพื่อบันทึกนักเตะที่คุณชอบ"}/>}</section>}
    </div>}
    <p className="text-xs leading-6 text-white/35">รายการที่บันทึกเก็บเป็น ID ด้วย Zustand Persist และจัดเก็บใน LocalStorage ส่วนรายละเอียดของสโมสรและนักเตะโหลดจาก TanStack Query ตามหลักการแยก Client State กับ Server State</p>
  </div>;
}
