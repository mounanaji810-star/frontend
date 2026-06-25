import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  MdSearch, MdVisibility, MdClose, MdRefresh
} from "react-icons/md";
import { technicienAPI } from "../../../services/api";

// ─── Helper ───────────────────────────────────────────────────────────────────
function toArray(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.content)) return data.content;
  if (Array.isArray(data.items))   return data.items;
  if (Array.isArray(data.data))    return data.data;
  return [];
}

// ─── Config (même style qu'Agent) ──────────────────────────────────────────────
const STATUS_CONFIG = {
  
  EN_COURS:   { label: "En cours",   color: "#057a55", bg: "rgba(5,122,85,0.1)"    },
  RESOLUE:    { label: "Résolue",    color: "#0e9f6e", bg: "rgba(14,159,110,0.1)"  },
  FERMEE:     { label: "Fermée",     color: "#6b9e85", bg: "rgba(107,158,133,0.1)" },
};

const PRIORITY_CONFIG = {
  CRITIQUE: { label: "Critique", color: "#ef4444", bg: "rgba(239,68,68,0.1)"   },
  HAUTE:    { label: "Haute",    color: "#f59e0b", bg: "rgba(245,158,11,0.1)"  },
  MOYENNE:  { label: "Moyenne",  color: "#d97706", bg: "rgba(217,119,6,0.1)"   },
  NORMAL:   { label: "Normal",    color: "#033014", bg: "rgba(13, 50, 2, 0.1)"   },
  FAIBLE:   { label: "Faible",   color: "#6b9e85", bg: "rgba(107,158,133,0.1)" },
};

