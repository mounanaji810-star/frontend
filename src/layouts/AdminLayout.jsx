import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import {
  MdDashboard, MdPeople, MdAssignment, MdCategory,
  MdComputer, MdHistory, MdNotifications, MdPerson,
  MdLogout, MdBuild, MdLocationOn, MdBusinessCenter,
  MdTimer, MdLockReset,
} from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";
import useAuthStore from "../store/authStore";
import { notificationsAPI, adminAPI } from "../services/api";
import logo from "../assets/seaaa.PNG";

/* ─── Design tokens ──────────────────────────────────────── */
const SIDEBAR_W = 80;
const SIDEBAR_OFFSET = 14;
const SIDEBAR_TOP = 14;
const LOGO_SIZE = 58;

const C = {
  sidebarBg:       "rgba(6, 18, 12, 0.92)",
  sidebarBorder:   "rgba(16, 185, 100, 0.12)",
  sidebarGlow:     "rgba(16, 185, 100, 0.07)",
  activeBg:        "linear-gradient(135deg, #0a6640 0%, #06402a 100%)",
  activeGlow:      "rgba(16, 185, 100, 0.45)",
  activeRing:      "rgba(16, 185, 100, 0.25)",
  iconRest:        "rgba(255,255,255,0.28)",
  iconHover:       "rgba(255,255,255,0.75)",
  iconActive:      "#ffffff",
  topbarBg:        "rgba(250,252,251,0.96)",
  topbarBorder:    "rgba(16,185,100,0.10)",
  textTitle:       "#0d1f15",
  textSub:         "#3d7a58",
  textMuted:       "#8aada0",
  gold:            "#c9a227",
  goldSoft:        "rgba(201,162,39,0.12)",
  appBg:           "#ffffff",
  primarySoft:     "rgba(16,185,100,0.06)",
  primaryMid:      "rgba(16,185,100,0.13)",
  primary:         "#0a7a48",
  red:             "#e53e3e",
  border:          "rgba(16,185,100,0.10)",
};

/* ─── Nav items ─────────────────────────────────────────── */
const NAV = [
  { path: "/admin/dashboard",            icon: MdDashboard,      label: "Dashboard" },
  { path: "/admin/users",                icon: MdPeople,         label: "Utilisateurs" },
  { path: "/admin/reclamations",         icon: MdAssignment,     label: "Réclamations" },
  { path: "/admin/categories",           icon: MdCategory,       label: "Catégories" },
  { path: "/admin/sla",                  icon: MdTimer,          label: "SLA" },
  { path: "/admin/assets/departements",  icon: MdBusinessCenter, label: "Départements" },
  { path: "/admin/assets/localisations", icon: MdLocationOn,     label: "Localisations" },
  { path: "/admin/assets/materiels",     icon: MdComputer,       label: "Matériels" },
  { path: "/admin/assets/logiciels",     icon: MdBuild,          label: "Logiciels" },
  { path: "/admin/workflow",             icon: MdHistory,        label: "Workflow" },
];

const MENU_SECTIONS = [
  { section: "Principal", items: [{ path: "/admin/dashboard", icon: MdDashboard, label: "Dashboard" }] },
  { section: "Gestion", items: [
    { path: "/admin/users",          icon: MdPeople,     label: "Utilisateurs" },
    { path: "/admin/reclamations",   icon: MdAssignment, label: "Réclamations" },
    { path: "/admin/categories",     icon: MdCategory,   label: "Catégories" },
    { path: "/admin/sla",            icon: MdTimer,      label: "SLA" },
  ]},
  { section: "Équipements", items: [
    { path: "/admin/assets/departements",  icon: MdBusinessCenter, label: "Départements" },
    { path: "/admin/assets/localisations", icon: MdLocationOn,     label: "Localisations" },
    { path: "/admin/assets/materiels",     icon: MdComputer,       label: "Matériels" },
    { path: "/admin/assets/logiciels",     icon: MdBuild,          label: "Logiciels" },
  ]},
  { section: "Workflow", items: [{ path: "/admin/workflow", icon: MdHistory, label: "Workflow & Activités" }] },
];

/* ─── Decorative sidebar lines ──────────────────────────── */
function SidebarOrbs() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", borderRadius: "22px" }}>
      <div style={{
        position: "absolute", top: "-40px", left: "50%", transform: "translateX(-50%)",
        width: "120px", height: "120px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(16,185,100,0.18) 0%, transparent 70%)",
      }} />
      <div style={{
        position: "absolute", bottom: "-30px", left: "50%", transform: "translateX(-50%)",
        width: "100px", height: "100px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(16,185,100,0.10) 0%, transparent 70%)",
      }} />
      <div style={{
        position: "absolute", top: "10%", bottom: "10%",
        left: "50%", transform: "translateX(-50%)",
        width: "1px",
        background: "linear-gradient(to bottom, transparent, rgba(16,185,100,0.08) 30%, rgba(16,185,100,0.08) 70%, transparent)",
      }} />
    </div>
  );
}

