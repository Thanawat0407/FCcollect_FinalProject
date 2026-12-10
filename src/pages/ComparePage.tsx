import { useState } from "react";
import { ArrowLeftRight, Trophy } from "lucide-react";
import { useTeams, useStandings, useFixtures } from "../hooks/useFootball";
import { CURRENT_SEASON, LEAGUE_IDS } from "../api/footballApi";
import { EmptyState, ErrorState, LoadingGrid } from "../components/Feedback";

export function ComparePage() {
  const [leagueName, setLeagueName] = useState<keyof typeof LEAGUE_IDS>("Premier League");
  const [left, setLeft] = useState(42);
  const [right, setRight] = useState(40);
  const teams = useTeams();
  const standings = useStandings(LEAGUE_IDS[leagueName]);
  const fixtures = useFixtures(LEAGUE_IDS[leagueName]);
  const a = teams.data?.find((team) => team.team.id === left);
  const b = teams.data?.find((team) => team.team.id === right);
  const rows = standings.data?.[0]?.league.standings?.[0] ?? [];
  const sameTeam = left === right;

  return <div className="space-y-9">
    <section><p className="eyebrow">Custom extended page</p><h1 className="page-title">Compare <span className="text-[#E10600]">&</span> Fixtures</h1><p className="mt-2 text-sm leading-7 text-white/55">เปรียบเทียบข้อมูลสโมสร พร้อมตรวจสอบตารางคะแนนและผลการแข่งขันย้อนหลังในฤดูกาล {CURRENT_SEASON}</p></section>

    <section className="space-y-4"><div><p className="eyebrow">01 / Head to head</p><h2 className="section-title">Club comparison</h2><p className="mt-1 text-sm text-white/50">เลือกสโมสร 2 ทีมเพื่อเปรียบเทียบข้อมูลพื้นฐาน</p></div>
      {teams.isLoading ? <LoadingGrid/> : teams.isError ? <ErrorState message={teams.error instanceof Error ? teams.error.message : "โหลดข้อมูลสโมสรไม่สำเร็จ"} retry={() => void teams.refetch()}/> : <div className="rounded-2xl border border-white/10 bg-[#151515] p-4 sm:p-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr]">
          <div className="space-y-3"><label className="font-display text-[10px] font-bold uppercase tracking-widest text-white/45">Club A</label><select className="select-control w-full" value={left} onChange={(event) => setLeft(Number(event.target.value))}>{(teams.data ?? []).map((team) => <option key={team.team.id} value={team.team.id}>{team.team.name}</option>)}</select>{a && <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#202020] p-4"><img src={a.team.logo} className="h-14 w-14 object-contain" alt=""/><div><p className="font-semibold text-white">{a.team.name}</p><p className="text-xs text-white/45">{a.leagueName}</p></div></div>}</div>
          <div className="flex items-center justify-center"><span className="grid h-12 w-12 place-items-center rounded-full border border-[#E10600]/30 bg-[#E10600]/10 text-[#FF6B6B]"><ArrowLeftRight size={21}/></span></div>
          <div className="space-y-3"><label className="font-display text-[10px] font-bold uppercase tracking-widest text-white/45">Club B</label><select className="select-control w-full" value={right} onChange={(event) => setRight(Number(event.target.value))}>{(teams.data ?? []).map((team) => <option key={team.team.id} value={team.team.id}>{team.team.name}</option>)}</select>{b && <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#202020] p-4"><img src={b.team.logo} className="h-14 w-14 object-contain" alt=""/><div><p className="font-semibold text-white">{b.team.name}</p><p className="text-xs text-white/45">{b.leagueName}</p></div></div>}</div>
        </div>
        {sameTeam ? <p className="mt-4 text-sm text-[#FF6B6B]">กรุณาเลือกสโมสรคนละทีมเพื่อเปรียบเทียบ</p> : <div className="mt-5 grid gap-3 sm:grid-cols-3">{[{label:"Founded · ปีที่ก่อตั้ง",av:a?.team.founded,bv:b?.team.founded},{label:"Country · ประเทศ",av:a?.team.country,bv:b?.team.country},{label:"Home ground · สนามเหย้า",av:a?.venue?.name,bv:b?.venue?.name}].map((item) => <div key={item.label} className="rounded-xl border border-white/10 bg-[#1c1c1c] p-4"><p className="mb-3 text-[10px] text-white/40">{item.label}</p><div className="grid grid-cols-2 gap-2 text-sm"><p className="font-semibold text-white">{item.av ?? "—"}</p><p className="font-semibold text-white">{item.bv ?? "—"}</p></div></div>)}</div>}
      </div>}
    </section>

    <section className="space-y-4"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">02 / League table</p><h2 className="section-title">League standings</h2><p className="mt-1 text-sm text-white/50">ตารางคะแนนย้อนหลังฤดูกาล {CURRENT_SEASON}</p></div><select className="select-control" value={leagueName} onChange={(event) => setLeagueName(event.target.value as keyof typeof LEAGUE_IDS)}>{Object.keys(LEAGUE_IDS).map((name) => <option key={name}>{name}</option>)}</select></div>
      {standings.isLoading ? <div className="skeleton h-64"/> : standings.isError ? <ErrorState message={standings.error instanceof Error ? standings.error.message : "โหลดตารางคะแนนไม่สำเร็จ"} retry={() => void standings.refetch()}/> : rows.length ? <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#151515]"><table className="table table-sm"><thead><tr><th>#</th><th>Club</th><th>MP</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr></thead><tbody>{rows.map((row) => <tr key={row.team.id}><td className="font-display text-white/50">{row.rank}</td><td><span className="flex min-w-[150px] items-center gap-2 font-semibold"><img src={row.team.logo} className="h-5 w-5 object-contain" alt=""/>{row.team.name}</span></td><td>{row.all.played}</td><td>{row.all.win}</td><td>{row.all.draw}</td><td>{row.all.lose}</td><td>{row.goalsDiff}</td><td className="font-display font-bold text-[#FF6B6B]">{row.points}</td></tr>)}</tbody></table></div> : <EmptyState title={`ยังไม่มีตารางคะแนนของ ${leagueName} ในฤดูกาล ${CURRENT_SEASON} หรือบัญชี API ไม่มีสิทธิ์เข้าถึงข้อมูลนี้`}/>}
    </section>

    <section className="space-y-4"><div><p className="eyebrow">03 / Match archive</p><h2 className="section-title">Match center</h2><p className="mt-1 text-sm text-white/50">ผลการแข่งขันย้อนหลัง 10 นัดของลีกที่เลือก · ฤดูกาล {CURRENT_SEASON}</p></div>
      {fixtures.isLoading ? <div className="skeleton h-44"/> : fixtures.isError ? <ErrorState message={fixtures.error instanceof Error ? fixtures.error.message : "โหลดผลการแข่งขันไม่สำเร็จ"} retry={() => void fixtures.refetch()}/> : fixtures.data?.length ? <div className="grid gap-3 md:grid-cols-2">{fixtures.data.slice(0,10).map((match) => <article key={match.fixture.id} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl border border-white/10 bg-[#171717] p-4"><div className="flex min-w-0 items-center gap-2"><img src={match.teams.home.logo} className="h-7 w-7 shrink-0 object-contain" alt=""/><span className="truncate text-xs font-semibold sm:text-sm">{match.teams.home.name}</span></div><div className="min-w-[64px] text-center"><p className="font-display text-sm font-bold text-[#FF6B6B]">{match.goals.home ?? "—"} : {match.goals.away ?? "—"}</p><p className="mt-1 text-[9px] text-white/35">{new Date(match.fixture.date).toLocaleDateString("th-TH",{day:"2-digit",month:"short",year:"numeric",timeZone:"Asia/Bangkok"})}</p></div><div className="flex min-w-0 items-center justify-end gap-2"><span className="truncate text-right text-xs font-semibold sm:text-sm">{match.teams.away.name}</span><img src={match.teams.away.logo} className="h-7 w-7 shrink-0 object-contain" alt=""/></div></article>)}</div> : <EmptyState title={`ยังไม่มีผลการแข่งขันของ ${leagueName} ในฤดูกาล ${CURRENT_SEASON} กรุณาตรวจสอบ API Key และ Coverage`}/>}
    </section>
    <p className="flex items-start gap-2 text-xs leading-6 text-white/35"><Trophy size={14} className="mt-0.5 shrink-0 text-[#FF6B6B]"/> ข้อมูลตารางคะแนนและผลการแข่งขันเป็นข้อมูลย้อนหลังจาก API-Football สำหรับฤดูกาล {CURRENT_SEASON} ไม่ใช่ข้อมูลสด</p>
  </div>;
}
