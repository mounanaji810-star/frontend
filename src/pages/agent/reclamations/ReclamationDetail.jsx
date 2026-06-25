import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { agentAPI, notificationsAPI } from "../../../services/api";
import useAuthStore from "../../../store/authStore";

// ── Constants ────────────────────────────────────
const STATUS_CONFIG = {
  EN_ATTENTE: { label: "En attente", color: "#d97706" },
  EN_COURS:   { label: "En cours",   color: "#057a55" },
  RESOLUE:    { label: "Résolue",    color: "#0e9f6e" },
  FERMEE:     { label: "Fermée",     color: "#6b9e85" },
};

const PRIORITY_COLORS = {
  FAIBLE: "#6b9e85", MOYENNE: "#d97706", HAUTE: "#f59e0b", CRITIQUE: "#ef4444",
};

const POLL_INTERVAL = 30_000;

// ── File Helpers ─────────────────────────────────
const BASE_URL = "http://localhost:8081";
const getFileUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  return `${BASE_URL}${url}`;
};

async function fetchBlobUrl(url) {
  const token = localStorage.getItem("accessToken");
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error("fetch failed");
  return URL.createObjectURL(await res.blob());
}

function useAuthenticatedUrl(url) {
  const [blobUrl, setBlobUrl] = useState(null);
  useEffect(() => {
    if (!url) return;
    let objectUrl = null;
    let cancelled = false;
    const token = localStorage.getItem("accessToken");
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (!r.ok) throw new Error(); return r.blob(); })
      .then(b => { if (!cancelled) { objectUrl = URL.createObjectURL(b); setBlobUrl(objectUrl); } })
      .catch(() => { if (!cancelled) setBlobUrl(null); });
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [url]);
  return blobUrl;
}

function AuthImage({ src, style, onClick }) {
  const blobUrl = useAuthenticatedUrl(src);
  if (!blobUrl) return (
    <div style={{ ...style, background: "rgba(14,159,110,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>🖼️</div>
  );
  return <img src={blobUrl} style={style} onClick={onClick} alt="preview" />;
}

// ── Lightbox ──────────────────────────────────────
function Lightbox({ url, onClose }) {
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 2000, background: "rgba(0,0,0,0.92)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <button onClick={onClose} style={{ position: "absolute", top: "20px", right: "20px", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff", fontSize: "20px" }}>✕</button>
      <img src={url} alt="preview" onClick={e => e.stopPropagation()} style={{ maxWidth: "90vw", maxHeight: "85vh", borderRadius: "12px", objectFit: "contain", boxShadow: "0 24px 80px rgba(0,0,0,0.6)" }} />
    </div>
  );
}

// ── UserAvatar ✅ مصلح ────────────────────────────
function UserAvatar({ username, profilePictureUrl, size = 32, gradient = "linear-gradient(135deg, #0e9f6e, #057a55)" }) {
  const [imgError, setImgError] = useState(false);

  const baseStyle = {
    width: `${size}px`, height: `${size}px`, borderRadius: "50%",
    objectFit: "cover", flexShrink: 0,
  };

  if (profilePictureUrl && !imgError) {
    const fullUrl = profilePictureUrl.startsWith("http")
      ? profilePictureUrl
      : `${BASE_URL}${profilePictureUrl}`;
    return (
      <img
        src={fullUrl}
        alt={username}
        style={baseStyle}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <div style={{
      ...baseStyle,
      background: gradient,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: `${size * 0.43}px`, fontWeight: "700", color: "#fff",
    }}>
      {username?.charAt(0).toUpperCase() || "?"}
    </div>
  );
}

// ── Helpers ──────────────────────────────────────
function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
  if (diff < 60)    return "À l'instant";
  if (diff < 3600)  return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
  return new Date(dateStr).toLocaleDateString("fr-FR");
}

// ── Icons ─────────────────────────────────────────
const IconArrow    = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>;
const IconInfo     = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>;
const IconChat     = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>;
const IconAttach   = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"/></svg>;
const IconSend     = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>;
const IconPerson   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>;
const IconEng      = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>;
const IconCat      = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l-5.5 9h11z"/><circle cx="17.5" cy="17.5" r="4.5"/><rect x="3" y="13" width="8" height="8"/></svg>;
const IconClock    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/></svg>;
const IconDownload = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>;
const IconDelete   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>;
const IconCheck    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>;
const IconReopen   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>;
const IconDone     = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>;
const IconLock     = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>;
const IconZoom     = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>;

