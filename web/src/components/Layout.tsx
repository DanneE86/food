import { Link, Outlet, useLocation } from "react-router-dom";
import { useUser } from "../hooks/useUser";

const navItems = [
  { to: "/", label: "Hem", icon: "🏠" },
  { to: "/skanna", label: "Skanna", icon: "📷" },
  { to: "/lagg-till", label: "Lägg till", icon: "➕" },
  { to: "/foto", label: "Foto", icon: "🖼️" },
];

export function Layout() {
  const location = useLocation();
  const { user, loading, error } = useUser();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Matlogg</p>
          <h1>Mat</h1>
        </div>
        <div className="user-chip">
          {loading ? "Laddar…" : user?.displayName ?? user?.email ?? "—"}
        </div>
      </header>

      {error && <div className="banner banner-error">{error}</div>}

      <main className="app-main">
        <Outlet />
      </main>

      <nav className="bottom-nav" aria-label="Huvudnavigering">
        {navItems.map((item) => {
          const active =
            item.to === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`bottom-nav-item${active ? " active" : ""}`}
            >
              <span className="bottom-nav-icon" aria-hidden>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
