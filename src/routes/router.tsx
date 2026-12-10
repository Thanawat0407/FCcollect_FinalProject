import { createBrowserRouter } from "react-router";
import { Layout } from "../components/Layout";
import { HomePage } from "../pages/HomePage";
import { ExplorePage } from "../pages/ExplorePage";
import { DetailPage } from "../pages/DetailPage";
import { CollectionPage } from "../pages/CollectionPage";
import { ComparePage } from "../pages/ComparePage";
import { AboutPage } from "../pages/AboutPage";

export const router = createBrowserRouter([{ path: "/", element: <Layout/>, children: [
  { index: true, element: <HomePage/> },
  { path: "explore", element: <ExplorePage/> },
  { path: "explore/:kind", element: <ExplorePage/> },
  { path: "detail/:kind/:id", element: <DetailPage/> },
  { path: "collection", element: <CollectionPage/> },
  { path: "compare", element: <ComparePage/> },
  { path: "about", element: <AboutPage/> },
  { path: "*", element: <div className="panel-card p-12 text-center text-white/55">ไม่พบหน้าที่ต้องการ</div> },
]}]);
