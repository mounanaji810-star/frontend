import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  MdSearch, MdEngineering, MdClose, MdCheck,
  MdRefresh, MdVisibility, MdDelete
} from "react-icons/md";
import { adminAPI } from "../../../services/api";
import api from "../../../services/api";
import { label } from "framer-motion/client";

const STATUS_CONFIG = {
  EN_ATTENTE: { label: "En attente", color: "#F59E0B", bg: "rgba(245,158,11,0.1)"  },
  EN_COURS:   { label: "En cours",   color: "#34A853", bg: "rgba(52,168,83,0.1)"   },
  RESOLUE:    { label: "Résolue",    color: "#2E7D32", bg: "rgba(46,125,50,0.1)"   },
  FERMEE:     { label: "Fermée",     color: "#78909C", bg: "rgba(120,144,156,0.1)" },
};

const PRIORITY_CONFIG = {
  FAIBLE:   { label: "Faible",   color: "#78909C" },
  NORMAL:   { label:"Normal",    color: "#033014"},
  MOYENNE:  { label: "Moyenne",  color: "#F59E0B" },
  HAUTE:    { label: "Haute",    color: "#FB8C00" },
  CRITIQUE: { label: "Critique", color: "#E53935" },
};

// ✅ Avatar component مع دعم الصورة
function UserAvatar({ username, profilePictureUrl, size = 28, isDeleted = false }) {
  
  const style = {
    width: `${size}px`, height: `${size}px`, borderRadius: "50%",
    objectFit: "cover", flexShrink: 0,
  };
  if (profilePictureUrl) {
    return (
      <img
        src={`http://localhost:8081${profilePictureUrl}`}
        alt={username}
        style={style}
        onError={(e) => { e.target.style.display = "none"; }}
      />
    );
  }
  return (
    <div style={{
      ...style,
      background: isDeleted
        ? "rgba(211,47,47,0.12)"
        : "linear-gradient(135deg, #34A853, #1E8449)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: `${size * 0.43}px`, fontWeight: "700",
      color: isDeleted ? "#C62828" : "#ffffff",
    }}>
      {isDeleted ? "!" : (username?.charAt(0).toUpperCase() || "?")}
    </div>
  );
}

function StatusBadge({ status }) {
  const c = STATUS_CONFIG[status] || STATUS_CONFIG.EN_ATTENTE;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "5px",
      padding: "4px 10px", borderRadius: "20px",
      background: c.bg, color: c.color,
      fontSize: "12px", fontWeight: "600",
      border: `1px solid ${c.color}40`, width: "fit-content",
    }}>
      <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: c.color }} />
      {c.label}
    </span>
  );
}

function PriorityBadge({ priority }) {
  const c = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.MOYENNE;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "4px",
      padding: "3px 8px", borderRadius: "6px",
      color: c.color, fontSize: "11px", fontWeight: "700",
      background: `${c.color}15`, border: `1px solid ${c.color}30`,
      width: "fit-content",
    }}>
      {c.label}
    </span>
  );
}

