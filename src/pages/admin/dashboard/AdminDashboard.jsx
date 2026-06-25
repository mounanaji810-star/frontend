import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  MdPeople, MdAssignment, MdComputer,
  MdCheckCircle, MdWarning, MdBuild,
  MdAccessTime, MdArrowForward, MdRefresh,
  MdTrendingUp, MdTrendingDown, MdStar,
  MdNotifications, MdClose, MdPerson,
  MdAdminPanelSettings, MdSupportAgent,
  MdSettings, MdVisibility,
} from "react-icons/md";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import { adminAPI } from "../../../services/api";

const BASE_URL = "http://localhost:8081";

const COLORS = {
  primary:   "#1A7A4A",
  secondary: "#2EB872",
  accent:    "#D4A843",
  success:   "#16A34A",
  warning:   "#D97706",
  error:     "#DC2626",
  muted:     "#6B9E85",
};

const PRIORITY_COLORS = {
  CRITIQUE: "#DC2626",
  HAUTE:    "#D97706",
  MOYENNE:  "#D4A843",
  NORMAL:  "#033014",
  FAIBLE:   "#16A34A",
};

const STATUS_CONFIG = {
  EN_ATTENTE: { label: "En attente", color: "#D97706",  bg: "rgba(217,119,6,0.1)"   },
  EN_COURS:   { label: "En cours",   color: "#1A7A4A",  bg: "rgba(26,122,74,0.1)"   },
  RESOLUE:    { label: "Résolue",    color: "#16A34A",  bg: "rgba(22,163,74,0.1)"   },
  FERMEE:     { label: "Fermée",     color: "#6B9E85",  bg: "rgba(107,158,133,0.1)" },
  };

const CATEGORY_PALETTE = [
  { from: "#1A7A4A", to: "#2EB872" },
  { from: "#D4A843", to: "#F5C842" },
  { from: "#DC2626", to: "#F87171" },
  { from: "#2563EB", to: "#60A5FA" },
  { from: "#7C3AED", to: "#A78BFA" },
  { from: "#0891B2", to: "#67E8F9" },
  { from: "#D97706", to: "#FCD34D" },
  { from: "#059669", to: "#6EE7B7" },
];

const T = {
  bg:          "#FFFFFF",
  surface:     "#FFFFFF",
  surfaceAlt:  "#F0F5F1",
  border:      "rgba(26,122,74,0.12)",
  borderHover: "rgba(26,122,74,0.28)",
  textPrimary:    "#1C2E22",
  textSecondary:  "#4A7060",
  textMuted:      "#8AADA0",
  shadowSm: "0 1px 4px rgba(26,122,74,0.08), 0 0 0 1px rgba(26,122,74,0.06)",
  shadowMd: "0 4px 16px rgba(26,122,74,0.1), 0 1px 4px rgba(0,0,0,0.04)",
  shadowLg: "0 8px 32px rgba(26,122,74,0.14), 0 2px 8px rgba(0,0,0,0.06)",
};

// ── UserAvatar — يدعم صورة البروفايل ─────────────────
function UserAvatar({ username, profilePictureUrl, size = 28, gradient }) {
  const [imgError, setImgError] = useState(false);

  const defaultGradient = gradient || `linear-gradient(135deg, ${COLORS.secondary}, ${COLORS.primary})`;

  if (profilePictureUrl && !imgError) {
    const fullUrl = profilePictureUrl.startsWith("http")
      ? profilePictureUrl
      : `${BASE_URL}${profilePictureUrl}`;
    return (
      <img
        src={fullUrl}
        alt={username}
        onError={() => setImgError(true)}
        style={{
          width: `${size}px`, height: `${size}px`,
          borderRadius: "50%", objectFit: "cover",
          flexShrink: 0,
          border: "1.5px solid rgba(26,122,74,0.2)",
        }}
      />
    );
  }

  return (
    <div style={{
      width: `${size}px`, height: `${size}px`, borderRadius: "50%",
      background: defaultGradient,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: `${size * 0.43}px`, fontWeight: "700", color: "#fff",
      flexShrink: 0,
    }}>
      {username?.charAt(0).toUpperCase() || "?"}
    </div>
  );
}

