import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MdEdit, MdDelete, MdSend, MdAdd,
  MdAccessTime, MdWarning,
  MdClose, MdSave, MdDrafts, MdLabel, MdBuild
} from "react-icons/md";
import { agentAPI } from "../../../services/api";

const STATUS_COLOR = {
  BROUILLON: { bg: "rgba(201,168,76,0.1)", color: "#C9A84C", border: "rgba(201,168,76,0.2)" },
};

const PRIORITE_COLOR = {
  HAUTE:   { bg: "rgba(239,68,68,0.1)",   color: "#EF4444" },
  MOYENNE: { bg: "rgba(201,168,76,0.1)",  color: "#C9A84C" },
  BASSE:   { bg: "rgba(34,197,94,0.1)",   color: "#22C55E" },
};

const TYPE_OPTIONS = ["MATERIEL", "LOGICIEL", "RESEAU", "ACCES"];
const PRIORITE_OPTIONS = ["HAUTE", "MOYENNE", "BASSE"];

const inputStyle = {
  width: "100%",
  background: "rgba(10,31,19,0.8)",
  border: "1.5px solid rgba(27,107,58,0.25)",
  borderRadius: "10px",
  padding: "11px 14px",
  color: "#F8FAFC",
  fontSize: "14px",
  outline: "none",
  transition: "border-color 0.2s",
  boxSizing: "border-box",
};

const labelStyle = {
  display: "block",
  fontSize: "11px",
  fontWeight: "700",
  color: "#64947a",
  marginBottom: "6px",
  textTransform: "uppercase",
  letterSpacing: "0.6px",
};