// ✅ تاريخ ووقت كامل بدل "Il y a X jour(s)"
function formatDateTime(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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

export default function TechnicienReclamations() {
  const [reclamations, setReclamations]     = useState([]);
  const [filtered, setFiltered]             = useState([]);
  const [loading, setLoading]               = useState(true);
  const [search, setSearch]                 = useState("");
  const [statusFilter, setStatusFilter]     = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    let result = [...reclamations];
    result.sort((a, b) => {
      const order = { CRITIQUE: 0, HAUTE: 1, MOYENNE: 2, FAIBLE: 3 };
      return (order[a.priorite] ?? 4) - (order[b.priorite] ?? 4);
    });
    if (search) {
      result = result.filter(r =>
        r.titre?.toLowerCase().includes(search.toLowerCase()) ||
        r.description?.toLowerCase().includes(search.toLowerCase()) ||
        r.agentUsername?.toLowerCase().includes(search.toLowerCase()) ||
        String(r.id).includes(search)
      );
    }
    if (statusFilter !== "ALL")   result = result.filter(r => r.status === statusFilter);
    if (priorityFilter !== "ALL") result = result.filter(r => r.priorite === priorityFilter);
    setFiltered(result);
  }, [reclamations, search, statusFilter, priorityFilter]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await technicienAPI.getMyReclamations();
      setReclamations(toArray(res.data));
    } catch (err) {
      console.error(err);
      setReclamations([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
      >
        <div>
          <p style={{ fontSize: "14px", color: "#175204" }}>
            {filtered.length} / {reclamations.length} réclamation{reclamations.length > 1 ? "s" : ""} assignée{reclamations.length > 1 ? "s" : ""}
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={fetchAll} style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.2)",
            borderRadius: "10px", padding: "10px 14px",
            color: "#0e9f6e", cursor: "pointer", fontSize: "13px", fontWeight: "600",
          }}>
            <MdRefresh style={{ fontSize: "18px" }} />
          </button>
        </div>
      </motion.div>

      {/* ── Filters (same style as Agent) ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}
      >
        {/* Search */}
        <div style={{ position: "relative", flex: 1, minWidth: "220px" }}>
          <MdSearch style={{
            position: "absolute", left: "14px", top: "50%",
            transform: "translateY(-50%)", color: "#8db8a4", fontSize: "20px",
          }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher..."
            style={{
              width: "100%", background: "#ffffff",
              border: "1.5px solid rgba(14,159,110,0.2)",
              borderRadius: "10px", padding: "11px 36px 11px 44px",
              color: "#1a3c2e", fontSize: "14px", outline: "none",
              boxSizing: "border-box",
              boxShadow: "0 2px 8px rgba(14,159,110,0.06)",
            }}
            onFocus={(e) => e.target.style.borderColor = "#0e9f6e"}
            onBlur={(e) => e.target.style.borderColor = "rgba(14,159,110,0.2)"}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              style={{
                position: "absolute", right: "12px", top: "50%",
                transform: "translateY(-50%)",
                background: "none", border: "none",
                cursor: "pointer", color: "#8db8a4", display: "flex",
              }}
            >
              <MdClose style={{ fontSize: "18px" }} />
            </button>
          )}
        </div>

        {/* Status dropdown */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            background: "#ffffff",
            border: "1.5px solid rgba(14,159,110,0.2)",
            borderRadius: "10px", padding: "11px 16px",
            color: "#1a3c2e", fontSize: "13px", outline: "none",
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(14,159,110,0.06)",
          }}
          onFocus={(e) => e.target.style.borderColor = "#0e9f6e"}
          onBlur={(e) => e.target.style.borderColor = "rgba(14,159,110,0.2)"}
        >
          <option value="ALL">Tous les statuts</option>
          {Object.entries(STATUS_CONFIG).map(([key, conf]) => (
            <option key={key} value={key}>{conf.label}</option>
          ))}
        </select>

        {/* Priority dropdown */}
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          style={{
            background: "#ffffff",
            border: "1.5px solid rgba(14,159,110,0.2)",
            borderRadius: "10px", padding: "11px 16px",
            color: "#1a3c2e", fontSize: "13px", outline: "none",
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(14,159,110,0.06)",
          }}
          onFocus={(e) => e.target.style.borderColor = "#0e9f6e"}
          onBlur={(e) => e.target.style.borderColor = "rgba(14,159,110,0.2)"}
        >
          <option value="ALL">Toutes les priorités</option>
          {Object.entries(PRIORITY_CONFIG).map(([key, conf]) => (
            <option key={key} value={key}>{conf.label}</option>
          ))}
        </select>
      </motion.div>

      {/* ── List ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{ display: "flex", flexDirection: "column", gap: "10px" }}
      >
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px", color: "#6b9e85", gap: "12px", alignItems: "center" }}>
            <div style={{
              width: "24px", height: "24px",
              border: "2px solid rgba(14,159,110,0.25)", borderTopColor: "#0e9f6e",
              borderRadius: "50%", animation: "spin 0.8s linear infinite",
            }} />
            Chargement...
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            style={{
              background: "linear-gradient(145deg, #ffffff, #f4faf7)",
              border: "1px solid rgba(14,159,110,0.15)",
              borderRadius: "16px", padding: "60px", textAlign: "center",
              boxShadow: "0 4px 24px rgba(14,159,110,0.07)",
            }}
          >
            <p style={{ fontSize: "48px", marginBottom: "16px" }}>
              {search || statusFilter !== "ALL" || priorityFilter !== "ALL" ? "🔍" : "🔧"}
            </p>
            <p style={{ fontSize: "18px", fontWeight: "700", color: "#1a3c2e", marginBottom: "8px" }}>
              {search || statusFilter !== "ALL" || priorityFilter !== "ALL" ? "Aucun résultat trouvé" : "Aucune réclamation assignée"}
            </p>
            <p style={{ fontSize: "14px", color: "#6b9e85", marginBottom: "24px" }}>
              {search || statusFilter !== "ALL" || priorityFilter !== "ALL" ? "Essayez de modifier vos filtres" : "Vous n'avez pas encore de réclamations à traiter"}
            </p>
            {(search || statusFilter !== "ALL" || priorityFilter !== "ALL") && (
              <button
                onClick={() => { setSearch(""); setStatusFilter("ALL"); setPriorityFilter("ALL"); }}
                style={{
                  background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.2)",
                  borderRadius: "10px", padding: "10px 20px",
                  color: "#0e9f6e", cursor: "pointer", fontSize: "14px", fontWeight: "600",
                }}
              >
                Réinitialiser les filtres
              </button>
            )}
          </motion.div>
        ) : (
          filtered.map((rec, index) => {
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
                    <span style={{ fontSize: "12px", color: "#6b9e85", fontWeight: "600" }}>
                      #{rec.id}
                    </span>
                    <StatusBadge status={rec.status} />
                    <span style={{
                      fontSize: "11px", fontWeight: "700",
                      color: pc.color, background: pc.bg,
                      padding: "3px 8px", borderRadius: "6px",
                      border: `1px solid ${pc.color}30`,
                      display: "inline-flex", alignItems: "center", gap: "3px",
                    }}>
                      {isCritique && "🔴"} {pc.label}
                    </span>
                    {rec.slaBreached && (
                      <span style={{
                        fontSize: "11px", color: "#DC2626",
                        background: "rgba(239,68,68,0.07)",
                        padding: "2px 8px", borderRadius: "6px", fontWeight: "600",
                        border: "1px solid rgba(239,68,68,0.18)",
                      }}>
                        ⚠️ SLA
                      </span>
                    )}
                  </div>

                  <p style={{
                    fontSize: "15px", fontWeight: "700", color: "#1a3c2e",
                    marginBottom: "4px",
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}>
                    {rec.titre}
                  </p>

                  {/* ✅ تاريخ ووقت كامل + agent */}
                  <p style={{ fontSize: "12px", color: "#6b9e85" }}>
                    {rec.type}
                    {rec.categorieNom && ` · ${rec.categorieNom}`}
                    {rec.agentUsername && (
                      <span style={{ color: "#d97706" }}> · 👤 {rec.agentUsername}</span>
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
                    to={`/technicien/reclamations/${rec.id}`}
                    style={{
                      background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.2)",
                      borderRadius: "8px", padding: "8px",
                      color: "#0e9f6e", display: "flex", alignItems: "center", textDecoration: "none",
                    }}
                    title="Voir les détails"
                  >
                    <MdVisibility style={{ fontSize: "16px" }} />
                  </Link>
                </div>
              </motion.div>
            );
          })
        )}
      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}