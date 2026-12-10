import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, ArrowUpRight, CalendarDays, ChartNoAxesCombined, Search, Users } from "lucide-react";
import { useFixtures, useLeagues, usePlayers, useTeams } from "../hooks/useFootball";
import { CURRENT_SEASON } from "../api/footballApi";
import { TeamCard } from "../components/TeamCard";
import { PlayerCard } from "../components/PlayerCard";
import { ErrorState, LoadingGrid } from "../components/Feedback";

export function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const teams = useTeams();
  const leagues = useLeagues();
  const players = usePlayers(39);
  const fixtures = useFixtures(39);
  const featuredPlayers = (players.data ?? []).filter((player) => player.player.photo)
    .sort((a, b) => (b.statistics?.[0]?.goals.total ?? 0) - (a.statistics?.[0]?.goals.total ?? 0))
    .slice(0, 4);

  const runSearch = () => navigate(`/explore?search=${encodeURIComponent(search.trim())}`);

  return <div className="space-y-12 sm:space-y-16">
    <section className="hero-panel grid items-stretch gap-5 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[1.02fr_.98fr] lg:px-10 lg:py-10">
      <div className="hero-copy-col self-center">
        <p className="hero-tagline">SEARCH · EXPLORE · ENJOY</p>
        <h1 className="hero-title">ค้นหาทุกเรื่องฟุตบอล<br/><em>ได้ในที่เดียว</em></h1>
        <p className="hero-description mt-4">สำรวจนักเตะ สโมสร สถิติ ตารางคะแนน และผลการแข่งขันจากลีกดัง โดยเลือกดูข้อมูลย้อนหลังตามฤดูกาลที่ระบบรองรับ</p>
        <p className="mt-5 flex flex-wrap gap-x-2 gap-y-1 text-xs text-white/60"><span>นักเตะ</span><span>•</span><span>สโมสร</span><span>•</span><span>ตารางคะแนน</span><span>•</span><span>ผลการแข่งขัน</span></p>
        <form className="hero-search mt-6" onSubmit={(event)=>{event.preventDefault();runSearch();}}>
          <Search size={19} className="shrink-0 text-[#444]"/>
          <input aria-label="ค้นหานักเตะหรือสโมสร" value={search} onChange={(event)=>setSearch(event.target.value)} placeholder="ค้นหานักเตะหรือสโมสร..."/>
          <button className="btn btn-primary px-6" type="submit">ค้นหา</button>
        </form>
        <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] text-white/50"><CalendarDays size={14} className="text-[#FF6B6B]"/> ข้อมูลย้อนหลัง · ฤดูกาล {CURRENT_SEASON} <span className="mx-1">/</span> 5 ลีกชั้นนำ</div>
      </div>

      <div className="hero-art hero-art-desktop" aria-label="นักฟุตบอลที่มีสถิติในฤดูกาลที่เลือก">
        <div className="hero-art-panel"/>
        {featuredPlayers.length > 0 ? <div className="hero-player-row">
          {featuredPlayers.map((item)=><div className="hero-player" key={item.player.id}>
            <img src={item.player.photo} alt={item.player.name} loading="lazy"/>
            <div className="hero-player-name">{item.player.name}<span className="hero-player-meta">{item.statistics?.[0]?.team.name ?? "Premier League"}</span></div>
          </div>)}
        </div> : <div className="hero-art-fallback"><div><strong>{CURRENT_SEASON}</strong><span>FOOTBALL ARCHIVE</span></div></div>}
        <span className="red-slash bottom-12 right-4" aria-hidden="true"/>
      </div>
      <div className="hero-art hero-art-mobile" aria-label="ฤดูกาลฟุตบอลที่กำลังสำรวจ">
        <div className="hero-art-panel"/>
        {featuredPlayers.length > 0 ? <div className="hero-player-row">{featuredPlayers.map(item=><div className="hero-player" key={item.player.id}><img src={item.player.photo} alt={item.player.name}/><div className="hero-player-name">{item.player.name}</div></div>)}</div> : <div className="hero-art-fallback"><div><strong>{CURRENT_SEASON}</strong><span>FOOTBALL ARCHIVE</span></div></div>}
      </div>
    </section>

    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">01 / Competitions</p><h2 className="section-title">เลือกลีกที่อยากสำรวจ</h2><p className="mt-1 text-sm section-copy">รวม 5 ลีกชั้นนำจากยุโรป · ฤดูกาล {CURRENT_SEASON}</p></div>
        <Link to="/explore/clubs" className="inline-flex items-center gap-1 text-sm font-semibold text-[#FF6B6B] hover:text-white">ดูสโมสรทั้งหมด <ArrowUpRight size={15}/></Link>
      </div>
      {leagues.isLoading ? <div className="grid grid-cols-2 gap-3 md:grid-cols-5">{Array.from({length:5},(_,index)=><div key={index} className="skeleton h-20 rounded-2xl"/>)}</div> : leagues.isError ? <ErrorState message="โหลดรายชื่อลีกไม่สำเร็จ" retry={()=>void leagues.refetch()}/> : <div className="grid grid-cols-2 gap-3 md:grid-cols-5">{(leagues.data??[]).map((league,index)=><Link to="/explore/clubs" key={league.league.id} className="league-card"><span className="font-display text-[10px] font-bold text-white/35">0{index+1}</span><img src={league.league.logo} alt="" loading="lazy"/><span className="min-w-0"><strong className="block truncate text-sm font-semibold text-white">{league.league.name}</strong><small className="block truncate text-[11px] text-white/45">{league.country.name}</small></span></Link>)}</div>}
    </section>

    <section id="match-highlights" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">02 / Match highlights</p><h2 className="section-title">ผลการแข่งขันที่น่าสนใจ</h2><p className="mt-1 text-sm section-copy">แมตช์ย้อนหลังจาก Premier League · ฤดูกาล {CURRENT_SEASON}</p></div><Link to="/compare" className="inline-flex items-center gap-1 text-sm font-semibold text-[#FF6B6B] hover:text-white">ดูผลทั้งหมด <ArrowUpRight size={15}/></Link></div>
      {fixtures.isLoading ? <div className="grid gap-3 md:grid-cols-3">{Array.from({length:3},(_,index)=><div key={index} className="skeleton h-28 rounded-2xl"/>)}</div> : fixtures.isError ? <ErrorState message="โหลดผลการแข่งขันไม่สำเร็จ" retry={()=>void fixtures.refetch()}/> : fixtures.data?.length ? <div className="grid gap-3 md:grid-cols-3">{fixtures.data.slice(0,3).map((match)=><article key={match.fixture.id} className="match-highlight-card"><div className="flex items-center justify-between"><span className="font-display text-[9px] font-bold uppercase tracking-[.16em] text-[#FF6B6B]">Premier League</span><span className="text-[10px] text-white/40">{new Date(match.fixture.date).toLocaleDateString("th-TH",{day:"2-digit",month:"short",year:"numeric",timeZone:"Asia/Bangkok"})}</span></div><div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2"><div className="flex min-w-0 flex-col items-center gap-2"><img src={match.teams.home.logo} alt=""/><span className="w-full truncate text-center text-xs font-semibold text-white">{match.teams.home.name}</span></div><strong className="font-display text-xl font-extrabold text-white">{match.goals.home ?? "—"}<span className="mx-1 text-[#FF6B6B]">:</span>{match.goals.away ?? "—"}</strong><div className="flex min-w-0 flex-col items-center gap-2"><img src={match.teams.away.logo} alt=""/><span className="w-full truncate text-center text-xs font-semibold text-white">{match.teams.away.name}</span></div></div></article>)}</div> : <div className="panel-card flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-white/60">ยังไม่มีผลการแข่งขันย้อนหลังให้แสดง กรุณาตรวจสอบ API Key และ Coverage ของฤดูกาล {CURRENT_SEASON}</p><Link to="/compare" className="btn btn-secondary">เปิด Match Center <ArrowRight size={15}/></Link></div>}
    </section>

    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">03 / Players to know</p><h2 className="section-title">นักเตะที่น่าจับตา</h2><p className="mt-1 text-sm section-copy">ตัวอย่างผู้เล่นจาก Premier League ในฤดูกาล {CURRENT_SEASON}</p></div><Link to="/explore/players" className="inline-flex items-center gap-1 text-sm font-semibold text-[#FF6B6B] hover:text-white">ดูนักเตะทั้งหมด <ArrowUpRight size={15}/></Link></div>
      {players.isLoading ? <LoadingGrid/> : players.isError ? <ErrorState message={players.error instanceof Error ? players.error.message : "โหลดข้อมูลนักเตะไม่สำเร็จ"} retry={()=>void players.refetch()}/> : featuredPlayers.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{featuredPlayers.map(player=><PlayerCard key={player.player.id} item={player}/>)}</div> : <div className="panel-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm leading-6 text-white/65">ส่วนนี้จะแสดงรูปและสถิตินักเตะจาก API เมื่อเชื่อมต่อ API Key และมีข้อมูลของฤดูกาล {CURRENT_SEASON}</p><Link to="/explore/players" className="btn btn-secondary shrink-0">ไปที่ Players <ArrowRight size={15}/></Link></div>}
    </section>

    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">04 / Club directory</p><h2 className="section-title">สโมสรจากลีกชั้นนำ</h2><p className="mt-1 text-sm section-copy">เริ่มต้นสำรวจสโมสรที่คุณสนใจ</p></div><Link to="/explore/clubs" className="inline-flex items-center gap-1 text-sm font-semibold text-[#FF6B6B] hover:text-white">ดูทั้งหมด <ArrowUpRight size={15}/></Link></div>
      {teams.isLoading ? <LoadingGrid/> : teams.isError ? <ErrorState message="ไม่สามารถโหลดข้อมูลสโมสรได้" retry={()=>void teams.refetch()}/> : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{(teams.data??[]).slice(0,8).map(team=><TeamCard key={team.team.id} item={team}/>)}</div>}
    </section>

    <section className="grid gap-3 md:grid-cols-3">
      {[{n:"01",title:"ค้นหานักเตะและสโมสร",desc:"ค้นหาชื่อ พร้อมกรองตามลีกและประเทศ",to:"/explore/clubs",label:"Explore",icon:Search},{n:"02",title:"เปรียบเทียบสโมสร",desc:"ดูข้อมูลสโมสร ตารางอันดับ และผลการแข่งขัน",to:"/compare",label:"Compare",icon:ChartNoAxesCombined},{n:"03",title:"เก็บรายการโปรด",desc:"บันทึกทีมและนักเตะไว้ในคอลเลกชันส่วนตัว",to:"/collection",label:"My Collection",icon:Users}].map(item=><Link key={item.n} to={item.to} className="group flex gap-4 rounded-2xl border border-white/10 bg-[#171717] p-5 transition hover:-translate-y-1 hover:border-[#E10600]/50 hover:bg-[#1d1a1a]"><span className="font-display pt-1 text-xs font-bold text-white/35">{item.n}</span><div className="min-w-0 flex-1"><item.icon className="mb-4 text-[#FF6B6B]" size={21} strokeWidth={1.8}/><h3 className="font-semibold text-white">{item.title}</h3><p className="mt-1 text-sm leading-6 text-white/55">{item.desc}</p><p className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#FF6B6B]">{item.label}<ArrowUpRight size={14}/></p></div></Link>)}
    </section>
    <p className="text-center text-[11px] leading-6 text-white/35">ภาพนักเตะเป็นรูปโปรไฟล์ที่ได้รับจาก API-Football ส่วนสถิติและสังกัดอ้างอิงฤดูกาล {CURRENT_SEASON} ความครอบคลุมขึ้นอยู่กับข้อมูลที่ API เปิดให้เข้าถึง</p>
  </div>;
}
