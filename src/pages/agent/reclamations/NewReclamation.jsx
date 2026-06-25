import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
MdArrowBack, MdSend, MdAttachFile,
MdClose, MdEdit
} from "react-icons/md";
import { agentAPI } from "../../../services/api";

export default function NewReclamation({ editMode = false }) {
const navigate = useNavigate();
const { id } = useParams();
const [categories, setCategories]   = useState([]);
const [loading, setLoading]         = useState(false);
const [loadingData, setLoadingData] = useState(editMode);
const [error, setError]             = useState("");
const [files, setFiles]             = useState([]);
const [form, setForm] = useState({
titre: "", description: "",
priorite: "MOYENNE", categorieId: "",
});

useEffect(() => {
agentAPI.getCategories()
.then(res => setCategories(res.data))
.catch(console.error);
}, []);

useEffect(() => {
if (!editMode || !id) return;
setLoadingData(true);
agentAPI.getReclamationById(id)
.then(res => {
const r = res.data;
setForm({
titre:       r.titre       || "",
description: r.description || "",
priorite:    r.priorite    || "MOYENNE",
categorieId: r.categorieId ? String(r.categorieId) : "",
});
})
.catch(() => setError("Impossible de charger la réclamation"))
.finally(() => setLoadingData(false));
}, [editMode, id]);

const handleSubmit = async (e) => {
e.preventDefault();
if (!form.titre || !form.description) {
setError("Titre et description sont obligatoires");
return;
}
setLoading(true);
setError("");

 
try {
  if (editMode) {
    await agentAPI.updateReclamation(id, {
      ...form,
      categorieId: form.categorieId || null,
    });

    if (files.length > 0) {
      await Promise.allSettled(
        files.map(file => agentAPI.uploadFichier(id, file))
      );
    }

    navigate(`/agent/reclamations/${id}`);
  } else {
    const res = await agentAPI.createReclamation({
      ...form,
      categorieId: form.categorieId || null,
    });
    const recId = res.data.id;

    if (files.length > 0) {
      await Promise.allSettled(
        files.map(file => agentAPI.uploadFichier(recId, file))
      );
    }

    navigate("/agent/reclamations");
  }
} catch (err) {
  setError(err.response?.data?.message || "Une erreur est survenue");
} finally {
  setLoading(false);
}
 

};

const handleFileChange = (e) => setFiles(prev => [...prev, ...Array.from(e.target.files)]);
const removeFile = (index) => setFiles(prev => prev.filter((_, i) => i !== index));

const PRIORITIES = [
{ value: "FAIBLE",   label: "Faible",   color: "#6b9e85" },
{ value: "NORMAL",   label: "NORMAL",   color: "#033014" },
{ value: "MOYENNE",  label: "Moyenne",  color: "#d97706" },
{ value: "HAUTE",    label: "Haute",    color: "#f59e0b" },
{ value: "CRITIQUE", label: "Critique", color: "#ef4444" },
];

if (loadingData) {
return (
<div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "80px", color: "#6b9e85", gap: "12px" }}>
<div style={{
width: "24px", height: "24px",
border: "2px solid rgba(14,159,110,0.25)", borderTopColor: "#0e9f6e",
borderRadius: "50%", animation: "spin 0.8s linear infinite",
}} />
Chargement...
<style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
</div>
);
}

