import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Discover", end: true },
  { to: "/map", label: "Map" },
  { to: "/planner", label: "Plan a Route" },
  { to: "/marketplace", label: "Local Marketplace" },
  { to: "/safety", label: "Safety" },
];

export default function NavBar() {
  return (
    <header className="bg-dusk text-cream sticky top-0 z-40 border-b-4 border-ochre">
      <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="milestone !w-10 !h-10 !text-sm">KM</div>
          <div>
            <div className="font-display text-xl leading-none tracking-wide">
              Milestone
            </div>
            <div className="font-mono text-[10px] text-ochre-light tracking-widest uppercase">
              Off the highway, into the story
            </div>
          </div>
        </div>
        <nav className="flex gap-1 sm:gap-2 text-sm font-medium">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `px-3 py-2 rounded-sm transition-colors ${
                  isActive
                    ? "bg-ochre text-ink"
                    : "text-cream/85 hover:bg-dusk-light"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
