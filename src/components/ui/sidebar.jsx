// src/components/dashboard/sidebar.jsx
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export function Sidebar({
  isMobile,
  visible,
  setMenuOpen,
  activePath,
  navItems,
  onLogoutClick,
}) {
  const activeSection =
    navItems.find((group) =>
      group.items.some((item) => item.path === activePath),
    )?.section || navItems[0]?.section;
  const [expandedSection, setExpandedSection] = useState(activeSection);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setExpandedSection(activeSection),
      0,
    );
    return () => window.clearTimeout(timer);
  }, [activeSection]);

  return (
    <aside
      className={`w-[230px] bg-gradient-to-b from-[#0a2e1a] via-[#0d3d22] to-[#0f4c2a] flex flex-col fixed h-screen overflow-y-auto z-[1000] transition-transform duration-300 ${
        visible ? "translate-x-0" : "-translate-x-[230px]"
      }`}
    >
      {/* Logo Container */}
      <div className="p-[18px_14px_16px] border-b border-white/8 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-[38px] h-[38px] rounded-[11px] flex-shrink-0 bg-gradient-to-br from-green-600 to-green-700 border border-green-400/30 flex items-center justify-center font-extrabold text-white shadow-[0_0_14px_rgba(34,197,94,0.2)] overflow-hidden">
            <img
              src="/logo.png"
              fetchPriority="high"
              alt="C.E.G Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="text-sm font-bold text-[#f0fdf4]">ONG C.E.G</div>
            <div className="text-[10px] text-[#f0fdf4]/38 mt-px">
              Dashboard Admin
            </div>
          </div>
        </div>
        {isMobile && (
          <button
            onClick={() => setMenuOpen(false)}
            className="bg-transparent border-none cursor-pointer text-[#f0fdf4]/60 text-xl flex items-center"
          >
            <i className="ti ti-x" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Nav List */}
      <nav className="flex-1 py-2 overflow-y-auto">
        {navItems.map((group) => {
          const expanded = expandedSection === group.section;
          const containsActivePage = group.section === activeSection;
          const panelId = `sidebar-group-${group.section
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")}`;

          return (
            <section key={group.section} className="px-2.5 py-1">
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() =>
                  setExpandedSection(expanded ? null : group.section)
                }
                className={`w-full flex items-center gap-2 rounded-xl px-2.5 py-2.5 text-left transition-colors ${
                  containsActivePage
                    ? "text-green-200 bg-white/5"
                    : "text-[#f0fdf4]/58 hover:bg-white/5 hover:text-[#f0fdf4]/85"
                }`}
              >
                <span className="flex-1 text-[10px] font-semibold tracking-[0.12em] uppercase">
                  {group.section}
                </span>
                <span className="text-[9px] text-[#f0fdf4]/35">
                  {group.items.length}
                </span>
                {expanded ? (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              {expanded && (
                <div id={panelId} className="mt-1 space-y-0.5">
                  {group.items.map((item) => {
                    const active = item.path === activePath;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => {
                          setExpandedSection(group.section);
                          if (isMobile) setMenuOpen(false);
                        }}
                        className={`flex items-center gap-2.5 p-[9px_10px] rounded-xl mx-1 no-underline transition-all duration-200 relative text-xs ${
                          active
                            ? "text-[#bbf7d0] bg-green-500/15 border border-green-400/20 font-medium"
                            : "text-[#f0fdf4]/62 bg-transparent border border-transparent hover:bg-white/5"
                        }`}
                      >
                        {active && (
                          <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-0.5 h-4.5 rounded-e bg-green-400" />
                        )}
                        <i
                          className={`ti ${item.icon} text-sm w-4.5 text-center ${
                            active ? "text-green-400" : "text-[#f0fdf4]/38"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="flex-1">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </nav>

      {/* Profil / Deconnexion Footer */}
      <div className="p-3 border-t border-white/7">
        <div className="flex items-center gap-2.5 p-[9px_10px] rounded-xl bg-white/5 border border-white/8 mb-2">
          <div className="w-7.5 h-7.5 rounded-[9px] flex-shrink-0 bg-gradient-to-br from-green-500/30 to-green-600/30 border border-green-400/20 flex items-center justify-center overflow-hidden">
            <img
              src="/admin.jpg"
              alt="admin"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="text-xs font-medium text-[#f0fdf4] leading-tight">
              M. Koly Doré
            </div>
            <div className="text-[10px] text-[#f0fdf4]/38">Administrateur</div>
          </div>
        </div>
        <button
          className="w-full p-[9px_12px] bg-red-600/10 border border-red-400/15 rounded-xl text-[#fca5a5] text-xs font-medium cursor-pointer flex items-center gap-1.5 hover:bg-red-600/20 transition-colors"
          onClick={onLogoutClick}
        >
          <i className="ti ti-logout" aria-hidden="true" />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}