/* ─── Nav item ───────────────────────────────────────────── */
function NavItem({ item, active, badgeCount, onTip, offTip }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "44px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "visible",
        zIndex: 2,
        flexShrink: 0,
      }}
      onMouseEnter={(e) => { setHovered(true); onTip(e, item.label); }}
      onMouseLeave={() => { setHovered(false); offTip(); }}
    >
      {/* Active pill */}
      <AnimatePresence>
        {active && (
          <motion.div
            key="active-pill"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            exit={{ scaleX: 0, opacity: 0 }}
            style={{
              position:     "absolute",
              left:         "8px", right: "8px",
              top:          "5px", bottom: "5px",
              borderRadius: "12px",
              background:   C.activeBg,
              boxShadow:    `0 0 20px ${C.activeGlow}, 0 4px 12px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.08)`,
              transformOrigin: "left center",
              zIndex:       0,
            }}
          />
        )}
      </AnimatePresence>

      {/* Hover highlight */}
      {!active && hovered && (
        <div style={{
          position: "absolute", left: "8px", right: "8px", top: "5px", bottom: "5px",
          borderRadius: "12px",
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.05)",
          zIndex: 0,
          transition: "all 0.15s",
        }} />
      )}

      {/* Active left accent bar */}
      {active && (
        <div style={{
          position: "absolute", left: 0, top: "10px", bottom: "10px",
          width: "3px", borderRadius: "0 3px 3px 0",
          background: "linear-gradient(to bottom, #34d399, #059669)",
          boxShadow: "2px 0 12px rgba(52,211,153,0.6)",
          zIndex: 3,
        }} />
      )}

      <Link
        to={item.path}
        style={{
          position: "relative", zIndex: 2,
          display: "flex", alignItems: "center", justifyContent: "center",
          width: "36px", height: "36px",
          color: active ? C.iconActive : (hovered ? C.iconHover : C.iconRest),
          textDecoration: "none",
          transition: "color 0.2s",
          filter: active ? "drop-shadow(0 0 6px rgba(52,211,153,0.4))" : "none",
        }}
      >
        <item.icon style={{ fontSize: "20px" }} />
        {badgeCount > 0 && (
          <span style={{
            position: "absolute", top: "-4px", right: "-4px",
            background: "linear-gradient(135deg, #f87171, #dc2626)",
            color: "#fff", borderRadius: "50%",
            width: "16px", height: "16px",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "9px", fontWeight: "700",
            boxShadow: "0 2px 8px rgba(220,38,38,0.5)",
            border: "1.5px solid rgba(6,18,12,0.7)",
          }}>
            {badgeCount > 9 ? "9+" : badgeCount}
          </span>
        )}
      </Link>
    </div>
  );
}