// ── Workflow Action Bar ───────────────────────────
function WorkflowBar({ rec, user, onStatusChange, actionLoading }) {
  const role   = user?.role;
  const status = rec?.status;
  const actions = [];

  if (role === "TECHNICIEN" && status === "EN_COURS") {
    actions.push({
      key: "RESOLUE", label: "Terminer l'intervention", sublabel: "Marquer comme résolue",
      icon: <IconDone />, gradient: "linear-gradient(135deg, #0e9f6e, #057a55)",
      shadow: "rgba(14,159,110,0.3)", border: "rgba(14,159,110,0.4)",
    });
  }
  if (role === "AGENT" && status === "RESOLUE") {
    actions.push(
      { key: "FERMEE", label: "Valider & Fermer", sublabel: "Le problème est résolu", icon: <IconLock />, gradient: "linear-gradient(135deg, #057a55, #0e9f6e)", shadow: "rgba(14,159,110,0.3)", border: "rgba(14,159,110,0.4)" },
      { key: "EN_COURS", label: "Refuser & Rouvrir", sublabel: "Le problème persiste", icon: <IconReopen />, gradient: "linear-gradient(135deg, #ef4444, #dc2626)", shadow: "rgba(239,68,68,0.3)", border: "rgba(239,68,68,0.4)", secondary: true }
    );
  }
  if (role === "ADMIN" && status !== "FERMEE") {
    actions.push({ key: "FERMEE", label: "Fermer (Admin)", sublabel: "Clôture administrative", icon: <IconLock />, gradient: "linear-gradient(135deg, #6b9e85, #4a7d63)", shadow: "rgba(107,158,133,0.3)", border: "rgba(107,158,133,0.4)" });
  }
  if (!actions.length) return null;

  const steps = ["EN_ATTENTE", "EN_COURS", "RESOLUE", "FERMEE"];
  const currentStep = steps.indexOf(status);
  const stepLabels  = ["Ouverte", "En cours", "Résolue", "Fermée"];

  return (
    <div style={{ marginTop: "24px", background: "linear-gradient(145deg, #ffffff, #f4faf7)", border: "1px solid rgba(14,159,110,0.18)", borderRadius: "20px", overflow: "hidden", boxShadow: "0 4px 24px rgba(14,159,110,0.07)", animation: "fadeInUp .4s ease" }}>
      <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid rgba(14,159,110,0.1)" }}>
        <p style={{ fontSize: "11px", fontWeight: "700", color: "#6b9e85", textTransform: "uppercase", letterSpacing: "1px", margin: "0 0 14px" }}>Progression du ticket</p>
        <div style={{ display: "flex", alignItems: "center" }}>
          {steps.map((s, i) => {
            const done = i < currentStep, current = i === currentStep, isLast = i === steps.length - 1;
            const stepColor = done || current ? STATUS_CONFIG[s]?.color || "#0e9f6e" : "rgba(14,159,110,0.2)";
            return (
              <div key={s} style={{ display: "flex", alignItems: "center", flex: isLast ? 0 : 1 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: done ? "linear-gradient(135deg, #0e9f6e, #057a55)" : current ? `linear-gradient(135deg, ${stepColor}, ${stepColor}aa)` : "rgba(14,159,110,0.07)", border: `2px solid ${done || current ? stepColor : "rgba(14,159,110,0.15)"}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: current ? `0 0 12px ${stepColor}40` : "none", transition: "all .3s", flexShrink: 0 }}>
                    {done ? <span style={{ color: "#ffffff", display: "flex" }}><IconCheck /></span> : <span style={{ fontSize: "11px", fontWeight: "800", color: done || current ? "#ffffff" : "#8db8a4" }}>{i + 1}</span>}
                  </div>
                  <span style={{ fontSize: "10px", fontWeight: "700", color: done || current ? stepColor : "#8db8a4", textAlign: "center", whiteSpace: "nowrap" }}>{stepLabels[i]}</span>
                </div>
                {!isLast && <div style={{ flex: 1, height: "2px", margin: "0 4px", marginBottom: "18px", background: done ? "linear-gradient(90deg, #0e9f6e, #057a55)" : "rgba(14,159,110,0.12)", borderRadius: "2px", transition: "all .5s" }} />}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ padding: "20px 24px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
        {actions.map((a) => (
          <button key={a.key} onClick={() => onStatusChange(a.key)} disabled={!!actionLoading} style={{ flex: actions.length > 1 && !a.secondary ? "1 1 auto" : a.secondary ? "0 0 auto" : "1", display: "flex", alignItems: "center", gap: "10px", padding: "14px 20px", background: actionLoading ? "rgba(14,159,110,0.12)" : a.gradient, border: `1px solid ${a.border}`, borderRadius: "12px", cursor: actionLoading ? "not-allowed" : "pointer", boxShadow: actionLoading ? "none" : `0 4px 20px ${a.shadow}`, transition: "all .25s", opacity: actionLoading ? 0.6 : 1 }} onMouseEnter={(e) => { if (!actionLoading) e.currentTarget.style.transform = "translateY(-1px)"; }} onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}>
            {actionLoading === a.key ? <div style={{ width: "18px", height: "18px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> : <span style={{ color: "#fff", display: "flex" }}>{a.icon}</span>}
            <div style={{ textAlign: "left" }}>
              <p style={{ fontSize: "14px", fontWeight: "700", color: "#fff", margin: 0, whiteSpace: "nowrap" }}>{a.label}</p>
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.8)", margin: 0 }}>{a.sublabel}</p>
            </div>
          </button>
        ))}
      </div>
      <div style={{ padding: "12px 24px", borderTop: "1px solid rgba(14,159,110,0.08)", display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{ fontSize: "12px" }}>{role === "TECHNICIEN" ? "🔧" : role === "AGENT" ? "👤" : "🛡️"}</span>
        <span style={{ fontSize: "11px", color: "#8db8a4" }}>
          {role === "TECHNICIEN" && "En tant que technicien, vous pouvez terminer l'intervention quand le problème est résolu."}
          {role === "AGENT"      && "En tant qu'agent, vous validez la résolution après avoir vérifié que le problème est bien résolu."}
          {role === "ADMIN"      && "En tant qu'administrateur, vous pouvez clôturer ce ticket à tout moment."}
        </span>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// Main Component
// ══════════════════════════════════════════════
export default function ReclamationDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [rec, setRec]                       = useState(null);
  const [fichiers, setFichiers]             = useState([]);
  const [commentaires, setCommentaires]     = useState([]);
  const [loading, setLoading]               = useState(true);
  const [uploadLoading, setUploadLoading]   = useState(false);
  const [actionLoading, setActionLoading]   = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);
  const [activeTab, setActiveTab]           = useState("info");
  const [newComment, setNewComment]         = useState("");
  const [sendingComment, setSendingComment] = useState(false);
  const [newCommentsCount, setNewCommentsCount] = useState(0);
  const [showToast, setShowToast]               = useState(false);
  const [lightboxUrl, setLightboxUrl]           = useState(null);

  const lastCommentIdRef = useRef(null);
  const pollIntervalRef  = useRef(null);
  const commentsEndRef   = useRef(null);
  const isOnCommentsTab  = useRef(false);

  const scrollToBottom = () =>
    setTimeout(() => commentsEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);

  useEffect(() => { fetchAll(); return () => stopPolling(); }, [id]);

  useEffect(() => {
    if (activeTab === "comments") { isOnCommentsTab.current = true; startPolling(); scrollToBottom(); }
    else { isOnCommentsTab.current = false; stopPolling(); }
    return () => stopPolling();
  }, [activeTab, id]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) stopPolling();
      else if (activeTab === "comments") startPolling();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [activeTab]);

  useEffect(() => {
    if (showToast) { const t = setTimeout(() => setShowToast(false), 5000); return () => clearTimeout(t); }
  }, [showToast]);

  useEffect(() => {
    if (actionFeedback) { const t = setTimeout(() => setActionFeedback(null), 4000); return () => clearTimeout(t); }
  }, [actionFeedback]);

  const startPolling = useCallback(() => {
    stopPolling();
    pollIntervalRef.current = setInterval(pollComments, POLL_INTERVAL);
  }, [id]);

  const stopPolling = () => {
    if (pollIntervalRef.current) { clearInterval(pollIntervalRef.current); pollIntervalRef.current = null; }
  };

  const pollComments = async () => {
    try {
      const res  = await agentAPI.getCommentaires(id);
      const data = res.data;
      if (!data?.length) return;
      const latestId = data[data.length - 1]?.id;
      if (lastCommentIdRef.current !== null && latestId !== lastCommentIdRef.current) {
        const newOnes = data.filter((c) => c.id > lastCommentIdRef.current && c.auteurUsername !== user?.username);
        if (newOnes.length > 0) {
          setCommentaires(data);
          lastCommentIdRef.current = latestId;
          if (isOnCommentsTab.current) { scrollToBottom(); }
          else { setNewCommentsCount((prev) => prev + newOnes.length); setShowToast(true); }
          try { await notificationsAPI.getUnread(); } catch (_) {}
        }
      } else {
        if (lastCommentIdRef.current === null && data.length > 0) lastCommentIdRef.current = latestId;
        setCommentaires(data);
      }
    } catch (err) { console.error("Polling error:", err); }
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [recRes, fichRes, commRes] = await Promise.all([
        agentAPI.getReclamationById(id),
        agentAPI.getFichiers(id),
        agentAPI.getCommentaires(id),
      ]);
      setRec(recRes.data); setFichiers(fichRes.data); setCommentaires(commRes.data);
      if (commRes.data.length > 0) lastCommentIdRef.current = commRes.data[commRes.data.length - 1].id;
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleStatusChange = async (newStatus) => {
    setActionLoading(newStatus);
    try {
      await agentAPI.updateReclamationStatus(id, { status: newStatus });
      setRec((prev) => ({ ...prev, status: newStatus }));
      const statusLabels = { RESOLUE: "Ticket marqué comme résolu ✔️", FERMEE: "Ticket fermé avec succès 🔒", EN_COURS: "Ticket rouvert — le technicien va reprendre 🔄" };
      setActionFeedback({ type: "success", message: statusLabels[newStatus] || "Statut mis à jour" });
    } catch (err) {
      console.error(err);
      setActionFeedback({ type: "error", message: "Erreur lors de la mise à jour du statut." });
    } finally { setActionLoading(null); }
  };

  const handleSendComment = async () => {
    if (!newComment.trim() || sendingComment) return;
    setSendingComment(true);
    try {
      await agentAPI.addCommentaire(id, { contenu: newComment.trim() });
      setNewComment("");
      const commRes = await agentAPI.getCommentaires(id);
      setCommentaires(commRes.data);
      if (commRes.data.length > 0) lastCommentIdRef.current = commRes.data[commRes.data.length - 1].id;
      scrollToBottom();
    } catch (err) { console.error(err); }
    finally { setSendingComment(false); }
  };

  const handleToastClick = () => {
    setShowToast(false); setNewCommentsCount(0);
    setActiveTab("comments"); scrollToBottom();
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadLoading(true);
    try {
      await agentAPI.uploadFichier(id, file);
      const fichRes = await agentAPI.getFichiers(id);
      setFichiers(fichRes.data);
    } catch (err) { console.error(err); }
    finally { setUploadLoading(false); e.target.value = ""; }
  };

  const handleDeleteFile = async (fichierId) => {
    if (!window.confirm("Supprimer ce fichier?")) return;
    try {
      await agentAPI.deleteFichier(fichierId);
      setFichiers((prev) => prev.filter((f) => f.id !== fichierId));
    } catch (err) { console.error(err); }
  };

  const handleOpenLightbox = async (fileUrl) => {
    try { setLightboxUrl(await fetchBlobUrl(fileUrl)); } catch (e) { console.error(e); }
  };

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "400px", color: "#6b9e85", gap: "12px" }}>
      <div style={{ width: "32px", height: "32px", border: "3px solid rgba(14,159,110,0.25)", borderTopColor: "#0e9f6e", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      Chargement…
    </div>
  );

  if (!rec) return null;

  const sc = STATUS_CONFIG[rec.status] || STATUS_CONFIG.EN_ATTENTE;
  const pc = PRIORITY_COLORS[rec.priorite] || "#6b9e85";

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <style>{`
        @keyframes spin      { to { transform: rotate(360deg); } }
        @keyframes pulse     { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.6;transform:scale(.9)} }
        @keyframes slideDown { from{opacity:0;transform:translateX(-50%) translateY(-20px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
        @keyframes fadeInUp  { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeInLeft   { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:translateX(0)} }
        @keyframes fadeInRight  { from{opacity:0;transform:translateX(16px)}  to{opacity:1;transform:translateX(0)} }
        @keyframes slideInTop   { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }
        .tab-btn:hover    { opacity:.85; }
        .action-btn:hover { background: rgba(14,159,110,0.1) !important; border-color: rgba(14,159,110,0.4) !important; }
        .file-row:hover   { background: rgba(14,159,110,0.08) !important; }
      `}</style>

      {lightboxUrl && <Lightbox url={lightboxUrl} onClose={() => { URL.revokeObjectURL(lightboxUrl); setLightboxUrl(null); }} />}

      {/* Toast */}
      {showToast && (
        <div onClick={handleToastClick} style={{ position: "fixed", top: "24px", left: "50%", transform: "translateX(-50%)", zIndex: 9999, background: "linear-gradient(135deg, #0e9f6e, #057a55)", border: "1px solid rgba(14,159,110,0.5)", borderRadius: "14px", padding: "12px 20px", display: "flex", alignItems: "center", gap: "12px", boxShadow: "0 8px 32px rgba(14,159,110,0.3)", cursor: "pointer", animation: "slideDown .3s ease" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>💬</div>
          <div>
            <p style={{ fontSize: "13px", fontWeight: "700", color: "#ffffff", margin: 0 }}>{newCommentsCount} nouveau{newCommentsCount > 1 ? "x" : ""} commentaire{newCommentsCount > 1 ? "s" : ""}</p>
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,.8)", margin: 0 }}>Cliquez pour voir</p>
          </div>
          <span style={{ fontSize: "20px" }}>🔔</span>
        </div>
      )}

      {/* Action feedback */}
      {actionFeedback && (
        <div style={{ position: "fixed", top: "24px", left: "50%", transform: "translateX(-50%)", zIndex: 9998, background: actionFeedback.type === "success" ? "linear-gradient(135deg, #0e9f6e, #057a55)" : "linear-gradient(135deg, #dc2626, #b91c1c)", border: `1px solid ${actionFeedback.type === "success" ? "rgba(14,159,110,0.5)" : "rgba(239,68,68,0.5)"}`, borderRadius: "14px", padding: "14px 22px", display: "flex", alignItems: "center", gap: "10px", boxShadow: `0 8px 32px ${actionFeedback.type === "success" ? "rgba(14,159,110,0.3)" : "rgba(220,38,38,0.3)"}`, animation: "slideInTop .3s ease", minWidth: "280px" }}>
          <span style={{ fontSize: "20px" }}>{actionFeedback.type === "success" ? "✅" : "❌"}</span>
          <p style={{ fontSize: "13px", fontWeight: "700", color: "#fff", margin: 0 }}>{actionFeedback.message}</p>
        </div>
      )}

      {/* ── Header ── */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px", animation: "fadeInUp .4s ease" }}>
        <button onClick={() => navigate(-1)} style={{ background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.18)", borderRadius: "10px", padding: "10px", cursor: "pointer", color: "#6b9e85", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <IconArrow />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 12px", borderRadius: "20px", background: `${sc.color}15`, color: sc.color, fontSize: "12px", fontWeight: "700", border: `1px solid ${sc.color}35` }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: sc.color, animation: "pulse 2s infinite" }} />
              {sc.label}
            </span>
            <span style={{ padding: "4px 12px", borderRadius: "20px", background: `${pc}15`, color: pc, fontSize: "12px", fontWeight: "700", border: `1px solid ${pc}35` }}>{rec.priorite}</span>
          </div>
          <p style={{ fontSize: "13px", color: "#030303", marginTop: "3px", marginBottom: 0 }}>
            Créée : <span style={{ color: "#030303" }}>{new Date(rec.createdAt).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        {[
          { key: "info",     icon: <IconInfo />,   label: "Détails" },
          { key: "comments", icon: <IconChat />,   label: "Commentaires", badge: newCommentsCount },
          { key: "files",    icon: <IconAttach />, label: `Fichiers (${fichiers.length})` },
        ].map(({ key, icon, label, badge }) => (
          <button key={key} className="tab-btn" onClick={() => {
            setActiveTab(key);
            if (key === "comments") { setNewCommentsCount(0); setShowToast(false); scrollToBottom(); }
          }} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "9px 16px", borderRadius: "10px", cursor: "pointer", border: activeTab === key ? "1.5px solid #0e9f6e" : "1.5px solid rgba(14,159,110,0.15)", background: activeTab === key ? "rgba(14,159,110,0.08)" : "#ffffff", color: activeTab === key ? "#0e9f6e" : "#8db8a4", fontSize: "13px", fontWeight: "600", transition: "all 0.2s", boxShadow: activeTab === key ? "0 2px 8px rgba(14,159,110,0.1)" : "none" }}>
            {icon} {label}
            {badge > 0 && <span style={{ background: "#ef4444", color: "white", borderRadius: "10px", padding: "1px 7px", fontSize: "11px", fontWeight: "800", animation: "pulse 1.5s infinite" }}>{badge}</span>}
          </button>
        ))}
      </div>

      {/* ══ INFO TAB ══ */}
      {activeTab === "info" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", animation: "fadeInUp .3s ease" }}>
          <div style={{ background: "linear-gradient(145deg, #ffffff, #f4faf7)", border: "1px solid rgba(14,159,110,0.15)", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 12px rgba(14,159,110,0.06)" }}>
            <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0b0b0b", marginTop: 0, marginBottom: "12px" }}>{rec.titre}</h2>
            <div style={{ fontSize: "14px", color: "#000000", lineHeight: "1.7", background: "rgba(14,159,110,0.04)", borderRadius: "10px", padding: "14px", border: "1px solid rgba(220,250,240,0.1)" }}>{rec.description}</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            {[
              { icon: <IconPerson />, label: "Agent",     value: rec.agentUsername,                       color: "#057a55", profilePic: rec.agentProfilePictureUrl },
              { icon: <IconEng />,   label: "Technicien", value: rec.technicienUsername || "Non assigné", color: rec.technicienUsername ? "#0e9f6e" : "#080808", profilePic: rec.technicienProfilePictureUrl },
              { icon: <IconCat />,   label: "Catégorie",  value: rec.categorieNom || "—",                 color: "#d97706", profilePic: undefined },
            ].map((item) => (
              <div key={item.label} style={{ background: "linear-gradient(145deg, #ffffff, #f4faf7)", border: "1px solid rgba(14,159,110,0.12)", borderRadius: "12px", padding: "16px", display: "flex", alignItems: "center", gap: "12px", boxShadow: "0 2px 8px rgba(14,159,110,0.05)" }}>
                {item.profilePic !== undefined ? (
                  <UserAvatar
                    username={item.value}
                    profilePictureUrl={item.profilePic}
                    size={36}
                    gradient={item.label === "Agent" ? "linear-gradient(135deg, #057a55, #0e9f6e)" : "linear-gradient(135deg, #d97706, #f59e0b)"}
                  />
                ) : (
                  <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: `${item.color}12`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: item.color }}>{item.icon}</div>
                )}
                <div>
                  <p style={{ fontSize: "11px", color: "#6b9e85", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px", margin: "0 0 2px" }}>{item.label}</p>
                  <p style={{ fontSize: "13px", fontWeight: "600", color: item.color, margin: 0 }}>{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          <button className="action-btn" onClick={() => { setActiveTab("comments"); scrollToBottom(); }} style={{ display: "flex", alignItems: "center", gap: "10px", background: "rgba(14,159,110,0.05)", border: "1px dashed rgba(14,159,110,0.25)", borderRadius: "12px", padding: "14px 18px", cursor: "pointer", color: "#6b9e85", transition: "all 0.2s", width: "100%" }}>
            <span style={{ color: "#0e9f6e", display: "flex" }}><IconChat /></span>
            <div style={{ textAlign: "left" }}>
              <p style={{ fontSize: "14px", fontWeight: "600", color: "#1a3c2e", margin: 0 }}>{commentaires.length > 0 ? `${commentaires.length} commentaire${commentaires.length > 1 ? "s" : ""} — Voir la conversation` : "Démarrer une conversation avec le technicien"}</p>
              <p style={{ fontSize: "12px", color: "#8db8a4", margin: 0 }}>Ctrl+Entrée pour envoyer rapidement</p>
            </div>
            <span style={{ marginLeft: "auto", color: "#0e9f6e", fontSize: "18px" }}>→</span>
          </button>

          <WorkflowBar rec={rec} user={user} onStatusChange={handleStatusChange} actionLoading={actionLoading} />
        </div>
      )}

      {/* ══ COMMENTS TAB ══ */}
      {activeTab === "comments" && (
        <div style={{ animation: "fadeInUp .3s ease" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "6px", marginBottom: "10px" }}>
            <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#0e9f6e", animation: "pulse 2s infinite" }} />
            <span style={{ fontSize: "11px", color: "#000000" }}>Mise à jour automatique toutes les 30s</span>
          </div>
          <div style={{ background: "linear-gradient(145deg, #ffffff, #ffffff)", border: "1px solid rgba(11,11,11,0.15)", borderRadius: "16px", overflow: "hidden", boxShadow: "0 4px 24px rgba(12,12,12,0.97)" }}>
            <div style={{ minHeight: "300px", maxHeight: "420px", overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
              {commentaires.length === 0 ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "220px", color: "#6b9e85" }}>
                  <p style={{ fontSize: "40px", marginBottom: "12px" }}>💬</p>
                  <p style={{ fontSize: "15px", fontWeight: "600", color: "#1a3c2e", marginBottom: "4px" }}>Aucun commentaire</p>
                  <p style={{ fontSize: "13px" }}>Posez votre question au technicien assigné</p>
                </div>
              ) : (
                commentaires.map((c) => {
                  const isMe = c.auteurUsername === user?.username;
                  return (
                    <div key={c.id} style={{ display: "flex", justifyContent: isMe ? "flex-end" : "flex-start", animation: isMe ? "fadeInRight .3s ease" : "fadeInLeft .3s ease" }}>
                      <div style={{ maxWidth: "75%", display: "flex", flexDirection: isMe ? "row-reverse" : "row", gap: "8px", alignItems: "flex-end" }}>
                        {/* ✅ صورة البروفايل في الـ comments */}
                        <UserAvatar
                          username={c.auteurUsername}
                          profilePictureUrl={c.auteurProfilePictureUrl}
                          size={32}
                          gradient={isMe ? "linear-gradient(135deg, #0e9f6e, #057a55)" : "linear-gradient(135deg, #d97706, #f59e0b)"}
                        />
                        <div>
                          <p style={{ fontSize: "10px", color: "#8db8a4", marginBottom: "4px", marginTop: 0, fontWeight: "600", textAlign: isMe ? "right" : "left" }}>
                            {isMe ? "Vous" : c.auteurUsername} · {timeAgo(c.createdAt)}
                          </p>
                          <div style={{ background: isMe ? "linear-gradient(135deg, #0e9f6e, #057a55)" : "rgba(14,159,110,0.07)", border: isMe ? "1px solid rgba(14,159,110,0.3)" : "1px solid rgba(14,159,110,0.15)", borderRadius: isMe ? "16px 4px 16px 16px" : "4px 16px 16px 16px", padding: "10px 14px", color: isMe ? "#ffffff" : "#1a3c2e", fontSize: "14px", lineHeight: "1.6", wordBreak: "break-word" }}>
                            {c.contenu}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={commentsEndRef} />
            </div>
            <div style={{ borderTop: "1px solid rgba(14,159,110,0.1)", padding: "14px 16px", display: "flex", gap: "10px", alignItems: "flex-end" }}>
              <div style={{ flex: 1 }}>
                <textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSendComment(); }} placeholder="Écrire un message... (Ctrl+Entrée pour envoyer)" rows={2} style={{ width: "100%", boxSizing: "border-box", background: "#f4faf7", border: "1.5px solid rgba(14,159,110,0.2)", borderRadius: "12px", padding: "11px 14px", color: "#1a3c2e", fontSize: "14px", outline: "none", resize: "none", fontFamily: "inherit", lineHeight: "1.5" }} onFocus={(e) => e.target.style.borderColor = "#0e9f6e"} onBlur={(e) => e.target.style.borderColor = "rgba(14,159,110,0.2)"} />
                <p style={{ fontSize: "10px", color: "#8db8a4", marginTop: "4px", marginBottom: 0, textAlign: "right" }}>Ctrl + Entrée pour envoyer</p>
              </div>
              <button onClick={handleSendComment} disabled={!newComment.trim() || sendingComment} style={{ background: newComment.trim() ? "linear-gradient(135deg, #0e9f6e, #057a55)" : "rgba(14,159,110,0.12)", border: "none", borderRadius: "12px", padding: "12px", cursor: newComment.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginBottom: "22px", boxShadow: newComment.trim() ? "0 4px 12px rgba(14,159,110,0.25)" : "none", transition: "all .2s" }}>
                {sendingComment ? <div style={{ width: "20px", height: "20px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> : <span style={{ color: newComment.trim() ? "#ffffff" : "#8db8a4", display: "flex" }}><IconSend /></span>}
              </button>
            </div>
          </div>
          <WorkflowBar rec={rec} user={user} onStatusChange={handleStatusChange} actionLoading={actionLoading} />
        </div>
      )}

      {/* ══ FILES TAB ══ */}
      {activeTab === "files" && (
        <div style={{ animation: "fadeInUp .3s ease" }}>
          <div style={{ background: "linear-gradient(145deg, #ffffff, #f4faf7)", border: "1px solid rgba(14,159,110,0.15)", borderRadius: "16px", padding: "24px", boxShadow: "0 4px 24px rgba(14,159,110,0.07)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1a3c2e", margin: 0 }}>Pièces jointes ({fichiers.length})</h3>
              {rec.status === "EN_ATTENTE" && (
                <label style={{ display: "flex", alignItems: "center", gap: "6px", background: "rgba(217,119,6,0.08)", border: "1px solid rgba(217,119,6,0.2)", borderRadius: "8px", padding: "8px 14px", cursor: "pointer", color: "#d97706", fontSize: "13px", fontWeight: "600" }}>
                  {uploadLoading ? <div style={{ width: "14px", height: "14px", border: "2px solid rgba(217,119,6,0.3)", borderTopColor: "#d97706", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> : <span style={{ display: "flex" }}><IconAttach /></span>}
                  Ajouter
                  <input type="file" onChange={handleUpload} style={{ display: "none" }} accept="image/*,.pdf,.doc,.docx" />
                </label>
              )}
            </div>
            {fichiers.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#6b9e85" }}>
                <p style={{ fontSize: "36px", marginBottom: "10px" }}>📎</p>
                <p style={{ fontSize: "15px", fontWeight: "600", color: "#1a3c2e", marginBottom: "4px" }}>Aucune pièce jointe</p>
                {rec.status === "EN_ATTENTE" && <p style={{ fontSize: "13px" }}>Ajoutez des captures d'écran ou documents</p>}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {fichiers.map((f) => {
                  const isImage = f.typeFichier?.includes("image");
                  const fileUrl = getFileUrl(f.downloadUrl);
                  return (
                    <div key={f.id} className="file-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(14,159,110,0.04)", border: "1px solid rgba(14,159,110,0.12)", borderRadius: "10px", padding: "12px 16px", transition: "all .2s" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        {isImage && fileUrl
                          ? <AuthImage src={fileUrl} onClick={() => handleOpenLightbox(fileUrl)} style={{ width: "40px", height: "40px", borderRadius: "6px", objectFit: "cover", border: "1px solid rgba(14,159,110,0.2)", cursor: "pointer", flexShrink: 0 }} />
                          : <span style={{ fontSize: "22px" }}>{f.typeFichier?.includes("pdf") ? "📄" : "📎"}</span>
                        }
                        <div>
                          <p style={{ fontSize: "13px", fontWeight: "600", color: "#1a3c2e", margin: 0 }}>{f.nomFichier}</p>
                          <p style={{ fontSize: "11px", color: "#8db8a4", margin: 0 }}>{f.tailleFichier ? `${(f.tailleFichier / 1024).toFixed(1)} KB` : ""}{f.createdAt && ` · ${timeAgo(f.createdAt)}`}</p>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "6px" }}>
                        {isImage && fileUrl && <button onClick={() => handleOpenLightbox(fileUrl)} style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: "8px", padding: "7px", color: "#F59E0B", display: "flex", cursor: "pointer" }}><IconZoom /></button>}
                        <a href={f.downloadUrl} target="_blank" rel="noreferrer" style={{ background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.2)", borderRadius: "8px", padding: "7px", color: "#0e9f6e", display: "flex", textDecoration: "none" }}><IconDownload /></a>
                        {rec.status === "EN_ATTENTE" && <button onClick={() => handleDeleteFile(f.id)} style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "8px", padding: "7px", cursor: "pointer", color: "#ef4444", display: "flex" }}><IconDelete /></button>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}