function DeleteModal({ rec, onClose, onConfirm }) {
  const { t } = useTranslation();
  
  const [loading, setLoading] = useState(false);
  const handleDelete = async () => {
    setLoading(true);
    try {
      await api.delete(`/admin/reclamations/${rec.id}`);
      onConfirm();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(55,71,79,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
        style={{ background: "#ffffff", border: "1px solid rgba(211,47,47,0.18)", borderRadius: "20px", padding: "32px", width: "100%", maxWidth: "380px", textAlign: "center", boxShadow: "0 24px 80px rgba(0,0,0,0.1)" }}>
        <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "rgba(211,47,47,0.07)", border: "2px solid rgba(211,47,47,0.18)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: "28px" }}>🗑️</div>
        <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#263238", marginBottom: "8px" }}>{t("ui.messages.deleteReclamation")}</h3>
        <p style={{ fontSize: "14px", color: "#78909C", marginBottom: "8px" }}><strong style={{ color: "#2E7D32" }}>{rec?.titre}</strong></p>
        <p style={{ fontSize: "13px", color: "#78909C", marginBottom: "24px" }}>{t("pages.adminreclamations.cette_action_est")} <strong style={{ color: "#C62828" }}>{t("pages.adminreclamations.irreversible")}</strong>.</p>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", background: "#ECEFF1", border: "1px solid #CFD8DC", borderRadius: "10px", cursor: "pointer", color: "#546E7A", fontSize: "14px", fontWeight: "600" }}>{t("ui.actions.cancel")}</button>
          <button onClick={handleDelete} disabled={loading} style={{ flex: 1, padding: "12px", background: loading ? "rgba(211,47,47,0.2)" : "linear-gradient(135deg, #d32f2f, #EF5350)", border: "none", borderRadius: "10px", cursor: loading ? "not-allowed" : "pointer", color: "white", fontSize: "14px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
            {loading ? <><span style={{ width: "14px", height: "14px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />{t("pages.adminreclamations.suppression")}</> : <><MdDelete style={{ fontSize: "16px" }} />{t("ui.actions.delete")}</>}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function AssignModal({ reclamation, techniciens, onClose, onSave }) {
  const { t } = useTranslation();
  
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");

  const handleAssign = async () => {
    if (!selectedId) { setError(t("pages.adminreclamations.veuillez_selectionner_un_technicie")); return; }
    setLoading(true);
    try {
      await adminAPI.assignTechnicien(reclamation.id, selectedId);
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'affectation");
    } finally {
      setLoading(false);
    }
  };

  const agentDisplay = reclamation.agentUsername || "Utilisateur supprimé";
  const agentColor   = reclamation.agentUsername ? "#263238" : "#C62828";

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(55,71,79,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
        style={{ background: "#ffffff", border: "1px solid rgba(52,168,83,0.2)", borderRadius: "20px", padding: "32px", width: "100%", maxWidth: "480px", boxShadow: "0 24px 80px rgba(0,0,0,0.1)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#263238", marginBottom: "4px" }}>{t("pages.adminreclamations.affecter_un_technicien")}</h2>
            <p style={{ fontSize: "13px", color: "#78909C" }}>{t("pages.adminreclamations.reclamation")} <strong style={{ color: "#2E7D32" }}>{reclamation.titre}</strong></p>
          </div>
          <button onClick={onClose} style={{ background: "rgba(211,47,47,0.08)", border: "1px solid rgba(211,47,47,0.18)", borderRadius: "8px", padding: "8px", cursor: "pointer", color: "#C62828", display: "flex", alignItems: "center" }}>
            <MdClose style={{ fontSize: "18px" }} />
          </button>
        </div>

        <div style={{ background: "#F1F8F4", border: "1px solid #E0E7E3", borderRadius: "12px", padding: "16px", marginBottom: "20px" }}>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "8px" }}>
            <StatusBadge status={reclamation.status} />
            <PriorityBadge priority={reclamation.priorite} />
          </div>
          {/* ✅ Agent avec photo */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "8px" }}>
            <UserAvatar
              username={agentDisplay}
              profilePictureUrl={reclamation.agentProfilePictureUrl}
              size={28}
              isDeleted={!reclamation.agentUsername}
            />
            <p style={{ fontSize: "13px", color: "#546E7A", margin: 0 }}>
              Agent: <strong style={{ color: agentColor }}>{agentDisplay}{!reclamation.agentUsername && " ⚠️"}</strong>
            </p>
          </div>
          {reclamation.categorieNom && (
            <p style={{ fontSize: "13px", color: "#546E7A", marginTop: "6px" }}>
              Catégorie: <strong style={{ color: "#263238" }}>{reclamation.categorieNom}</strong>
            </p>
          )}
        </div>

        {error && <div style={{ background: "rgba(211,47,47,0.07)", border: "1px solid rgba(211,47,47,0.2)", borderRadius: "10px", padding: "12px", marginBottom: "16px", color: "#C62828", fontSize: "14px" }}>⚠️ {error}</div>}

        <p style={{ fontSize: "12px", fontWeight: "700", color: "#546E7A", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "10px" }}>{t("ui.titles.selectTechnician")}</p>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "240px", overflowY: "auto", marginBottom: "24px" }}>
          {techniciens.length === 0 ? (
            <p style={{ color: "#90A4AE", fontSize: "13px", textAlign: "center", padding: "20px" }}>{t("ui.empty.techniciansAvail")}</p>
          ) : techniciens.map((tech) => (
            <button key={tech.id} type="button" onClick={() => setSelectedId(tech.id)}
              style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", borderRadius: "12px", border: selectedId === tech.id ? "1.5px solid #34A853" : "1.5px solid #CFD8DC", background: selectedId === tech.id ? "rgba(52,168,83,0.08)" : "#F5F7F6", cursor: "pointer", transition: "all 0.2s", width: "100%", textAlign: "left" }}>
              {/* ✅ Technicien avec photo */}
              <UserAvatar username={tech.username} profilePictureUrl={tech.profilePictureUrl} size={36} />
              <div>
                <p style={{ fontSize: "14px", fontWeight: "600", color: selectedId === tech.id ? "#1E6B2E" : "#263238" }}>{tech.username}</p>
                <p style={{ fontSize: "12px", color: "#90A4AE" }}>{tech.email}</p>
              </div>
              {selectedId === tech.id && <MdCheck style={{ marginLeft: "auto", color: "#34A853", fontSize: "20px" }} />}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={onClose} style={{ flex: 1, padding: "13px", background: "#ECEFF1", border: "1px solid #CFD8DC", borderRadius: "10px", cursor: "pointer", color: "#546E7A", fontSize: "14px", fontWeight: "600" }}>{t("ui.actions.cancel")}</button>
          <button onClick={handleAssign} disabled={loading || !selectedId}
            style={{ flex: 2, padding: "13px", background: loading || !selectedId ? "rgba(52,168,83,0.2)" : "linear-gradient(135deg, #34A853, #1E8449)", border: "none", borderRadius: "10px", cursor: loading || !selectedId ? "not-allowed" : "pointer", color: loading || !selectedId ? "#78909C" : "#ffffff", fontSize: "14px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
            {loading ? <><span style={{ width: "16px", height: "16px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />{t("pages.adminreclamations.affectation")}</> : <><MdEngineering style={{ fontSize: "18px" }} />{t("ui.actions.assign")}</>}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminReclamations() {
  const { t } = useTranslation();
  
  const navigate = useNavigate();

  const [reclamations, setReclamations] = useState([]);
  const [filtered, setFiltered]         = useState([]);
  const [techniciens, setTechniciens]   = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [assignRec, setAssignRec]       = useState(null);
  const [deleteRec, setDeleteRec]       = useState(null);

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    let result = reclamations;
    if (search)
      result = result.filter(r =>
        r.titre?.toLowerCase().includes(search.toLowerCase()) ||
        (r.agentUsername || "Utilisateur supprimé").toLowerCase().includes(search.toLowerCase()) ||
        r.technicienUsername?.toLowerCase().includes(search.toLowerCase())
      );
    if (statusFilter !== "ALL")   result = result.filter(r => r.status   === statusFilter);
    if (priorityFilter !== "ALL") result = result.filter(r => r.priorite === priorityFilter);
    setFiltered(result);
  }, [reclamations, search, statusFilter, priorityFilter]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const recRes = await adminAPI.getAllReclamations();
      setReclamations(recRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAssign = async (rec) => {
    try {
      const res = rec.categorieId
        ? await adminAPI.getTechniciensByCategory(rec.categorieId)
        : await adminAPI.getAllTechniciens();
      setTechniciens(res.data);
    } catch (err) {
      console.error(err);
      setTechniciens([]);
    }
    setAssignRec(rec);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* ── Header ── */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <p style={{ fontSize: "14px", color: "#78909C" }}>
            {reclamations.length} réclamation{reclamations.length > 1 ? "s" : ""} au total
          </p>
        </div>
        <button onClick={fetchAll} style={{ display: "flex", alignItems: "center", gap: "8px", background: "#ffffff", border: "1px solid #CFD8DC", borderRadius: "10px", padding: "10px 16px", color: "#2E7D32", cursor: "pointer", fontSize: "13px", fontWeight: "600", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
          <MdRefresh style={{ fontSize: "18px" }} /> Actualiser
        </button>
      </motion.div>

      {/* ── Stats ── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        {Object.entries(STATUS_CONFIG).map(([key, conf]) => (
          <div key={key} style={{ background: "#ffffff", border: `1px solid ${conf.color}30`, borderRadius: "12px", padding: "14px 20px", display: "flex", alignItems: "center", gap: "12px", flex: "1", minWidth: "140px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: conf.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: conf.color }} />
            </div>
            <div>
              <p style={{ fontSize: "20px", fontWeight: "800", color: "#263238", lineHeight: "1" }}>{reclamations.filter(r => r.status === key).length}</p>
              <p style={{ fontSize: "12px", color: conf.color, fontWeight: "500" }}>{conf.label}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* ── Filters ── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "220px" }}>
          <MdSearch style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#90A4AE", fontSize: "20px" }} />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("ui.search.generic")}
            style={{ width: "100%", background: "#ffffff", border: "1.5px solid #CFD8DC", borderRadius: "10px", padding: "11px 14px 11px 44px", color: "#263238", fontSize: "14px", outline: "none", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}
            onFocus={e => e.target.style.borderColor = "#34A853"}
            onBlur={e  => e.target.style.borderColor = "#CFD8DC"} />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          style={{ background: "#ffffff", border: "1.5px solid #CFD8DC", borderRadius: "10px", padding: "11px 16px", color: "#263238", fontSize: "13px", outline: "none", cursor: "pointer" }}>
          <option value="ALL">{t("ui.filters.allStatuses")}</option>
          {Object.entries(STATUS_CONFIG).map(([key, conf]) => <option key={key} value={key}>{conf.label}</option>)}
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}
          style={{ background: "#ffffff", border: "1.5px solid #CFD8DC", borderRadius: "10px", padding: "11px 16px", color: "#263238", fontSize: "13px", outline: "none", cursor: "pointer" }}>
          <option value="ALL">{t("ui.filters.allPriorities")}</option>
          {Object.entries(PRIORITY_CONFIG).map(([key, conf]) => <option key={key} value={key}>{conf.label}</option>)}
        </select>
      </motion.div>

      {/* ── Table ── */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        style={{ background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "16px", overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2.5fr 1fr 1fr 1.5fr 1.5fr 1.3fr", padding: "14px 20px", background: "#F1F8F4", borderBottom: "1px solid #E0E7E3" }}>
          {["Titre", "Statut", "Priorité", "Agent", "Technicien", "Actions"].map((h) => (
            <span key={h} style={{ fontSize: "11px", fontWeight: "700", color: "#78909C", textTransform: "uppercase", letterSpacing: "0.8px" }}>{h}</span>
          ))}
        </div>

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "60px", gap: "12px", color: "#90A4AE" }}>
            <div style={{ width: "24px", height: "24px", border: "2px solid rgba(52,168,83,0.25)", borderTopColor: "#34A853", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            Chargement...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "60px", textAlign: "center", color: "#90A4AE", fontSize: "14px" }}>{t("ui.empty.reclamationsFound")}</div>
        ) : filtered.map((rec, index) => {
          const agentDisplay   = rec.agentUsername || "Utilisateur supprimé";
          const agentIsDeleted = !rec.agentUsername;

          return (
            <motion.div key={rec.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }}
              style={{ display: "grid", gridTemplateColumns: "2.5fr 1fr 1fr 1.5fr 1.5fr 1.3fr", padding: "14px 20px", borderBottom: index < filtered.length - 1 ? "1px solid #F0F4F2" : "none", alignItems: "center", transition: "background 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.background = "#F7FBF8"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>

              {/* Title + Meta */}
              <div>
                <p style={{ fontSize: "14px", fontWeight: "600", color: "#263238", marginBottom: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "220px" }}>
                  {rec.titre}
                </p>
                <p style={{ fontSize: "11px", color: "#040404", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "220px", marginBottom: "2px" }}>
                  {rec.type}{rec.createdAt && <>{" · "}<span style={{ color: "#040404" }}>{t("pages.admindashboard.cree_le")} </span>{new Date(rec.createdAt).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</>}
                </p>
                {rec.slaBreached && <p style={{ fontSize: "11px", color: "#C62828", fontWeight: "600", margin: 0 }}>{t("pages.adminreclamations.sla_depasse")}</p>}
              </div>

              <StatusBadge status={rec.status} />
              <PriorityBadge priority={rec.priorite} />

              {/* ✅ Agent avec photo */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <UserAvatar
                  username={agentDisplay}
                  profilePictureUrl={rec.agentProfilePictureUrl}
                  size={28}
                  isDeleted={agentIsDeleted}
                />
                <span style={{ fontSize: "13px", color: agentIsDeleted ? "#C62828" : "#546E7A", fontStyle: agentIsDeleted ? "italic" : "normal", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {agentDisplay}
                </span>
              </div>

              {/* ✅ Technicien avec photo */}
              <div>
                {rec.technicienUsername ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <UserAvatar
                      username={rec.technicienUsername}
                      profilePictureUrl={rec.technicienProfilePictureUrl}
                      size={28}
                    />
                    <span style={{ fontSize: "13px", color: "#546E7A" }}>{rec.technicienUsername}</span>
                  </div>
                ) : (
                  <span style={{ fontSize: "12px", color: "#F59E0B", fontWeight: "500" }}>{t("ui.labels.notAssigned")}</span>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: "6px" }}>
                <button onClick={() => navigate(`/admin/reclamations/${rec.id}`)} title={t("ui.actions.viewDetailsShort")}
                  style={{ background: "rgba(52,168,83,0.08)", border: "1px solid rgba(52,168,83,0.2)", borderRadius: "8px", padding: "7px", cursor: "pointer", color: "#2E7D32", display: "flex", alignItems: "center", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(52,168,83,0.18)"; e.currentTarget.style.borderColor = "rgba(52,168,83,0.4)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(52,168,83,0.08)";  e.currentTarget.style.borderColor = "rgba(52,168,83,0.2)"; }}>
                  <MdVisibility style={{ fontSize: "16px" }} />
                </button>
                <button onClick={() => handleOpenAssign(rec)} title={t("pages.adminreclamations.affecter_technicien")}
                  style={{ background: "rgba(52,168,83,0.08)", border: "1px solid rgba(52,168,83,0.2)", borderRadius: "8px", padding: "7px", cursor: "pointer", color: "#34A853", display: "flex", alignItems: "center", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(52,168,83,0.18)"; e.currentTarget.style.borderColor = "rgba(52,168,83,0.4)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(52,168,83,0.08)";  e.currentTarget.style.borderColor = "rgba(52,168,83,0.2)"; }}>
                  <MdEngineering style={{ fontSize: "16px" }} />
                </button>
                <button onClick={() => setDeleteRec(rec)} title="Supprimer"
                  style={{ background: "rgba(211,47,47,0.07)", border: "1px solid rgba(211,47,47,0.18)", borderRadius: "8px", padding: "7px", cursor: "pointer", color: "#C62828", display: "flex", alignItems: "center", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(211,47,47,0.15)"; e.currentTarget.style.borderColor = "rgba(211,47,47,0.35)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(211,47,47,0.07)";  e.currentTarget.style.borderColor = "rgba(211,47,47,0.18)"; }}>
                  <MdDelete style={{ fontSize: "16px" }} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <AnimatePresence>
        {assignRec && <AssignModal reclamation={assignRec} techniciens={techniciens} onClose={() => setAssignRec(null)} onSave={() => { setAssignRec(null); fetchAll(); }} />}
      </AnimatePresence>
      <AnimatePresence>
        {deleteRec && <DeleteModal rec={deleteRec} onClose={() => setDeleteRec(null)} onConfirm={() => { setDeleteRec(null); fetchAll(); }} />}
      </AnimatePresence>
    </div>
  );
}