function BrouillonModal({
  title, subtitle, icon,
  form, setForm,
  categories,
  onClose, onSave, onSaveAndPublish,
  saveLoading, publishLoading,
  isEdit = false,
}) {
  const isComplete = form.titre.trim() && form.description.trim() && form.type;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center",
        justifyContent: "center", zIndex: 1000,
        padding: "20px",
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "linear-gradient(145deg, #0d2b18, #0f2419)",
          border: "1px solid rgba(27,107,58,0.3)",
          borderRadius: "20px", padding: "28px",
          width: "100%", maxWidth: "520px",
          maxHeight: "90vh", overflowY: "auto",
          boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "40px", height: "40px", borderRadius: "10px",
              background: "linear-gradient(135deg, rgba(27,107,58,0.4), rgba(45,134,83,0.2))",
              border: "1px solid rgba(27,107,58,0.3)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {icon}
            </div>
            <div>
              <h2 style={{ fontSize: "16px", fontWeight: "800", color: "#F8FAFC", marginBottom: "2px" }}>{title}</h2>
              <p style={{ fontSize: "12px", color: "#64947a" }}>{subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: "32px", height: "32px", borderRadius: "8px",
              background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: "#fc8181",
            }}
          >
            <MdClose style={{ fontSize: "18px" }} />
          </button>
        </div>

        {/* Titre */}
        <div style={{ marginBottom: "16px" }}>
          <label style={labelStyle}>Titre *</label>
          <input
            type="text"
            placeholder="Titre de la réclamation..."
            value={form.titre}
            onChange={(e) => setForm({ ...form, titre: e.target.value })}
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = "#1B6B3A"}
            onBlur={(e) => e.target.style.borderColor = "rgba(27,107,58,0.25)"}
          />
        </div>

        {/* Description */}
        <div style={{ marginBottom: "16px" }}>
          <label style={labelStyle}>Description *</label>
          <textarea
            placeholder="Décrivez votre problème..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={4}
            style={{ ...inputStyle, resize: "vertical", lineHeight: "1.6" }}
            onFocus={(e) => e.target.style.borderColor = "#1B6B3A"}
            onBlur={(e) => e.target.style.borderColor = "rgba(27,107,58,0.25)"}
          />
        </div>

        {/* Type + Priorité */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
          <div>
            <label style={labelStyle}>Type *</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              style={{ ...inputStyle, cursor: "pointer" }}
              onFocus={(e) => e.target.style.borderColor = "#1B6B3A"}
              onBlur={(e) => e.target.style.borderColor = "rgba(27,107,58,0.25)"}
            >
              <option value="">— Choisir —</option>
              {TYPE_OPTIONS.map(t => (
                <option key={t} value={t} style={{ background: "#0d2b18" }}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Priorité</label>
            <select
              value={form.priorite}
              onChange={(e) => setForm({ ...form, priorite: e.target.value })}
              style={{ ...inputStyle, cursor: "pointer" }}
              onFocus={(e) => e.target.style.borderColor = "#1B6B3A"}
              onBlur={(e) => e.target.style.borderColor = "rgba(27,107,58,0.25)"}
            >
              {PRIORITE_OPTIONS.map(p => (
                <option key={p} value={p} style={{ background: "#0d2b18" }}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Catégorie */}
        {categories.length > 0 && (
          <div style={{ marginBottom: "20px" }}>
            <label style={labelStyle}>
              Catégorie <span style={{ color: "#64947a", textTransform: "none", fontWeight: "400" }}>(optionnel)</span>
            </label>
            <select
              value={form.categorieId}
              onChange={(e) => setForm({ ...form, categorieId: e.target.value })}
              style={{ ...inputStyle, cursor: "pointer" }}
              onFocus={(e) => e.target.style.borderColor = "#1B6B3A"}
              onBlur={(e) => e.target.style.borderColor = "rgba(27,107,58,0.25)"}
            >
              <option value="">— Aucune catégorie —</option>
              {categories.map(c => (
                <option key={c.id} value={c.id} style={{ background: "#0d2b18" }}>{c.nom}</option>
              ))}
            </select>
          </div>
        )}

        <div style={{ height: "1px", background: "rgba(27,107,58,0.15)", marginBottom: "20px" }} />

        {/* Boutons */}
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: "12px",
              background: "rgba(27,107,58,0.08)",
              border: "1px solid rgba(27,107,58,0.2)",
              borderRadius: "10px", color: "#64947a",
              fontSize: "13px", fontWeight: "600", cursor: "pointer",
            }}
          >
            Annuler
          </button>

          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={onSave}
            disabled={saveLoading || publishLoading}
            style={{
              flex: 2, padding: "12px",
              background: saveLoading ? "rgba(27,107,58,0.4)" : "linear-gradient(135deg, #1B6B3A, #2D8653)",
              border: "none", borderRadius: "10px",
              color: "#F8FAFC", fontSize: "13px", fontWeight: "700",
              cursor: saveLoading ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              boxShadow: saveLoading ? "none" : "0 4px 16px rgba(27,107,58,0.3)",
            }}
          >
            {saveLoading
              ? <span style={{ width: "14px", height: "14px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />
              : <MdSave style={{ fontSize: "16px" }} />
            }
            {isEdit ? "Mettre à jour" : "Sauvegarder"}
          </motion.button>

          {isEdit && (
            <motion.button
              whileHover={{ scale: isComplete ? 1.02 : 1 }}
              whileTap={{ scale: isComplete ? 0.98 : 1 }}
              onClick={isComplete ? onSaveAndPublish : undefined}
              disabled={!isComplete || saveLoading || publishLoading}
              title={!isComplete ? "Remplissez titre, description et type" : "Soumettre"}
              style={{
                flex: 2, padding: "12px",
                background: !isComplete
                  ? "rgba(27,107,58,0.15)"
                  : publishLoading ? "rgba(34,197,94,0.4)" : "linear-gradient(135deg, #16a34a, #22C55E)",
                border: !isComplete ? "1px solid rgba(27,107,58,0.2)" : "none",
                borderRadius: "10px",
                color: !isComplete ? "#64947a" : "#fff",
                fontSize: "13px", fontWeight: "700",
                cursor: !isComplete ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                boxShadow: !isComplete ? "none" : "0 4px 16px rgba(34,197,94,0.3)",
                opacity: saveLoading ? 0.6 : 1,
              }}
            >
              {publishLoading
                ? <span style={{ width: "14px", height: "14px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />
                : <MdSend style={{ fontSize: "16px" }} />
              }
              Soumettre
            </motion.button>
          )}
        </div>

        {isEdit && !isComplete && (
          <p style={{ fontSize: "11px", color: "#64947a", textAlign: "center", marginTop: "10px", display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}>
            <MdWarning style={{ fontSize: "13px", color: "#C9A84C" }} />
            Remplissez titre, description et type pour pouvoir soumettre
          </p>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function AgentBrouillons() {
  const [brouillons, setBrouillons]         = useState([]);
  const [loading, setLoading]               = useState(true);
  const [actionId, setActionId]             = useState(null);
  const [error, setError]                   = useState("");
  const [success, setSuccess]               = useState("");
  const [confirmDelete, setConfirmDelete]   = useState(null);
  const [categories, setCategories]         = useState([]);

  const [showNewModal, setShowNewModal]     = useState(false);
  const [saveLoading, setSaveLoading]       = useState(false);
  const [newForm, setNewForm]               = useState({
    titre: "", description: "", type: "", priorite: "MOYENNE", categorieId: "",
  });

  const [showEditModal, setShowEditModal]   = useState(false);
  const [editLoading, setEditLoading]       = useState(false);
  const [publishLoading, setPublishLoading] = useState(false);
  const [editingId, setEditingId]           = useState(null);
  const [editForm, setEditForm]             = useState({
    titre: "", description: "", type: "", priorite: "MOYENNE", categorieId: "",
  });

  useEffect(() => { fetchBrouillons(); fetchCategories(); }, []);

  const fetchBrouillons = async () => {
    setLoading(true);
    try { const res = await agentAPI.getBrouillons(); setBrouillons(res.data); }
    catch { showMsg("Erreur lors du chargement des brouillons", true); }
    finally { setLoading(false); }
  };

  const fetchCategories = async () => {
    try { const res = await agentAPI.getCategories(); setCategories(res.data); } catch {}
  };

  const showMsg = (msg, isError = false) => {
    if (isError) { setError(msg); setTimeout(() => setError(""), 4000); }
    else         { setSuccess(msg); setTimeout(() => setSuccess(""), 3000); }
  };

  const handleSaveBrouillon = async () => {
    if (!newForm.titre.trim()) return showMsg("Veuillez entrer un titre", true);
    setSaveLoading(true);
    try {
      const res = await agentAPI.saveBrouillon({
        titre: newForm.titre, description: newForm.description,
        type: newForm.type || null, priorite: newForm.priorite,
        categorieId: newForm.categorieId || null,
      });
      setBrouillons(prev => [res.data, ...prev]);
      showMsg("Brouillon sauvegardé");
      setShowNewModal(false);
      setNewForm({ titre: "", description: "", type: "", priorite: "MOYENNE", categorieId: "" });
    } catch (err) {
      showMsg(err.response?.data?.message || "Erreur lors de la sauvegarde", true);
    } finally { setSaveLoading(false); }
  };

  const openEditModal = (b) => {
    setEditingId(b.id);
    setEditForm({
      titre:       b.titre       || "",
      description: b.description || "",
      type:        b.type        || "",
      priorite:    b.priorite    || "MOYENNE",
      categorieId: b.categorieId ? String(b.categorieId) : "",
    });
    setShowEditModal(true);
  };

  const handleUpdateBrouillon = async () => {
    if (!editForm.titre.trim()) return showMsg("Veuillez entrer un titre", true);
    setEditLoading(true);
    try {
      const res = await agentAPI.updateBrouillon(editingId, {
        titre: editForm.titre, description: editForm.description,
        type: editForm.type || null, priorite: editForm.priorite,
        categorieId: editForm.categorieId || null,
      });
      setBrouillons(prev => prev.map(b => b.id === editingId ? res.data : b));
      showMsg("Brouillon mis à jour");
      setShowEditModal(false);
    } catch (err) {
      showMsg(err.response?.data?.message || "Erreur lors de la mise à jour", true);
    } finally { setEditLoading(false); }
  };

  const handleUpdateAndPublish = async () => {
    setPublishLoading(true);
    try {
      await agentAPI.updateBrouillon(editingId, {
        titre: editForm.titre, description: editForm.description,
        type: editForm.type || null, priorite: editForm.priorite,
        categorieId: editForm.categorieId || null,
      });
      await agentAPI.publishBrouillon(editingId);
      setBrouillons(prev => prev.filter(b => b.id !== editingId));
      showMsg("Réclamation soumise avec succès");
      setShowEditModal(false);
    } catch (err) {
      showMsg(err.response?.data?.message || "Erreur lors de la soumission", true);
    } finally { setPublishLoading(false); }
  };

  const handlePublish = async (id) => {
    setActionId(id);
    try {
      await agentAPI.publishBrouillon(id);
      setBrouillons(prev => prev.filter(b => b.id !== id));
      showMsg("Réclamation soumise");
    } catch (err) {
      showMsg(err.response?.data?.message || "Erreur lors de la soumission", true);
    } finally { setActionId(null); }
  };

  const handleDelete = async (id) => {
    setActionId(id);
    try {
      await agentAPI.deleteBrouillon(id);
      setBrouillons(prev => prev.filter(b => b.id !== id));
      setConfirmDelete(null);
      showMsg("Brouillon supprimé");
    } catch {
      showMsg("Erreur lors de la suppression", true);
    } finally { setActionId(null); }
  };

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: "800", color: "#F8FAFC", marginBottom: "4px", display: "flex", alignItems: "center", gap: "10px" }}>
            <MdDrafts style={{ fontSize: "26px", color: "#22C55E" }} /> Mes Brouillons
          </h1>
          <p style={{ fontSize: "14px", color: "#64947a" }}>Réclamations sauvegardées mais non soumises</p>
        </div>
        {brouillons.length > 0 && (
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => setShowNewModal(true)}
            style={{ display: "flex", alignItems: "center", gap: "8px", background: "linear-gradient(135deg, #1B6B3A, #2D8653)", border: "none", borderRadius: "10px", padding: "11px 18px", color: "#F8FAFC", fontSize: "14px", fontWeight: "600", cursor: "pointer", boxShadow: "0 4px 16px rgba(27,107,58,0.3)", flexShrink: 0 }}>
            <MdAdd style={{ fontSize: "20px" }} /> Nouveau brouillon
          </motion.button>
        )}
      </motion.div>

      {/* Alerts */}
      <AnimatePresence>
        {success && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: "10px", padding: "12px 16px", marginBottom: "16px", color: "#22C55E", fontSize: "14px" }}>
            {success}
          </motion.div>
        )}
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "10px", padding: "12px 16px", marginBottom: "16px", color: "#fc8181", fontSize: "14px", display: "flex", alignItems: "center", gap: "6px" }}>
            <MdWarning style={{ fontSize: "16px" }} /> {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "#64947a" }}>
          <span style={{ width: "32px", height: "32px", border: "3px solid rgba(27,107,58,0.2)", borderTopColor: "#22C55E", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block", marginBottom: "12px" }} />
          <p>Chargement...</p>
        </div>

      ) : brouillons.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ background: "linear-gradient(145deg, #0d2b18, #132E1C)", border: "1px solid rgba(27,107,58,0.25)", borderRadius: "20px", padding: "70px 24px", textAlign: "center" }}>
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }} style={{ marginBottom: "20px" }}>
            <div style={{ width: "80px", height: "80px", borderRadius: "20px", background: "linear-gradient(135deg, rgba(27,107,58,0.3), rgba(45,134,83,0.15))", border: "1px solid rgba(27,107,58,0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto" }}>
              <MdDrafts style={{ fontSize: "40px", color: "#22C55E" }} />
            </div>
          </motion.div>
          <h3 style={{ color: "#F8FAFC", fontSize: "20px", fontWeight: "700", marginBottom: "10px" }}>Aucun brouillon pour l'instant</h3>
          <p style={{ color: "#64947a", fontSize: "14px", maxWidth: "340px", margin: "0 auto 32px" }}>
            Sauvegardez vos réclamations en cours de rédaction et soumettez-les quand vous êtes prêt.
          </p>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setShowNewModal(true)}
            style={{ display: "inline-flex", alignItems: "center", gap: "10px", background: "linear-gradient(135deg, #1B6B3A, #2D8653)", border: "none", borderRadius: "12px", padding: "14px 28px", color: "#F8FAFC", fontSize: "15px", fontWeight: "700", cursor: "pointer", boxShadow: "0 8px 24px rgba(27,107,58,0.35)" }}>
            <MdAdd style={{ fontSize: "22px" }} /> Créer un brouillon
          </motion.button>
        </motion.div>

      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {brouillons.map((b, index) => {
            const isComplete = b.titre && b.description && b.type;
            return (
              <motion.div key={b.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                style={{ background: "linear-gradient(145deg, #0d2b18, #132E1C)", border: "1px solid rgba(27,107,58,0.25)", borderRadius: "14px", padding: "20px" }}>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#F8FAFC", marginBottom: "4px" }}>
                      {b.titre || <span style={{ color: "#64947a", fontStyle: "italic" }}>Sans titre</span>}
                    </h3>
                    <p style={{ fontSize: "13px", color: "#64947a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "400px" }}>
                      {b.description || "Aucune description"}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                    {b.priorite && (
                      <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", background: PRIORITE_COLOR[b.priorite]?.bg, color: PRIORITE_COLOR[b.priorite]?.color }}>
                        {b.priorite}
                      </span>
                    )}
                    <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", background: STATUS_COLOR.BROUILLON.bg, color: STATUS_COLOR.BROUILLON.color, border: `1px solid ${STATUS_COLOR.BROUILLON.border}`, display: "flex", alignItems: "center", gap: "4px" }}>
                      <MdDrafts style={{ fontSize: "12px" }} /> Brouillon
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "16px", marginBottom: "16px", flexWrap: "wrap" }}>
                  {b.categorieNom && (
                    <span style={{ fontSize: "12px", color: "#64947a", display: "flex", alignItems: "center", gap: "4px" }}>
                      <MdLabel style={{ fontSize: "14px" }} /> {b.categorieNom}
                    </span>
                  )}
                  {b.type && (
                    <span style={{ fontSize: "12px", color: "#64947a", display: "flex", alignItems: "center", gap: "4px" }}>
                      <MdBuild style={{ fontSize: "14px" }} /> {b.type}
                    </span>
                  )}
                  <span style={{ fontSize: "12px", color: "#64947a", display: "flex", alignItems: "center", gap: "4px" }}>
                    <MdAccessTime style={{ fontSize: "14px" }} /> {formatDate(b.updatedAt)}
                  </span>
                </div>

                {!isComplete && (
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: "8px", padding: "8px 12px", marginBottom: "16px" }}>
                    <MdWarning style={{ color: "#EF4444", fontSize: "16px" }} />
                    <span style={{ fontSize: "12px", color: "#fc8181" }}>
                      Incomplet — cliquez sur <strong>Modifier</strong> pour compléter les champs
                    </span>
                  </div>
                )}

                <div style={{ display: "flex", gap: "8px" }}>
                  <button onClick={() => openEditModal(b)}
                    style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.2)", borderRadius: "8px", padding: "9px", color: "#C9A84C", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>
                    <MdEdit style={{ fontSize: "16px" }} /> Modifier
                  </button>

                  <button
                    disabled={actionId === b.id || !isComplete}
                    onClick={() => isComplete && handlePublish(b.id)}
                    style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", background: !isComplete ? "rgba(27,107,58,0.2)" : "linear-gradient(135deg, #1B6B3A, #2D8653)", border: "none", borderRadius: "8px", padding: "9px", color: "#F8FAFC", fontSize: "13px", fontWeight: "600", cursor: !isComplete ? "not-allowed" : "pointer", opacity: actionId === b.id ? 0.6 : 1 }}>
                    {actionId === b.id
                      ? <span style={{ width: "14px", height: "14px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />
                      : <><MdSend style={{ fontSize: "16px" }} /> Soumettre</>
                    }
                  </button>

                  <button disabled={actionId === b.id} onClick={() => setConfirmDelete(b.id)}
                    style={{ width: "40px", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "8px", padding: "9px", color: "#EF4444", cursor: "pointer" }}>
                    <MdDelete style={{ fontSize: "18px" }} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal Nouveau */}
      <AnimatePresence>
        {showNewModal && (
          <BrouillonModal
            title="Nouveau brouillon"
            subtitle="Sera sauvegardé sans être soumis"
            icon={<MdDrafts style={{ fontSize: "22px", color: "#22C55E" }} />}
            form={newForm} setForm={setNewForm}
            categories={categories}
            onClose={() => setShowNewModal(false)}
            onSave={handleSaveBrouillon}
            saveLoading={saveLoading} publishLoading={false}
            isEdit={false}
          />
        )}
      </AnimatePresence>

      {/* Modal Modifier */}
      <AnimatePresence>
        {showEditModal && (
          <BrouillonModal
            title="Modifier le brouillon"
            subtitle="Modifiez puis sauvegardez ou soumettez directement"
            icon={<MdEdit style={{ fontSize: "22px", color: "#C9A84C" }} />}
            form={editForm} setForm={setEditForm}
            categories={categories}
            onClose={() => setShowEditModal(false)}
            onSave={handleUpdateBrouillon}
            onSaveAndPublish={handleUpdateAndPublish}
            saveLoading={editLoading} publishLoading={publishLoading}
            isEdit={true}
          />
        )}
      </AnimatePresence>

      {/* Confirm Delete */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
            onClick={() => setConfirmDelete(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{ background: "linear-gradient(145deg, #0d2b18, #132E1C)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "16px", padding: "28px", maxWidth: "360px", width: "90%", textAlign: "center" }}>
              <MdDelete style={{ fontSize: "40px", color: "#EF4444", marginBottom: "12px" }} />
              <h3 style={{ color: "#F8FAFC", fontSize: "16px", fontWeight: "700", marginBottom: "8px" }}>Supprimer ce brouillon?</h3>
              <p style={{ color: "#64947a", fontSize: "13px", marginBottom: "24px" }}>Cette action est irréversible.</p>
              <div style={{ display: "flex", gap: "12px" }}>
                <button onClick={() => setConfirmDelete(null)}
                  style={{ flex: 1, padding: "10px", background: "rgba(27,107,58,0.1)", border: "1px solid rgba(27,107,58,0.2)", borderRadius: "8px", color: "#64947a", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>
                  Annuler
                </button>
                <button onClick={() => handleDelete(confirmDelete)}
                  style={{ flex: 1, padding: "10px", background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", color: "#EF4444", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>
                  Supprimer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}