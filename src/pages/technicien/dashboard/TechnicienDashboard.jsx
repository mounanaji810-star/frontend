import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  MdAssignment, MdCheckCircle, MdBuild,
  MdArrowForward, MdClose,
  MdSend, MdAccessTime, MdComputer, MdMemory,
  MdNotifications, MdPlayCircle, MdWarning,
} from "react-icons/md";
import {
  Tooltip, ResponsiveContainer,
  CartesianGrid, XAxis, YAxis,
  Area, AreaChart,
} from "recharts";
import { technicienAPI } from "../../../services/api";
import useAuthStore from "../../../store/authStore";

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS = {
  EN_ATTENTE: "EN_ATTENTE",
  EN_COURS:   "EN_COURS",
  RESOLUE:    "RESOLUE",
  FERMEE:     "FERMEE",
};

const STATUS_CONFIG = {
  [STATUS.EN_ATTENTE]: { label: "En attente", color: "#F59E0B", bg: "rgba(245,158,11,0.08)"  },
  [STATUS.EN_COURS]  : { label: "En cours",   color: "#059669", bg: "rgba(5,150,105,0.08)"   },
  [STATUS.RESOLUE]   : { label: "Résolue",    color: "#10B981", bg: "rgba(16,185,129,0.08)"  },
  [STATUS.FERMEE]    : { label: "Fermée",     color: "#6B9E84", bg: "rgba(107,158,132,0.08)" },
};

const PRIORITY_CONFIG = {
  CRITIQUE: { label: "Critique", color: "#ef4444", bg: "rgba(239,68,68,0.1)"   },
  HAUTE:    { label: "Haute",    color: "#f59e0b", bg: "rgba(245,158,11,0.1)"  },
  MOYENNE:  { label: "Moyenne",  color: "#d97706", bg: "rgba(217,119,6,0.1)"   },
  NORMAL:   { label: "Normal",   color: "#033014", bg: "rgba(6, 41, 21, 0.1)" },
  FAIBLE:   { label: "Faible",   color: "#6b9e85", bg: "rgba(107,158,133,0.1)" },
};

const PRIORITY_META = [
  { key: "CRITIQUE", label: "Critique", icon: "" },
  { key: "HAUTE",    label: "Haute",    icon: "" },
  { key: "MOYENNE",  label: "Moyenne",  icon: "" },
  { key: "NORMAL",   label: "Normal",   icon: "" },
  { key: "FAIBLE",   label: "Faible",   icon: "" },
];

const PRIORITY_COLORS = {
  CRITIQUE: "#EF4444",
  HAUTE:    "#F59E0B",
  MOYENNE:  "#B45309",
  NORMAL:   "#033014",
  FAIBLE:   "#6B9E84",
};

const CATEGORY_COLORS = [
  "#059669", "#0D9488", "#B45309", "#6B9E84",
  "#8B5CF6", "#EC4899", "#3B82F6", "#F59E0B",
];

const TYPE_ICON = {
  HARDWARE: { icon: MdMemory,   label: "Hardware", color: "#F59E0B" },
  SOFTWARE: { icon: MdComputer, label: "Software", color: "#60A5FA" },
};

const TERMINAL_STATUSES = new Set([STATUS.RESOLUE, STATUS.FERMEE]);
const isTerminal = (rec) => TERMINAL_STATUSES.has(rec.status);

const SLA_HOURS_BY_PRIORITY = {
  CRITIQUE: 4,
  HAUTE:    8,
  MOYENNE:  24,
  NORMAL:   48,
  FAIBLE:   72,
};

function toArray(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.content)) return data.content;
  if (Array.isArray(data.items))   return data.items;
  if (Array.isArray(data.data))    return data.data;
  return [];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getSLAInfo(rec) {
  if (isTerminal(rec)) return null;

  const slaH = rec.slaDurationHours ?? SLA_HOURS_BY_PRIORITY[rec.priorite] ?? 24;

  let deadline = rec.deadline ? new Date(rec.deadline) : null;

  if (!deadline) {
    const created = rec.dateCreation ?? rec.createdAt;
    if (!created) return null;
    deadline = new Date(new Date(created).getTime() + slaH * 3_600_000);
  }

  const now      = Date.now();
  const remainMs = deadline - now;
  const remainH  = remainMs / 3_600_000;
  return { deadline, remainH, isOverdue: remainMs < 0, isWarning: remainMs >= 0 && remainH < slaH * 0.25, slaH };
}

