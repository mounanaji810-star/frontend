import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdLock, MdVisibility, MdVisibilityOff } from "react-icons/md";
import { motion } from "framer-motion";
import { usersAPI } from "../../services/api";
import useAuthStore from "../../store/authStore";
import logo from "../../assets/seaaa.PNG";

const T = {
bg:            "#F5F7F5",
surface:       "#FFFFFF",
surfaceAlt:    "#F0F5F1",
border:        "rgba(26,122,74,0.12)",
textPrimary:   "#1C2E22",
textSecondary: "#4A7060",
textMuted:     "#8AADA0",
shadowMd:      "0 4px 16px rgba(26,122,74,0.1), 0 1px 4px rgba(0,0,0,0.04)",
shadowLg:      "0 8px 32px rgba(26,122,74,0.14), 0 2px 8px rgba(0,0,0,0.06)",
};

const COLORS = {
primary: "#1A7A4A",
accent:  "#D4A843",
error:   "#DC2626",
};

export default function ChangePassword() {
const navigate = useNavigate();
const { user } = useAuthStore();

const [form, setForm] = useState({
currentPassword: "",
newPassword: "",
confirmPassword: "",
});
const [showPasswords, setShowPasswords] = useState(false);
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

const handleSubmit = async (e) => {
e.preventDefault();
setError("");


if (form.newPassword.length < 6) {
  setError("Le mot de passe doit contenir au moins 6 caractères.");
  return;
}
if (form.newPassword !== form.confirmPassword) {
  setError("Les mots de passe ne correspondent pas.");
  return;
}
if (form.currentPassword === form.newPassword) {
  setError("Le nouveau mot de passe doit être différent de l'ancien.");
  return;
}

setLoading(true);
try {
  await usersAPI.changePassword({
    currentPassword: form.currentPassword,
    newPassword: form.newPassword,
  });
  if (user?.role === "ADMIN")           navigate("/admin/dashboard");
  else if (user?.role === "AGENT")      navigate("/agent/dashboard");
  else if (user?.role === "TECHNICIEN") navigate("/technicien/dashboard");
  else navigate("/login");
} catch (err) {
  setError(err.response?.data?.message || "Erreur lors du changement de mot de passe.");
} finally {
  setLoading(false);
}


};

const inputStyle = {
width: "100%", boxSizing: "border-box",
padding: "11px 44px 11px 42px",
border: `1px solid ${T.border}`,
borderRadius: "10px",
background: T.surfaceAlt,
color: T.textPrimary, fontSize: "14px",
outline: "none",
transition: "border-color 0.2s, box-shadow 0.2s",
fontFamily: "inherit",
};

const labelStyle = {
display: "block", fontSize: "12px", fontWeight: "700",
color: T.textSecondary, marginBottom: "6px",
textTransform: "uppercase", letterSpacing: "0.6px",
};

const onFocus = (e) => {
e.target.style.borderColor = COLORS.primary;
e.target.style.boxShadow = `0 0 0 3px ${COLORS.primary}14`;
e.target.style.background = T.surface;
};
const onBlur = (e) => {
e.target.style.borderColor = T.border;
e.target.style.boxShadow = "none";
e.target.style.background = T.surfaceAlt;
};

const strength = form.newPassword.length === 0 ? 0
: form.newPassword.length < 6 ? 1
: form.newPassword.length < 10 ? 2 : 3;
const strengthColor = ["transparent", COLORS.error, COLORS.accent, COLORS.primary][strength];
const strengthWidth = ["0%", "30%", "65%", "100%"][strength];

return (
<div style={{
minHeight: "100vh",
background: T.bg,
display: "flex", alignItems: "center", justifyContent: "center",
padding: "20px", position: "relative", overflow: "hidden",
}}>


  {/* Decorative blobs */}
  <div style={{
    position: "absolute", top: "-160px", right: "-160px",
    width: "480px", height: "480px", borderRadius: "50%",
    background: `radial-gradient(circle, ${COLORS.primary}14 0%, transparent 70%)`,
    pointerEvents: "none",
  }} />
  <div style={{
    position: "absolute", bottom: "-160px", left: "-160px",
    width: "480px", height: "480px", borderRadius: "50%",
    background: `radial-gradient(circle, ${COLORS.accent}10 0%, transparent 70%)`,
    pointerEvents: "none",
  }} />
  <div style={{
    position: "absolute", inset: 0,
    backgroundImage: `radial-gradient(circle, ${COLORS.primary}08 1px, transparent 1px)`,
    backgroundSize: "28px 28px",
    pointerEvents: "none",
  }} />

  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.55, ease: "easeOut" }}
    style={{ width: "100%", maxWidth: "420px", position: "relative" }}
  >

    {/* Logo & Title — identical to Login */}
    <div style={{ textAlign: "center", marginBottom: "20px" }}>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.5, ease: "easeOut" }}
        style={{
          width: "160px", height: "160px", borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto -50px",
          background: "transparent", border: "none", boxShadow: "none",
          overflow: "hidden",
        }}
      >
        <img
          src={logo} alt="logo"
          style={{ width: "140%", height: "140%", objectFit: "contain", marginLeft: "-20%", marginTop: "-20%" }}
        />
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.32 }}
        style={{ fontSize: "14px", color: COLORS.primary, fontWeight: "700", marginBottom: "4px" }}
      >
        Système de gestion des réclamations
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.38 }}
        style={{ fontSize: "13px", color: COLORS.accent, fontWeight: "600", marginBottom: "4px" }}
      >
        Ministère de la Transformation Numérique
      </motion.p>
    </div>

    {/* Card */}
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.28, duration: 0.5 }}
      style={{
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: "18px", padding: "32px",
        boxShadow: T.shadowMd,
        position: "relative", overflow: "hidden",
      }}
    >
      {/* Top accent stripe */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: "3px",
        background: `linear-gradient(90deg, transparent, ${COLORS.primary}60, transparent)`,
      }} />

      <h2 style={{ fontSize: "20px", fontWeight: "700", color: T.textPrimary, marginBottom: "4px" }}>
        Première connexion
      </h2>
      <p style={{ fontSize: "13px", color: T.textSecondary, fontWeight: "500", marginBottom: "24px" }}>
        Veuillez changer votre mot de passe
      </p>

      {/* Info box */}
      <div style={{
        background: `${COLORS.accent}10`,
        border: `1px solid ${COLORS.accent}30`,
        borderRadius: "10px", padding: "12px 14px", marginBottom: "20px",
        display: "flex", gap: "8px", alignItems: "flex-start",
      }}>
        <span style={{ fontSize: "14px", flexShrink: 0 }}>⚠️</span>
        <p style={{ fontSize: "12px", color: COLORS.accent, margin: 0, lineHeight: "1.5", fontWeight: "600" }}>
          Pour des raisons de sécurité, vous devez changer votre mot de passe avant de continuer.
        </p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          style={{
            background: `${COLORS.error}0E`,
            border: `1px solid ${COLORS.error}30`,
            borderRadius: "10px", padding: "12px 16px",
            marginBottom: "20px", color: COLORS.error,
            fontSize: "13px", fontWeight: "500",
          }}
        >
          {error}
        </motion.div>
      )}

      <form onSubmit={handleSubmit}>

        {/* Mot de passe actuel */}
        <div style={{ marginBottom: "16px" }}>
          <label style={labelStyle}>Mot de passe actuel</label>
          <div style={{ position: "relative" }}>
            <MdLock style={{
              position: "absolute", left: "14px", top: "50%",
              transform: "translateY(-50%)",
              fontSize: "18px", color: T.textMuted, pointerEvents: "none",
            }} />
            <input
              type={showPasswords ? "text" : "password"}
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
              placeholder="Mot de passe actuel"
              required
              style={{ ...inputStyle, paddingRight: "14px" }}
              onFocus={onFocus} onBlur={onBlur}
            />
          </div>
        </div>

        {/* Nouveau mot de passe */}
        <div style={{ marginBottom: "16px" }}>
          <label style={labelStyle}>Nouveau mot de passe</label>
          <div style={{ position: "relative" }}>
            <MdLock style={{
              position: "absolute", left: "14px", top: "50%",
              transform: "translateY(-50%)",
              fontSize: "18px", color: T.textMuted, pointerEvents: "none",
            }} />
            <input
              type={showPasswords ? "text" : "password"}
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              placeholder="Minimum 6 caractères"
              required
              style={inputStyle}
              onFocus={onFocus} onBlur={onBlur}
            />
            <button
              type="button"
              onClick={() => setShowPasswords(!showPasswords)}
              style={{
                position: "absolute", right: "12px", top: "50%",
                transform: "translateY(-50%)",
                background: "none", border: "none",
                cursor: "pointer", color: T.textMuted,
                fontSize: "18px", display: "flex", alignItems: "center",
                padding: "4px", borderRadius: "6px", transition: "color 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.color = COLORS.primary}
              onMouseLeave={e => e.currentTarget.style.color = T.textMuted}
            >
              {showPasswords ? <MdVisibilityOff /> : <MdVisibility />}
            </button>
          </div>
          {/* Strength bar */}
          {form.newPassword.length > 0 && (
            <div style={{
              height: "3px", background: T.border,
              borderRadius: "4px", marginTop: "8px", overflow: "hidden",
            }}>
              <div style={{
                height: "100%", borderRadius: "4px",
                transition: "width 0.3s, background 0.3s",
                width: strengthWidth, background: strengthColor,
              }} />
            </div>
          )}
        </div>

        {/* Confirmer */}
        <div style={{ marginBottom: "24px" }}>
          <label style={labelStyle}>Confirmer le mot de passe</label>
          <div style={{ position: "relative" }}>
            <MdLock style={{
              position: "absolute", left: "14px", top: "50%",
              transform: "translateY(-50%)",
              fontSize: "18px", color: T.textMuted, pointerEvents: "none",
            }} />
            <input
              type={showPasswords ? "text" : "password"}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Répétez le mot de passe"
              required
              style={{ ...inputStyle, paddingRight: "14px" }}
              onFocus={onFocus} onBlur={onBlur}
            />
          </div>
        </div>

        {/* Submit */}
        <motion.button
          type="submit"
          disabled={loading}
          whileHover={!loading ? { y: -1, boxShadow: T.shadowLg } : {}}
          whileTap={!loading ? { scale: 0.98 } : {}}
          style={{
            width: "100%", padding: "13px",
            borderRadius: "12px", border: "none",
            background: loading
              ? `${COLORS.primary}80`
              : `linear-gradient(135deg, ${COLORS.primary} 0%, #16A34A 100%)`,
            color: "#FFFFFF",
            fontSize: "14px", fontWeight: "700",
            cursor: loading ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
            boxShadow: `0 4px 14px ${COLORS.primary}30`,
            transition: "background 0.2s, box-shadow 0.2s",
            letterSpacing: "0.3px",
          }}
        >
          {loading ? (
            <>
              <span style={{
                width: "16px", height: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                borderTopColor: "#FFFFFF", borderRadius: "50%",
                animation: "spin 0.8s linear infinite", display: "inline-block",
              }} />
              Enregistrement...
            </>
          ) : "Changer le mot de passe"}
        </motion.button>

      </form>
    </motion.div>

    {/* Footer */}
    <p style={{
      textAlign: "center", marginTop: "20px",
      fontSize: "12px", color: T.textMuted,
    }}>
      ©️ 2025 Ministère de la Transformation Numérique
    </p>

  </motion.div>

  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
</div>


);
}