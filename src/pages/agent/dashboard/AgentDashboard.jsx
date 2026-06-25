import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, color } from "framer-motion";
import {
  MdAssignment, MdCheckCircle, MdAccessTime,
  MdWarning, MdAdd, MdArrowForward,
  MdVisibility, MdCancel, MdEdit, MdClose,
} from "react-icons/md";
import {
  Tooltip, ResponsiveContainer,
  CartesianGrid, XAxis, YAxis,
  Area, AreaChart
} from "recharts";
import { agentAPI } from "../../../services/api";
import useAuthStore from "../../../store/authStore";
import { label } from "framer-motion/client";

const STATUS_CONFIG = {
  EN_ATTENTE: { label: "En attente", color: "#F59E0B", bg: "rgba(245,158,11,0.08)"  },
  EN_COURS:   { label: "En cours",   color: "#059669", bg: "rgba(5,150,105,0.08)"   },
  RESOLUE:    { label: "Résolue",    color: "#10B981", bg: "rgba(16,185,129,0.08)"  },
  FERMEE:     { label: "Fermée",     color: "#6B9E84", bg: "rgba(107,158,132,0.08)" },
};

const CATEGORY_COLORS = [
  "#059669", "#0D9488", "#B45309", "#6B9E84",
  "#8B5CF6", "#EC4899", "#3B82F6", "#F59E0B",
];

const PRIORITY_COLORS = {
  CRITIQUE: "#EF4444",
  HAUTE:    "#F59E0B",
  MOYENNE:  "#B45309",
  NORMAL:   "#033014",
  FAIBLE:   "#6B9E84",
};

const PRIORITY_CONFIG = {
  CRITIQUE: { label: "Critique", color: "#ef4444", bg: "rgba(239,68,68,0.1)"   },
  HAUTE:    { label: "Haute",    color: "#f59e0b", bg: "rgba(245,158,11,0.1)"  },
  MOYENNE:  { label: "Moyenne",  color: "#d97706", bg: "rgba(217,119,6,0.1)"   },
  NORMAL:   {label:  "Normal",    color: "#033014",bg: "rgba(6, 41, 21, 0.1)" },
  FAIBLE:   { label: "Faible",   color: "#6b9e85", bg: "rgba(107,158,133,0.1)" },
};

const PRIORITY_META = [
  { key: "CRITIQUE", label: "Critique", icon: "" },
  { key: "HAUTE",    label: "Haute",    icon: "" },
  { key: "MOYENNE",  label: "Moyenne",  icon: "" },
  { key: "NORMAL",   label: "Normal",   icon: "" },
  { key: "FAIBLE",   label: "Faible",   icon: "" },
];

function formatDateTime(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString("fr-FR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function StatusBadge({ status }) {
  const c = STATUS_CONFIG[status] || STATUS_CONFIG.EN_ATTENTE;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "5px",
      padding: "4px 10px", borderRadius: "20px",
      background: c.bg, color: c.color,
      fontSize: "12px", fontWeight: "600",
      border: `1px solid ${c.color}30`,
    }}>
      <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: c.color }} />
      {c.label}
    </span>
  );
}