function formatDate(raw) {
  if (!raw) return "—";
  return new Date(raw).toLocaleDateString("fr-FR", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function timeAgo(dateStr) {
  if (!dateStr) return "—";
  const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
  if (diff < 60)      return "À l'instant";
  if (diff < 3600)    return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400)   return `Il y a ${Math.floor(diff / 3600)}h`;
  if (diff < 2592000) return `Il y a ${Math.floor(diff / 86400)} j`;
  return new Date(dateStr).toLocaleDateString("fr-FR");
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#FFFFFF", border: `1px solid ${T.border}`,
      borderRadius: "10px", padding: "10px 14px",
      fontSize: "13px", color: T.textPrimary, boxShadow: T.shadowLg,
    }}>
      <p style={{ color: COLORS.accent, fontWeight: "700", marginBottom: "6px", fontSize: "12px" }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || COLORS.primary, margin: "2px 0", fontSize: "12px" }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, color, trend, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45, ease: "easeOut" }}
      whileHover={{ y: -3, boxShadow: T.shadowLg }}
      style={{
        background: T.surface, border: `1px solid ${T.border}`,
        borderRadius: "18px", padding: "22px 24px",
        position: "relative", overflow: "hidden",
        cursor: "default", boxShadow: T.shadowSm,
        transition: "box-shadow 0.25s",
      }}
    >
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: "3px",
        background: `linear-gradient(90deg, transparent, ${color}60, transparent)`,
      }} />
      <div style={{
        position: "absolute", top: "-20px", right: "-20px",
        width: "90px", height: "90px", borderRadius: "50%",
        background: `radial-gradient(circle, ${color}14 0%, transparent 70%)`,
        pointerEvents: "none",
      }} />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <p style={{
            fontSize: "10px", color: T.textMuted, fontWeight: "700",
            marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.8px",
          }}>{label}</p>
          <p style={{ fontSize: "34px", fontWeight: "800", color: T.textPrimary, lineHeight: "1", marginBottom: "8px" }}>
            {value ?? "—"}
          </p>
          {sub && <p style={{ fontSize: "12px", color: T.textSecondary, fontWeight: "500" }}>{sub}</p>}
          {trend !== undefined && (
            <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "8px" }}>
              {trend >= 0
                ? <MdTrendingUp style={{ color: COLORS.success, fontSize: "14px" }} />
                : <MdTrendingDown style={{ color: COLORS.error, fontSize: "14px" }} />}
              <span style={{ fontSize: "11px", fontWeight: "700", color: trend >= 0 ? COLORS.success : COLORS.error }}>
                {trend >= 0 ? "+" : ""}{trend}% cette semaine
              </span>
            </div>
          )}
        </div>
        <div style={{
          width: "50px", height: "50px", borderRadius: "14px",
          background: `${color}12`, border: `1px solid ${color}25`,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <Icon style={{ fontSize: "26px", color }} />
        </div>
      </div>
    </motion.div>
  );
}

