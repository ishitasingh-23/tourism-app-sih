import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import NavBar from "./components/NavBar";
import Home from "./pages/Home";
import Planner from "./pages/Planner";
import Marketplace from "./pages/Marketplace";
import Safety from "./pages/Safety";
import MapView from "./pages/MapView";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/safety" element={<Safety />} />
        <Route path="/map" element={<MapView />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer className="border-t border-ink/10 mt-16 py-8 text-center text-xs text-ink/50 font-mono">
        Milestone — a smart tourism platform concept · built for hackathon demo
        {" · "}
        <Link to="/admin" className="underline hover:text-dusk">Tourism Board Dashboard</Link>
      </footer>
    </BrowserRouter>
  );
}
