import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
MdAdd, MdClose, MdBuild, MdCheck, MdRefresh, MdPlayArrow
} from "react-icons/md";
import { technicienAPI } from "../../../services/api";

const STATUS_COLORS = {
EN_COURS:  { color: "#059669", bg: "rgba(5,150,105,0.08)"  },
TERMINEE:  { color: "#10B981", bg: "rgba(16,185,129,0.08)"  },
ANNULEE:   { color: "#EF4444", bg: "rgba(239,68,68,0.08)"  },
};

const TYPE_PANNE_OPTIONS = [
"Disque dur", "RAM", "Carte mère", "Alimentation", "Écran",
"Clavier", "Souris", "Réseau", "Logiciel", "Virus/Malware", "Autre"
];

const ACTION_OPTIONS = [
"Remplacement", "Réparation", "Configuration", "Mise à jour",
"Nettoyage", "Diagnostic", "Formatage", "Installation", "Autre"
];

const INITIAL_FORM = {
reclamationId: "",
typePanne: "",
action: "",
pieceRemplacee: "",
notes: "",
};

// ─────────────────────────────────────────────
// Modal: Nouveau Rapport d"intervention
// ─────────────────────────────────────────────
function NewReportModal({ assignedReclamations, onClose, onSave }) {
const [form, setForm] = useState(INITIAL_FORM);
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

const isFormValid =
form.reclamationId.trim() !== "" &&
form.typePanne.trim() !== "" &&
form.action.trim() !== "";

const handleSubmit = async () => {
if (!isFormValid) {
setError("Veuillez remplir tous les champs obligatoires.");
return;
}
setLoading(true);
setError("");
try {
const payload = {
typePanne:      form.typePanne,
action:         form.action,
pieceRemplacee: form.pieceRemplacee || null,
notes:          form.notes || null,
};
await technicienAPI.createReport(form.reclamationId, payload);
onSave();
setForm(INITIAL_FORM);
} catch (err) {
setError(err.response?.data?.message || "Erreur lors de la création");
} finally {
setLoading(false);
}
};

const inputStyle = {
width: "100%",
background: "#F8FAF9",
border: "1.5px solid #D1E8DF",
borderRadius: "10px",
padding: "11px 14px",
color: "#1A3D2B",
fontSize: "14px",
outline: "none",
boxSizing: "border-box",
};

const labelStyle = {
display: "block",
fontSize: "12px",
fontWeight: "600",
color: "#6B9E84",
marginBottom: "6px",
textTransform: "uppercase",
letterSpacing: "0.5px",
};

return (
<div
style={{
position: "fixed", inset: 0, zIndex: 1000,
background: "rgba(15,40,25,0.45)",
display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
}}
onClick={(e) => e.target === e.currentTarget && onClose()}
>
<motion.div
initial={{ opacity: 0, scale: 0.9, y: 20 }}
animate={{ opacity: 1, scale: 1, y: 0 }}
exit={{ opacity: 0, scale: 0.9, y: 20 }}
style={{
background: "#FFFFFF",
border: "1px solid #C8E6D4",
borderRadius: "20px", padding: "32px",
width: "100%", maxWidth: "520px",
boxShadow: "0 24px 80px rgba(5,100,60,0.12)",
maxHeight: "90vh", overflowY: "auto",
}}
>
{/* Header */}
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
<div>
<h2 style={{ fontSize: "18px", fontWeight: "700", color: "#1A3D2B", marginBottom: "2px" }}>
🔧 Nouveau Rapport
</h2>
<p style={{ fontSize: "12px", color: "#6B9E84" }}>Rapport d"intervention technique</p>
</div>
<button onClick={onClose} style={{
background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
borderRadius: "8px", padding: "8px", cursor: "pointer", color: "#EF4444", display: "flex",
}}>
<MdClose style={{ fontSize: "18px" }} />
</button>
</div>

 
    {/* Error */}
    {error && (
      <div style={{
        background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)',
        borderRadius: '10px', padding: '12px', marginBottom: '16px',
        color: '#DC2626', fontSize: '14px',
      }}>
        ⚠️ {error}
      </div>
    )}

    {/* No assigned reclamations warning */}
    {assignedReclamations.length === 0 && (
      <div style={{
        background: 'rgba(217,119,6,0.06)', border: '1px solid rgba(217,119,6,0.2)',
        borderRadius: '10px', padding: '14px', marginBottom: '16px',
        color: '#B45309', fontSize: '13px', textAlign: 'center',
      }}>
        ⚠️ Aucun ticket assigné disponible.<br />
        <span style={{ fontSize: '12px', color: '#6B9E84' }}>
          Un rapport doit être lié à un ticket qui vous est assigné.
        </span>
      </div>
    )}

    <div>
      {/* Ticket assigné */}
      <div style={{ marginBottom: '14px' }}>
        <label style={labelStyle}>
          Ticket assigné <span style={{ color: '#EF4444' }}>*</span>
        </label>
        <select
          value={form.reclamationId}
          onChange={(e) => setForm({ ...form, reclamationId: e.target.value })}
          style={{ ...inputStyle, cursor: 'pointer', colorScheme: 'light' }}
        >
          <option value="">-- Sélectionner un ticket --</option>
          {assignedReclamations.map(r => (
            <option key={r.id} value={r.id}>
              #{r.id} - {r.titre}
            </option>
          ))}
        </select>
      </div>

      {/* Divider */}
      <div style={{
        height: '1px', background: '#D1E8DF',
        margin: '18px 0', borderRadius: '1px',
      }} />

      <p style={{ fontSize: '11px', color: '#6B9E84', marginBottom: '14px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        📋 Détails du rapport
      </p>

      {/* Type de panne + Action */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
        <div>
          <label style={labelStyle}>
            Type de panne <span style={{ color: '#EF4444' }}>*</span>
          </label>
          <select
            value={form.typePanne}
            onChange={(e) => setForm({ ...form, typePanne: e.target.value })}
            style={{ ...inputStyle, cursor: 'pointer', colorScheme: 'light' }}
          >
            <option value="">-- Sélectionner --</option>
            {TYPE_PANNE_OPTIONS.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle}>
            Action effectuée <span style={{ color: '#EF4444' }}>*</span>
          </label>
          <select
            value={form.action}
            onChange={(e) => setForm({ ...form, action: e.target.value })}
            style={{ ...inputStyle, cursor: 'pointer', colorScheme: 'light' }}
          >
            <option value="">-- Sélectionner --</option>
            {ACTION_OPTIONS.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Pièce remplacée */}
      <div style={{ marginBottom: '14px' }}>
        <label style={labelStyle}>
          Pièce remplacée <span style={{ color: '#6B9E84', fontWeight: '400', textTransform: 'none' }}>(optionnel)</span>
        </label>
        <input
          type="text"
          value={form.pieceRemplacee}
          onChange={(e) => setForm({ ...form, pieceRemplacee: e.target.value })}
          placeholder="Ex: SSD 500GB, RAM 8GB DDR4..."
          style={inputStyle}
          onFocus={(e) => e.target.style.borderColor = '#059669'}
          onBlur={(e) => e.target.style.borderColor = '#D1E8DF'}
        />
      </div>

      {/* Notes */}
      <div style={{ marginBottom: '14px' }}>
        <label style={labelStyle}>
          Notes / Observations <span style={{ color: '#6B9E84', fontWeight: '400', textTransform: 'none' }}>(optionnel)</span>
        </label>
        <textarea
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          placeholder="Observations supplémentaires..."
          rows={2}
          style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
          onFocus={(e) => e.target.style.borderColor = '#059669'}
          onBlur={(e) => e.target.style.borderColor = '#D1E8DF'}
        />
      </div>

      {/* Preview */}
      {(form.typePanne || form.action) && (
        <div style={{
          background: 'rgba(5,150,105,0.05)', border: '1px solid #C8E6D4',
          borderRadius: '10px', padding: '12px', marginBottom: '14px',
        }}>
          <p style={{ fontSize: '11px', color: '#6B9E84', marginBottom: '6px', fontWeight: '600' }}>
            APERÇU DU RAPPORT
          </p>
          <p style={{ fontSize: '13px', color: '#1A3D2B' }}>
            {form.typePanne && <span style={{ color: '#059669' }}>[{form.typePanne}]</span>}
            {form.action && <span> {form.action}</span>}
            {form.pieceRemplacee && <span style={{ color: '#B45309' }}> | Pièce: {form.pieceRemplacee}</span>}
            {form.notes && <span style={{ color: '#6B7280' }}> | {form.notes}</span>}
          </p>
          <p style={{ fontSize: '11px', color: '#6B9E84', marginTop: '6px' }}>
            🕐 dateDebut définie automatiquement au démarrage
          </p>
        </div>
      )}

      {/* Info box */}
      <div style={{
        background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)',
        borderRadius: '10px', padding: '10px 14px', marginBottom: '24px',
      }}>
        <p style={{ fontSize: '12px', color: '#6366F1' }}>
          ⏱️ <strong>dateDebut</strong> = automatique au clic "Démarrer"<br />
          ⏱️ <strong>dateFin</strong> = automatique au clic "Terminer"
        </p>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          type="button" onClick={onClose}
          style={{
            flex: 1, padding: '13px',
            background: '#F0F7F4', border: '1px solid #C8E6D4',
            borderRadius: '10px', cursor: 'pointer', color: '#6B9E84',
            fontSize: '14px', fontWeight: '600',
          }}
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || !isFormValid || assignedReclamations.length === 0}
          style={{
            flex: 2, padding: '13px',
            background: (!isFormValid || loading || assignedReclamations.length === 0)
              ? '#A7D5BF'
              : 'linear-gradient(135deg, #059669, #10B981)',
            border: 'none', borderRadius: '10px',
            cursor: (!isFormValid || loading || assignedReclamations.length === 0) ? 'not-allowed' : 'pointer',
            color: '#FFFFFF', fontSize: '14px', fontWeight: '700',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            opacity: (!isFormValid || assignedReclamations.length === 0) ? 0.65 : 1,
            transition: 'all 0.2s',
          }}
        >
          {loading ? '...' : <><MdBuild style={{ fontSize: '18px' }} /> Créer le rapport</>}
        </button>
      </div>
    </div>
  </motion.div>
</div>
 

);
}

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────
export default function TechnicienInterventions() {
const [interventions, setInterventions] = useState([]);
const [assignedReclamations, setAssignedReclamations] = useState([]);
const [loading, setLoading] = useState(true);
const [showModal, setShowModal] = useState(false);
const [actionLoading, setActionLoading] = useState(null);

useEffect(() => { fetchAll(); }, []);

// ✅ الإصلاح: كل طلب مستقل بدل Promise.all
const fetchAll = async () => {
setLoading(true);
try {
const intRes = await technicienAPI.getMyInterventions();
setInterventions(intRes.data);
} catch (err) {
console.error("Erreur interventions:", err);
}
try {
const recRes = await technicienAPI.getMyAssignedReclamations();
setAssignedReclamations(recRes.data);
} catch (err) {
console.error("Erreur reclamations:", err);
}
setLoading(false);
};

const handleStart = async (id) => {
setActionLoading(id);
try {
await technicienAPI.startIntervention(id);
await fetchAll();
} catch (err) {
console.error(err);
} finally {
setActionLoading(null);
}
};

const handleTerminer = async (id) => {
setActionLoading(id);
try {
await technicienAPI.terminerIntervention(id);
await fetchAll();
} catch (err) {
console.error(err);
} finally {
setActionLoading(null);
}
};

const hasAssigned = assignedReclamations.length > 0;

return (
<div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
{/* Header */}
<motion.div
initial={{ opacity: 0, y: -10 }}
animate={{ opacity: 1, y: 0 }}
style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
>
<div>

<p style={{ fontSize: "14px", color: "#6B9E84" }}>
{interventions.length} intervention{interventions.length > 1 ? "s" : ""}
</p>
</div>
<div style={{ display: "flex", gap: "10px" }}>
<button
onClick={fetchAll}
style={{
display: "flex", alignItems: "center", gap: "6px",
background: "#F0F7F4", border: "1px solid #C8E6D4",
borderRadius: "10px", padding: "10px 14px",
color: "#059669", cursor: "pointer", fontSize: "13px", fontWeight: "600",
}}
>
<MdRefresh style={{ fontSize: "18px" }} />
</button>
<button
onClick={() => setShowModal(true)}
disabled={!hasAssigned}
title={!hasAssigned ? "Aucun ticket assigné disponible" : "Nouveau rapport"}
style={{
display: "flex", alignItems: "center", gap: "8px",
background: hasAssigned
? "linear-gradient(135deg, #059669, #10B981)"
: "#A7D5BF",
border: "none", borderRadius: "12px", padding: "12px 20px",
cursor: hasAssigned ? "pointer" : "not-allowed",
color: "#FFFFFF",
fontSize: "14px", fontWeight: "700",
boxShadow: hasAssigned ? "0 4px 16px rgba(5,150,105,0.2)" : "none",
opacity: hasAssigned ? 1 : 0.6,
}}
>
<MdAdd style={{ fontSize: "20px" }} />
Nouveau rapport
</button>
</div>
</motion.div>

 
  {/* No assigned tickets warning */}
  {!hasAssigned && !loading && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        background: 'rgba(217,119,6,0.06)', border: '1px solid rgba(217,119,6,0.2)',
        borderRadius: '12px', padding: '14px 18px',
        color: '#B45309', fontSize: '13px',
        display: 'flex', alignItems: 'center', gap: '10px',
      }}
    >
      ⚠️ Aucun ticket ne vous est assigné. Contactez un administrateur.
    </motion.div>
  )}

  {/* List */}
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.1 }}
    style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
  >
    {loading ? (
      <div style={{
        display: 'flex', justifyContent: 'center', padding: '60px',
        color: '#6B9E84', gap: '12px', alignItems: 'center',
      }}>
        <div style={{
          width: '24px', height: '24px',
          border: '2px solid #C8E6D4',
          borderTopColor: '#059669', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        Chargement...
      </div>
    ) : interventions.length === 0 ? (
      <div style={{
        background: 'linear-gradient(145deg, #F0F7F4, #E8F5EE)',
        border: '1px solid #C8E6D4',
        borderRadius: '16px', padding: '60px', textAlign: 'center',
      }}>
        <p style={{ fontSize: '32px', marginBottom: '12px' }}>🔧</p>
        <p style={{ fontSize: '16px', fontWeight: '600', color: '#1A3D2B' }}>Aucune intervention</p>
        <p style={{ fontSize: '14px', color: '#6B9E84', marginTop: '8px' }}>
          Créez votre premier rapport depuis un ticket assigné
        </p>
      </div>
    ) : (
      interventions.map((intervention, index) => {
        const sc = STATUS_COLORS[intervention.status] || STATUS_COLORS.EN_COURS;
        const isActing = actionLoading === intervention.id;
        return (
          <motion.div
            key={intervention.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            style={{
              background: 'linear-gradient(145deg, #FFFFFF, #F5FBF7)',
              border: '1px solid #D1E8DF',
              borderRadius: '14px', padding: '18px 20px',
              borderLeft: `3px solid ${sc.color}`,
              boxShadow: '0 2px 8px rgba(5,100,60,0.06)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                    padding: '3px 10px', borderRadius: '20px',
                    background: sc.bg, color: sc.color,
                    fontSize: '11px', fontWeight: '600',
                    border: `1px solid ${sc.color}40`,
                  }}>
                    {intervention.status}
                  </span>
                  {intervention.typePanne && (
                    <span style={{
                      padding: '3px 10px', borderRadius: '20px',
                      background: 'rgba(217,119,6,0.07)', color: '#B45309',
                      fontSize: '11px', fontWeight: '600',
                      border: '1px solid rgba(217,119,6,0.2)',
                    }}>
                      🔩 {intervention.typePanne}
                    </span>
                  )}
                  {intervention.action && (
                    <span style={{
                      padding: '3px 10px', borderRadius: '20px',
                      background: 'rgba(99,102,241,0.07)', color: '#6366F1',
                      fontSize: '11px', fontWeight: '600',
                      border: '1px solid rgba(99,102,241,0.18)',
                    }}>
                      ⚙️ {intervention.action}
                    </span>
                  )}
                </div>

                {intervention.pieceRemplacee && (
                  <p style={{
                    fontSize: '13px', color: '#B45309',
                    marginBottom: '6px', fontWeight: '600',
                  }}>
                    📦 Pièce: {intervention.pieceRemplacee}
                  </p>
                )}

                {intervention.notes && (
                  <p style={{
                    fontSize: '13px', color: '#6B7280',
                    marginBottom: '6px', fontStyle: 'italic',
                  }}>
                    💬 {intervention.notes}
                  </p>
                )}

                <p style={{ fontSize: '12px', color: '#6B9E84' }}>
                  🎫 {intervention.reclamationTitre} · #{intervention.reclamationId}
                  {intervention.dateDebut && (
                    <span> · Début: {new Date(intervention.dateDebut).toLocaleString('fr-FR')}</span>
                  )}
                  {intervention.dateFin && (
                    <span> · Fin: {new Date(intervention.dateFin).toLocaleString('fr-FR')}</span>
                  )}
                </p>
              </div>

              {/* Workflow buttons */}
              <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                {intervention.status === 'EN_ATTENTE' && (
                  <button
                    onClick={() => handleStart(intervention.id)}
                    disabled={isActing}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      background: '#F0F7F4',
                      border: '1px solid #C8E6D4',
                      borderRadius: '10px', padding: '10px 14px',
                      cursor: isActing ? 'not-allowed' : 'pointer',
                      color: '#059669', fontSize: '13px', fontWeight: '600',
                    }}
                  >
                    {isActing ? (
                      <span style={{
                        width: '14px', height: '14px',
                        border: '2px solid #C8E6D4',
                        borderTopColor: '#059669', borderRadius: '50%',
                        animation: 'spin 0.8s linear infinite', display: 'inline-block',
                      }} />
                    ) : <MdPlayArrow style={{ fontSize: '16px' }} />}
                    Démarrer
                  </button>
                )}

                {intervention.status === 'EN_COURS' && (
                  <button
                    onClick={() => handleTerminer(intervention.id)}
                    disabled={isActing}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      background: 'rgba(16,185,129,0.08)',
                      border: '1px solid rgba(16,185,129,0.25)',
                      borderRadius: '10px', padding: '10px 14px',
                      cursor: isActing ? 'not-allowed' : 'pointer',
                      color: '#059669', fontSize: '13px', fontWeight: '600',
                    }}
                  >
                    {isActing ? (
                      <span style={{
                        width: '14px', height: '14px',
                        border: '2px solid rgba(16,185,129,0.3)',
                        borderTopColor: '#10B981', borderRadius: '50%',
                        animation: 'spin 0.8s linear infinite', display: 'inline-block',
                      }} />
                    ) : <MdCheck style={{ fontSize: '16px' }} />}
                    Terminer
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        );
      })
    )}
  </motion.div>

  <AnimatePresence>
    {showModal && (
      <NewReportModal
        assignedReclamations={assignedReclamations}
        onClose={() => setShowModal(false)}
        onSave={() => { setShowModal(false); fetchAll(); }}
      />
    )}
  </AnimatePresence>
</div>
 

);
}