return (
<div style={{ maxWidth: "680px", margin: "0 auto" }}>

 
  {/* Header */}
  <motion.div
    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
    style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "28px" }}
  >
    <button
      onClick={() => navigate(-1)}
      style={{
        background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.18)",
        borderRadius: "10px", padding: "10px",
        cursor: "pointer", color: "#6b9e85", display: "flex", alignItems: "center",
      }}
    >
      <MdArrowBack style={{ fontSize: "20px" }} />
    </button>
    <div>
      <h1 style={{ fontSize: "22px", fontWeight: "800", color: "#1a3c2e", marginBottom: "2px" }}>
        {editMode ? "Modifier la Réclamation ✏️" : "Nouvelle Réclamation 📝"}
      </h1>
      <p style={{ fontSize: "13px", color: "#6b9e85" }}>
        {editMode ? `Modification de la réclamation #${id}` : "Décrivez votre problème en détail"}
      </p>
    </div>
  </motion.div>

  <motion.div
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.1 }}
    style={{
      background: "linear-gradient(145deg, #ffffff, #f4faf7)",
      border: editMode
        ? "1px solid rgba(217,119,6,0.2)"
        : "1px solid rgba(14,159,110,0.18)",
      borderRadius: "20px", padding: "32px",
      boxShadow: "0 4px 24px rgba(14,159,110,0.07)",
    }}
  >
    {error && (
      <div style={{
        background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)",
        borderRadius: "10px", padding: "12px 16px",
        marginBottom: "24px", color: "#dc2626", fontSize: "14px",
      }}>
         {error}
      </div>
    )}

    <form onSubmit={handleSubmit}>

      {/* Titre */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#6b9e85", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
          Titre *
        </label>
        <input
          type="text"
          value={form.titre}
          onChange={(e) => setForm({ ...form, titre: e.target.value })}
          placeholder="Ex: Écran ne s'allume pas"
          style={{
            width: "100%", background: "#ffffff",
            border: "1.5px solid rgba(14,159,110,0.2)",
            borderRadius: "12px", padding: "13px 16px",
            color: "#1a3c2e", fontSize: "15px", outline: "none",
            transition: "all 0.2s", boxSizing: "border-box",
          }}
          onFocus={(e) => e.target.style.borderColor = "#0e9f6e"}
          onBlur={(e) => e.target.style.borderColor = "rgba(14,159,110,0.2)"}
        />
      </div>

      {/* Description */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#6b9e85", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
          Description *
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Décrivez le problème en détail..."
          rows={5}
          style={{
            width: "100%", background: "#ffffff",
            border: "1.5px solid rgba(14,159,110,0.2)",
            borderRadius: "12px", padding: "13px 16px",
            color: "#1a3c2e", fontSize: "14px", outline: "none",
            resize: "vertical", fontFamily: "inherit",
            lineHeight: "1.6", transition: "all 0.2s", boxSizing: "border-box",
          }}
          onFocus={(e) => e.target.style.borderColor = "#0e9f6e"}
          onBlur={(e) => e.target.style.borderColor = "rgba(14,159,110,0.2)"}
        />
      </div>

      {/* Priorité */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#6b9e85", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
          Priorité
        </label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "8px" }}>
          {PRIORITIES.map((p) => (
            <button
              key={p.value} type="button"
              onClick={() => setForm({ ...form, priorite: p.value })}
              style={{
                padding: "12px 8px", borderRadius: "12px",
                border: form.priorite === p.value ? `1.5px solid ${p.color}` : "1.5px solid rgba(14,159,110,0.15)",
                background: form.priorite === p.value ? `${p.color}12` : "#ffffff",
                color: form.priorite === p.value ? p.color : "#8db8a4",
                fontSize: "13px", fontWeight: "700",
                cursor: "pointer", transition: "all 0.2s",
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Catégorie */}
      {categories.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#6b9e85", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Catégorie
          </label>
          <select
            value={form.categorieId}
            onChange={(e) => setForm({ ...form, categorieId: e.target.value })}
            style={{
              width: "100%", background: "#ffffff",
              border: "1.5px solid rgba(14,159,110,0.2)",
              borderRadius: "12px", padding: "13px 16px",
              color: form.categorieId ? "#1a3c2e" : "#8db8a4",
              fontSize: "14px", outline: "none", cursor: "pointer",
              boxSizing: "border-box",
            }}
          >
            <option value="">-- Sélectionner une catégorie --</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.nom}</option>
            ))}
          </select>
        </div>
      )}

      {/* Fichiers */}
      <div style={{ marginBottom: "28px" }}>
        <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#6b9e85", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
          {editMode ? "Ajouter des pièces jointes" : "Pièces jointes"}
        </label>
        <label style={{
          display: "flex", alignItems: "center", gap: "10px",
          padding: "14px 16px", borderRadius: "12px",
          border: "1.5px dashed rgba(14,159,110,0.3)",
          background: "rgba(14,159,110,0.03)",
          cursor: "pointer", transition: "all 0.2s",
          color: "#6b9e85", fontSize: "14px",
        }}>
          <MdAttachFile style={{ fontSize: "20px", color: "#0e9f6e" }} />
          Cliquer pour joindre des fichiers
          <input type="file" multiple onChange={handleFileChange} style={{ display: "none" }} accept="image/*,.pdf,.doc,.docx" />
        </label>
        {files.length > 0 && (
          <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
            {files.map((file, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                background: "rgba(14,159,110,0.05)", border: "1px solid rgba(14,159,110,0.15)",
                borderRadius: "8px", padding: "8px 12px",
              }}>
                <span style={{ fontSize: "13px", color: "#4a7d63" }}>📎 {file.name}</span>
                <button type="button" onClick={() => removeFile(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444", display: "flex", padding: "2px" }}>
                  <MdClose style={{ fontSize: "16px" }} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        style={{
          width: "100%",
          background: loading
            ? "rgba(14,159,110,0.3)"
            : editMode
              ? "linear-gradient(135deg, #d97706, #b45309)"
              : "linear-gradient(135deg, #0e9f6e, #057a55)",
          border: "none", borderRadius: "12px",
          padding: "15px", cursor: loading ? "not-allowed" : "pointer",
          color: "#ffffff", fontSize: "16px", fontWeight: "700",
          boxShadow: loading ? "none" : editMode
            ? "0 8px 24px rgba(217,119,6,0.25)"
            : "0 8px 24px rgba(14,159,110,0.25)",
          display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
          transition: "all 0.3s",
        }}
      >
        {loading ? (
          <>
            <span style={{
              width: "18px", height: "18px",
              border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white",
              borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block",
            }} />
            {editMode ? "Modification..." : "Envoi en cours..."}
          </>
        ) : editMode ? (
          <><MdEdit style={{ fontSize: "20px" }} /> Enregistrer les modifications</>
        ) : (
          <><MdSend style={{ fontSize: "20px" }} /> Soumettre la réclamation</>
        )}
      </button>

    </form>
  </motion.div>

  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
</div>
 

);
}