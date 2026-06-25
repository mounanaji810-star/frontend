// ── Shared helpers for all Agent Asset pages ─────────────────
import { MdRefresh, MdSearch, MdWarning } from "react-icons/md";

export const STATUS_COLORS = {
  DISPONIBLE:     { color: "#0e9f6e", bg: "rgba(14,159,110,0.1)"  },
  EN_SERVICE:     { color: "#057a55", bg: "rgba(5,122,85,0.1)"    },
  EN_MAINTENANCE: { color: "#d97706", bg: "rgba(217,119,6,0.1)"   },
  HORS_SERVICE:   { color: "#ef4444", bg: "rgba(239,68,68,0.1)"   },
};

export function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS.EN_SERVICE;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "5px",
      padding: "3px 10px", borderRadius: "20px",
      background: c.bg, color: c.color,
      fontSize: "11px", fontWeight: "600",
      border: `1px solid ${c.color}30`,
    }}>
      <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: c.color }} />
      {status?.replace("_", " ")}
    </span>
  );
}

export function InfoRow({ label, value, warning = false }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontSize: "12px", color: "#2d6a4f" }}>{label}</span>
      <span style={{
        fontSize: "12px", fontWeight: "600",
        color: warning ? "#ef4444" : "#1a3c2e",
        display: "flex", alignItems: "center", gap: "4px",
      }}>
        {value}{warning && <MdWarning style={{ fontSize: "14px" }} />}
      </span>
    </div>
  );
}

export function LoadingSpinner() {
  return (
    <div style={{
      display: "flex", justifyContent: "center",
      padding: "60px", color: "#2d6a4f", gap: "12px", alignItems: "center",
    }}>
      <div style={{
        width: "24px", height: "24px",
        border: "2px solid rgba(14,159,110,0.25)",
        borderTopColor: "#0e9f6e", borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
      }} />
      Chargement…
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function EmptyState({ icon, title, subtitle }) {
  return (
    <div style={{
      background: "linear-gradient(145deg, #ffffff, #f4faf7)",
      border: "1px solid rgba(14,159,110,0.15)",
      borderRadius: "16px", padding: "60px",
      textAlign: "center",
      boxShadow: "0 4px 24px rgba(14,159,110,0.07)",
    }}>
      <div style={{
        fontSize: "40px", marginBottom: "12px",
        display: "flex", justifyContent: "center", color: "#0e9f6e",
      }}>{icon}</div>
      <p style={{ fontSize: "16px", fontWeight: "600", color: "#1a3c2e", marginBottom: "6px" }}>
        {title}
      </p>
      {subtitle && <p style={{ fontSize: "14px", color: "#2d6a4f" }}>{subtitle}</p>}
    </div>
  );
}

export function PageHeader({ title, subtitle, onRefresh }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div>
        <h1 style={{ fontSize: "24px", fontWeight: "800", color: "#1a3c2e", marginBottom: "4px" }}>
          {title}
        </h1>
        <p style={{ fontSize: "14px", color: "#2d6a4f" }}>{subtitle}</p>
      </div>
      <button
        onClick={onRefresh}
        style={{
          display: "flex", alignItems: "center", gap: "6px",
          background: "rgba(14,159,110,0.08)",
          border: "1px solid rgba(14,159,110,0.2)",
          borderRadius: "10px", padding: "10px 14px",
          color: "#0e9f6e", cursor: "pointer",
          fontSize: "13px", fontWeight: "600",
        }}
      >
        <MdRefresh style={{ fontSize: "18px" }} /> Actualiser
      </button>
    </div>
  );
}

export function SearchBar({ value, onChange }) {
  return (
    <div style={{ position: "relative" }}>
      <MdSearch style={{
        position: "absolute", left: "14px", top: "50%",
        transform: "translateY(-50%)", color: "#2d6a4f", fontSize: "20px",
        pointerEvents: "none",
      }} />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Rechercher..."
        style={{
          width: "100%", background: "#ffffff",
          border: "1.5px solid rgba(14,159,110,0.2)",
          borderRadius: "12px", padding: "12px 14px 12px 44px",
          color: "#1a3c2e", fontSize: "14px", outline: "none",
          boxShadow: "0 2px 8px rgba(14,159,110,0.06)", boxSizing: "border-box",
        }}
        onFocus={(e)  => e.target.style.borderColor = "#0e9f6e"}
        onBlur={(e)   => e.target.style.borderColor = "rgba(14,159,110,0.2)"}
      />
    </div>
  );
}