import { useState, type FormEvent } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { Bookmark, CalendarDays, ChevronDown, CircleDot, Home, Menu, Moon, Search, Shield, Sun } from "lucide-react";
import { CURRENT_SEASON, HAS_API_KEY } from "../api/footballApi";

const links = [
  { to: "/", label: "หน้าแรก", icon: Home, end: true },
  { to: "/explore/players", label: "นักเตะ", icon: Search },
  { to: "/explore/clubs", label: "สโมสร", icon: Shield },
  { to: "/compare", label: "ตารางแข่ง", icon: CalendarDays },
  { to: "/about", label: "About Me", icon: CircleDot },
];
const extraLinks = [
  { to: "/collection", label: "My Collection", icon: Bookmark },
];

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [lightTheme, setLightTheme] = useState(() => typeof window !== "undefined" && window.localStorage.getItem("fccollect-theme") === "light");
  const moreActive = location.pathname === "/collection";
  const runSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate(`/explore?search=${encodeURIComponent(search.trim())}`);
  };
  const toggleTheme = () => {
    setLightTheme((current) => {
      const next = !current;
      window.localStorage.setItem("fccollect-theme", next ? "light" : "dark");
      return next;
    });
  };

  return <div className={`app-shell min-h-screen ${lightTheme ? "theme-light" : ""}`}>
    <header className="site-header sticky top-0 z-40">
      <div className="page-wrap flex min-h-[72px] items-center justify-between gap-3">
        <NavLink to="/" className="shrink-0" aria-label="FCcollect home">
          <span className="brand-mark relative"><CircleDot className="brand-ball" size={12}/><span className="brand-fc">FC</span><span className="brand-collect">collect</span></span>
          <span className="brand-caption block">SEARCH · EXPLORE · ENJOY</span>
        </NavLink>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
          {links.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
            {label}
          </NavLink>)}
          <div className="dropdown dropdown-end">
            <button tabIndex={0} className={`nav-link ${moreActive ? "nav-link-active" : ""}`} aria-label="More navigation">เพิ่มเติม <ChevronDown size={14}/></button>
            <ul tabIndex={0} className="menu dropdown-content z-[60] mt-3 w-52 rounded-2xl border border-white/10 p-2 shadow-2xl">
              {extraLinks.map(({to,label,icon:Icon})=><li key={to}><NavLink to={to} className="flex items-center gap-2"><Icon size={15}/>{label}</NavLink></li>)}
            </ul>
          </div>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <form onSubmit={runSearch} className="header-search" role="search">
            <Search size={15} className="shrink-0"/>
            <input aria-label="Search football archive" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นหานักเตะหรือสโมสร..."/>
            <button type="submit" aria-label="Search"><Search size={14}/></button>
          </form>
          <button type="button" onClick={toggleTheme} className="theme-toggle" aria-label={lightTheme ? "เปลี่ยนเป็นโหมดมืด" : "เปลี่ยนเป็นโหมดสว่าง"} title={lightTheme ? "Light mode" : "Dark mode"}>{lightTheme ? <Moon size={17}/> : <Sun size={17}/>}</button>
          <span title={HAS_API_KEY ? "พบ API Key ในไฟล์ .env — สถานะจริงจะยืนยันเมื่อเรียก API" : "ยังไม่ได้ตั้งค่า API Key"} className="ml-1 inline-flex items-center gap-2 rounded-full px-2 py-2 text-[10px] text-white/55">
            <span className={`h-2 w-2 rounded-full ${HAS_API_KEY ? "bg-[#FF6B6B]" : "bg-white/30"}`}/>{HAS_API_KEY ? "API key set" : "Demo mode"}
          </span>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button type="button" onClick={toggleTheme} className="theme-toggle" aria-label={lightTheme ? "เปลี่ยนเป็นโหมดมืด" : "เปลี่ยนเป็นโหมดสว่าง"}>{lightTheme ? <Moon size={17}/> : <Sun size={17}/>}</button>
          <div className="dropdown dropdown-end">
            <button tabIndex={0} className="btn btn-ghost btn-square text-white" aria-label="Open menu"><Menu size={22}/></button>
            <ul tabIndex={0} className="menu dropdown-content z-[60] mt-3 w-64 rounded-2xl border border-white/10 p-3 shadow-2xl">
              <li className="mb-2"><form onSubmit={runSearch} className="header-search w-full"><Search size={15}/><input aria-label="Search football archive" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นหานักเตะหรือสโมสร..."/><button type="submit" aria-label="Search"><Search size={14}/></button></form></li>
              {[...links,...extraLinks].map(({to,label,icon:Icon})=><li key={to}><NavLink to={to} className="flex items-center gap-2"><Icon size={15}/>{label}</NavLink></li>)}
            </ul>
          </div>
        </div>
      </div>
    </header>

    <main className="page-wrap min-h-[calc(100vh-150px)] py-7 pb-28 sm:py-9 lg:py-10"><Outlet/></main>

    <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-white/10 bg-[#101010]/96 px-2 py-2 backdrop-blur-xl xl:hidden" aria-label="Mobile navigation">
      {[...links.slice(0,4),{to:"/collection",label:"บันทึก",icon:Bookmark}].map(({to,label,icon:Icon,end})=><NavLink key={to} to={to} end={end} className={({isActive})=>`mobile-link ${isActive?"mobile-link-active":""}`}><Icon size={19}/><span>{label}</span></NavLink>)}
    </nav>

    <footer className="border-t border-white/10 px-4 py-7 text-center text-xs footer-note">
      <span className="brand-mark text-base"><span className="brand-fc">FC</span><span className="brand-collect">collect</span></span>
      <p className="mt-2">SEARCH · EXPLORE · ENJOY <span className="mx-2">·</span> CS240 Frontend Development <span className="mx-2">·</span> Historical football archive {CURRENT_SEASON}</p>
    </footer>
  </div>;
}