function AdminCategoryCard({ reclamations }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const raw = reclamations.reduce((acc, r) => {
    const key = r.categorieNom || "Non défini";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const total = reclamations.length || 1;
  const items = Object.entries(raw)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], i) => ({
      name, value,
      percent: Math.round((value / total) * 100),
      palette: CATEGORY_PALETTE[i % CATEGORY_PALETTE.length],
    }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.32 }}
      style={{
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: "18px",
        padding: "24px",
        boxShadow: T.shadowSm,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "6px",
            background: `${COLORS.accent}15`, border: `1px solid ${COLORS.accent}30`,
            borderRadius: "20px", padding: "4px 10px", marginBottom: "8px",
          }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: COLORS.accent, boxShadow: `0 0 6px ${COLORS.accent}` }} />
            <span style={{ fontSize: "10px", color: COLORS.accent, fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase" }}>
              Catégories
            </span>
          </div>
          <h3 style={{ fontSize: "15px", fontWeight: "700", color: T.textPrimary, margin: "0 0 2px" }}>
            Category
          </h3>
          <p style={{ fontSize: "12px", color: T.textMuted }}>Distribution par catégorie</p>
        </div>
        <div style={{
          background: `${COLORS.primary}08`, border: `1px solid ${COLORS.primary}20`,
          borderRadius: "12px", padding: "8px 12px", textAlign: "center",
        }}>
          <p style={{ fontSize: "22px", fontWeight: "900", color: COLORS.primary, margin: 0, lineHeight: 1 }}>{reclamations.length}</p>
          <p style={{ fontSize: "9px", color: T.textMuted, margin: "2px 0 0", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: "700" }}>Total</p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {items.length === 0 ? (
          <p style={{ fontSize: "13px", color: T.textMuted, textAlign: "center", padding: "20px 0" }}>Aucune donnée</p>
        ) : items.map((item, i) => {
          const isHov = hoveredIdx === i;
          return (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.07 }}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                position: "relative",
                borderRadius: "14px",
                padding: "12px 14px",
                background: isHov ? `linear-gradient(135deg, ${item.palette.from}08, ${item.palette.to}12)` : T.surfaceAlt,
                border: `1px solid ${isHov ? item.palette.from + "40" : T.border}`,
                cursor: "pointer",
                transition: "all 0.25s ease",
                overflow: "hidden",
              }}
            >
              <div style={{
                position: "absolute", left: 0, top: 0, bottom: 0,
                width: "3px", borderRadius: "14px 0 0 14px",
                background: `linear-gradient(180deg, ${item.palette.from}, ${item.palette.to})`,
                opacity: isHov ? 1 : 0.5,
                transition: "opacity 0.25s",
              }} />
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <div style={{
                  width: "24px", height: "24px", borderRadius: "8px", flexShrink: 0,
                  background: `linear-gradient(135deg, ${item.palette.from}, ${item.palette.to})`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "11px", fontWeight: "800", color: "#fff",
                  boxShadow: isHov ? `0 4px 12px ${item.palette.from}60` : "none",
                  transition: "box-shadow 0.25s",
                }}>
                  {i + 1}
                </div>
                <span style={{
                  flex: 1, fontSize: "13px", fontWeight: "700",
                  color: isHov ? T.textPrimary : T.textSecondary,
                  transition: "color 0.2s",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>
                  {item.name}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                  <span style={{
                    fontSize: "11px", fontWeight: "800",
                    color: item.palette.from,
                    background: `${item.palette.from}12`,
                    padding: "2px 8px", borderRadius: "20px",
                    border: `1px solid ${item.palette.from}25`,
                  }}>
                    {item.percent}%
                  </span>
                  <span style={{ fontSize: "16px", fontWeight: "900", color: T.textPrimary, minWidth: "24px", textAlign: "right" }}>
                    {item.value}
                  </span>
                </div>
              </div>
              <div style={{
                height: "6px", borderRadius: "3px",
                background: "rgba(0,0,0,0.06)", overflow: "hidden", marginLeft: "34px",
              }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.percent}%` }}
                  transition={{ delay: 0.5 + i * 0.07, duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
                  style={{
                    height: "100%", borderRadius: "3px",
                    background: `linear-gradient(90deg, ${item.palette.from}, ${item.palette.to})`,
                    boxShadow: isHov ? `0 0 10px ${item.palette.from}80` : "none",
                    transition: "box-shadow 0.25s",
                    position: "relative", overflow: "hidden",
                  }}
                >
                  {isHov && (
                    <motion.div
                      initial={{ x: "-100%" }}
                      animate={{ x: "200%" }}
                      transition={{ duration: 0.8, ease: "easeInOut" }}
                      style={{
                        position: "absolute", inset: 0,
                        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)",
                      }}
                    />
                  )}
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {items.length > 0 && (
        <div style={{
          marginTop: "14px", padding: "10px 14px", borderRadius: "10px",
          background: `${COLORS.primary}05`, border: `1px solid ${COLORS.primary}12`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <span style={{ fontSize: "11px", color: T.textMuted, fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            {items.length} catégorie{items.length > 1 ? "s" : ""}
          </span>
          <div style={{ display: "flex", gap: "3px" }}>
            {items.slice(0, 5).map((item, i) => (
              <div key={i} style={{
                width: "18px", height: "4px", borderRadius: "2px",
                background: `linear-gradient(90deg, ${item.palette.from}, ${item.palette.to})`,
              }} />
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function NotificationsPanel({ notifications, onDismiss }) {
  if (!notifications?.length) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.55 }}
      style={{
        background: T.surface, border: `1px solid rgba(212,168,67,0.25)`,
        borderRadius: "18px", overflow: "hidden", boxShadow: T.shadowSm,
      }}
    >
      <div style={{
        display: "flex", alignItems: "center", gap: "10px",
        padding: "18px 24px", borderBottom: `1px solid ${T.border}`,
        background: "rgba(212,168,67,0.04)",
      }}>
        <MdNotifications style={{ color: COLORS.accent, fontSize: "20px" }} />
        <h2 style={{ fontSize: "15px", fontWeight: "700", color: T.textPrimary, flex: 1 }}>
          Notifications récentes
        </h2>
        <span style={{
          background: COLORS.accent, color: "#FFF",
          fontSize: "11px", fontWeight: "800", padding: "2px 8px", borderRadius: "20px",
        }}>
          {notifications.length}
        </span>
      </div>
      <div>
        {notifications.slice(0, 5).map((n, i) => (
          <motion.div
            key={n.id ?? i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 + i * 0.05 }}
            style={{
              display: "flex", alignItems: "center", gap: "14px",
              padding: "14px 24px",
              borderBottom: i < Math.min(notifications.length, 5) - 1 ? `1px solid ${T.border}` : "none",
              background: !n.read ? "rgba(212,168,67,0.05)" : "transparent",
            }}
          >
            <div style={{
              width: "8px", height: "8px", borderRadius: "50%",
              background: n.read ? T.textMuted : COLORS.accent, flexShrink: 0,
              boxShadow: !n.read ? `0 0 6px ${COLORS.accent}80` : "none",
            }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: "13px", color: T.textPrimary, marginBottom: "4px" }}>
                {n.message || "—"}
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {n.reclamationId && (
                  <Link to={`/admin/reclamations/${n.reclamationId}`}
                    style={{ fontSize: "11px", color: COLORS.accent, textDecoration: "none", fontWeight: "600" }}>
                    Ticket #{n.reclamationId}
                  </Link>
                )}
                <span style={{ fontSize: "11px", color: T.textMuted }}>{timeAgo(n.createdAt)}</span>
              </div>
            </div>
            {onDismiss && (
              <button onClick={() => onDismiss(n.id)} style={{
                background: "none", border: "none", cursor: "pointer",
                color: T.textMuted, fontSize: "16px", padding: "4px", borderRadius: "6px",
              }}>
                <MdClose />
              </button>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function TopTechniciens({ techniciens }) {
  if (!techniciens?.length) return null;
  const max = Math.max(...techniciens.map(t => t.resolues || 0), 1);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      style={{
        background: T.surface, border: `1px solid ${T.border}`,
        borderRadius: "18px", padding: "24px", boxShadow: T.shadowSm,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <h3 style={{ fontSize: "15px", fontWeight: "700", color: T.textPrimary, marginBottom: "2px" }}>Top Techniciens</h3>
          <p style={{ fontSize: "12px", color: T.textMuted }}>Performance par résolutions</p>
        </div>
        <MdStar style={{ color: COLORS.accent, fontSize: "22px" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {techniciens.slice(0, 5).map((tech, i) => (
          <motion.div key={tech.id ?? i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.55 + i * 0.06 }}
            style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "26px", height: "26px", borderRadius: "8px",
              background: i === 0 ? "rgba(212,168,67,0.15)" : i === 1 ? "rgba(148,163,184,0.15)" : "rgba(26,122,74,0.1)",
              border: `1px solid ${i === 0 ? COLORS.accent : i === 1 ? "#94A3B8" : COLORS.primary}30`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "11px", fontWeight: "800",
              color: i === 0 ? COLORS.accent : i === 1 ? "#94A3B8" : COLORS.primary, flexShrink: 0,
            }}>{i + 1}</div>

            {/* ✅ صورة البروفايل للتقنيين */}
            <UserAvatar
              username={tech.username || tech.nom || `T${i + 1}`}
              profilePictureUrl={tech.profilePictureUrl}
              size={34}
            />

            <div style={{ flex: 1 }}>
              <p style={{ fontSize: "13px", fontWeight: "600", color: T.textPrimary, marginBottom: "5px" }}>
                {tech.username || tech.nom || `Technicien ${i + 1}`}
              </p>
              <div style={{ height: "5px", borderRadius: "3px", background: "rgba(26,122,74,0.1)", overflow: "hidden" }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${((tech.resolues || 0) / max) * 100}%` }}
                  transition={{ delay: 0.7 + i * 0.06, duration: 0.8, ease: "easeOut" }}
                  style={{
                    height: "100%", borderRadius: "3px",
                    background: i === 0
                      ? `linear-gradient(90deg, ${COLORS.accent}, #F5C842)`
                      : `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
                  }}
                />
              </div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <p style={{ fontSize: "16px", fontWeight: "800", color: i === 0 ? COLORS.accent : COLORS.primary }}>{tech.resolues || 0}</p>
              <p style={{ fontSize: "10px", color: T.textMuted }}>résolus</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ── RecentReclamations — with profile pictures ────────────────────────────────
function RecentReclamations({ reclamations, loading }) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      style={{
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: "18px",
        overflow: "hidden",
        boxShadow: T.shadowSm,
      }}
    >
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 24px", borderBottom: `1px solid ${T.border}`,
        background: T.surfaceAlt,
      }}>
        <div>
          <h2 style={{ fontSize: "15px", fontWeight: "700", color: T.textPrimary, marginBottom: "2px" }}>
            Réclamations récentes
          </h2>
          <p style={{ fontSize: "12px", color: T.textMuted }}>Les 5 derniers tickets</p>
        </div>
        <Link
          to="/admin/reclamations"
          style={{
            display: "flex", alignItems: "center", gap: "5px",
            color: COLORS.primary, textDecoration: "none",
            fontSize: "13px", fontWeight: "600",
            padding: "7px 14px", borderRadius: "9px",
            border: `1px solid ${COLORS.primary}30`,
            background: `${COLORS.primary}08`,
          }}
        >
          Voir tout <MdArrowForward style={{ fontSize: "15px" }} />
        </Link>
      </div>

      {/* Column Headers */}
      {!loading && reclamations?.length > 0 && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "2.5fr 1fr 1fr 1.5fr 1.5fr 1.3fr",
          padding: "12px 24px",
          background: T.surfaceAlt,
          borderBottom: `1px solid ${T.border}`,
        }}>
          {["Titre", "Statut", "Priorité", "Agent", "Technicien", "Actions"].map((col) => (
            <span key={col} style={{
              fontSize: "11px", fontWeight: "700", color: T.textMuted,
              textTransform: "uppercase", letterSpacing: "0.8px",
            }}>
              {col}
            </span>
          ))}
        </div>
      )}

      {/* Body */}
      {loading ? (
        <div style={{
          display: "flex", justifyContent: "center", alignItems: "center",
          padding: "48px", color: T.textMuted, gap: "12px",
        }}>
          <div style={{
            width: "22px", height: "22px",
            border: `2px solid ${COLORS.primary}30`, borderTopColor: COLORS.primary,
            borderRadius: "50%", animation: "spin 0.8s linear infinite",
          }} />
          Chargement...
        </div>
      ) : !reclamations?.length ? (
        <div style={{ padding: "60px", textAlign: "center", color: T.textMuted }}>
          <p style={{ fontSize: "32px", marginBottom: "10px" }}>📋</p>
          <p style={{ fontSize: "14px" }}>Aucune réclamation</p>
        </div>
      ) : (
        reclamations.slice(0, 5).map((rec, index) => {
          const sc             = STATUS_CONFIG[rec.status] ?? STATUS_CONFIG.EN_ATTENTE;
          const prioColor      = PRIORITY_COLORS[rec.priorite] ?? "#94A3B8";
          const agentDisplay   = rec.agentUsername || "Utilisateur supprimé";
          const agentIsDeleted = !rec.agentUsername;

          return (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.04 }}
              style={{
                display: "grid",
                gridTemplateColumns: "2.5fr 1fr 1fr 1.5fr 1.5fr 1.3fr",
                padding: "14px 24px",
                borderBottom: index < Math.min(reclamations.length, 5) - 1
                  ? `1px solid ${T.border}` : "none",
                alignItems: "center",
                transition: "background 0.2s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = T.surfaceAlt}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              {/* Titre + meta */}
              <div>
                <p style={{
                  fontSize: "14px", fontWeight: "600", color: T.textPrimary,
                  marginBottom: "2px",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  maxWidth: "220px",
                }}>
                  {rec.titre || "—"}
                </p>
                <p style={{
                  fontSize: "11px", color: T.textSecondary, marginBottom: "2px",
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  maxWidth: "220px",
                }}>
                  {rec.type}
                  {rec.createdAt && (
                    <>
                      {" · "}
                      <span>créé le </span>
                      {new Date(rec.createdAt).toLocaleString("fr-FR", {
                        day: "2-digit", month: "2-digit", year: "numeric",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </>
                  )}
                </p>
                {rec.slaBreached && (
                  <p style={{ fontSize: "11px", color: COLORS.error, fontWeight: "600", margin: 0 }}>
                    🔴 SLA dépassé
                  </p>
                )}
              </div>

              {/* Statut */}
              <span style={{
                display: "inline-flex", alignItems: "center", gap: "5px",
                padding: "4px 10px", borderRadius: "20px",
                background: sc.bg, color: sc.color,
                fontSize: "12px", fontWeight: "600",
                border: `1px solid ${sc.color}40`,
                width: "fit-content",
              }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: sc.color }} />
                {sc.label}
              </span>

              {/* Priorité */}
              <span style={{
                display: "inline-flex", alignItems: "center",
                padding: "3px 8px", borderRadius: "6px",
                color: prioColor, fontSize: "11px", fontWeight: "700",
                background: `${prioColor}15`,
                border: `1px solid ${prioColor}30`,
                width: "fit-content",
              }}>
                {rec.priorite
                  ? rec.priorite.charAt(0) + rec.priorite.slice(1).toLowerCase()
                  : "—"}
              </span>

              {/* Agent ✅ مع صورة البروفايل */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {agentIsDeleted ? (
                  <div style={{
                    width: "28px", height: "28px", borderRadius: "50%",
                    background: "rgba(220,38,38,0.12)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "12px", fontWeight: "700", color: COLORS.error,
                    flexShrink: 0,
                  }}>!</div>
                ) : (
                  <UserAvatar
                    username={agentDisplay}
                    profilePictureUrl={rec.agentProfilePictureUrl}
                    size={28}
                    gradient={`linear-gradient(135deg, ${COLORS.secondary}, ${COLORS.primary})`}
                  />
                )}
                <span style={{
                  fontSize: "13px",
                  color: agentIsDeleted ? COLORS.error : T.textSecondary,
                  fontStyle: agentIsDeleted ? "italic" : "normal",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>
                  {agentDisplay}
                </span>
              </div>

              {/* Technicien ✅ مع صورة البروفايل */}
              <div>
                {rec.technicienUsername ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <UserAvatar
                      username={rec.technicienUsername}
                      profilePictureUrl={rec.technicienProfilePictureUrl}
                      size={28}
                      gradient={`linear-gradient(135deg, ${COLORS.secondary}, ${COLORS.primary})`}
                    />
                    <span style={{ fontSize: "13px", color: T.textSecondary }}>
                      {rec.technicienUsername}
                    </span>
                  </div>
                ) : (
                  <span style={{ fontSize: "12px", color: COLORS.warning, fontWeight: "500" }}>
                    Non assigné
                  </span>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  onClick={() => navigate(`/admin/reclamations/${rec.id}`)}
                  title="Voir détails"
                  style={{
                    background: `${COLORS.primary}0D`,
                    border: `1px solid ${COLORS.primary}30`,
                    borderRadius: "8px", padding: "7px",
                    cursor: "pointer", color: COLORS.primary,
                    display: "flex", alignItems: "center",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = `${COLORS.primary}20`;
                    e.currentTarget.style.borderColor = `${COLORS.primary}50`;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = `${COLORS.primary}0D`;
                    e.currentTarget.style.borderColor = `${COLORS.primary}30`;
                  }}
                >
                  <MdVisibility style={{ fontSize: "16px" }} />
                </button>
              </div>
            </motion.div>
          );
        })
      )}
    </motion.div>
  );
}

function ResolutionRate({ data }) {
  const total    = data?.totalReclamations || 0;
  const resolved = data?.reclamationsResolues || 0;
  const rate     = total > 0 ? Math.round((resolved / total) * 100) : 0;
  const circumference = 2 * Math.PI * 38;
  const offset = circumference - (rate / 100) * circumference;
  const rateColor = rate >= 70 ? COLORS.success : rate >= 40 ? COLORS.warning : COLORS.error;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.45 }}
      style={{
        background: T.surface, border: `1px solid ${T.border}`,
        borderRadius: "18px", padding: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "16px",
        boxShadow: T.shadowSm,
      }}
    >
      <h3 style={{ fontSize: "14px", fontWeight: "700", color: T.textPrimary, textAlign: "center" }}>Taux de Résolution</h3>
      <div style={{ position: "relative", width: "100px", height: "100px" }}>
        <svg width="100" height="100" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="50" cy="50" r="38" fill="none" stroke={`${rateColor}18`} strokeWidth="8" />
          <motion.circle cx="50" cy="50" r="38" fill="none" stroke={rateColor} strokeWidth="8"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ delay: 0.6, duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: "22px", fontWeight: "800", color: rateColor }}>{rate}%</span>
        </div>
      </div>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "8px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "12px", color: T.textMuted }}>Résolues</span>
          <span style={{ fontSize: "14px", fontWeight: "700", color: COLORS.success }}>{resolved}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "12px", color: T.textMuted }}>Total tickets</span>
          <span style={{ fontSize: "14px", fontWeight: "700", color: T.textPrimary }}>{total}</span>
        </div>
      </div>
    </motion.div>
  );
}

function ChartCard({ title, subtitle, delay, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      style={{
        background: T.surface, border: `1px solid ${T.border}`,
        borderRadius: "18px", padding: "24px", boxShadow: T.shadowSm,
      }}
    >
      <h3 style={{ fontSize: "14px", fontWeight: "700", color: T.textPrimary, marginBottom: "2px" }}>{title}</h3>
      {subtitle && <p style={{ fontSize: "12px", color: T.textMuted, marginBottom: "16px" }}>{subtitle}</p>}
      {children}
    </motion.div>
  );
}

export default function AdminDashboard() {
  const [data,          setData]          = useState(null);
  const [recentRecs,    setRecentRecs]    = useState([]);
  const [topTechs,      setTopTechs]      = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [trendData,     setTrendData]     = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [recsLoading,   setRecsLoading]   = useState(true);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getDashboard();
      setData(res.data);
      if (res.data?.evolutionSeptJours)  setTrendData(res.data.evolutionSeptJours);
      else setTrendData([]);
      if (res.data?.topTechniciens)      setTopTechs(res.data.topTechniciens);
      if (res.data?.recentNotifications) setNotifications(res.data.recentNotifications);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRecentRecs = useCallback(async () => {
    setRecsLoading(true);
    try {
      const res = await adminAPI.getReclamations({ limit: 5, sort: "createdAt,desc" });
      const arr = res?.data;
      if (Array.isArray(arr))               setRecentRecs(arr.slice(0, 5));
      else if (Array.isArray(arr?.content)) setRecentRecs(arr.content.slice(0, 5));
    } catch {
      setRecentRecs([]);
    } finally {
      setRecsLoading(false);
    }
  }, []);

  useEffect(() => { fetchDashboard(); fetchRecentRecs(); }, [fetchDashboard, fetchRecentRecs]);

  const handleDismissNotif = (id) => setNotifications(prev => prev.filter(n => n.id !== id));

  const statusData = [
    { name: "En attente", value: data?.reclamationsEnAttente  || 0, color: COLORS.warning },
    { name: "En cours",   value: data?.reclamationsEnCours    || 0, color: COLORS.primary },
    { name: "Résolues",   value: data?.reclamationsResolues   || 0, color: COLORS.success },
    { name: "Fermées",    value: data?.reclamationsFermees    || 0, color: COLORS.muted   },
 
  ];

  const priorityData = data?.reclamationsParPriorite
    ? Object.entries(data.reclamationsParPriorite).map(([key, val]) => ({
        name: key.charAt(0) + key.slice(1).toLowerCase(),
        value: val, color: PRIORITY_COLORS[key] ?? "#94A3B8",
      }))
    : [];

  const typeData = data?.reclamationsParType
    ? Object.entries(data.reclamationsParType).map(([key, val]) => ({ name: key, tickets: val }))
    : [];

  const materielData = [
    { name: "Disponible",   value: data?.materielsDisponibles   || 0 },
    { name: "En service",   value: data?.materielsEnService     || 0 },
    { name: "Maintenance",  value: data?.materielsEnMaintenance || 0 },
    { name: "Hors service", value: data?.materielsHorsService   || 0 },
  ];

  const PIE_COLORS     = [COLORS.primary, COLORS.secondary, COLORS.accent, COLORS.muted];
  const legendFormatter = (v) => <span style={{ color: T.textSecondary, fontSize: "12px" }}>{v}</span>;

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "400px", flexDirection: "column", gap: "16px" }}>
        <div style={{ width: "40px", height: "40px", border: `3px solid ${COLORS.primary}20`, borderTopColor: COLORS.primary, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <p style={{ color: T.textMuted, fontSize: "14px" }}>Chargement du tableau de bord...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", background: T.bg, minHeight: "100vh", padding: "4px" }}>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <p style={{ fontSize: "14px", color: T.textSecondary }}>Vue d'ensemble du système de gestion IT</p>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button onClick={() => { fetchDashboard(); fetchRecentRecs(); }} style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: T.surface, border: `1px solid ${T.border}`,
            borderRadius: "10px", padding: "10px 16px",
            color: COLORS.accent, cursor: "pointer", fontSize: "13px", fontWeight: "600", boxShadow: T.shadowSm,
          }}>
            <MdRefresh style={{ fontSize: "16px" }} /> Actualiser
          </button>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
        <StatCard icon={MdPeople}     label="Total Utilisateurs"  value={data?.totalUsers}              sub={`${data?.totalAgents || 0} Agents · ${data?.totalTechniciens || 0} Techniciens`} color={COLORS.secondary} delay={0}    />
        <StatCard icon={MdAssignment} label="Total Réclamations"  value={data?.totalReclamations}       sub={`${data?.reclamationsEnAttente || 0} en attente`}  color={COLORS.accent}   delay={0.08} />
        <StatCard icon={MdCheckCircle} label="Résolues"           value={data?.reclamationsResolues}    sub="Tickets résolus"     color={COLORS.success}  delay={0.16} />
        <StatCard icon={MdWarning}    label="SLA Dépassé"         value={data?.reclamationsSLABreached} sub="Nécessite attention"  color={COLORS.error}    delay={0.24} />
        <StatCard icon={MdComputer}   label="Matériels"           value={data?.totalMateriels}          sub={`${data?.materielsDisponibles || 0} disponibles`}  color={COLORS.primary}  delay={0.32} />
        <StatCard icon={MdBuild}      label="Interventions"       value={data?.totalInterventions}      sub={`${data?.interventionsTerminees || 0} terminées`}   color={COLORS.muted}    delay={0.4}  />
      </div>

      {/* Trend Chart */}
      {trendData.length > 0 && (
        <ChartCard title="Évolution des réclamations — 7 derniers jours" subtitle="Tendance globale des tickets créés vs résolus" delay={0.35}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradCreees" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={COLORS.accent}  stopOpacity={0.18} />
                  <stop offset="95%" stopColor={COLORS.accent}  stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="gradResolues" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={COLORS.success} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={COLORS.success} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={`${COLORS.primary}15`} vertical={false} />
              <XAxis dataKey="date" tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="creees"   name="Créées"   stroke={COLORS.accent}  strokeWidth={2.5} fill="url(#gradCreees)"   dot={{ fill: COLORS.accent,  r: 3 }} activeDot={{ r: 5 }} />
              <Area type="monotone" dataKey="resolues" name="Résolues" stroke={COLORS.success} strokeWidth={2.5} fill="url(#gradResolues)" dot={{ fill: COLORS.success, r: 3 }} activeDot={{ r: 5 }} />
              <Legend formatter={legendFormatter} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* Statut + Category */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <ChartCard title="Statut des Réclamations" subtitle="Répartition par statut" delay={0.3}>
          <div style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: "24px", flexWrap: "wrap", marginTop: "8px" }}>
            <div style={{ position: "relative", width: "180px", height: "180px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, margin: "0 auto" }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <defs>
                    <linearGradient id="gradEnAttente"  x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#FBBD23" /><stop offset="100%" stopColor="#D97706" /></linearGradient>
                    <linearGradient id="gradEnCours"    x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#2EB872" /><stop offset="100%" stopColor="#1A7A4A" /></linearGradient>
                    <linearGradient id="gradResolues2"  x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#4ADE80" /><stop offset="100%" stopColor="#16A34A" /></linearGradient>
                    <linearGradient id="gradFermees"    x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#A3BCA9" /><stop offset="100%" stopColor="#6B9E85" /></linearGradient>
                    <linearGradient id="gradReouvertes" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#F87171" /><stop offset="100%" stopColor="#DC2626" /></linearGradient>
                  </defs>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={65} outerRadius={82} paddingAngle={4} dataKey="value">
                    {statusData.map((entry, i) => {
                      const gradMap = {
                        "En attente": "url(#gradEnAttente)", "En cours": "url(#gradEnCours)",
                        "Résolues": "url(#gradResolues2)", "Fermées": "url(#gradFermees)", 
                      };
                      return <Cell key={i} fill={gradMap[entry.name] || entry.color} stroke="none" />;
                    })}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none", textAlign: "center" }}>
                <span style={{ fontSize: "24px", fontWeight: "800", color: T.textPrimary, letterSpacing: "-0.5px", lineHeight: "1" }}>
                  {statusData.reduce((sum, item) => sum + (item.value || 0), 0)}
                </span>
                <span style={{ fontSize: "9px", fontWeight: "700", color: T.textMuted, textTransform: "uppercase", letterSpacing: "1px", marginTop: "4px" }}>Tickets</span>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: "200px", display: "flex", flexDirection: "column", gap: "8px" }}>
              {statusData.map((entry, index) => {
                const total = statusData.reduce((sum, item) => sum + (item.value || 0), 0);
                const pct   = total > 0 ? Math.round((entry.value / total) * 100) : 0;
                return (
                  <div key={index} style={{
                    display: "flex", flexDirection: "column", gap: "4px",
                    padding: "6px 10px", borderRadius: "10px",
                    background: "rgba(255,255,255,0.4)", border: `1px solid ${T.border}`, transition: "all 0.2s",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(26,122,74,0.04)"; e.currentTarget.style.transform = "translateX(4px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.4)"; e.currentTarget.style.transform = "translateX(0)"; }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: entry.color, boxShadow: `0 0 6px ${entry.color}AA` }} />
                        <span style={{ fontSize: "12px", fontWeight: "600", color: T.textPrimary }}>{entry.name}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
                        <span style={{ fontSize: "12px", fontWeight: "700", color: T.textPrimary }}>{entry.value}</span>
                        <span style={{ fontSize: "10px", color: T.textMuted }}>({pct}%)</span>
                      </div>
                    </div>
                    <div style={{ width: "100%", height: "3px", background: "rgba(0,0,0,0.03)", borderRadius: "10px", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: entry.color, borderRadius: "10px" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ChartCard>

        <AdminCategoryCard reclamations={recentRecs} />
      </div>

      {/* Charts Row 2 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <ChartCard title="Réclamations par Priorité" subtitle="Distribution par niveau de priorité" delay={0.4}>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={priorityData} layout="vertical" barSize={18} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F015" horizontal={false} />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 11 }} />
              <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={90} tick={{ fill: "#64748B", fontSize: 12, fontWeight: 500 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[0, 12, 12, 0]}>
                {priorityData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} style={{ filter: "drop-shadow(0px 4px 10px rgba(0,0,0,0.10))" }} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="État des Matériels" subtitle="Statut du parc informatique" delay={0.5}>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={materielData} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={4} dataKey="value" stroke="none">
                {materielData.map((entry, index) => (
                  <Cell key={index} fill={PIE_COLORS[index]} style={{ filter: "drop-shadow(0px 4px 10px rgba(0,0,0,0.15))" }} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="bottom" align="center" iconType="circle" iconSize={10} wrapperStyle={{ paddingTop: "20px", fontSize: "13px", fontWeight: 500 }} formatter={legendFormatter} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* SLA + Taux + Équipe */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
        <ChartCard title="SLA Status" delay={0.55}>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {[
              { label: "Respecté", value: data?.reclamationsSLARespected || 0, color: COLORS.success, track: `${COLORS.success}12` },
              { label: "Dépassé",  value: data?.reclamationsSLABreached  || 0, color: COLORS.error,   track: `${COLORS.error}12`   },
            ].map(item => (
              <div key={item.label}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{ fontSize: "13px", color: T.textSecondary }}>{item.label}</span>
                  <span style={{ fontSize: "20px", fontWeight: "800", color: item.color }}>{item.value}</span>
                </div>
                <div style={{ height: "8px", borderRadius: "4px", background: item.track, overflow: "hidden" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${data?.totalReclamations ? (item.value / data.totalReclamations) * 100 : 0}%` }}
                    transition={{ delay: 0.7, duration: 1, ease: "easeOut" }}
                    style={{ height: "100%", borderRadius: "4px", background: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        <ResolutionRate data={data} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: "18px", padding: "24px", boxShadow: T.shadowSm }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px" }}>
            <h3 style={{ fontSize: "14px", fontWeight: "700", color: T.textPrimary }}>Équipe</h3>
            <Link to="/admin/utilisateurs" style={{ fontSize: "11px", color: COLORS.primary, textDecoration: "none", display: "flex", alignItems: "center", gap: "3px", fontWeight: "600" }}>
              Gérer <MdArrowForward style={{ fontSize: "12px" }} />
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {[
              { label: "Admins",      value: data?.totalAdmins,      color: COLORS.accent,  icon: MdAdminPanelSettings },
              { label: "Agents",      value: data?.totalAgents,      color: COLORS.primary, icon: MdSupportAgent       },
              { label: "Techniciens", value: data?.totalTechniciens, color: COLORS.success, icon: MdBuild              },
            ].map((item) => (
              <div key={item.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "28px", height: "28px", borderRadius: "8px", background: `${item.color}12`, border: `1px solid ${item.color}25`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <item.icon style={{ fontSize: "14px", color: item.color }} />
                  </div>
                  <span style={{ fontSize: "13px", color: T.textSecondary }}>{item.label}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ width: "70px", height: "5px", borderRadius: "3px", background: `${COLORS.primary}12`, overflow: "hidden" }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${data?.totalUsers ? ((item.value || 0) / data.totalUsers) * 100 : 0}%` }}
                      transition={{ delay: 0.75, duration: 0.9, ease: "easeOut" }}
                      style={{ height: "100%", borderRadius: "3px", background: item.color }}
                    />
                  </div>
                  <span style={{ fontSize: "15px", fontWeight: "700", color: item.color, minWidth: "22px", textAlign: "right" }}>{item.value || 0}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Top Techniciens + Notifications */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <TopTechniciens techniciens={topTechs} />
        <NotificationsPanel notifications={notifications} onDismiss={handleDismissNotif} />
      </div>

      {/* Recent Reclamations */}
      <RecentReclamations reclamations={recentRecs} loading={recsLoading} />

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}