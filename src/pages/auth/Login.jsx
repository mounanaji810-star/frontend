import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff } from "react-icons/md";
import { motion } from "framer-motion";
import useAuthStore from "../../store/authStore";
import logo from "../../assets/seaaa.PNG";

const T = {
  bg:            "#F5F7F5",
  surface:       "#FFFFFF",
  surfaceAlt:    "#F0F5F1",
  border:        "rgba(26,122,74,0.12)",
  borderHover:   "rgba(26,122,74,0.28)",
  textPrimary:   "#1C2E22",
  textSecondary: "#4A7060",
  textMuted:     "#8AADA0",
  shadowSm:      "0 1px 4px rgba(26,122,74,0.08), 0 0 0 1px rgba(26,122,74,0.06)",
  shadowMd:      "0 4px 16px rgba(26,122,74,0.1), 0 1px 4px rgba(0,0,0,0.04)",
  shadowLg:      "0 8px 32px rgba(26,122,74,0.14), 0 2px 8px rgba(0,0,0,0.06)",
};

const COLORS = {
  primary:   "#1A7A4A",
  secondary: "#2EB872",
  accent:    "#D4A843",
  success:   "#16A34A",
  error:     "#DC2626",
  muted:     "#6B9E85",
};

export default function Login() {
  const navigate = useNavigate();
  const { login, isLoading, error, clearError } = useAuthStore();

  const [form, setForm]                = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors]            = useState({});

  const validate = () => {
    const newErrors = {};
    if (!form.email) newErrors.email = "Ce champ est requis";
    else if (!/\S+@\S+\.\S+/.test(form.email))
      newErrors.email = "Email invalide";
    if (!form.password) newErrors.password = "Ce champ est requis";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    try {
      const user = await login(form);
      if (user.mustChangePassword) { navigate("/change-password"); return; }
      if (user.role === "ADMIN")           navigate("/admin/dashboard");
      else if (user.role === "AGENT")      navigate("/agent/dashboard");
      else if (user.role === "TECHNICIEN") navigate("/technicien/dashboard");
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: T.bg,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      position: "relative",
      overflow: "hidden",
    }}>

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

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.5 }}
          style={{
            background: T.surface, border: `1px solid ${T.border}`,
            borderRadius: "18px", padding: "32px", boxShadow: T.shadowMd,
            position: "relative", overflow: "hidden",
          }}
        >
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, height: "3px",
            background: `linear-gradient(90deg, transparent, ${COLORS.primary}60, transparent)`,
          }} />

          <h2 style={{ fontSize: "20px", fontWeight: "700", color: T.textPrimary, marginBottom: "4px" }}>
            Connexion
          </h2>
          <p style={{ fontSize: "13px", color: T.textSecondary, fontWeight: "500", marginBottom: "24px" }}>
            Connectez-vous à votre espace
          </p>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              style={{
                background: `${COLORS.error}0E`, border: `1px solid ${COLORS.error}30`,
                borderRadius: "10px", padding: "12px 16px",
                marginBottom: "20px", color: COLORS.error,
                fontSize: "13px", fontWeight: "500",
              }}
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Email */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{
                display: "block", fontSize: "12px", fontWeight: "700",
                color: T.textSecondary, marginBottom: "6px",
                textTransform: "uppercase", letterSpacing: "0.6px",
              }}>
                Email
              </label>
              <div style={{ position: "relative" }}>
                <MdEmail style={{
                  position: "absolute", left: "14px", top: "50%",
                  transform: "translateY(-50%)",
                  fontSize: "18px", color: errors.email ? COLORS.error : T.textMuted,
                  pointerEvents: "none",
                }} />
                <input
                  type="email" name="email" value={form.email}
                  onChange={handleChange}
                  placeholder="exemple@gmail.com"
                  autoComplete="email"
                  style={{
                    width: "100%", boxSizing: "border-box",
                    padding: "11px 14px 11px 42px",
                    border: `1px solid ${errors.email ? COLORS.error + "60" : T.border}`,
                    borderRadius: "10px",
                    background: errors.email ? `${COLORS.error}05` : T.surfaceAlt,
                    color: T.textPrimary, fontSize: "14px",
                    outline: "none", transition: "border-color 0.2s, box-shadow 0.2s",
                    fontFamily: "inherit",
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = errors.email ? COLORS.error : COLORS.primary;
                    e.target.style.boxShadow = `0 0 0 3px ${errors.email ? COLORS.error : COLORS.primary}14`;
                    e.target.style.background = T.surface;
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = errors.email ? COLORS.error + "60" : T.border;
                    e.target.style.boxShadow = "none";
                    e.target.style.background = T.surfaceAlt;
                  }}
                />
              </div>
              {errors.email && (
                <p style={{ fontSize: "12px", color: COLORS.error, marginTop: "5px", fontWeight: "500" }}>
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{
                display: "block", fontSize: "12px", fontWeight: "700",
                color: T.textSecondary, marginBottom: "6px",
                textTransform: "uppercase", letterSpacing: "0.6px",
              }}>
                Mot de passe
              </label>
              <div style={{ position: "relative" }}>
                <MdLock style={{
                  position: "absolute", left: "14px", top: "50%",
                  transform: "translateY(-50%)",
                  fontSize: "18px", color: errors.password ? COLORS.error : T.textMuted,
                  pointerEvents: "none",
                }} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password" value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{
                    width: "100%", boxSizing: "border-box",
                    padding: "11px 44px 11px 42px",
                    border: `1px solid ${errors.password ? COLORS.error + "60" : T.border}`,
                    borderRadius: "10px",
                    background: errors.password ? `${COLORS.error}05` : T.surfaceAlt,
                    color: T.textPrimary, fontSize: "14px",
                    outline: "none", transition: "border-color 0.2s, box-shadow 0.2s",
                    fontFamily: "inherit",
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = errors.password ? COLORS.error : COLORS.primary;
                    e.target.style.boxShadow = `0 0 0 3px ${errors.password ? COLORS.error : COLORS.primary}14`;
                    e.target.style.background = T.surface;
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = errors.password ? COLORS.error + "60" : T.border;
                    e.target.style.boxShadow = "none";
                    e.target.style.background = T.surfaceAlt;
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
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
                  {showPassword ? <MdVisibilityOff /> : <MdVisibility />}
                </button>
              </div>
              {errors.password && (
                <p style={{ fontSize: "12px", color: COLORS.error, marginTop: "5px", fontWeight: "500" }}>
                  {errors.password}
                </p>
              )}
            </div>

            {/* ✅ معدل: يوجه مباشرة إلى /request-reset */}
            <div style={{ textAlign: "right", marginBottom: "24px", marginTop: "-12px" }}>
              <Link to="/request-reset" style={{
                fontSize: "12px", color: COLORS.accent,
                textDecoration: "none", fontWeight: "600",
                transition: "color 0.15s",
              }}>
                Mot de passe oublié ?
              </Link>
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={!isLoading ? { y: -1, boxShadow: T.shadowLg } : {}}
              whileTap={!isLoading ? { scale: 0.98 } : {}}
              style={{
                width: "100%", padding: "13px",
                borderRadius: "12px", border: "none",
                background: isLoading
                  ? `${COLORS.primary}80`
                  : `linear-gradient(135deg, ${COLORS.primary} 0%, #16A34A 100%)`,
                color: "#FFFFFF",
                fontSize: "14px", fontWeight: "700",
                cursor: isLoading ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                boxShadow: `0 4px 14px ${COLORS.primary}30`,
                transition: "background 0.2s, box-shadow 0.2s",
                letterSpacing: "0.3px",
              }}
            >
              {isLoading ? (
                <>
                  <span style={{
                    width: "16px", height: "16px",
                    border: "2px solid rgba(255,255,255,0.3)",
                    borderTopColor: "#FFFFFF", borderRadius: "50%",
                    animation: "spin 0.8s linear infinite", display: "inline-block",
                  }} />
                  Chargement...
                </>
              ) : "Se connecter"}
            </motion.button>

          </form>
        </motion.div>

        <p style={{ textAlign: "center", marginTop: "20px", fontSize: "12px", color: T.textMuted }}>
          ©️ 2026 Ministère de la Transformation Numérique
        </p>

      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}