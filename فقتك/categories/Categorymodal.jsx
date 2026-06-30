import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { MdClose } from "react-icons/md";
import { adminAPI } from "../../../services/api";

export default function CategoryModal({ category, onClose, onSave }) {
  const { t } = useTranslation();
  
const isEdit = !!category?.id;
const [form, setForm] = useState({
nom: category?.nom || "",
description: category?.description || "",
});
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

const handleSubmit = async (e) => {
e.preventDefault();
if (!form.nom) { setError(t("pages.admindepartements.le_nom_est_obligatoire")); return; }
setLoading(true);
try {
if (isEdit) {
await adminAPI.updateCategorie(category.id, form);
} else {
await adminAPI.createCategorie(form);
}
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
border: "1px solid rgba(14,159,110,0.2)",
borderRadius: "20px", padding: "32px",
width: "100%", maxWidth: "420px",
boxShadow: "0 24px 80px rgba(14,159,110,0.15)",
}}
>
<div style={{
display: "flex", justifyContent: "space-between",
alignItems: "center", marginBottom: "24px",
}}>
<h2 style={{ fontSize: "20px", fontWeight: "700", color: "#1a3c2e" }}>
{isEdit ? " Modifier catégorie" : " Nouvelle catégorie"}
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
          color: '#6b9e85', marginBottom: '6px',
          textTransform: 'uppercase', letterSpacing: '0.5px',
        }}>{t("ui.labels.name")}</label>
        <input
          type="text" value={form.nom}
          onChange={(e) => setForm({ ...form, nom: e.target.value })}
          placeholder={t("pages.categorymodal.ex_materiel_informatique")}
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

      <div style={{ marginBottom: '28px' }}>
        <label style={{
          display: 'block', fontSize: '12px', fontWeight: '600',
          color: '#6b9e85', marginBottom: '6px',
          textTransform: 'uppercase', letterSpacing: '0.5px',
        }}>{t("ui.labels.description")}</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder={t("ui.forms.categoryDesc")}
          rows={3}
          style={{
            width: '100%', background: '#f4faf7',
            border: '1.5px solid rgba(14,159,110,0.2)', borderRadius: '10px',
            padding: '12px 14px', color: '#1a3c2e', fontSize: '14px', outline: 'none',
            resize: 'vertical', fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}
          onFocus={(e) => e.target.style.borderColor = '#0e9f6e'}
          onBlur={(e) => e.target.style.borderColor = 'rgba(14,159,110,0.2)'}
        />
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button type="button" onClick={onClose} style={{
          flex: 1, padding: '13px', background: 'rgba(14,159,110,0.07)',
          border: '1px solid rgba(14,159,110,0.18)', borderRadius: '10px',
          cursor: 'pointer', color: '#6b9e85', fontSize: '14px', fontWeight: '600',
        }}>{t("ui.actions.cancel")}</button>
        <button type="submit" disabled={loading} style={{
          flex: 2, padding: '13px',
          background: loading ? 'rgba(14,159,110,0.3)' : 'linear-gradient(135deg, #0e9f6e, #057a55)',
          border: 'none', borderRadius: '10px',
          cursor: loading ? 'not-allowed' : 'pointer',
          color: '#ffffff', fontSize: '14px', fontWeight: '700',
          boxShadow: loading ? 'none' : '0 4px 16px rgba(14,159,110,0.25)',
        }}>
          {loading ? '...' : isEdit ? 'Modifier' : 'Créer'}
        </button>
      </div>
    </form>
  </motion.div>
</div>
 

);
}