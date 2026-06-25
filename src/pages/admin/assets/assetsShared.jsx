// ─────────────────────────────────────────────
// assetsShared.jsx  — composants partagés (thème clair)
// ─────────────────────────────────────────────
import { motion } from "framer-motion";
import {
MdAdd, MdEdit, MdDelete, MdClose, MdSearch,
MdRefresh, MdHistory,
} from "react-icons/md";

// ── Status Badge ────────────────────────────────
export const STATUS_COLORS = {
DISPONIBLE:     { color: "#0e9f6e", bg: "rgba(14,159,110,0.1)"  },
EN_SERVICE:     { color: "#057a55", bg: "rgba(5,122,85,0.1)"    },
EN_MAINTENANCE: { color: "#d97706", bg: "rgba(217,119,6,0.1)"   },
HORS_SERVICE:   { color: "#ef4444", bg: "rgba(239,68,68,0.1)"   },
};

export function StatusBadge({ status }) {
const c = STATUS_COLORS[status] || STATUS_COLORS.DISPONIBLE;
return (
<span style={{
display: "inline-flex", alignItems: "center", gap: "5px",
padding: "4px 10px", borderRadius: "20px",
background: c.bg, color: c.color,
fontSize: "12px", fontWeight: "600",
border: `1px solid ${c.color}30`,
}}>
<div style={{ width: "6px", height: "6px", borderRadius: "50%", background: c.color }} />
{status?.replace("_", " ")}
</span>
);
}

// ── Field Input ─────────────────────────────────
export function FieldInput({ label, value, onChange, type = "text", placeholder, options }) {
if (options) {
return (
<div style={{ marginBottom: "14px" }}>
<label style={{
display: "block", fontSize: "12px", fontWeight: "600",
color: "#6b9e85", marginBottom: "6px",
textTransform: "uppercase", letterSpacing: "0.5px",
}}>{label}</label>
<select value={value ?? ""} onChange={(e) => onChange(e.target.value)} style={{
width: "100%", background: "#f4faf7",
border: "1.5px solid rgba(14,159,110,0.2)", borderRadius: "10px",
padding: "11px 14px", color: value ? "#1a3c2e" : "#8db8a4",
fontSize: "14px", outline: "none", cursor: "pointer",
boxSizing: "border-box",
}}>
<option value="">– Sélectionner –</option>
{options.map((opt) => (
<option key={opt.value} value={opt.value}>{opt.label}</option>
))}
</select>
</div>
);
}
return (
<div style={{ marginBottom: "14px" }}>
<label style={{
display: "block", fontSize: "12px", fontWeight: "600",
color: "#6b9e85", marginBottom: "6px",
textTransform: "uppercase", letterSpacing: "0.5px",
}}>{label}</label>
<input
type={type}
value={value ?? ""}
onChange={(e) => onChange(e.target.value)}
placeholder={placeholder}
style={{
width: "100%", background: "#f4faf7",
border: "1.5px solid rgba(14,159,110,0.2)", borderRadius: "10px",
padding: "11px 14px", color: "#1a3c2e", fontSize: "14px", outline: "none",
boxSizing: "border-box",
}}
onFocus={(e) => e.target.style.borderColor = "#0e9f6e"}
onBlur={(e) => e.target.style.borderColor = "rgba(14,159,110,0.2)"}
/>
</div>
);
}

// ── Modal Wrapper ───────────────────────────────
export function ModalWrapper({ children, onClose, title, wide = false }) {
return (
<div style={{
position: "fixed", inset: 0, zIndex: 1000,
background: "rgba(26,60,46,0.35)",
backdropFilter: "blur(4px)",
display: "flex", alignItems: "center", justifyContent: "center",
padding: "20px", overflowY: "auto",
}} onClick={(e) => e.target === e.currentTarget && onClose()}>
<motion.div
initial={{ opacity: 0, scale: 0.9, y: 20 }}
animate={{ opacity: 1, scale: 1, y: 0 }}
exit={{ opacity: 0, scale: 0.9, y: 20 }}
style={{
background: "#ffffff",
border: "1px solid rgba(14,159,110,0.2)",
borderRadius: "20px", padding: "32px",
width: "100%", maxWidth: wide ? "600px" : "440px",
boxShadow: "0 24px 80px rgba(14,159,110,0.15)",
maxHeight: "90vh", overflowY: "auto",
}}
>
<div style={{
display: "flex", justifyContent: "space-between",
alignItems: "center", marginBottom: "24px",
}}>
<h2 style={{ fontSize: "18px", fontWeight: "700", color: "#1a3c2e" }}>{title}</h2>
<button onClick={onClose} style={{
background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
borderRadius: "8px", padding: "8px", cursor: "pointer",
color: "#ef4444", display: "flex",
}}>
<MdClose style={{ fontSize: "18px" }} />
</button>
</div>
{children}
</motion.div>
</div>
);
}

