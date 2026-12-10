import { Link, useParams } from "react-router";
import { ArrowLeft, Bookmark, BookmarkCheck, MapPin, Users } from "lucide-react";
import { usePlayer, useTeam } from "../hooks/useFootball";
import { useCollectionStore } from "../store/collectionStore";
import { ErrorState, LoadingGrid } from "../components/Feedback";
import { CURRENT_SEASON } from "../api/footballApi";

export function DetailPage() {
  const { kind = "club", id = "0" } = useParams();
  const numericId = Number(id);
  const isPlayer = kind === "player";
  const team = useTeam(numericId, !isPlayer && Number.isInteger(numericId) && numericId > 0);
  const player = usePlayer(numericId, isPlayer && Number.isInteger(numericId) && numericId > 0);
  const clubSaved = useCollectionStore((state) => state.clubIds.includes(numericId));
  const playerSaved = useCollectionStore((state) => state.playerIds.includes(numericId));
  const addClub = useCollectionStore((state) => state.addClub);
  const removeClub = useCollectionStore((state) => state.removeClub);
  const addPlayer = useCollectionStore((state) => state.addPlayer);
  const removePlayer = useCollectionStore((state) => state.removePlayer);

  if (isPlayer && player.isLoading) return <LoadingGrid/>;
  if (!isPlayer && team.isLoading) return <LoadingGrid/>;
  if (isPlayer && player.isError) return <div className="space-y-5"><Link to="/explore/players" className="inline-flex items-center gap-2 text-sm text-[#FF6B6B]"><ArrowLeft size={16}/> Back to Players</Link><ErrorState message={player.error instanceof Error ? player.error.message : "โหลดข้อมูลนักฟุตบอลไม่สำเร็จ"} retry={() => void player.refetch()}/></div>;
  if (!isPlayer && team.isError) return <div className="space-y-5"><Link to="/explore/clubs" className="inline-flex items-center gap-2 text-sm text-[#FF6B6B]"><ArrowLeft size={16}/> Back to Clubs</Link><ErrorState message={team.error instanceof Error ? team.error.message : "โหลดข้อมูลสโมสรไม่สำเร็จ"} retry={() => void team.refetch()}/></div>;

  if (isPlayer) {
    const item = player.data;
    if (!item) return <div className="space-y-4"><Link to="/explore/players" className="inline-flex items-center gap-2 text-sm text-[#FF6B6B]"><ArrowLeft size={16}/> Back to Players</Link><div className="panel-card text-sm text-white/60">ไม่พบข้อมูลนักฟุตบอลในฤดูกาล {CURRENT_SEASON} กรุณาตรวจสอบรหัสนักฟุตบอลและ Coverage ของ API</div></div>;
    const stats = item.statistics?.[0];
    return <div className="space-y-7">
      <Link to="/explore/players" className="inline-flex items-center gap-2 text-sm text-[#FF6B6B] hover:text-white"><ArrowLeft size={16}/> Back to Players</Link>
      <section className="relative grid overflow-hidden rounded-3xl border border-white/10 bg-[#171717] sm:grid-cols-[260px_1fr]">
        <div className="relative min-h-[290px] bg-[radial-gradient(circle_at_50%_20%,#424242,#171717_70%)]"><img src={item.player.photo} alt={item.player.name} className="absolute inset-0 h-full w-full object-cover object-top"/><div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-transparent to-transparent sm:bg-gradient-to-r"/></div>
        <div className="relative flex flex-col justify-center p-6 sm:p-9"><p className="eyebrow">Player profile · {CURRENT_SEASON}</p><h1 className="page-title">{item.player.name}</h1><p className="mt-3 text-sm text-white/55">{stats?.team.name ?? item.player.nationality ?? "Football player"} <span className="mx-2">·</span> {stats?.games.position ?? "Player"}</p><p className="mt-2 text-xs text-white/40">{item.player.nationality ?? "ไม่ระบุสัญชาติ"} {item.player.age ? `· อายุ ${item.player.age} ปี` : ""}</p><button className={`btn mt-6 w-fit px-5 ${playerSaved ? "btn-secondary" : "btn-primary"}`} onClick={() => playerSaved ? removePlayer(numericId) : addPlayer(numericId)}>{playerSaved ? <BookmarkCheck size={16}/> : <Bookmark size={16}/>} {playerSaved ? "บันทึกแล้ว" : "Save player"}</button></div>
      </section>
      <section className="grid grid-cols-3 gap-3">
        {[{label:"Appearances",thai:"ลงสนาม",value:stats?.games.appearences ?? "—"},{label:"Goals",thai:"ประตู",value:stats?.goals.total ?? "—"},{label:"Assists",thai:"แอสซิสต์",value:stats?.goals.assists ?? "—"}].map((itemStat)=><div key={itemStat.label} className="stat-card"><p className="font-display text-[10px] font-bold uppercase tracking-wider text-white/45">{itemStat.label}</p><p className="mt-2 font-display text-3xl font-extrabold text-[#FF6B6B]">{itemStat.value}</p><p className="mt-1 text-xs text-white/45">{itemStat.thai} · ฤดูกาล {CURRENT_SEASON}</p></div>)}
      </section>
      <section className="panel-card"><h2 className="text-lg font-semibold text-white">Player information</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><div><p className="text-xs text-white/40">Nationality</p><p className="mt-1 text-sm text-white/85">{item.player.nationality ?? "ไม่ระบุ"}</p></div><div><p className="text-xs text-white/40">Club in selected season</p><p className="mt-1 text-sm text-white/85">{stats?.team.name ?? "ไม่มีข้อมูล"}</p></div><div><p className="text-xs text-white/40">Height</p><p className="mt-1 text-sm text-white/85">{item.player.height ?? "—"}</p></div><div><p className="text-xs text-white/40">Weight</p><p className="mt-1 text-sm text-white/85">{item.player.weight ?? "—"}</p></div></div><p className="mt-5 text-[11px] leading-6 text-white/35">ภาพเป็นรูปโปรไฟล์จาก API-Football อาจไม่ใช่ภาพถ่ายจากฤดูกาล {CURRENT_SEASON} โดยตรง ส่วนสถิติแสดงตามฤดูกาลที่เลือก</p></section>
    </div>;
  }

  const item = team.data;
  if (!item) return <div className="space-y-4"><Link className="text-[#FF6B6B]" to="/explore/clubs">Back to Clubs</Link><div className="panel-card">ไม่พบข้อมูลสโมสร</div></div>;
  return <div className="space-y-7">
    <Link to="/explore/clubs" className="inline-flex items-center gap-2 text-sm text-[#FF6B6B] hover:text-white"><ArrowLeft size={16}/> Back to Clubs</Link>
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[linear-gradient(120deg,#252525,#111)] p-6 sm:p-9">
      <div className="absolute -right-10 -top-16 h-72 w-72 rounded-full border border-white/[.06]"/><div className="absolute -right-4 -top-10 h-56 w-56 rounded-full border border-white/[.05]"/>
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center"><div className="grid h-32 w-32 shrink-0 place-items-center rounded-2xl border border-white/10 bg-black/35 p-5"><img src={item.team.logo} className="max-h-full max-w-full object-contain" alt={`${item.team.name} logo`}/></div><div className="flex-1"><p className="eyebrow">{item.leagueName ?? item.team.country} · Season {CURRENT_SEASON}</p><h1 className="page-title">{item.team.name}</h1><p className="mt-3 flex items-center gap-2 text-sm text-white/55"><MapPin size={15}/>{item.venue?.name ?? "ไม่มีข้อมูลสนามแข่งขัน"}{item.venue?.city ? ` · ${item.venue.city}` : ""}</p></div><button className={`btn px-5 ${clubSaved ? "btn-secondary" : "btn-primary"}`} onClick={() => clubSaved ? removeClub(numericId) : addClub(numericId)}>{clubSaved ? <BookmarkCheck size={16}/> : <Bookmark size={16}/>} {clubSaved ? "บันทึกแล้ว" : "Save club"}</button></div>
    </section>
    <section className="grid gap-3 sm:grid-cols-3"><div className="stat-card"><p className="text-xs text-white/45">Founded · ปีที่ก่อตั้ง</p><p className="mt-2 font-display text-3xl font-extrabold text-white">{item.team.founded ?? "—"}</p></div><div className="stat-card"><p className="text-xs text-white/45">Country · ประเทศ</p><p className="mt-2 text-xl font-semibold text-white">{item.team.country}</p></div><div className="stat-card"><p className="text-xs text-white/45">Home stadium · สนามเหย้า</p><p className="mt-2 text-lg font-semibold text-white">{item.venue?.name ?? "—"}</p></div></section>
    <section className="panel-card"><h2 className="text-lg font-semibold text-white">Club overview</h2><p className="mt-3 text-sm leading-7 text-white/60">หน้านี้แสดงข้อมูลพื้นฐานของ {item.team.name} เช่น ปีที่ก่อตั้ง ประเทศ และสนามเหย้า โดยอ้างอิงข้อมูลจาก API-Football หรือข้อมูลสำรองที่จัดเตรียมไว้</p><p className="mt-4 flex items-start gap-2 text-xs leading-6 text-white/40"><Users size={15} className="mt-0.5 shrink-0 text-[#FF6B6B]"/> ประวัติสโมสร ชุดแข่งขัน และรายชื่อนักเตะจะแสดงเฉพาะส่วนที่ API มีข้อมูลรองรับ</p></section>
  </div>;
}