function CancelModal({ rec, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);
  const handleCancel = async () => {
    setLoading(true);
    try {
      await agentAPI.cancelReclamation(rec.id);
      onConfirm();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(26,60,46,0.35)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        style={{
          background: "#ffffff",
          border: "1px solid rgba(239,68,68,0.2)",
          borderRadius: "20px", padding: "32px",
          width: "100%", maxWidth: "380px", textAlign: "center",
          boxShadow: "0 24px 80px rgba(14,159,110,0.12)",
        }}
      >
        <div style={{
          width: "64px", height: "64px", borderRadius: "50%",
          background: "rgba(239,68,68,0.08)", border: "2px solid rgba(239,68,68,0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 20px", fontSize: "28px",
        }}>❌</div>
        <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#1a3c2e", marginBottom: "8px" }}>
          Annuler la réclamation?
        </h3>
        <p style={{ fontSize: "14px", color: "#6b9e85", marginBottom: "24px" }}>
          <strong style={{ color: "#d97706" }}>{rec?.titre}</strong> sera annulée définitivement.
        </p>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "12px",
            background: "rgba(14,159,110,0.07)", border: "1px solid rgba(14,159,110,0.18)",
            borderRadius: "10px", cursor: "pointer",
            color: "#6b9e85", fontSize: "14px", fontWeight: "600",
          }}>Retour</button>
          <button onClick={handleCancel} disabled={loading} style={{
            flex: 1, padding: "12px",
            background: "linear-gradient(135deg, #dc2626, #ef4444)",
            border: "none", borderRadius: "10px",
            cursor: loading ? "not-allowed" : "pointer",
            color: "white", fontSize: "14px", fontWeight: "700",
          }}>
            {loading ? "..." : "Confirmer"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, sub, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45, ease: "easeOut" }}
      whileHover={{ y: -3, boxShadow: "0 8px 32px rgba(5,150,105,0.14), 0 2px 8px rgba(0,0,0,0.06)" }}
      style={{
        background: "#FFFFFF", border: "1px solid rgba(5,150,105,0.12)",
        borderRadius: "18px", padding: "22px 24px",
        position: "relative", overflow: "hidden", cursor: "default",
        boxShadow: "0 1px 4px rgba(5,150,105,0.08), 0 0 0 1px rgba(5,150,105,0.06)",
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
            fontSize: "10px", color: "#8AADA0", fontWeight: "700",
            marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.8px",
          }}>{label}</p>
          <p style={{ fontSize: "34px", fontWeight: "800", color: "#1C2E22", lineHeight: "1", marginBottom: "8px" }}>
            {value ?? "—"}
          </p>
          {sub && <p style={{ fontSize: "12px", color: "#4A7060", fontWeight: "500" }}>{sub}</p>}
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

function LineTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#fff", border: "1px solid #E2EDE8",
      borderRadius: "10px", padding: "10px 14px",
      boxShadow: "0 4px 16px rgba(5,150,105,0.1)",
    }}>
      <p style={{ fontSize: "13px", fontWeight: "700", color: "#1A2E22", margin: "0 0 4px" }}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ fontSize: "12px", color: p.color, margin: 0 }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
}

function PolarSegment({ cx, cy, r, startAngle, endAngle, color, isHovered, onHover }) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = isHovered ? r + 6 : r;
  const innerR = R * 0.62;
  const gap = 2;
  const polarToXY = (angle, radius) => ({
    x: cx + radius * Math.cos(toRad(angle - 90)),
    y: cy + radius * Math.sin(toRad(angle - 90)),
  });
  const sa = startAngle + gap / 2;
  const ea = endAngle - gap / 2;
  if (ea - sa < 1) return null;
  const outer1 = polarToXY(sa, R);
  const outer2 = polarToXY(ea, R);
  const inner1 = polarToXY(ea, innerR);
  const inner2 = polarToXY(sa, innerR);
  const largeArc = ea - sa > 180 ? 1 : 0;
  const d = [
    `M ${outer1.x} ${outer1.y}`,
    `A ${R} ${R} 0 ${largeArc} 1 ${outer2.x} ${outer2.y}`,
    `L ${inner1.x} ${inner1.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${inner2.x} ${inner2.y}`,
    "Z",
  ].join(" ");
  return (
    <path d={d} fill={color}
      style={{ filter: isHovered ? `drop-shadow(0 0 12px ${color}90)` : "none", cursor: "pointer", transition: "all 0.25s ease" }}
      onMouseEnter={onHover} onMouseLeave={() => onHover(null)}
    />
  );
}

