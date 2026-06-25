import { useState } from "react";
import { motion } from "framer-motion";
import { MdClose } from "react-icons/md";
import { adminAPI } from "../../../services/api";

const PRIORITIES = ["FAIBLE","NORMAL", "MOYENNE", "HAUTE", "CRITIQUE"];
const PRIORITY_COLORS = {
FAIBLE: "#6b9e85",NORMAL:  "#033014", MOYENNE: "#d97706",
HAUTE: "#f59e0b", CRITIQUE: "#ef4444",
};

export default function SLAModal({ sla, onClose, onSave }) {
const [form, setForm] = useState({
priorite: sla?.priorite || "MOYENNE",
delaiResolutionHeures: sla?.delaiResolutionHeures || "",
delaiReponseHeures: sla?.delaiReponseHeures || "",
});
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

const handleSubmit = async (e) => {
e.preventDefault();
if (!form.delaiResolutionHeures || !form.delaiReponseHeures) {
setError("Tous les champs sont obligatoires"); return;
}
setLoading(true);
try {
await adminAPI.createOrUpdateSLA({
priorite: form.priorite,
delaiResolutionHeures: parseInt(form.delaiResolutionHeures),
delaiReponseHeures: parseInt(form.delaiReponseHeures),
});
onSave();
} catch (err) {
setError(err.response?.data?.message || "Une erreur est survenue");
} finally {
setLoading(false);
}
};

return (
<div
style={{
position: "fixed", inset: 0, zIndex: 1000,
background: "rgba(26,60,46,0.35)",
backdropFilter: "blur(4px)",
display: "flex", alignItems: "center", justifyContent: "center",
padding: "20px",
}}
onClick={(e) => e.target === e.currentTarget && onClose()}
>
<motion.div
initial={{ opacity: 0, scale: 0.9, y: 20 }}
animate={{ opacity: 1, scale: 1, y: 0 }}
exit={{ opacity: 0, scale: 0.9, y: 20 }}
style={{
background: "#ffffff",
border: "1px solid rgba(217,119,6,0.2)",
borderRadius: "20px", padding: "32px",
width: "100%", maxWidth: "440px",
boxShadow: "0 24px 80px rgba(14,159,110,0.15)",
}}
>
<div style={{
display: "flex", justifyContent: "space-between",
alignItems: "center", marginBottom: "24px",
}}>
<h2 style={{ fontSize: "20px", fontWeight: "700", color: "#1a3c2e" }}>
 {sla ? "Modifier SLA" : "Nouveau SLA"}
</h2>
<button onClick={onClose} style={{
background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
borderRadius: "8px", padding: "8px", cursor: "pointer",
color: "#ef4444", display: "flex",
}}>
<MdClose style={{ fontSize: "18px" }} />
</button>
</div>

 
    {error && (
      <div style={{
        background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)',
        borderRadius: '10px', padding: '12px', marginBottom: '16px',
        color: '#dc2626', fontSize: '14px',
      }}>
         {error}
      </div>
    )}

    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: '16px' }}>
        <label style={{
          display: 'block', fontSize: '12px', fontWeight: '600',
          color: '#6b9e85', marginBottom: '8px',
          textTransform: 'uppercase', letterSpacing: '0.5px',
        }}>Priorité</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '6px' }}>
          {PRIORITIES.map((p) => (
            <button
              key={p} type="button"
              onClick={() => setForm({ ...form, priorite: p })}
              style={{
                padding: '8px 4px', borderRadius: '8px',
                border: form.priorite === p
                  ? `1.5px solid ${PRIORITY_COLORS[p]}`
                  : '1.5px solid rgba(14,159,110,0.15)',
                background: form.priorite === p
                  ? `${PRIORITY_COLORS[p]}12` : '#f4faf7',
                color: form.priorite === p ? PRIORITY_COLORS[p] : '#8db8a4',
                fontSize: '11px', fontWeight: '700',
                cursor: 'pointer', transition: 'all 0.2s',
              }}
            >{p}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '28px' }}>
        <div>
          <label style={{
            display: 'block', fontSize: '12px', fontWeight: '600',
            color: '#6b9e85', marginBottom: '6px',
            textTransform: 'uppercase', letterSpacing: '0.5px',
          }}>Résolution (h)</label>
          <input
            type="number" min="1" value={form.delaiResolutionHeures}
            onChange={(e) => setForm({ ...form, delaiResolutionHeures: e.target.value })}
            placeholder="24"
            style={{
              width: '100%', background: '#f4faf7',
              border: '1.5px solid rgba(14,159,110,0.2)', borderRadius: '10px',
              padding: '12px 14px', color: '#1a3c2e', fontSize: '14px', outline: 'none',
              boxSizing: 'border-box',
            }}
            onFocus={(e) => e.target.style.borderColor = '#0e9f6e'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(14,159,110,0.2)'}
          />
        </div>
        <div>
          <label style={{
            display: 'block', fontSize: '12px', fontWeight: '600',
            color: '#6b9e85', marginBottom: '6px',
            textTransform: 'uppercase', letterSpacing: '0.5px',
          }}>Réponse (h)</label>
          <input
            type="number" min="1" value={form.delaiReponseHeures}
            onChange={(e) => setForm({ ...form, delaiReponseHeures: e.target.value })}
            placeholder="4"
            style={{
              width: '100%', background: '#f4faf7',
              border: '1.5px solid rgba(14,159,110,0.2)', borderRadius: '10px',
              padding: '12px 14px', color: '#1a3c2e', fontSize: '14px', outline: 'none',
              boxSizing: 'border-box',
            }}
            onFocus={(e) => e.target.style.borderColor = '#0e9f6e'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(14,159,110,0.2)'}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button type="button" onClick={onClose} style={{
          flex: 1, padding: '13px', background: 'rgba(14,159,110,0.07)',
          border: '1px solid rgba(14,159,110,0.18)', borderRadius: '10px',
          cursor: 'pointer', color: '#6b9e85', fontSize: '14px', fontWeight: '600',
        }}>Annuler</button>
        <button type="submit" disabled={loading} style={{
          flex: 2, padding: '13px',
          background: loading ? 'rgba(217,119,6,0.3)' : 'linear-gradient(135deg, #d97706, #b45309)',
          border: 'none', borderRadius: '10px',
          cursor: loading ? 'not-allowed' : 'pointer',
          color: '#ffffff', fontSize: '14px', fontWeight: '700',
          boxShadow: loading ? 'none' : '0 4px 16px rgba(217,119,6,0.25)',
        }}>
          {loading ? '...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  </motion.div>
</div>
 

);
}