import { Link } from "react-router";
import { ArrowUpRight, Bookmark, BookmarkCheck } from "lucide-react";
import type { Player } from "../types/football";
import { useCollectionStore } from "../store/collectionStore";

export function PlayerCard({ item }: { item: Player }) {
  const id = item.player.id;
  const saved = useCollectionStore((state) => state.playerIds.includes(id));
  const add = useCollectionStore((state) => state.addPlayer);
  const remove = useCollectionStore((state) => state.removePlayer);
  const stats = item.statistics?.[0];
  return <article className="player-card">
    <div className="relative h-56 overflow-hidden bg-[radial-gradient(circle_at_50%_20%,#3a3a3a,#171717_70%)]">
      <img className="player-photo" src={item.player.photo} alt={item.player.name} loading="lazy" onError={(event) => { event.currentTarget.style.opacity = "0"; }}/>
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#171717] to-transparent"/>
      <span className="absolute bottom-3 left-4 rounded-full bg-[#E10600] px-3 py-1 font-display text-[9px] font-bold uppercase tracking-wider text-white">{stats?.games.position ?? "Player"}</span>
      <button className={`btn-icon absolute right-3 top-3 ${saved ? "is-saved" : ""}`} onClick={() => saved ? remove(id) : add(id)} aria-label={saved ? "Remove from collection" : "Save player"} title={saved ? "Remove from collection" : "Save player"}>{saved ? <BookmarkCheck size={16}/> : <Bookmark size={16}/>}</button>
    </div>
    <div className="p-4">
      <h3 className="text-lg font-semibold tracking-tight text-white">{item.player.name}</h3>
      <p className="mt-1 text-xs text-white/50">{stats?.team.name ?? item.player.nationality ?? "Football player"}</p>
      <div className="mt-4 grid grid-cols-3 gap-2 border-y border-white/10 py-3">
        <div><p className="font-display text-lg font-bold text-white">{stats?.games.appearences ?? "—"}</p><p className="text-[9px] text-white/40">APPS</p></div>
        <div><p className="font-display text-lg font-bold text-[#FF6B6B]">{stats?.goals.total ?? "—"}</p><p className="text-[9px] text-white/40">GOALS</p></div>
        <div><p className="font-display text-lg font-bold text-white">{stats?.goals.assists ?? "—"}</p><p className="text-[9px] text-white/40">ASSISTS</p></div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-white/45"><span>SEASON {stats?.league.season ?? "—"}</span><Link to={`/detail/player/${id}`} className="inline-flex items-center gap-1 font-semibold text-[#FF6B6B] hover:text-white">Profile <ArrowUpRight size={13}/></Link></div>
    </div>
  </article>;
}
