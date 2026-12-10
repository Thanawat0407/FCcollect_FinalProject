import { Link } from "react-router";
import { ArrowUpRight, Bookmark, BookmarkCheck, MapPin } from "lucide-react";
import type { Team } from "../types/football";
import { useCollectionStore } from "../store/collectionStore";

export function TeamCard({ item }: { item: Team }) {
  const id = item.team.id;
  const saved = useCollectionStore((state) => state.clubIds.includes(id));
  const add = useCollectionStore((state) => state.addClub);
  const remove = useCollectionStore((state) => state.removeClub);
  return <article className="team-card">
    <div className="card-media">
      <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/45 px-3 py-1 font-display text-[9px] font-bold uppercase tracking-wider text-white/60">{item.leagueName ?? item.team.country}</span>
      <img src={item.team.logo} alt={`${item.team.name} logo`} loading="lazy" onError={(event) => { event.currentTarget.style.opacity = "0"; }}/>
      <button className={`btn-icon absolute right-3 top-3 ${saved ? "is-saved" : ""}`} onClick={() => saved ? remove(id) : add(id)} aria-label={saved ? "Remove from collection" : "Save club"} title={saved ? "Remove from collection" : "Save club"}>{saved ? <BookmarkCheck size={16}/> : <Bookmark size={16}/>}</button>
    </div>
    <div className="p-4">
      <p className="font-display text-[9px] font-bold uppercase tracking-[.15em] text-[#FF6B6B]">{item.team.code ?? "CLUB"} <span className="mx-1 text-white/25">/</span> {item.team.country}</p>
      <h3 className="mt-1 text-lg font-semibold tracking-tight text-white">{item.team.name}</h3>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-white/50"><MapPin size={13}/>{item.venue?.name ?? item.team.country}</p>
      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-white/45"><span>ก่อตั้ง {item.team.founded ?? "ไม่ระบุ"}</span><Link className="inline-flex items-center gap-1 font-semibold text-[#FF6B6B] hover:text-white" to={`/detail/club/${id}`}>ดูข้อมูล <ArrowUpRight size={13}/></Link></div>
    </div>
  </article>;
}