export function ErrorBox({ message }) {
return (
<div style={{
background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)",
borderRadius: "10px", padding: "12px", marginBottom: "16px",
color: "#dc2626", fontSize: "14px",
}}>⚠️ {message}</div>
);
}

export function ModalButtons({ onClose, loading, label }) {
return (
<div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
<button type="button" onClick={onClose} style={{
flex: 1, padding: "13px", background: "rgba(14,159,110,0.07)",
border: "1px solid rgba(14,159,110,0.18)", borderRadius: "10px",
cursor: "pointer", color: "#6b9e85", fontSize: "14px", fontWeight: "600",
}}>Annuler</button>
<button type="submit" disabled={loading} style={{
flex: 2, padding: "13px",
background: loading ? "rgba(14,159,110,0.3)" : "linear-gradient(135deg, #0e9f6e, #057a55)",
border: "none", borderRadius: "10px",
cursor: loading ? "not-allowed" : "pointer",
color: "#ffffff", fontSize: "14px", fontWeight: "700",
boxShadow: loading ? "none" : "0 4px 16px rgba(14,159,110,0.25)",
display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
}}>
{loading ? (
<>
<span style={{
width: "16px", height: "16px",
border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white",
borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block",
}} />
Enregistrement...
</>
) : label}
</button>
</div>
);
}

// ── Data Table ──────────────────────────────────
export function DataTable({ columns, data, loading, onEdit, onDelete, onHistory }) {
if (loading) {
return (
<div style={{
display: "flex", justifyContent: "center", padding: "60px",
color: "#6b9e85", gap: "12px", alignItems: "center",
}}>
<div style={{
width: "24px", height: "24px",
border: "2px solid rgba(14,159,110,0.25)", borderTopColor: "#0e9f6e",
borderRadius: "50%", animation: "spin 0.8s linear infinite",
}} />
Chargement...
</div>
);
}
if (data.length === 0) {
return (
<div style={{ textAlign: "center", padding: "60px", color: "#6b9e85", fontSize: "14px" }}>
Aucun élément trouvé
</div>
);
}

const gridCols = [...columns.map(c => c.width || "1fr"), "120px"].join(" ");

return (
<div>
{/* Header */}
<div style={{
display: "grid",
gridTemplateColumns: gridCols,
padding: "12px 20px",
background: "rgba(14,159,110,0.06)",
borderBottom: "1px solid rgba(14,159,110,0.12)",
}}>
{columns.map((col) => (
<span key={col.key} style={{
fontSize: "11px", fontWeight: "700", color: "#6b9e85",
textTransform: "uppercase", letterSpacing: "0.8px",
}}>{col.label}</span>
))}
<span style={{
fontSize: "11px", fontWeight: "700", color: "#6b9e85",
textTransform: "uppercase", letterSpacing: "0.8px",
}}>Actions</span>
</div>

 
  {/* Rows */}
  {data.map((item, index) => (
    <motion.div
      key={item.id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.02 }}
      style={{
        display: "grid",
        gridTemplateColumns: gridCols,
        padding: "14px 20px",
        borderBottom: index < data.length - 1 ? "1px solid rgba(14,159,110,0.08)" : "none",
        alignItems: "center",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(14,159,110,0.04)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
    >
      {columns.map((col) => (
        <div key={col.key}>
          {col.render
            ? col.render(item[col.key], item)
            : <span style={{
                fontSize: "13px", color: "#6b9e85",
                overflow: "hidden", textOverflow: "ellipsis",
                whiteSpace: "nowrap", display: "block",
              }}>{item[col.key] || "—"}</span>
          }
        </div>
      ))}
      <div style={{ display: "flex", gap: "6px" }}>
        {onHistory && (
          <button onClick={() => onHistory(item)} title="Historique" style={{
            background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.2)",
            borderRadius: "8px", padding: "7px", cursor: "pointer", color: "#0e9f6e", display: "flex",
          }}><MdHistory style={{ fontSize: "15px" }} /></button>
        )}
        {onEdit && (
          <button onClick={() => onEdit(item)} title="Modifier" style={{
            background: "rgba(217,119,6,0.08)", border: "1px solid rgba(217,119,6,0.2)",
            borderRadius: "8px", padding: "7px", cursor: "pointer", color: "#d97706", display: "flex",
          }}><MdEdit style={{ fontSize: "15px" }} /></button>
        )}
        {onDelete && (
          <button onClick={() => onDelete(item)} title="Supprimer" style={{
            background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: "8px", padding: "7px", cursor: "pointer", color: "#ef4444", display: "flex",
          }}><MdDelete style={{ fontSize: "15px" }} /></button>
        )}
      </div>
    </motion.div>
  ))}
</div>
 

);
}

