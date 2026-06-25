import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { authAPI } from "../../services/api"; // ✅ تغيير

export default function ActivatePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setErrorMsg("Lien invalide ou expiré.");
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 6) {
      setErrorMsg("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Les mots de passe ne correspondent pas.");
      return;
    }

    setErrorMsg("");
    setStatus("loading");

    try {
      await authAPI.activate({ // ✅ تغيير
        token,
        newPassword: password,
        confirmPassword: confirmPassword,
      });
      setStatus("success");
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err.response?.data?.message || "Lien invalide ou expiré."
      );
    }
  };

  if (status === "success") {
    return (
      <div style={styles.wrapper}>
        <div style={styles.card}>
          <div style={styles.successIcon}>✅</div>
          <h2 style={{ color: "#1B6B3A" }}>Compte activé !</h2>
          <p style={styles.subtitle}>
            Votre compte est maintenant actif.
            <br />
            Redirection vers la connexion...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <div style={styles.icon}>🔑</div>
        <h2 style={styles.title}>Activez votre compte</h2>
        <p style={styles.subtitle}>
          Choisissez un mot de passe pour accéder à votre espace.
        </p>

        {errorMsg && (
          <div style={styles.errorBox}>
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Nouveau mot de passe</label>
            <div style={styles.inputWrapper}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 caractères"
                required
                style={styles.input}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Confirmer le mot de passe</label>
            <div style={styles.inputWrapper}>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Répétez le mot de passe"
                required
                style={styles.input}
              />
            </div>
          </div>

          {password.length > 0 && (
            <div style={styles.strengthBar}>
              <div
                style={{
                  ...styles.strengthFill,
                  width:
                    password.length < 6
                      ? "30%"
                      : password.length < 10
                      ? "65%"
                      : "100%",
                  background:
                    password.length < 6
                      ? "#e74c3c"
                      : password.length < 10
                      ? "#f39c12"
                      : "#1B6B3A",
                }}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={status === "loading"}
            style={{
              ...styles.submitBtn,
              opacity: status === "loading" ? 0.7 : 1,
            }}
          >
            {status === "loading" ? "⏳ Activation..." : "✅ Activer mon compte"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #e8f5e9 0%, #f0f4ff 100%)",
    padding: "20px",
  },
  card: {
    background: "white",
    borderRadius: "16px",
    padding: "40px",
    width: "100%",
    maxWidth: "420px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
    textAlign: "center",
  },
  icon: { fontSize: "48px", marginBottom: "12px" },
  successIcon: { fontSize: "64px", marginBottom: "12px" },
  title: { color: "#1B6B3A", margin: "0 0 8px 0", fontSize: "24px" },
  subtitle: { color: "#666", fontSize: "14px", marginBottom: "24px" },
  errorBox: {
    background: "#fff0f0",
    border: "1px solid #ffcccc",
    borderRadius: "8px",
    padding: "12px",
    color: "#c0392b",
    fontSize: "14px",
    marginBottom: "16px",
    textAlign: "left",
  },
  form: { textAlign: "left" },
  fieldGroup: { marginBottom: "16px" },
  label: {
    display: "block",
    marginBottom: "6px",
    fontWeight: "600",
    fontSize: "14px",
    color: "#333",
  },
  inputWrapper: { position: "relative" },
  input: {
    width: "100%",
    padding: "12px 44px 12px 14px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "15px",
    outline: "none",
    boxSizing: "border-box",
    transition: "border 0.2s",
  },
  eyeBtn: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "18px",
  },
  strengthBar: {
    height: "4px",
    background: "#eee",
    borderRadius: "4px",
    marginBottom: "20px",
    overflow: "hidden",
  },
  strengthFill: {
    height: "100%",
    borderRadius: "4px",
    transition: "width 0.3s, background 0.3s",
  },
  submitBtn: {
    width: "100%",
    padding: "14px",
    background: "#1B6B3A",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "8px",
  },
};