function getCreatedAt(rec) { return rec.dateCreation ?? rec.createdAt ?? null; }

function formatDateTime(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("fr-FR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function getTypeInfo(rec) {
  const key = rec.type ?? rec.typeProbleme;
  return TYPE_ICON[key] ?? null;
}

// ─── StatusBadge ─────────────────────────────────────────────────────────────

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

// ─── StatCard ─────────────────────────────────────────────────────────────────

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

// ─── LineTooltip ─────────────────────────────────────────────────────────────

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

// ─── CategoryCard ─────────────────────────────────────────────────────────────

function CategoryCard({ reclamations, technicienCategorie }) {
  const categoryData = Object.entries(
    reclamations.reduce((acc, r) => {
      const key = r.categorieNom || "Non défini";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {})
  )
    .map(([name, value], index) => ({
      name, value,
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
      percent: reclamations.length > 0 ? Math.round((value / reclamations.length) * 100) : 0,
      isMine: technicienCategorie && name === technicienCategorie,
    }))
    .sort((a, b) => (b.isMine ? 1 : 0) - (a.isMine ? 1 : 0));

  const total = categoryData.reduce((s, d) => s + d.value, 0);
  const maxVal = Math.max(...categoryData.map((d) => d.value), 1);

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
            <h3 style={{ fontSize: "15px", fontWeight: "800", color: "#1A2E22", margin: "0 0 4px" }}>Catégories</h3>
            <p style={{ fontSize: "12px", color: "#6B8F7A", margin: 0, fontWeight: "500" }}>
              {technicienCategorie ? `Votre catégorie : ${technicienCategorie}` : "Distribution par catégorie"}
            </p>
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

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {categoryData.length === 0 && (
          <p style={{ fontSize: "13px", color: "#8AADA0", textAlign: "center", padding: "12px 0" }}>
            Aucune donnée disponible
          </p>
        )}
        {categoryData.map((d, i) => {
          const pct = maxVal > 0 ? (d.value / maxVal) * 100 : 0;
          return (
            <motion.div
              key={d.name}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.06 }}
              style={{
                display: "flex", flexDirection: "column", gap: "6px",
                padding: "10px 12px", borderRadius: "12px",
                background: d.isMine ? `${d.color}10` : "#F9FAFB",
                border: `1px solid ${d.isMine ? d.color + "40" : "#E2EDE8"}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "10px", height: "10px", borderRadius: "3px", background: d.color, flexShrink: 0 }} />
                  <span style={{ fontSize: "13px", color: "#1A2E22", fontWeight: d.isMine ? "800" : "600" }}>
                    {d.name}
                  </span>
                  {d.isMine && (
                    <span style={{
                      fontSize: "10px", fontWeight: "700", color: d.color,
                      background: `${d.color}15`, padding: "2px 8px", borderRadius: "20px",
                      textTransform: "uppercase", letterSpacing: "0.5px",
                    }}>
                      Ma catégorie
                    </span>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontSize: "11px", fontWeight: "800", color: d.color, background: `${d.color}12`, padding: "2px 8px", borderRadius: "20px" }}>
                    {d.percent}%
                  </span>
                  <span style={{ fontSize: "14px", fontWeight: "800", color: "#1A2E22", minWidth: "20px", textAlign: "right" }}>
                    {d.value}
                  </span>
                </div>
              </div>
              <div style={{ height: "7px", borderRadius: "4px", background: "rgba(5,150,105,0.08)", overflow: "hidden" }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
                  style={{
                    height: "100%", borderRadius: "4px",
                    background: `linear-gradient(90deg, ${d.color}80, ${d.color})`,
                  }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ─── SLA Status Card ──────────────────────────────────────────────────────────

function SLAStatusCard({ activeReclamations }) {
  const slaResults = activeReclamations
    .map((r) => getSLAInfo(r))
    .filter((sla) => sla !== null);

  const total     = slaResults.length;
  const respected = slaResults.filter((s) => !s.isOverdue).length;
  const breached  = slaResults.filter((s) => s.isOverdue).length;

  const items = [
    { label: "Respecté", value: respected, color: "#10B981", track: "rgba(16,185,129,0.12)" },
    { label: "Dépassé",  value: breached,  color: "#EF4444", track: "rgba(239,68,68,0.12)"   },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.32 }}
      style={{
        background: "#FFFFFF", border: "1px solid rgba(5,150,105,0.12)",
        borderRadius: "18px", padding: "24px",
        boxShadow: "0 2px 8px rgba(5,150,105,0.05)",
      }}
    >
      <h3 style={{ fontSize: "14px", fontWeight: "700", color: "#1A2E22", marginBottom: "16px" }}>SLA Status</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {items.map((item) => (
          <div key={item.label}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <span style={{ fontSize: "13px", color: "#4A7060" }}>{item.label}</span>
              <span style={{ fontSize: "20px", fontWeight: "800", color: item.color }}>{item.value}</span>
            </div>
            <div style={{ height: "8px", borderRadius: "4px", background: item.track, overflow: "hidden" }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${total ? (item.value / total) * 100 : 0}%` }}
                transition={{ delay: 0.4, duration: 1, ease: "easeOut" }}
                style={{ height: "100%", borderRadius: "4px", background: item.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── PriorityCard ─────────────────────────────────────────────────────────────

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

// ─── Quick Reply Modal ─────────────────────────────────────────────────────────

function QuickReplyModal({ notif, onClose, onSend }) {
  const [msg, setMsg]         = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError]     = useState(null);

  const handleSend = async () => {
    if (!msg.trim()) return;
    setSending(true);
    setError(null);
    try {
      await onSend(notif, msg.trim());
      onClose();
    } catch {
      setError("Échec de l'envoi. Veuillez réessayer.");
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        style={{
          position: "fixed", inset: 0, background: "rgba(26,60,46,0.35)",
          backdropFilter: "blur(4px)", display: "flex", alignItems: "center",
          justifyContent: "center", zIndex: 1000,
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          style={{
            background: "#ffffff", border: "1px solid rgba(5,150,105,0.15)",
            borderRadius: "20px", padding: "24px", width: "90%", maxWidth: "440px",
            boxShadow: "0 24px 64px rgba(14,159,110,0.12)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1A2E22" }}>Répondre rapidement</h3>
            <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#6B8F7A", fontSize: "20px", padding: "4px" }}>
              <MdClose />
            </button>
          </div>
          <div style={{
            background: "rgba(5,150,105,0.05)", borderRadius: "10px", padding: "10px 14px",
            marginBottom: "14px", fontSize: "13px", color: "#4A7060", border: "1px solid rgba(5,150,105,0.12)",
          }}>
            {notif?.message || "—"}
          </div>
          {notif?.reclamationId && (
            <Link to={`/technicien/reclamations/${notif.reclamationId}`} onClick={onClose}
              style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "#059669", textDecoration: "none", marginBottom: "12px", fontWeight: "600" }}>
              <MdArrowForward style={{ fontSize: "13px" }} /> Voir le ticket #{notif.reclamationId}
            </Link>
          )}
          <textarea value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Tapez votre réponse..." rows={3}
            style={{
              width: "100%", background: "#F5F7F6", border: "1.5px solid #E2EDE8", borderRadius: "10px",
              padding: "12px", color: "#1A2E22", fontSize: "14px", resize: "none", outline: "none",
              boxSizing: "border-box", fontFamily: "inherit",
            }}
            onFocus={(e) => e.target.style.borderColor = "#059669"}
            onBlur={(e) => e.target.style.borderColor = "#E2EDE8"}
          />
          {error && <p style={{ fontSize: "12px", color: "#EF4444", marginTop: "8px" }}>{error}</p>}
          <div style={{ display: "flex", gap: "10px", marginTop: "14px", justifyContent: "flex-end" }}>
            <button onClick={onClose} style={{
              padding: "8px 16px", borderRadius: "8px", background: "rgba(5,150,105,0.07)",
              border: "1px solid rgba(5,150,105,0.18)", color: "#6B8F7A", cursor: "pointer", fontSize: "13px",
            }}>Annuler</button>
            <button onClick={handleSend} disabled={!msg.trim() || sending}
              style={{
                padding: "8px 20px", borderRadius: "8px",
                background: msg.trim() ? "linear-gradient(135deg, #059669, #047857)" : "rgba(5,150,105,0.07)",
                border: "none", color: msg.trim() ? "#fff" : "#6B8F7A",
                cursor: msg.trim() ? "pointer" : "default",
                fontSize: "13px", fontWeight: "600",
                display: "flex", alignItems: "center", gap: "6px",
                boxShadow: msg.trim() ? "0 4px 12px rgba(5,150,105,0.25)" : "none",
              }}>
              <MdSend style={{ fontSize: "15px" }} />
              {sending ? "Envoi..." : "Envoyer"}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Notifications Panel ──────────────────────────────────────────────────────

function NotificationsPanel({ notifications, onQuickReply }) {
  if (!notifications || notifications.length === 0) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}
      style={{
        background: "#FFFFFF", border: "1px solid rgba(5,150,105,0.12)",
        borderRadius: "18px", overflow: "hidden", boxShadow: "0 2px 8px rgba(5,150,105,0.06)",
      }}
    >
      <div style={{
        padding: "16px 24px", borderBottom: "1px solid rgba(5,150,105,0.08)",
        display: "flex", alignItems: "center", gap: "8px",
      }}>
        <div style={{
          width: "32px", height: "32px", borderRadius: "9px",
          background: "rgba(5,150,105,0.1)", border: "1px solid rgba(5,150,105,0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <MdNotifications style={{ color: "#059669", fontSize: "18px" }} />
        </div>
        <h2 style={{ fontSize: "15px", fontWeight: "700", color: "#1A2E22", margin: 0 }}>Notifications</h2>
        <span style={{
          marginLeft: "auto", background: "linear-gradient(135deg, #059669, #047857)",
          color: "#fff", fontSize: "11px", fontWeight: "700", padding: "1px 8px", borderRadius: "20px",
        }}>
          {notifications.length}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {notifications.slice(0, 5).map((n, i) => (
          <div key={n.id ?? i} style={{
            display: "flex", alignItems: "center", gap: "14px", padding: "14px 24px",
            borderBottom: i < Math.min(notifications.length, 5) - 1 ? "1px solid rgba(5,150,105,0.06)" : "none",
            transition: "background 0.2s",
          }}
            onMouseEnter={(e) => e.currentTarget.style.background = "rgba(5,150,105,0.03)"}
            onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
          >
            <div style={{
              width: "8px", height: "8px", borderRadius: "50%",
              background: n.read ? "#E2EDE8" : "#059669", flexShrink: 0,
            }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: "13px", color: "#1A2E22", margin: 0 }}>{n.message || "—"}</p>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "4px" }}>
                {n.reclamationId && (
                  <Link to={`/technicien/reclamations/${n.reclamationId}`}
                    style={{ fontSize: "11px", color: "#059669", textDecoration: "none", fontWeight: "600" }}>
                    Ticket #{n.reclamationId}
                  </Link>
                )}
                {n.createdAt && (
                  <span style={{ fontSize: "11px", color: "#8AADA0", display: "flex", alignItems: "center", gap: "3px" }}>
                    <MdAccessTime style={{ fontSize: "11px" }} />
                    {formatDateTime(n.createdAt)}
                  </span>
                )}
              </div>
            </div>
            {n.reclamationId && (
              <button onClick={() => onQuickReply(n)} style={{
                background: "rgba(5,150,105,0.08)", border: "1px solid rgba(5,150,105,0.2)",
                borderRadius: "8px", padding: "5px 12px",
                color: "#059669", fontSize: "12px", fontWeight: "600",
                cursor: "pointer", whiteSpace: "nowrap",
                display: "flex", alignItems: "center", gap: "4px",
              }}>
                <MdSend style={{ fontSize: "13px" }} /> Répondre
              </button>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Main Dashboard ────────────────────────────────────────────────────────────

export default function TechnicienDashboard() {
  const { user } = useAuthStore();
  const [reclamations, setReclamations]       = useState([]);
  const [interventions, setInterventions]     = useState([]);
  const [notifications, setNotifications]     = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [error, setError]                     = useState(null);
  const [quickReplyNotif, setQuickReplyNotif] = useState(null);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    Promise.all([
      technicienAPI.getMyReclamations(),
      technicienAPI.getMyInterventions(),
      technicienAPI.getNotifications?.().catch(() => ({ data: [] })),
    ])
      .then(([recRes, intRes, notifRes]) => {
        setReclamations(toArray(recRes.data));
        setInterventions(toArray(intRes.data));
        setNotifications(toArray(notifRes?.data));
      })
      .catch(() => setError("Impossible de charger les données. Veuillez réessayer."))
      .finally(() => setLoading(false));
  }, [user?.id]);

  const handleSendReply = useCallback(async (notif, message) => {
    if (notif?.reclamationId) {
      await technicienAPI.addComment?.(notif.reclamationId, { content: message });
    } else {
      await technicienAPI.replyToNotification?.(notif.id, message);
    }
    setNotifications((prev) => prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)));
  }, []);

  const activeReclamations = useMemo(() => reclamations.filter((r) => !isTerminal(r)), [reclamations]);

  const urgentReclamations = useMemo(() =>
    activeReclamations
      .filter((r) => (r.priorite === "CRITIQUE" || r.priorite === "HAUTE") &&
        (r.status === STATUS.EN_COURS || r.status === STATUS.EN_ATTENTE))
      .slice(0, 3),
    [activeReclamations]
  );

  const stats = useMemo(() => ({
    total:         reclamations.length,
    enCours:       reclamations.filter((r) => r.status === STATUS.EN_COURS).length,
    resolues:      reclamations.filter((r) => r.status === STATUS.RESOLUE).length,
    interventions: interventions.length,
  }), [reclamations, interventions]);

  const statusBarData = Object.entries(STATUS_CONFIG).map(([key, cfg]) => ({
    name: cfg.label,
    value: reclamations.filter(r => r.status === key).length,
    color: cfg.color,
  }));

  const recent = [...reclamations]
    .sort((a, b) => {
      const order = { CRITIQUE: 0, HAUTE: 1, MOYENNE: 2, FAIBLE: 3 };
      return (order[a.priorite] ?? 4) - (order[b.priorite] ?? 4);
    })
    .slice(0, 5);

  if (!user) {
    return <div style={{ color: "#8AADA0", padding: "40px", textAlign: "center" }}>Non connecté.</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {quickReplyNotif && (
        <QuickReplyModal notif={quickReplyNotif} onClose={() => setQuickReplyNotif(null)} onSend={handleSendReply} />
      )}

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <p style={{ fontSize: "14px", color: "#6B8F7A", margin: 0 }}>
          Vos réclamations assignées et interventions
        </p>
      </motion.div>

      {error && (
        <div style={{
          background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)",
          borderRadius: "12px", padding: "14px 20px", color: "#EF4444", fontSize: "14px",
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
        <StatCard icon={MdAssignment}  label="Total assignées"  value={stats.total}         color="#059669" delay={0}    />
        <StatCard icon={MdPlayCircle}  label="En cours"         value={stats.enCours}       color="#F59E0B" delay={0.08} />
        <StatCard icon={MdCheckCircle} label="Résolues"         value={stats.resolues}      color="#10B981" delay={0.16} />
        <StatCard icon={MdBuild}       label="Interventions"    value={stats.interventions} color="#B45309" delay={0.24} />
      </div>

      {/* ✅ Charts Row — Catégories + SLA (عمود يسار) | Priorités (عمود يمين) */}
      {!loading && reclamations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", alignItems: "start" }}
        >
          {/* عمود يسار: Catégories فوق + SLA تحت */}
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <CategoryCard reclamations={reclamations} technicienCategorie={user?.categorieNom} />
            <SLAStatusCard activeReclamations={activeReclamations} />
          </div>

          {/* عمود يمين: Priorités */}
          <PriorityCard reclamations={reclamations} />
        </motion.div>
      )}

      {/* Status Area Chart — عرض كامل */}
      {!loading && reclamations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
        >
          <div
            style={{
              background: "#FFFFFF", border: "1px solid rgba(5,150,105,0.12)",
              borderRadius: "18px", padding: "24px",
              boxShadow: "0 2px 8px rgba(5,150,105,0.05)",
            }}
          >
            <h3 style={{ fontSize: "14px", fontWeight: "700", color: "#1A2E22", margin: "0 0 2px" }}>Évolution par statut</h3>
            <p style={{ fontSize: "12px", color: "#8AADA0", margin: "0 0 16px" }}>Vue d'ensemble du cycle de vie de vos réclamations</p>
            <ResponsiveContainer width="100%" height={150}>
              <AreaChart data={statusBarData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="statusGradient2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#059669" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F5F2" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#8AADA0", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#8AADA0", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<LineTooltip />} cursor={{ stroke: "#059669", strokeWidth: 1, strokeDasharray: "4 4" }} />
                <Area type="monotone" dataKey="value" name="Réclamations"
                  stroke="#059669" strokeWidth={2.5} fill="url(#statusGradient2)"
                  dot={{ fill: "#059669", r: 4, strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 6, fill: "#059669", stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* Urgent Reclamations */}
      {!loading && urgentReclamations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          style={{
            background: "rgba(239,68,68,0.03)", border: "1px solid rgba(239,68,68,0.15)",
            borderRadius: "18px", padding: "20px 24px", boxShadow: "0 2px 8px rgba(5,150,105,0.04)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
            <div style={{
              width: "32px", height: "32px", borderRadius: "9px",
              background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <MdWarning style={{ color: "#EF4444", fontSize: "18px" }} />
            </div>
            <h3 style={{ fontSize: "14px", fontWeight: "800", color: "#EF4444", margin: 0 }}>Réclamations urgentes</h3>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {urgentReclamations.map((rec) => (
              <Link key={rec.id} to={`/technicien/reclamations/${rec.id}`}
                style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.12)",
                  borderRadius: "12px", padding: "12px 16px", textDecoration: "none",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = "rgba(239,68,68,0.09)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "rgba(239,68,68,0.05)"}
              >
                <div>
                  <p style={{ fontSize: "14px", fontWeight: "600", color: "#1A2E22", margin: "0 0 2px" }}>
                    {rec.titre || "—"}
                  </p>
                  <p style={{ fontSize: "12px", color: "#EF4444", margin: 0 }}>
                    {rec.priorite} · {rec.agentUsername || "—"} · {STATUS_CONFIG[rec.status]?.label}
                  </p>
                </div>
                <MdArrowForward style={{ color: "#EF4444", fontSize: "18px" }} />
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Notifications */}
      <NotificationsPanel notifications={notifications} onQuickReply={setQuickReplyNotif} />

      {/* Recent Reclamations */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.44 }}
        style={{ display: "flex", flexDirection: "column", gap: "0" }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
          <h2 style={{ fontSize: "15px", fontWeight: "700", color: "#1A2E22", margin: 0 }}>
            Réclamations récentes
          </h2>
          <Link to="/technicien/reclamations" style={{
            display: "flex", alignItems: "center", gap: "4px",
            color: "#059669", textDecoration: "none", fontSize: "13px", fontWeight: "600",
            padding: "6px 12px", borderRadius: "8px",
            border: "1px solid rgba(5,150,105,0.2)", background: "rgba(5,150,105,0.06)",
          }}
            onMouseEnter={(e) => e.currentTarget.style.background = "rgba(5,150,105,0.12)"}
            onMouseLeave={(e) => e.currentTarget.style.background = "rgba(5,150,105,0.06)"}
          >
            Voir tout <MdArrowForward style={{ fontSize: "16px" }} />
          </Link>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "60px", color: "#6B8F7A", gap: "12px", alignItems: "center" }}>
              <div style={{
                width: "24px", height: "24px",
                border: "2px solid rgba(5,150,105,0.25)", borderTopColor: "#059669",
                borderRadius: "50%", animation: "spin 0.8s linear infinite",
              }} />
              Chargement...
            </div>
          ) : recent.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              style={{
                background: "linear-gradient(145deg, #ffffff, #f4faf7)",
                border: "1px solid rgba(5,150,105,0.15)", borderRadius: "16px",
                padding: "60px", textAlign: "center", boxShadow: "0 4px 24px rgba(5,150,105,0.07)",
              }}
            >
              <p style={{ fontSize: "48px", marginBottom: "16px" }}>🔧</p>
              <p style={{ fontSize: "18px", fontWeight: "700", color: "#1A2E22", marginBottom: "8px" }}>Aucune réclamation assignée</p>
              <p style={{ fontSize: "14px", color: "#6B8F7A" }}>Les réclamations qui vous sont assignées apparaîtront ici</p>
            </motion.div>
          ) : (
            recent.map((rec, index) => {
              const sc = STATUS_CONFIG[rec.status] || STATUS_CONFIG.EN_ATTENTE;
              const pc = PRIORITY_CONFIG[rec.priorite] || PRIORITY_CONFIG.MOYENNE;
              const slaInfo   = getSLAInfo(rec);
              const isOverdue = slaInfo?.isOverdue ?? false;
              const typeInfo  = getTypeInfo(rec);
              const isCritique = rec.priorite === "CRITIQUE";
              return (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  style={{
                    background: "linear-gradient(145deg, #ffffff, #f4faf7)",
                    border: "1px solid rgba(5,150,105,0.12)",
                    borderLeft: `3px solid ${isCritique ? "#ef4444" : sc.color}`,
                    borderRadius: "14px", padding: "18px 20px",
                    display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px",
                    transition: "all 0.2s", boxShadow: "0 2px 8px rgba(5,150,105,0.05)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-1px)";
                    e.currentTarget.style.boxShadow = "0 4px 20px rgba(5,150,105,0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 2px 8px rgba(5,150,105,0.05)";
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px", flexWrap: "wrap" }}>
                      <StatusBadge status={rec.status} />
                      <span style={{
                        fontSize: "11px", fontWeight: "700", color: pc.color, background: pc.bg,
                        padding: "3px 8px", borderRadius: "6px", border: `1px solid ${pc.color}30`,
                        display: "inline-flex", alignItems: "center", gap: "3px",
                      }}>
                        {pc.label}
                      </span>
                      {isOverdue && (
                        <span style={{
                          fontSize: "10px", fontWeight: "700", color: "#EF4444",
                          background: "rgba(239,68,68,0.1)", padding: "2px 7px", borderRadius: "4px",
                        }}>DÉPASSÉ</span>
                      )}
                      {typeInfo && (
                        <span style={{
                          display: "inline-flex", alignItems: "center", gap: "3px",
                          fontSize: "11px", color: typeInfo.color,
                          background: `${typeInfo.color}12`, padding: "2px 7px", borderRadius: "4px",
                        }}>
                          <typeInfo.icon style={{ fontSize: "11px" }} />
                          {typeInfo.label}
                        </span>
                      )}
                    </div>
                    <p style={{
                      fontSize: "15px", fontWeight: "700", color: "#1A2E22", marginBottom: "4px",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {rec.titre}
                    </p>
                    <p style={{ fontSize: "12px", color: "#6B8F7A", margin: 0 }}>
                      #{rec.id}
                      {rec.agentUsername && ` · 👤 ${rec.agentUsername}`}
                      {rec.categorieNom && ` · ${rec.categorieNom}`}
                      {getCreatedAt(rec) && <span> · {formatDateTime(getCreatedAt(rec))}</span>}
                    </p>
                  </div>
                  <Link
                    to={`/technicien/reclamations/${rec.id}`}
                    style={{
                      background: "rgba(5,150,105,0.08)", border: "1px solid rgba(5,150,105,0.2)",
                      borderRadius: "8px", padding: "8px",
                      color: "#059669", display: "flex", alignItems: "center", textDecoration: "none",
                      flexShrink: 0,
                    }}
                    title="Voir les détails"
                  >
                    <MdArrowForward style={{ fontSize: "16px" }} />
                  </Link>
                </motion.div>
              );
            })
          )}
        </div>
      </motion.div>
    </div>
  );
}