// ── Page Header ─────────────────────────────────
export function PageHeader({ title, subtitle, icon: Icon, accentColor, onAdd, onRefresh, addLabel }) {
return (
<motion.div
initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}
>
<div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
<div style={{
width: "52px", height: "52px", borderRadius: "14px",
background: `${accentColor}15`, border: `1.5px solid ${accentColor}30`,
display: "flex", alignItems: "center", justifyContent: "center",
}}>
<Icon style={{ fontSize: "26px", color: accentColor }} />
</div>
<div>
<h1 style={{ fontSize: "22px", fontWeight: "800", color: "#1a3c2e", marginBottom: "2px" }}>{title}</h1>
<p style={{ fontSize: "13px", color: "#6b9e85" }}>{subtitle}</p>
</div>
</div>
<div style={{ display: "flex", gap: "10px" }}>
<button onClick={onRefresh} style={{
display: "flex", alignItems: "center", gap: "6px",
background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.2)",
borderRadius: "10px", padding: "10px 14px", color: "#0e9f6e",
cursor: "pointer", fontSize: "13px", fontWeight: "600",
}}>
<MdRefresh style={{ fontSize: "18px" }} /> Actualiser
</button>
<button onClick={onAdd} style={{
display: "flex", alignItems: "center", gap: "6px",
background: "linear-gradient(135deg, #0e9f6e, #057a55)",
border: "none", borderRadius: "10px", padding: "10px 16px",
cursor: "pointer", color: "#ffffff", fontSize: "13px", fontWeight: "700",
boxShadow: "0 4px 16px rgba(14,159,110,0.25)",
}}>
<MdAdd style={{ fontSize: "18px" }} /> {addLabel}
</button>
</div>
</motion.div>
);
}

// ── Search Bar ──────────────────────────────────
export function SearchBar({ value, onChange, placeholder }) {
return (
<motion.div
initial={{ opacity: 0 }} animate={{ opacity: 1 }}
style={{ position: "relative", marginBottom: "20px" }}
>
<MdSearch style={{
position: "absolute", left: "14px", top: "50%",
transform: "translateY(-50%)", color: "#8db8a4", fontSize: "20px",
}} />
<input
type="text"
value={value ?? ""}
onChange={(e) => onChange(e.target.value)}
placeholder={placeholder}
style={{
width: "100%", background: "#ffffff",
border: "1.5px solid rgba(14,159,110,0.2)", borderRadius: "12px",
padding: "12px 14px 12px 44px", color: "#1a3c2e", fontSize: "14px", outline: "none",
boxShadow: "0 2px 8px rgba(14,159,110,0.06)", boxSizing: "border-box",
}}
onFocus={(e) => e.target.style.borderColor = "#0e9f6e"}
onBlur={(e) => e.target.style.borderColor = "rgba(14,159,110,0.2)"}
/>
</motion.div>
);
}

// ── Table Card ──────────────────────────────────
export function TableCard({ children }) {
return (
<motion.div
initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
transition={{ delay: 0.15 }}
style={{
background: "linear-gradient(145deg, #ffffff, #f4faf7)",
border: "1px solid rgba(14,159,110,0.15)",
borderRadius: "16px", overflow: "hidden",
boxShadow: "0 4px 24px rgba(14,159,110,0.07)",
}}
>
{children}
</motion.div>
);
}

// ── spin keyframe ───────────────────────────────
export const spinStyle = `@keyframes spin { to { transform: rotate(360deg); } }`;