import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { MdLock, MdKey, MdVisibility, MdVisibilityOff, MdArrowBack } from "react-icons/md";
import { motion } from "framer-motion";
import { authAPI } from "../../services/api";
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

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({ token: "", newPassword: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);

  // قراءة token من الـ URL تلقائياً
  useEffect(() => {
    const tokenFromUrl = searchParams.get("token");
    if (tokenFromUrl) {
      setForm(prev => ({ ...prev, token: tokenFromUrl }));
    }
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!form.token) newErrors.token = "Ce champ est requis";
    if (!form.newPassword) newErrors.newPassword = "Ce champ est requis";
    else if (form.newPassword.length < 8) newErrors.newPassword = "Mot de passe trop court (min. 8 caractères)";
    if (!form.confirmPassword) newErrors.confirmPassword = "Ce champ est requis";
    else if (form.newPassword !== form.confirmPassword) newErrors.confirmPassword = "Les mots de passe ne correspondent pas";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    setIsLoading(true);
    try {
      await authAPI.resetPassword({ token: form.token, newPassword: form.newPassword });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setServerError(err.response?.data?.message || err.response?.data || "Une erreur est survenue");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const inputStyle = (hasError) => ({
    width: "100%", boxSizing: "border-box",
    padding: "11px 14px 11px 42px",
    border: `1px solid ${hasError ? COLORS.error + "60" : T.border}`,
    borderRadius: "10px",
    background: hasError ? `${COLORS.error}05` : T.surfaceAlt,
    color: T.textPrimary, fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    fontFamily: "inherit",
  });

  const iconStyle = (hasError) => ({
    position: "absolute", left: "14px", top: "50%",
    transform: "translateY(-50%)",
    fontSize: "18px", color: hasError ? COLORS.error : T.textMuted,
    pointerEvents: "none",
  });

  const labelStyle = {
    display: "block", fontSize: "12px", fontWeight: "700",
    color: T.textSecondary, marginBottom: "6px",
    textTransform: "uppercase", letterSpacing: "0.6px",
  };

  const handleFocus = (e, hasError) => {
    e.target.style.borderColor = hasError ? COLORS.error : COLORS.primary;
    e.target.style.boxShadow = `0 0 0 3px ${hasError ? COLORS.error : COLORS.primary}14`;
    e.target.style.background = T.surface;
  };

  const handleBlur = (e, hasError) => {
    e.target.style.borderColor = hasError ? COLORS.error + "60" : T.border;
    e.target.style.boxShadow = "none";
    e.target.style.background = T.surfaceAlt;
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: T.bg,
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "20px", position: "relative", overflow: "hidden",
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
            <img src={logo} alt="logo"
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
            background: T.surface,
            border: `1px solid ${T.border}`,
            borderRadius: "18px", padding: "32px",
            boxShadow: T.shadowMd,
            position: "relative", overflow: "hidden",
          }}
        >
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, height: "3px",
            background: `linear-gradient(90deg, transparent, ${COLORS.primary}60, transparent)`,
          }} />

          {!success ? (
            <>
              <h2 style={{ fontSize: "20px", fontWeight: "700", color: T.textPrimary, marginBottom: "4px" }}>
                Réinitialiser le mot de passe
              </h2>
              <p style={{ fontSize: "13px", color: T.textSecondary, fontWeight: "500", marginBottom: "24px" }}>
                Entrez votre nouveau mot de passe
              </p>

              {serverError && (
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
                  {serverError}
                </motion.div>
              )}

              <form onSubmit={handleSubmit}>

                {/* Token — مخفي إذا جاء من URL، ظاهر إذا لم يأتِ */}
                {!searchParams.get("token") && (
                  <div style={{ marginBottom: "16px" }}>
                    <label style={labelStyle}>Token de réinitialisation</label>
                    <div style={{ position: "relative" }}>
                      <MdKey style={iconStyle(!!errors.token)} />
                      <input
                        type="text" name="token" value={form.token}
                        onChange={handleChange}
                        placeholder="Collez votre token ici"
                        style={inputStyle(!!errors.token)}
                        onFocus={e => handleFocus(e, !!errors.token)}
                        onBlur={e => handleBlur(e, !!errors.token)}
                      />
                    </div>
                    {errors.token && (
                      <p style={{ fontSize: "12px", color: COLORS.error, marginTop: "5px", fontWeight: "500" }}>
                        {errors.token}
                      </p>
                    )}
                  </div>
                )}

                {/* New Password */}
                <div style={{ marginBottom: "16px" }}>
                  <label style={labelStyle}>Nouveau mot de passe</label>
                  <div style={{ position: "relative" }}>
                    <MdLock style={iconStyle(!!errors.newPassword)} />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="newPassword" value={form.newPassword}
                      onChange={handleChange}
                      placeholder="••••••••"
                      style={{ ...inputStyle(!!errors.newPassword), paddingRight: "44px" }}
                      onFocus={e => handleFocus(e, !!errors.newPassword)}
                      onBlur={e => handleBlur(e, !!errors.newPassword)}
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
                  {errors.newPassword && (
                    <p style={{ fontSize: "12px", color: COLORS.error, marginTop: "5px", fontWeight: "500" }}>
                      {errors.newPassword}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div style={{ marginBottom: "24px" }}>
                  <label style={labelStyle}>Confirmer le mot de passe</label>
                  <div style={{ position: "relative" }}>
                    <MdLock style={iconStyle(!!errors.confirmPassword)} />
                    <input
                      type={showConfirm ? "text" : "password"}
                      name="confirmPassword" value={form.confirmPassword}
                      onChange={handleChange}
                      placeholder="••••••••"
                      style={{ ...inputStyle(!!errors.confirmPassword), paddingRight: "44px" }}
                      onFocus={e => handleFocus(e, !!errors.confirmPassword)}
                      onBlur={e => handleBlur(e, !!errors.confirmPassword)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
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
                      {showConfirm ? <MdVisibilityOff /> : <MdVisibility />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p style={{ fontSize: "12px", color: COLORS.error, marginTop: "5px", fontWeight: "500" }}>
                      {errors.confirmPassword}
                    </p>
                  )}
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
                  ) : "Réinitialiser"}
                </motion.button>

              </form>

              <div style={{ textAlign: "center", marginTop: "20px" }}>
                <Link to="/login" style={{
                  display: "inline-flex", alignItems: "center", gap: "6px",
                  fontSize: "12px", color: COLORS.accent,
                  textDecoration: "none", fontWeight: "600",
                }}>
                  <MdArrowBack />
                  Retour à la connexion
                </Link>
              </div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ textAlign: "center", padding: "16px 0" }}
            >
              <div style={{
                width: "72px", height: "72px", borderRadius: "50%",
                background: `${COLORS.success}15`,
                border: `2px solid ${COLORS.success}40`,
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 20px", fontSize: "32px",
              }}>
                ✅
              </div>
              <h3 style={{ fontSize: "18px", fontWeight: "700", color: T.textPrimary, marginBottom: "8px" }}>
                Mot de passe réinitialisé !
              </h3>
              <p style={{ fontSize: "13px", color: T.textSecondary }}>
                Redirection vers la page de connexion...
              </p>
              <div style={{ marginTop: "20px", display: "flex", justifyContent: "center" }}>
                <span style={{
                  width: "24px", height: "24px",
                  border: `2px solid ${COLORS.primary}30`,
                  borderTopColor: COLORS.primary, borderRadius: "50%",
                  animation: "spin 0.8s linear infinite", display: "inline-block",
                }} />
              </div>
            </motion.div>
          )}
        </motion.div>

        <p style={{ textAlign: "center", marginTop: "20px", fontSize: "12px", color: T.textMuted }}>
          ©️ 2026 Ministère de la Transformation Numérique
        </p>

      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}