/* ─── Main Layout ────────────────────────────────────────── */
export default function AdminLayout() {
  const location         = useLocation();
  const navigate         = useNavigate();
  const { user, logout } = useAuthStore();

  const [unread,     setUnread]     = useState(0);
  const [pendingRst, setPendingRst] = useState(0);
  const [userMenu,   setUserMenu]   = useState(false);
  const [tooltip,    setTooltip]    = useState(null);

  useEffect(() => {
    fetchUnread(); fetchPending();
    const id = setInterval(() => { fetchUnread(); fetchPending(); }, 30_000);
    return () => clearInterval(id);
  }, []);

  const fetchUnread  = async () => { try { const r = await notificationsAPI.getUnread(); setUnread(r.data.length); } catch {} };
  const fetchPending = async () => { try { const r = await adminAPI.getResetRequests("PENDING"); setPendingRst(r.data.length); } catch {} };
  const handleLogout = async () => { await logout(); navigate("/login"); };
  const isActive     = (p) => location.pathname === p || location.pathname.startsWith(p + "/");

  const showTip = (e, label) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTooltip({ label, y: r.top + r.height / 2 });
  };

  const currentLabel = MENU_SECTIONS.flatMap(s => s.items).find(i => isActive(i.path))?.label || "Panneau Admin";

  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: C.appBg,
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    }}>

      {/* ══════════ LOGO ══════════ */}
      <div style={{
        position: "fixed",
        top:  `${SIDEBAR_TOP + 10}px`,
        left: `${SIDEBAR_OFFSET + SIDEBAR_W / 2 - LOGO_SIZE / 2}px`,
        width:  `${LOGO_SIZE}px`,
        height: `${LOGO_SIZE}px`,
        zIndex: 300,
        pointerEvents: "none",
      }}>
        <div style={{
          position: "absolute", inset: "-4px",
          borderRadius: "50%",
          background: "conic-gradient(from 0deg, transparent 30%, rgba(52,211,153,0.5) 50%, transparent 70%)",
          animation: "spin 6s linear infinite",
        }} />
        <div style={{
          position: "absolute", inset: "2px",
          borderRadius: "50%",
          background: "radial-gradient(circle, #fff 70%, rgba(240,255,248,1) 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 4px 24px rgba(0,0,0,0.25), 0 0 0 1.5px rgba(255,255,255,0.9)",
        }}>
          <img src={logo} alt="logo" style={{ width: "209px", height: "209px", objectFit: "contain" }} />
        </div>
      </div>

      {/* ══════════ SIDEBAR ══════════ */}
      <div style={{
        width:    `${SIDEBAR_W}px`,
        position: "fixed",
        top:      `${SIDEBAR_TOP}px`,
        left:     `${SIDEBAR_OFFSET}px`,
        height:   `calc(100vh - ${SIDEBAR_TOP * 2}px)`,
        zIndex:   100,
        display:  "flex",
        flexDirection: "column",
        alignItems: "center",
        background:   C.sidebarBg,
        backdropFilter: "blur(32px) saturate(180%)",
        WebkitBackdropFilter: "blur(32px) saturate(180%)",
        borderRadius: "22px",
        border: `1px solid ${C.sidebarBorder}`,
        boxShadow: `
          0 32px 80px rgba(0,0,0,0.45),
          0 0 0 1px rgba(255,255,255,0.03),
          inset 0 1px 0 rgba(255,255,255,0.06),
          inset 0 -1px 0 rgba(0,0,0,0.3)
        `,
        overflow: "visible",
      }}>

        <SidebarOrbs />

        {/* Logo spacer */}
        <div style={{ height: `${LOGO_SIZE + 24}px`, flexShrink: 0 }} />

        <nav style={{
          flex: 1,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-evenly",
          overflowX: "visible",
          position: "relative",
          zIndex: 2,
          paddingTop: "4px",
          paddingBottom: "12px",
        }}>
          {NAV.map((item) => (
            <NavItem
              key={item.path}
              item={item}
              active={isActive(item.path)}
              badgeCount={item.badge ? pendingRst : 0}
              onTip={showTip}
              offTip={() => setTooltip(null)}
            />
          ))}
        </nav>

        {/* ── Tooltip ── */}
        {tooltip && (
          <div style={{
            position: "fixed",
            left: `${SIDEBAR_OFFSET + SIDEBAR_W + 14}px`,
            top: tooltip.y,
            transform: "translateY(-50%)",
            background: "rgba(6,18,12,0.95)",
            backdropFilter: "blur(12px)",
            color: "#fff",
            padding: "6px 14px",
            borderRadius: "10px",
            fontSize: "12px", fontWeight: "600",
            whiteSpace: "nowrap",
            pointerEvents: "none",
            zIndex: 9999,
            border: "1px solid rgba(52,211,153,0.15)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            letterSpacing: "0.02em",
          }}>
            {tooltip.label}
            <div style={{
              position: "absolute", right: "100%", top: "50%", transform: "translateY(-50%)",
              borderTop: "5px solid transparent", borderBottom: "5px solid transparent",
              borderRight: "5px solid rgba(6,18,12,0.95)",
            }} />
          </div>
        )}
      </div>

      {/* ══════════ MAIN CONTENT ══════════ */}
      <div style={{ marginLeft: `${SIDEBAR_OFFSET + SIDEBAR_W + 18}px`, flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>

        {/* Topbar */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "24px 28px 0 28px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "4px", height: "28px", borderRadius: "4px",
              background: "linear-gradient(to bottom, #34d399, #059669)",
              boxShadow: "2px 0 12px rgba(52,211,153,0.4)",
              flexShrink: 0,
            }} />
            <div>
              <h2 style={{ fontSize: "17px", fontWeight: "800", color: C.textTitle, margin: 0, letterSpacing: "-0.02em" }}>
                {currentLabel}
              </h2>
              <p style={{ fontSize: "11px", color: C.textSub, margin: "2px 0 0", fontWeight: "500", letterSpacing: "0.01em" }}>
                Ministère de la Transformation Numérique
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Link to="/admin/notifications"
              style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: "42px", height: "42px", borderRadius: "13px", background: C.primarySoft, border: `1px solid ${C.topbarBorder}`, color: C.textSub, textDecoration: "none", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = C.primaryMid; e.currentTarget.style.color = C.primary; e.currentTarget.style.boxShadow = "0 4px 16px rgba(16,185,100,0.12)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = C.primarySoft; e.currentTarget.style.color = C.textSub; e.currentTarget.style.boxShadow = "none"; }}
            >
              <MdNotifications style={{ fontSize: "21px" }} />
              {unread > 0 && (
                <div style={{ position: "absolute", top: "-4px", right: "-4px", background: "linear-gradient(135deg, #c9a227, #a07820)", color: "#fff", borderRadius: "50%", width: "18px", height: "18px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: "700", boxShadow: "0 2px 8px rgba(201,162,39,0.5)", border: "2px solid white" }}>
                  {unread > 9 ? "9+" : unread}
                </div>
              )}
            </Link>

            <div style={{ position: "relative" }}>
              <button onClick={() => setUserMenu(v => !v)}
                style={{ display: "flex", alignItems: "center", gap: "10px", background: C.primarySoft, border: `1px solid ${C.topbarBorder}`, borderRadius: "13px", padding: "7px 14px", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = C.primaryMid; e.currentTarget.style.boxShadow = "0 4px 16px rgba(16,185,100,0.12)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = C.primarySoft; e.currentTarget.style.boxShadow = "none"; }}
              >
                {/* ✅ Avatar مع دعم صورة البروفيل */}
                {user?.profilePictureUrl ? (
                  <img
                    src={user.profilePictureUrl}
                    alt="avatar"
                    style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      boxShadow: "0 2px 8px rgba(16,185,100,0.35)",
                    }}
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                ) : (
                  <div style={{ width: "30px", height: "30px", borderRadius: "50%", background: "linear-gradient(135deg, #065f46, #10b981)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: "800", color: "#fff", boxShadow: "0 2px 8px rgba(16,185,100,0.35)" }}>
                    {user?.username?.charAt(0).toUpperCase() || "A"}
                  </div>
                )}
                <div style={{ textAlign: "left" }}>
                  <p style={{ fontSize: "13px", fontWeight: "700", color: C.textTitle, margin: 0 }}>{user?.username || "Admin"}</p>
                  <p style={{ fontSize: "10px", color: C.textSub, fontWeight: "600", margin: 0, letterSpacing: "0.04em" }}>ADMINISTRATEUR</p>
                </div>
              </button>

              <AnimatePresence>
                {userMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.94 }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    style={{ position: "absolute", top: "54px", right: 0, background: "rgba(8,20,14,0.97)", backdropFilter: "blur(24px)", border: "1px solid rgba(16,185,100,0.15)", borderRadius: "16px", padding: "8px", minWidth: "200px", zIndex: 200, boxShadow: "0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04)" }}
                  >
                    <div style={{ padding: "10px 14px 12px", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: "6px" }}>
                      {/* ✅ Avatar في الـ dropdown أيضاً */}
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                        {user?.profilePictureUrl ? (
                          <img
                            src={user.profilePictureUrl}
                            alt="avatar"
                            style={{
                              width: "38px",
                              height: "38px",
                              borderRadius: "50%",
                              objectFit: "cover",
                              border: "2px solid #10b981",
                            }}
                            onError={(e) => { e.target.style.display = "none"; }}
                          />
                        ) : (
                          <div style={{ width: "38px", height: "38px", borderRadius: "50%", background: "linear-gradient(135deg, #065f46, #10b981)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", fontWeight: "800", color: "#fff" }}>
                            {user?.username?.charAt(0).toUpperCase() || "A"}
                          </div>
                        )}
                        <div>
                          <p style={{ fontSize: "14px", fontWeight: "700", color: "#fff", margin: 0 }}>{user?.username || "Admin"}</p>
                          <p style={{ fontSize: "11px", color: "#34d399", fontWeight: "600", margin: "3px 0 0", letterSpacing: "0.05em" }}>ADMINISTRATEUR</p>
                        </div>
                      </div>
                    </div>
                    <MenuLink to="/admin/profile" icon={MdPerson} label="Profil" onClick={() => setUserMenu(false)} />
                    <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", margin: "6px 0" }} />
                    <button onClick={handleLogout}
                      style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", borderRadius: "10px", color: "#f87171", background: "none", border: "none", cursor: "pointer", fontSize: "13px", width: "100%", fontFamily: "inherit", fontWeight: "600", transition: "background 0.15s" }}
                      onMouseEnter={e => { e.currentTarget.style.background = "rgba(248,113,113,0.10)"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
                    >
                      <MdLogout style={{ fontSize: "18px" }} /> Déconnexion
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main style={{ flex: 1, padding: "24px", background: C.appBg }}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}

/* ─── Helper: dark dropdown link ─────────────────────────── */
function MenuLink({ to, icon: Icon, label, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", borderRadius: "10px", color: "rgba(255,255,255,0.7)", textDecoration: "none", fontSize: "13px", fontWeight: "600", transition: "all 0.15s" }}
      onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "#fff"; }}
      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.7)"; }}
    >
      <Icon style={{ fontSize: "18px" }} /> {label}
    </Link>
  );
}