function CategoryCard({ reclamations }) {
  const [hovered, setHovered] = useState(null);
  const categoryData = Object.entries(
    reclamations.reduce((acc, r) => {
      const key = r.categorieNom || "Non défini";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value], index) => ({
    name, value,
    color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    percent: reclamations.length > 0 ? Math.round((value / reclamations.length) * 100) : 0,
  }));
  const total = categoryData.reduce((s, d) => s + d.value, 0);
  let cumAngle = 0;
  const segments = categoryData.map((d) => {
    const start = cumAngle;
    const sweep = total > 0 ? (d.value / total) * 360 : 0;
    cumAngle += sweep;
    return { ...d, startAngle: start, endAngle: cumAngle };
  });
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.1, duration: 0.55, ease: [0.23, 1, 0.32, 1] }}
      style={{
        background: "#FFFFFF", border: "1px solid rgba(5,150,105,0.15)",
        borderRadius: "20px", padding: "20px", position: "relative",
        overflow: "hidden", boxShadow: "0 2px 8px rgba(5,150,105,0.08)",
      }}
    >
      <div style={{ position: "relative", marginBottom: "18px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "6px",
              background: "rgba(5,150,105,0.08)", border: "1px solid rgba(5,150,105,0.2)",
              borderRadius: "20px", padding: "4px 10px", marginBottom: "8px",
            }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#059669" }} />
              <span style={{ fontSize: "10px", color: "#059669", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase" }}>Analytique</span>
            </div>
            <h3 style={{ fontSize: "15px", fontWeight: "800", color: "#1A2E22", margin: "0 0 4px" }}>Category</h3>
            <p style={{ fontSize: "12px", color: "#6B8F7A", margin: 0, fontWeight: "500" }}>Distribution par catégorie</p>
          </div>
          <div style={{
            background: "rgba(5,150,105,0.08)", border: "1px solid rgba(5,150,105,0.15)",
            borderRadius: "12px", padding: "6px 10px", textAlign: "center",
          }}>
            <p style={{ fontSize: "20px", fontWeight: "900", color: "#059669", margin: 0, lineHeight: 1 }}>{total}</p>
            <p style={{ fontSize: "9px", color: "#6B8F7A", margin: "2px 0 0", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: "700" }}>Total</p>
          </div>
        </div>
      </div>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: "20px" }}>
        <div style={{ position: "relative", flexShrink: 0 }}>
          <svg width="140" height="140" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="62" fill="none" stroke="rgba(5,150,105,0.08)" strokeWidth="20" />
            {segments.map((seg, i) => (
              <PolarSegment key={i} cx={80} cy={80} r={62} startAngle={seg.startAngle} endAngle={seg.endAngle}
                color={seg.color} isHovered={hovered === i} onHover={() => setHovered(i)} />
            ))}
            <circle cx="80" cy="80" r="36" fill="#FFFFFF" />
            <text x="80" y="76" textAnchor="middle" fill="#1A2E22" fontSize="22" fontWeight="900">{total}</text>
            <text x="80" y="90" textAnchor="middle" fill="#6B8F7A" fontSize="9" fontWeight="700" letterSpacing="0.5">TOTAL</text>
          </svg>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
          {segments.map((d, i) => (
            <motion.div key={d.name} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.07 }}
              onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "6px 10px", borderRadius: "10px", cursor: "pointer",
                background: hovered === i ? `${d.color}10` : "#F9FAFB",
                border: `1px solid ${hovered === i ? d.color + "40" : "#E2EDE8"}`,
                transition: "all 0.2s",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "24px", height: "5px", borderRadius: "3px", background: d.color }} />
                <span style={{ fontSize: "12px", color: "#1A2E22", fontWeight: "600" }}>{d.name}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ fontSize: "11px", fontWeight: "800", color: d.color, background: `${d.color}12`, padding: "2px 8px", borderRadius: "20px" }}>
                  {d.percent}%
                </span>
                <span style={{ fontSize: "13px", fontWeight: "800", color: "#1A2E22" }}>{d.value}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function PriorityCard({ reclamations }) {
  const [hovered, setHovered] = useState(null);
  const data = PRIORITY_META.map(p => ({
    ...p, value: reclamations.filter(r => r.priorite === p.key).length,
    color: PRIORITY_COLORS[p.key],
  }));
  const maxVal = Math.max(...data.map(d => d.value), 1);
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.18, duration: 0.55, ease: [0.23, 1, 0.32, 1] }}
      style={{
        background: "#FFFFFF", border: "1px solid rgba(5,150,105,0.15)",
        borderRadius: "20px", padding: "20px", position: "relative",
        overflow: "hidden", boxShadow: "0 2px 8px rgba(5,150,105,0.08)",
      }}
    >
      <div style={{ position: "relative", marginBottom: "18px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "6px",
              background: "rgba(5,150,105,0.08)", border: "1px solid rgba(5,150,105,0.2)",
              borderRadius: "20px", padding: "4px 10px", marginBottom: "8px",
            }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#059669" }} />
              <span style={{ fontSize: "10px", color: "#059669", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase" }}>Priorités</span>
            </div>
            <h3 style={{ fontSize: "15px", fontWeight: "800", color: "#1A2E22", margin: "0 0 4px" }}>Répartition par priorité</h3>
            <p style={{ fontSize: "12px", color: "#6B8F7A", margin: 0, fontWeight: "500" }}>Niveau d'urgence des réclamations</p>
          </div>
          <div style={{ display: "flex", gap: "6px", alignItems: "center", marginTop: "4px" }}>
            {data.map(d => <div key={d.key} style={{ width: "8px", height: "8px", borderRadius: "50%", background: d.color }} />)}
          </div>
        </div>
      </div>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "12px" }}>
        {data.map((d, i) => {
          const pct = maxVal > 0 ? (d.value / maxVal) * 100 : 0;
          const isHov = hovered === i;
          return (
            <motion.div key={d.key} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25 + i * 0.08, ease: [0.23, 1, 0.32, 1] }}
              onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} style={{ cursor: "pointer" }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "5px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "13px" }}>{d.icon}</span>
                  <span style={{ fontSize: "12px", fontWeight: "700", color: isHov ? "#1A2E22" : "#4A7060", transition: "color 0.2s" }}>{d.label}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "11px", color: d.color, background: `${d.color}15`, padding: "2px 8px", borderRadius: "20px", fontWeight: "800" }}>
                    {Math.round(pct)}%
                  </span>
                  <span style={{ fontSize: "15px", fontWeight: "900", color: "#1A2E22", minWidth: "20px", textAlign: "right" }}>{d.value}</span>
                </div>
              </div>
              <div style={{ height: "7px", borderRadius: "4px", background: "rgba(5,150,105,0.08)", overflow: "hidden" }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                  transition={{ delay: 0.35 + i * 0.08, duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
                  style={{
                    height: "100%", borderRadius: "4px",
                    background: `linear-gradient(90deg, ${d.color}80, ${d.color})`,
                    boxShadow: isHov ? `0 0 8px ${d.color}60` : "none", transition: "box-shadow 0.2s",
                  }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
      <div style={{
        marginTop: "16px", padding: "10px 14px", borderRadius: "10px",
        background: "rgba(5,150,105,0.05)", border: "1px solid rgba(5,150,105,0.12)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <span style={{ fontSize: "11px", color: "#6B8F7A", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>Urgence totale</span>
        <div style={{ display: "flex", gap: "4px" }}>
          {data.filter(d => d.value > 0).map((d) => (
            <motion.div key={d.key} whileHover={{ scale: 1.1 }}
              style={{ background: `${d.color}15`, border: `1px solid ${d.color}40`, borderRadius: "6px", padding: "3px 8px", fontSize: "11px", fontWeight: "800", color: d.color }}>
              {d.label[0]}:{d.value}
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function AgentDashboard() {
  const { user } = useAuthStore();
  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelRec, setCancelRec] = useState(null);

  useEffect(() => {
    agentAPI.getMyReclamations()
      .then(res => setReclamations(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await agentAPI.getMyReclamations();
      setReclamations(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total:     reclamations.length,
    enAttente: reclamations.filter(r => r.status === "EN_ATTENTE").length,
    enCours:   reclamations.filter(r => r.status === "EN_COURS").length,
    resolues:  reclamations.filter(r => r.status === "RESOLUE").length,
  };

  const statusBarData = Object.entries(STATUS_CONFIG).map(([key, cfg]) => ({
    name: cfg.label,
    value: reclamations.filter(r => r.status === key).length,
    color: cfg.color,
  }));

  // Sort by priority then take 5 most recent
  const recent = [...reclamations]
    .sort((a, b) => {
      const order = { CRITIQUE: 0, HAUTE: 1, MOYENNE: 2, FAIBLE: 3 };
      return (order[a.priorite] ?? 4) - (order[b.priorite] ?? 4);
    })
    .slice(0, 5);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
      >
        <p style={{ fontSize: "14px", color: "#6B8F7A", margin: 0 }}>
          Voici un aperçu analytique de vos réclamations
        </p>
      </motion.div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
        <StatCard icon={MdAssignment}  label="Total"      value={stats.total}     color="#059669" delay={0}    />
        <StatCard icon={MdAccessTime}  label="En attente" value={stats.enAttente} color="#F59E0B" delay={0.08} />
        <StatCard icon={MdWarning}     label="En cours"   value={stats.enCours}   color="#059669" delay={0.16} />
        <StatCard icon={MdCheckCircle} label="Résolues"   value={stats.resolues}  color="#10B981" delay={0.24} />
      </div>

      {/* Charts Row */}
      {!loading && reclamations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}
        >
          <CategoryCard reclamations={reclamations} />
          <PriorityCard reclamations={reclamations} />
        </motion.div>
      )}

      {/* Status Area Chart */}
      {!loading && reclamations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}
          style={{
            background: "#FFFFFF", border: "1px solid #E2EDE8",
            borderRadius: "16px", padding: "24px",
            boxShadow: "0 2px 8px rgba(5,150,105,0.05)",
          }}
        >
          <h3 style={{ fontSize: "14px", fontWeight: "700", color: "#1A2E22", margin: "0 0 2px" }}>Évolution par statut</h3>
          <p style={{ fontSize: "12px", color: "#94A3B8", margin: "0 0 16px" }}>Vue d'ensemble du cycle de vie de vos réclamations</p>
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={statusBarData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="statusGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#059669" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F5F2" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<LineTooltip />} cursor={{ stroke: "#059669", strokeWidth: 1, strokeDasharray: "4 4" }} />
              <Area type="monotone" dataKey="value" name="Réclamations"
                stroke="#059669" strokeWidth={2.5} fill="url(#statusGradient)"
                dot={{ fill: "#059669", r: 4, strokeWidth: 2, stroke: "#fff" }}
                activeDot={{ r: 6, fill: "#059669", stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* ── Recent Reclamations — card style from AgentReclamations ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.44 }}
        style={{ display: "flex", flexDirection: "column", gap: "0" }}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          marginBottom: "12px",
        }}>
          <h2 style={{ fontSize: "15px", fontWeight: "700", color: "#1A2E22", margin: 0 }}>
            Réclamations récentes
          </h2>
          <Link to="/agent/reclamations" style={{
            display: "flex", alignItems: "center", gap: "4px",
            color: "#059669", textDecoration: "none",
            fontSize: "13px", fontWeight: "600",
            padding: "6px 12px", borderRadius: "8px",
            border: "1px solid #C8E6D4", background: "#F0F7F4",
          }}
            onMouseEnter={(e) => e.currentTarget.style.background = "#E0F2E8"}
            onMouseLeave={(e) => e.currentTarget.style.background = "#F0F7F4"}
          >
            Voir tout <MdArrowForward style={{ fontSize: "16px" }} />
          </Link>
        </div>

        {/* Cards list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "60px", color: "#6b9e85", gap: "12px", alignItems: "center" }}>
              <div style={{
                width: "24px", height: "24px",
                border: "2px solid rgba(14,159,110,0.25)", borderTopColor: "#0e9f6e",
                borderRadius: "50%", animation: "spin 0.8s linear infinite",
              }} />
              Chargement...
            </div>
          ) : recent.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              style={{
                background: "linear-gradient(145deg, #ffffff, #f4faf7)",
                border: "1px solid rgba(14,159,110,0.15)",
                borderRadius: "16px", padding: "60px", textAlign: "center",
                boxShadow: "0 4px 24px rgba(14,159,110,0.07)",
              }}
            >
              <p style={{ fontSize: "48px", marginBottom: "16px" }}>📋</p>
              <p style={{ fontSize: "18px", fontWeight: "700", color: "#1a3c2e", marginBottom: "8px" }}>Aucune réclamation</p>
              <p style={{ fontSize: "14px", color: "#6b9e85", marginBottom: "24px" }}>Créez votre première réclamation</p>
              <Link to="/agent/reclamations/new" style={{
                display: "inline-flex", alignItems: "center", gap: "8px",
                background: "linear-gradient(135deg, #0e9f6e, #057a55)",
                color: "#ffffff", textDecoration: "none",
                padding: "12px 24px", borderRadius: "12px",
                fontSize: "14px", fontWeight: "700",
              }}>
                <MdAdd /> Créer maintenant
              </Link>
            </motion.div>
          ) : (
            recent.map((rec, index) => {
              const sc = STATUS_CONFIG[rec.status] || STATUS_CONFIG.EN_ATTENTE;
              const pc = PRIORITY_CONFIG[rec.priorite] || PRIORITY_CONFIG.MOYENNE;
              const isCritique = rec.priorite === "CRITIQUE";
              return (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  style={{
                    background: "linear-gradient(145deg, #ffffff, #f4faf7)",
                    border: "1px solid rgba(14,159,110,0.15)",
                    borderRadius: "14px", padding: "18px 20px",
                    display: "flex", alignItems: "center",
                    justifyContent: "space-between", gap: "16px",
                    transition: "all 0.2s",
                    borderLeft: `3px solid ${isCritique ? "#ef4444" : sc.color}`,
                    boxShadow: "0 2px 8px rgba(14,159,110,0.05)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-1px)";
                    e.currentTarget.style.boxShadow = "0 4px 20px rgba(14,159,110,0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 2px 8px rgba(14,159,110,0.05)";
                  }}
                >
                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px", flexWrap: "wrap" }}>
                      <StatusBadge status={rec.status} />
                      <span style={{
                        fontSize: "11px", fontWeight: "700",
                        color: pc.color, background: pc.bg,
                        padding: "3px 8px", borderRadius: "6px",
                        border: `1px solid ${pc.color}30`,
                        display: "inline-flex", alignItems: "center", gap: "3px",
                      }}>
                        {pc.label}
                      </span>
                    </div>
                    <p style={{
                      fontSize: "15px", fontWeight: "700", color: "#1a3c2e",
                      marginBottom: "4px",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {rec.titre}
                    </p>
                    <p style={{ fontSize: "12px", color: "#6b9e85" }}>
                      {rec.type}
                      {rec.categorieNom && ` · ${rec.categorieNom}`}
                      {rec.technicienUsername && (
                        <span style={{ color: "#0e9f6e" }}> · 🔧 {rec.technicienUsername}</span>
                      )}
                      {rec.createdAt && (
                        <span title={new Date(rec.createdAt).toLocaleString("fr-FR")}>
                          {" · "}{formatDateTime(rec.createdAt)}
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                    <Link
                      to={`/agent/reclamations/${rec.id}`}
                      style={{
                        background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.2)",
                        borderRadius: "8px", padding: "8px",
                        color: "#0e9f6e", display: "flex", alignItems: "center", textDecoration: "none",
                      }}
                      title="Voir les détails"
                    >
                      <MdVisibility style={{ fontSize: "16px" }} />
                    </Link>
                    {rec.status === "EN_ATTENTE" && (
                      <>
                        <Link
                          to={`/agent/reclamations/${rec.id}/edit`}
                          style={{
                            background: "rgba(217,119,6,0.08)", border: "1px solid rgba(217,119,6,0.2)",
                            borderRadius: "8px", padding: "8px",
                            color: "#d97706", display: "flex", alignItems: "center", textDecoration: "none",
                          }}
                          title="Modifier"
                        >
                          <MdEdit style={{ fontSize: "16px" }} />
                        </Link>
                        <button
                          onClick={() => setCancelRec(rec)}
                          style={{
                            background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
                            borderRadius: "8px", padding: "8px",
                            cursor: "pointer", color: "#ef4444", display: "flex", alignItems: "center",
                          }}
                          title="Annuler"
                        >
                          <MdCancel style={{ fontSize: "16px" }} />
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {cancelRec && (
          <CancelModal
            rec={cancelRec}
            onClose={() => setCancelRec(null)}
            onConfirm={() => { setCancelRec(null); fetchAll(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}