import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminAPI } from "../../../services/api";

// ── Constants ─────────────────────────────────────
const STATUS_CONFIG = {
 EN_ATTENTE: { label: "En attente", color: "#F59E0B" },
 EN_COURS:   { label: "En cours",   color: "#34A853" },
 RESOLUE:    { label: "Résolue",    color: "#2E7D32" },
 FERMEE:     { label: "Fermée",     color: "#78909C" },
};

const PRIORITY_COLORS = {
 FAIBLE: "#78909C", MOYENNE: "#F59E0B", HAUTE: "#FB8C00", CRITIQUE: "#E53935",
};

// ── Helpers ───────────────────────────────────────
function timeAgo(dateStr) {
 if (!dateStr) return "";
 const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
 if (diff < 60)    return "À l'instant";
 if (diff < 3600)  return `Il y a ${Math.floor(diff / 60)} min`;
 if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
 return new Date(dateStr).toLocaleDateString("fr-FR");
}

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
   <div style={{ ...style, background: "rgba(52,168,83,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>🖼️</div>
 );
 return <img src={blobUrl} style={style} onClick={onClick} alt="preview" />;
}

function UserAvatar({ username, profilePictureUrl, size = 32, gradient = "linear-gradient(135deg, #34A853, #1E8449)" }) {
 const style = {
   width: `${size}px`, height: `${size}px`, borderRadius: "50%",
   objectFit: "cover", flexShrink: 0,
 };
 if (profilePictureUrl) {
   return (
     <img
       src={`${BASE_URL}${profilePictureUrl}`}
       alt={username}
       style={style}
       onError={(e) => { e.target.style.display = "none"; }}
     />
   );
 }
 return (
   <div style={{
     ...style,
     background: gradient,
     display: "flex", alignItems: "center", justifyContent: "center",
     fontSize: `${size * 0.43}px`, fontWeight: "700", color: "#fff",
   }}>
     {username?.charAt(0).toUpperCase() || "?"}
   </div>
 );
}

// ── Icons ─────────────────────────────────────────
const IconArrow    = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>;
const IconInfo     = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>;
const IconChat     = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>;
const IconAttach   = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"/></svg>;
const IconPerson   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>;
const IconEng      = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>;
const IconCat      = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l-5.5 9h11z"/><circle cx="17.5" cy="17.5" r="4.5"/><rect x="3" y="13" width="8" height="8"/></svg>;
const IconClock    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/></svg>;
const IconAssign   = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z"/></svg>;
const IconHistory  = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M13 3a9 9 0 1 0 9 9h-2a7 7 0 1 1-7-7v3l4-4-4-4v3zm-1 5v5l4.25 2.52.77-1.28-3.52-2.09V8H12z"/></svg>;
const IconJournal  = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg>;
const IconZoom     = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>;
const IconCheck    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>;
const IconLock     = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>;
const IconUnlock   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1C9.24 1 7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2h-1V6c0-2.76-2.24-5-5-5zm0 16c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm4-8H8V6c0-2.21 1.79-4 4-4 2.21 0 4 1.79 4 4v3z"/></svg>;
const IconReopen   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>;
const IconForward  = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>;

// ── Lightbox ──────────────────────────────────────
function Lightbox({ url, onClose }) {
 return (
   <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 2000, background: "rgba(0,0,0,0.92)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
     <button onClick={onClose} style={{ position: "absolute", top: "20px", right: "20px", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff", fontSize: "20px" }}>✕</button>
     <img src={url} alt="preview" onClick={e => e.stopPropagation()} style={{ maxWidth: "90vw", maxHeight: "85vh", borderRadius: "12px", objectFit: "contain", boxShadow: "0 24px 80px rgba(0,0,0,0.6)" }} />
   </div>
 );
}

// ── Confirm Modal ─────────────────────────────────
function ConfirmModal({ message, onConfirm, onCancel, danger = true }) {
 return (
   <div onClick={onCancel} style={{ position: "fixed", inset: 0, zIndex: 3000, background: "rgba(55,71,79,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
     <div onClick={e => e.stopPropagation()} style={{ background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "16px", padding: "28px 24px", maxWidth: "360px", width: "100%", boxShadow: "0 24px 64px rgba(0,0,0,0.1)" }}>
       <p style={{ fontSize: "15px", color: "#263238", lineHeight: "1.6", textAlign: "center", margin: "0 0 20px" }}>{message}</p>
       <div style={{ display: "flex", gap: "10px" }}>
         <button onClick={onCancel} style={{ flex: 1, padding: "10px", background: "#ECEFF1", border: "1px solid #CFD8DC", borderRadius: "10px", color: "#546E7A", cursor: "pointer", fontWeight: "600", fontSize: "14px" }}>Annuler</button>
         <button onClick={onConfirm} style={{ flex: 1, padding: "10px", background: danger ? "rgba(211,47,47,0.08)" : "rgba(52,168,83,0.1)", border: `1px solid ${danger ? "rgba(211,47,47,0.2)" : "rgba(52,168,83,0.25)"}`, borderRadius: "10px", color: danger ? "#C62828" : "#2E7D32", cursor: "pointer", fontWeight: "700", fontSize: "14px" }}>Confirmer</button>
       </div>
     </div>
   </div>
 );
}

// ── Admin Workflow Bar ────────────────────────────
function AdminWorkflowBar({ rec, onStatusChange, actionLoading }) {
 const status = rec?.status;
 const TRANSITIONS = {
   EN_ATTENTE: [
     { key: "EN_COURS", label: "Marquer En cours", sublabel: "Passer en cours de traitement", icon: <IconForward />, gradient: "linear-gradient(135deg, #34A853, #1E8449)", shadow: "rgba(52,168,83,0.3)", border: "rgba(52,168,83,0.4)" },
     { key: "RESOLUE",  label: "Marquer Résolue",  sublabel: "Résoudre directement",           icon: <IconCheck />,   gradient: "linear-gradient(135deg, #2E7D32, #388E3C)", shadow: "rgba(46,125,50,0.3)",  border: "rgba(46,125,50,0.4)",  secondary: true },
   ],
   EN_COURS: [
     { key: "RESOLUE",    label: "Marquer Résolue",    sublabel: "Technicien a terminé",  icon: <IconCheck />,   gradient: "linear-gradient(135deg, #2E7D32, #388E3C)", shadow: "rgba(46,125,50,0.3)",  border: "rgba(46,125,50,0.4)" },
     { key: "EN_ATTENTE", label: "Remettre en attente", sublabel: "Réassigner si besoin", icon: <IconReopen />,  gradient: "linear-gradient(135deg, #F59E0B, #D97706)", shadow: "rgba(245,158,11,0.3)", border: "rgba(245,158,11,0.4)", secondary: true },
   ],
   RESOLUE: [
     { key: "FERMEE",     label: "Valider & Fermer",  sublabel: "Confirmer la résolution", icon: <IconLock />,    gradient: "linear-gradient(135deg, #34A853, #1E8449)", shadow: "rgba(52,168,83,0.3)",  border: "rgba(52,168,83,0.4)" },
     { key: "EN_COURS",   label: "Refuser & Rouvrir", sublabel: "Problème non résolu",     icon: <IconReopen />,  gradient: "linear-gradient(135deg, #d32f2f, #EF5350)", shadow: "rgba(211,47,47,0.3)",  border: "rgba(211,47,47,0.4)",  secondary: true },
     { key: "EN_ATTENTE", label: "Démarrer",          sublabel: "Remettre en attente",     icon: <IconForward />, gradient: "linear-gradient(135deg, #F59E0B, #D97706)", shadow: "rgba(245,158,11,0.3)", border: "rgba(245,158,11,0.4)", secondary: true },
     { key: "FERMEE",     label: "Fermer direct",     sublabel: "Clôture administrative",  icon: <IconLock />,    gradient: "linear-gradient(135deg, #78909C, #607D8B)", shadow: "rgba(120,144,156,0.3)",border: "rgba(120,144,156,0.4)",secondary: true },
   ],
   FERMEE: [
     { key: "EN_ATTENTE", label: "Rouvrir", sublabel: "Réouvrir ce ticket", icon: <IconUnlock />, gradient: "linear-gradient(135deg, #34A853, #1E8449)", shadow: "rgba(52,168,83,0.3)", border: "rgba(52,168,83,0.4)" },
   ],
 };
 const actions = TRANSITIONS[status] || [];
 if (!actions.length) return null;
 const steps      = ["EN_ATTENTE", "EN_COURS", "RESOLUE", "FERMEE"];
 const stepLabels = ["Ouverte", "En cours", "Résolue", "Fermée"];
 const stepEmojis = ["⏳", "🔄", "✅", "🔒"];
 const currentStep = steps.indexOf(status);
 return (
   <div style={{ marginTop: "24px", background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "20px", overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", animation: "fadeInUp .4s ease" }}>
     <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid #F0F4F2" }}>
       <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
         <p style={{ fontSize: "11px", fontWeight: "700", color: "#78909C", textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>Progression du ticket</p>
         <span style={{ fontSize: "11px", color: "#34A853", fontWeight: "600" }}>🛡️ Contrôle Admin</span>
       </div>
       <div style={{ display: "flex", alignItems: "center" }}>
         {steps.map((s, i) => {
           const done = i < currentStep; const current = i === currentStep; const isLast = i === steps.length - 1;
           const col = STATUS_CONFIG[s]?.color || "#78909C";
           return (
             <div key={s} style={{ display: "flex", alignItems: "center", flex: isLast ? 0 : 1 }}>
               <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                 <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: done ? "linear-gradient(135deg, #34A853, #1E8449)" : current ? `linear-gradient(135deg, ${col}, ${col}bb)` : "#F5F7F6", border: `2px solid ${done || current ? col : "#CFD8DC"}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: current ? `0 0 14px ${col}40` : "none", transition: "all .3s", flexShrink: 0 }}>
                   {done ? <span style={{ color: "#fff", display: "flex" }}><IconCheck /></span> : <span style={{ fontSize: "14px" }}>{stepEmojis[i]}</span>}
                 </div>
                 <span style={{ fontSize: "10px", fontWeight: "700", color: done || current ? col : "#90A4AE", whiteSpace: "nowrap" }}>{stepLabels[i]}</span>
               </div>
               {!isLast && <div style={{ flex: 1, height: "2px", margin: "0 4px", marginBottom: "18px", background: done ? "linear-gradient(90deg, #34A853, #1E8449)" : "#E0E7E3", borderRadius: "2px", transition: "all .5s" }} />}
             </div>
           );
         })}
       </div>
     </div>
     <div style={{ padding: "18px 24px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
       {actions.map((a) => {
         const isPrimary = !a.secondary;
         return (
           <button key={`${a.key}-${a.label}`} onClick={() => onStatusChange(a.key)} disabled={!!actionLoading}
             style={{ flex: isPrimary ? "1 1 auto" : "0 0 auto", display: "flex", alignItems: "center", gap: "10px", padding: isPrimary ? "14px 20px" : "11px 16px", background: actionLoading ? "#F5F7F6" : a.gradient, border: `1px solid ${actionLoading ? "#CFD8DC" : a.border}`, borderRadius: "12px", cursor: actionLoading ? "not-allowed" : "pointer", boxShadow: actionLoading ? "none" : `0 4px 20px ${a.shadow}`, opacity: actionLoading ? 0.6 : 1, transition: "all .2s" }}
             onMouseEnter={e => { if (!actionLoading) e.currentTarget.style.transform = "translateY(-1px)"; }}
             onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}>
             {actionLoading === a.key ? <div style={{ width: "18px", height: "18px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> : <span style={{ color: "#fff", display: "flex" }}>{a.icon}</span>}
             <div style={{ textAlign: "left" }}>
               <p style={{ fontSize: isPrimary ? "14px" : "13px", fontWeight: "700", color: "#fff", margin: 0, whiteSpace: "nowrap" }}>{a.label}</p>
               {isPrimary && <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.8)", margin: 0 }}>{a.sublabel}</p>}
             </div>
           </button>
         );
       })}
     </div>
     <div style={{ padding: "10px 24px 14px", borderTop: "1px solid #F0F4F2", display: "flex", alignItems: "center", gap: "8px" }}>
       <span style={{ fontSize: "12px" }}>🛡️</span>
       <span style={{ fontSize: "11px", color: "#90A4AE" }}>En tant qu'administrateur, vous pouvez forcer le passage vers n'importe quel statut.</span>
     </div>
   </div>
 );
}

// ── Main Component ────────────────────────────────
export default function AdminReclamationDetail() {
 const { id }   = useParams();
 const navigate = useNavigate();

 const [rec, setRec]                   = useState(null);
 const [fichiers, setFichiers]         = useState([]);
 const [commentaires, setCommentaires] = useState([]);
 const [affectations, setAffectations] = useState([]);
 const [historique, setHistorique]     = useState([]);
 const [journal, setJournal]           = useState([]);
 const [techniciens, setTechniciens]   = useState([]);
 const [loading, setLoading]           = useState(true);
 const [activeTab, setActiveTab]       = useState("info");
 const [actionLoading, setActionLoading]   = useState(null);
 const [actionFeedback, setActionFeedback] = useState(null);
 const [selectedTech, setSelectedTech]   = useState("");
 const [assignLoading, setAssignLoading] = useState(false);
 const [assignSuccess, setAssignSuccess] = useState(false);
 const [lightboxUrl, setLightboxUrl]     = useState(null);
 const [confirmWorkflow, setConfirmWorkflow] = useState(null);
 const commentsEndRef = useRef(null);
 const scrollToBottom = () => setTimeout(() => commentsEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);

 // ✅ FIXED: use getReclamationById instead of getAllReclamations + find()
 const fetchAll = async () => {
   setLoading(true);
   try {
     const [recRes, fichRes, commRes, affRes, histRes, journalRes] = await Promise.all([
       adminAPI.getReclamationById(id), // ✅ يجلب البيانات الكاملة مباشرة
       adminAPI.getFichiers(id),
       adminAPI.getCommentaires(id),
       adminAPI.getAffectations(id),
       adminAPI.getHistoriqueStatut(id),
       adminAPI.getJournal(id),
     ]);

     const found = recRes.data; // ✅ مباشرة بدون .find()
     setRec(found || null);
     setFichiers(fichRes.data);
     setCommentaires(commRes.data);
     setAffectations(affRes.data);
     setHistorique(histRes.data);
     setJournal(journalRes.data);

     if (found?.categorieId) {
       const techRes = await adminAPI.getTechniciensByCategory(found.categorieId);
       setTechniciens(techRes.data);
     } else {
       const techRes = await adminAPI.getAllTechniciens();
       setTechniciens(techRes.data);
     }
   } catch (err) { console.error(err); } finally { setLoading(false); }
 };

 useEffect(() => { fetchAll(); }, [id]);
 useEffect(() => { if (activeTab === "comments") scrollToBottom(); }, [activeTab]);
 useEffect(() => {
   if (actionFeedback) { const t = setTimeout(() => setActionFeedback(null), 4000); return () => clearTimeout(t); }
 }, [actionFeedback]);

 const handleStatusChange = (newStatus) => {
   const LABELS = { FERMEE: "Fermer ce ticket ?", EN_ATTENTE: "Remettre ce ticket en attente ?", EN_COURS: "Rouvrir / relancer ce ticket ?", RESOLUE: "Marquer ce ticket comme résolu ?" };
   setConfirmWorkflow({ newStatus, label: LABELS[newStatus] || "Confirmer ce changement ?" });
 };

 const executeStatusChange = async (newStatus) => {
   setConfirmWorkflow(null); setActionLoading(newStatus);
   try {
     await adminAPI.updateReclamationStatus(id, { status: newStatus });
     setRec(prev => ({ ...prev, status: newStatus }));
     const MESSAGES = { FERMEE: "Ticket fermé avec succès 🔒", EN_ATTENTE: "Ticket remis en attente ⏳", EN_COURS: "Ticket rouvert — en cours 🔄", RESOLUE: "Ticket marqué comme résolu ✅" };
     setActionFeedback({ type: "success", message: MESSAGES[newStatus] || "Statut mis à jour" });
   } catch (err) { console.error(err); setActionFeedback({ type: "error", message: "Erreur lors de la mise à jour du statut." }); }
   finally { setActionLoading(null); }
 };

 const handleAssign = async () => {
   if (!selectedTech) return;
   setAssignLoading(true);
   try {
     await adminAPI.assignTechnicien(id, selectedTech);
     setAssignSuccess(true); setTimeout(() => setAssignSuccess(false), 3000);
     setSelectedTech(""); await fetchAll();
   } catch (err) { console.error(err); } finally { setAssignLoading(false); }
 };

 const handleOpenLightbox = async (fileUrl) => {
   try { setLightboxUrl(await fetchBlobUrl(fileUrl)); } catch (e) { console.error(e); }
 };

 if (loading) return (
   <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "400px", color: "#78909C", gap: "12px", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
     <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
     <div style={{ width: "32px", height: "32px", border: "3px solid rgba(52,168,83,0.25)", borderTopColor: "#34A853", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
     Chargement...
   </div>
 );

 if (!rec) return (
   <div style={{ textAlign: "center", padding: "80px", color: "#78909C", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
     <p style={{ fontSize: "48px" }}>❓</p>
     <p style={{ fontSize: "16px", color: "#263238" }}>Réclamation introuvable</p>
     <button onClick={() => navigate(-1)} style={{ marginTop: "16px", padding: "10px 20px", background: "#ECEFF1", border: "1px solid #CFD8DC", borderRadius: "10px", color: "#546E7A", cursor: "pointer", fontSize: "14px" }}>← Retour</button>
   </div>
 );

 const sc = STATUS_CONFIG[rec.status] || STATUS_CONFIG.EN_ATTENTE;
 const pc = PRIORITY_COLORS[rec.priorite] || "#78909C";
 const typeEmoji = rec.type === "MATERIEL" ? "🖥️" : rec.type === "LOGICIEL" ? "💾" : rec.type === "RESEAU" ? "🌐" : "📌";
 const currentTechId = rec.technicienId;
 const agentDisplay  = rec.agentUsername || "Utilisateur supprimé";
 const agentColor    = rec.agentUsername ? "#2E7D32" : "#C62828";

 const TABS = [
   { key: "info",       icon: <IconInfo />,    label: "Détails" },
   { key: "assign",     icon: <IconAssign />,  label: "Assignation" },
   { key: "comments",   icon: <IconChat />,    label: `Commentaires (${commentaires.length})` },
   { key: "files",      icon: <IconAttach />,  label: `Fichiers (${fichiers.length})` },
   { key: "historique", icon: <IconHistory />, label: "Historique" },
   { key: "journal",    icon: <IconJournal />, label: "Journal" },
 ];

 return (
   <div style={{ maxWidth: "860px", margin: "0 auto", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
     <style>{`
       @keyframes spin { to { transform: rotate(360deg); } }
       @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.6;transform:scale(.9)} }
       @keyframes fadeInUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
       @keyframes fadeInLeft { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:translateX(0)} }
       @keyframes fadeInRight { from{opacity:0;transform:translateX(16px)} to{opacity:1;transform:translateX(0)} }
       @keyframes slideIn { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:translateX(0)} }
       @keyframes slideDown { from{opacity:0;transform:translateX(-50%) translateY(-20px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
       .tab-btn:hover { opacity:.85; }
       .file-row:hover { background: rgba(52,168,83,0.08) !important; }
       .tech-opt:hover { background: rgba(52,168,83,0.08) !important; }
     `}</style>

     {/* Modals */}
     {lightboxUrl && <Lightbox url={lightboxUrl} onClose={() => { URL.revokeObjectURL(lightboxUrl); setLightboxUrl(null); }} />}
     {confirmWorkflow && <ConfirmModal message={confirmWorkflow.label} danger={confirmWorkflow.newStatus === "FERMEE" || confirmWorkflow.newStatus === "EN_ATTENTE"} onConfirm={() => executeStatusChange(confirmWorkflow.newStatus)} onCancel={() => setConfirmWorkflow(null)} />}

     {/* Feedback */}
     {actionFeedback && (
       <div style={{ position: "fixed", top: "24px", left: "50%", transform: "translateX(-50%)", zIndex: 9999, background: actionFeedback.type === "success" ? "linear-gradient(135deg, #34A853, #1E8449)" : "linear-gradient(135deg, #d32f2f, #EF5350)", border: `1px solid ${actionFeedback.type === "success" ? "rgba(52,168,83,0.5)" : "rgba(211,47,47,0.5)"}`, borderRadius: "14px", padding: "14px 22px", display: "flex", alignItems: "center", gap: "10px", boxShadow: `0 8px 32px ${actionFeedback.type === "success" ? "rgba(52,168,83,0.3)" : "rgba(211,47,47,0.3)"}`, animation: "slideDown .3s ease", minWidth: "280px" }}>
         <span style={{ fontSize: "20px" }}>{actionFeedback.type === "success" ? "✅" : "❌"}</span>
         <p style={{ fontSize: "13px", fontWeight: "700", color: "#fff", margin: 0 }}>{actionFeedback.message}</p>
       </div>
     )}
     {assignSuccess && (
       <div style={{ position: "fixed", top: "24px", left: "50%", transform: "translateX(-50%)", zIndex: 9998, background: "linear-gradient(135deg, #34A853, #1E8449)", border: "1px solid rgba(52,168,83,0.5)", borderRadius: "14px", padding: "12px 24px", color: "#fff", fontSize: "14px", fontWeight: "600", boxShadow: "0 8px 32px rgba(52,168,83,0.3)", animation: "fadeInUp .3s ease" }}>
         ✅ Technicien assigné avec succès
       </div>
     )}

     {/* ── Header ── */}
     <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px", animation: "fadeInUp .4s ease" }}>
       <button onClick={() => navigate(-1)} style={{ background: "#ffffff", border: "1px solid #CFD8DC", borderRadius: "10px", padding: "10px", cursor: "pointer", color: "#546E7A", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
         <IconArrow />
       </button>
       <div style={{ flex: 1 }}>
         <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
           <h1 style={{ fontSize: "20px", fontWeight: "800", color: "#263238", margin: 0 }}>Réclamation</h1>
           <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 12px", borderRadius: "20px", background: `${sc.color}18`, color: sc.color, fontSize: "12px", fontWeight: "700", border: `1px solid ${sc.color}35` }}>
             <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: sc.color, animation: "pulse 2s infinite" }} />{sc.label}
           </span>
           <span style={{ padding: "4px 12px", borderRadius: "20px", background: `${pc}18`, color: pc, fontSize: "12px", fontWeight: "700", border: `1px solid ${pc}35` }}>{rec.priorite}</span>
           {rec.slaBreached && <span style={{ padding: "4px 12px", borderRadius: "20px", background: "rgba(211,47,47,0.07)", color: "#C62828", fontSize: "12px", fontWeight: "600", border: "1px solid rgba(211,47,47,0.2)" }}>⚠️ SLA Dépassé</span>}
           {rec.status === "FERMEE" && <span style={{ padding: "4px 12px", borderRadius: "20px", background: "rgba(120,144,156,0.1)", color: "#78909C", fontSize: "12px", fontWeight: "600", border: "1px solid rgba(120,144,156,0.2)" }}>🔒 Clôturée</span>}
         </div>
         <p style={{ fontSize: "13px", color: "#90A4AE", marginTop: "3px", marginBottom: 0 }}>
           Créée : <span style={{ color: "#546E7A" }}>{new Date(rec.createdAt).toLocaleDateString("fr-FR")}</span>
         </p>
         <p style={{ fontSize: "13px", color: "#90A4AE", marginTop: "2px", marginBottom: 0 }}>
           Assignée : <span style={{ color: "#546E7A" }}>{rec.dateAffectation ? new Date(rec.dateAffectation).toLocaleDateString("fr-FR") : "—"}</span>
         </p>
       </div>
     </div>

     {/* Tabs */}
     <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
       {TABS.map(({ key, icon, label }) => (
         <button key={key} className="tab-btn" onClick={() => setActiveTab(key)}
           style={{ display: "flex", alignItems: "center", gap: "6px", padding: "9px 16px", borderRadius: "10px", cursor: "pointer", border: activeTab === key ? "1.5px solid #34A853" : "1.5px solid #CFD8DC", background: activeTab === key ? "rgba(52,168,83,0.1)" : "#ffffff", color: activeTab === key ? "#1E6B2E" : "#78909C", fontSize: "13px", fontWeight: "600", transition: "all 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
           {icon} {label}
         </button>
       ))}
     </div>

     {/* ══ INFO TAB ══ */}
     {activeTab === "info" && (
       <div style={{ display: "flex", flexDirection: "column", gap: "16px", animation: "fadeInUp .3s ease" }}>
         <div style={{ background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
           <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#263238", marginTop: 0, marginBottom: "12px" }}>{rec.titre}</h2>
           <div style={{ fontSize: "14px", color: "#546E7A", lineHeight: "1.7", background: "#F7FBF8", borderRadius: "10px", padding: "14px", border: "1px solid #E0E7E3" }}>{rec.description}</div>
         </div>

         <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
           {[
             { icon: <IconPerson />, label: "Agent",       value: agentDisplay,                                                              color: agentColor,   profilePic: rec.agentProfilePictureUrl },
             { icon: <IconEng />,   label: "Technicien",   value: rec.technicienUsername || "Non assigné",                                   color: rec.technicienUsername ? "#34A853" : "#90A4AE", profilePic: rec.technicienProfilePictureUrl },
             { icon: <IconCat />,   label: "Catégorie",    value: rec.categorieNom || "—",                                                   color: "#2E7D32" },
             { icon: <IconClock />, label: "SLA Deadline", value: rec.slaDeadline ? new Date(rec.slaDeadline).toLocaleString("fr-FR") : "—", color: rec.slaBreached ? "#C62828" : "#2E7D32" },
           ].map(item => (
             <div key={item.label} style={{ background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "12px", padding: "16px", display: "flex", alignItems: "center", gap: "12px", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
               {item.profilePic !== undefined ? (
                 <UserAvatar username={item.value} profilePictureUrl={item.profilePic} size={36} />
               ) : (
                 <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: `${item.color}15`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: item.color }}>{item.icon}</div>
               )}
               <div>
                 <p style={{ fontSize: "11px", color: "#90A4AE", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px", margin: "0 0 2px" }}>{item.label}</p>
                 <p style={{ fontSize: "13px", fontWeight: "600", color: item.color, margin: 0 }}>{item.value}</p>
               </div>
             </div>
           ))}
         </div>

         <div style={{ background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "12px", padding: "16px", display: "flex", alignItems: "center", gap: "12px", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
           <span style={{ fontSize: "24px" }}>{typeEmoji}</span>
           <div>
             <p style={{ fontSize: "11px", color: "#90A4AE", fontWeight: "700", textTransform: "uppercase", margin: "0 0 2px" }}>Type</p>
             <p style={{ fontSize: "14px", fontWeight: "600", color: "#34A853", margin: 0 }}>{rec.type}</p>
           </div>
         </div>

         <AdminWorkflowBar rec={rec} onStatusChange={handleStatusChange} actionLoading={actionLoading} />
       </div>
     )}

     {/* ══ ASSIGN TAB ══ */}
     {activeTab === "assign" && (
       <div style={{ display: "flex", flexDirection: "column", gap: "16px", animation: "fadeInUp .3s ease" }}>
         <div style={{ background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
           <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#263238", marginTop: 0, marginBottom: "6px", display: "flex", alignItems: "center", gap: "8px" }}>
             <span style={{ color: "#34A853" }}><IconAssign /></span> Assigner un technicien
           </h3>

           <div style={{ padding: "10px 14px", borderRadius: "10px", background: rec.agentUsername ? "#F7FBF8" : "rgba(211,47,47,0.05)", border: `1px solid ${rec.agentUsername ? "#E0E7E3" : "rgba(211,47,47,0.18)"}`, marginBottom: "14px", display: "flex", alignItems: "center", gap: "10px" }}>
             <UserAvatar username={agentDisplay} profilePictureUrl={rec.agentProfilePictureUrl} size={32} />
             <p style={{ fontSize: "13px", color: rec.agentUsername ? "#78909C" : "#C62828", margin: 0 }}>
               Agent : <strong style={{ color: rec.agentUsername ? "#263238" : "#C62828" }}>{agentDisplay}</strong>
             </p>
           </div>

           {currentTechId ? (
             <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
               <UserAvatar username={rec.technicienUsername} profilePictureUrl={rec.technicienProfilePictureUrl} size={32} gradient="linear-gradient(135deg, #F59E0B, #D97706)" />
               <p style={{ fontSize: "13px", color: "#F59E0B", margin: 0 }}>
                 Technicien actuel : <strong>{rec.technicienUsername}</strong>. Pour changer, désassignez d'abord le technicien actuel.
               </p>
             </div>
           ) : (
             <p style={{ fontSize: "13px", color: "#78909C", marginBottom: "16px", marginTop: 0 }}>
               Catégorie : <span style={{ color: "#2E7D32", fontWeight: "600" }}>{rec.categorieNom || "—"}</span>{" · "}Techniciens disponibles :
             </p>
           )}

           {!currentTechId && (
             <>
               <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "320px", overflowY: "auto" }}>
                 {techniciens.length === 0 ? (
                   <p style={{ color: "#90A4AE", fontSize: "14px", textAlign: "center", padding: "20px" }}>Aucun technicien disponible</p>
                 ) : techniciens.map(t => (
                   <div key={t.id} className="tech-opt" onClick={() => setSelectedTech(t.id)}
                     style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", borderRadius: "10px", cursor: "pointer", background: selectedTech === t.id ? "rgba(52,168,83,0.1)" : "#F5F7F6", border: `1.5px solid ${selectedTech === t.id ? "rgba(52,168,83,0.4)" : "#CFD8DC"}`, transition: "all 0.15s" }}>
                     <UserAvatar username={t.username || t.email} profilePictureUrl={t.profilePictureUrl} size={36} />
                     <div style={{ flex: 1 }}>
                       <p style={{ fontSize: "14px", fontWeight: "600", color: "#263238", margin: 0 }}>{t.username || t.email}</p>
                       <p style={{ fontSize: "12px", color: "#90A4AE", margin: 0 }}>{t.email}</p>
                     </div>
                     {selectedTech === t.id && <span style={{ color: "#34A853", fontSize: "18px" }}>✓</span>}
                   </div>
                 ))}
               </div>
               <button onClick={handleAssign} disabled={!selectedTech || assignLoading}
                 style={{ marginTop: "16px", width: "100%", padding: "14px", background: selectedTech ? "linear-gradient(135deg, #34A853, #1E8449)" : "#ECEFF1", border: "none", borderRadius: "12px", color: selectedTech ? "#fff" : "#90A4AE", fontSize: "14px", fontWeight: "700", cursor: selectedTech ? "pointer" : "not-allowed", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", boxShadow: selectedTech ? "0 4px 16px rgba(52,168,83,0.25)" : "none" }}>
                 {assignLoading ? <div style={{ width: "18px", height: "18px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> : "👤 Assigner le technicien"}
               </button>
             </>
           )}
         </div>

         {affectations.length > 0 && (
           <div style={{ background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "16px", padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
             <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#263238", marginTop: 0, marginBottom: "16px" }}>📋 Historique des affectations</h3>
             <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
               {affectations.map((a, i) => (
                 <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px", background: "#F7FBF8", borderRadius: "10px", border: "1px solid #E0E7E3" }}>
                   <span style={{ fontSize: "16px" }}>👤</span>
                   <div style={{ flex: 1 }}>
                     <p style={{ fontSize: "13px", fontWeight: "600", color: "#263238", margin: 0 }}>{a.technicienUsername || a.technicienNom || "—"}</p>
                     <p style={{ fontSize: "11px", color: "#90A4AE", margin: 0 }}>Par: {a.assigneParUsername || "Admin"} · {timeAgo(a.dateAffectation || a.createdAt)}</p>
                   </div>
                 </div>
               ))}
             </div>
           </div>
         )}
         <AdminWorkflowBar rec={rec} onStatusChange={handleStatusChange} actionLoading={actionLoading} />
       </div>
     )}

     {/* ══ COMMENTS TAB ══ */}
     {activeTab === "comments" && (
       <div style={{ animation: "fadeInUp .3s ease" }}>
         <div style={{ background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "16px", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
           <div style={{ minHeight: "300px", maxHeight: "500px", overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
             {commentaires.length === 0 ? (
               <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "220px", color: "#90A4AE" }}>
                 <p style={{ fontSize: "40px", marginBottom: "12px" }}>💬</p>
                 <p style={{ fontSize: "15px", fontWeight: "600", color: "#263238", marginBottom: "4px" }}>Aucun commentaire</p>
                 <p style={{ fontSize: "13px", margin: 0 }}>La conversation apparaîtra ici</p>
               </div>
             ) : commentaires.map(c => {
               const isAgent = rec.agentUsername ? c.auteurUsername === rec.agentUsername : false;
               const isRight = !isAgent;
               return (
                 <div key={c.id} style={{ display: "flex", justifyContent: isRight ? "flex-end" : "flex-start", animation: isRight ? "fadeInRight .3s ease" : "fadeInLeft .3s ease" }}>
                   <div style={{ maxWidth: "75%", display: "flex", flexDirection: isRight ? "row-reverse" : "row", gap: "8px", alignItems: "flex-end" }}>
                     <UserAvatar
                       username={c.auteurUsername}
                       profilePictureUrl={isAgent ? rec.agentProfilePictureUrl : rec.technicienProfilePictureUrl}
                       size={32}
                       gradient={isAgent ? "linear-gradient(135deg, #34A853, #1E8449)" : "linear-gradient(135deg, #F59E0B, #FB8C00)"}
                     />
                     <div style={{ flex: 1 }}>
                       <p style={{ fontSize: "10px", color: "#90A4AE", marginBottom: "4px", marginTop: 0, fontWeight: "600", textAlign: isRight ? "right" : "left" }}>
                         {c.auteurUsername} {isAgent ? "(Agent)" : "(Admin/Tech)"} · {timeAgo(c.createdAt)}
                       </p>
                       <div style={{ background: isAgent ? "#F1F8F4" : "linear-gradient(135deg, #34A853, #1E8449)", border: isAgent ? "1px solid #E0E7E3" : "none", borderRadius: isAgent ? "4px 16px 16px 16px" : "16px 4px 16px 16px", padding: "10px 14px", color: isAgent ? "#263238" : "#fff", fontSize: "14px", lineHeight: "1.6", wordBreak: "break-word" }}>
                         {c.contenu}
                       </div>
                     </div>
                   </div>
                 </div>
               );
             })}
             <div ref={commentsEndRef} />
           </div>
           <div style={{ borderTop: "1px solid #F0F4F2", padding: "12px 16px", background: "#F7FBF8", display: "flex", alignItems: "center", gap: "8px" }}>
             <span style={{ fontSize: "14px" }}>👁️</span>
             <span style={{ fontSize: "12px", color: "#90A4AE", fontStyle: "italic" }}>Mode lecture seule — vous consultez les commentaires en tant qu'Admin.</span>
           </div>
         </div>
       </div>
     )}

     {/* ══ FILES TAB ══ */}
     {activeTab === "files" && (
       <div style={{ animation: "fadeInUp .3s ease" }}>
         <div style={{ background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
           <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
             <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#263238", margin: 0 }}>Pièces jointes ({fichiers.length})</h3>
           </div>
           {fichiers.length === 0 ? (
             <div style={{ textAlign: "center", padding: "40px", color: "#90A4AE" }}>
               <p style={{ fontSize: "36px", marginBottom: "10px" }}>📎</p>
               <p style={{ fontSize: "15px", fontWeight: "600", color: "#263238", marginBottom: "4px" }}>Aucune pièce jointe</p>
             </div>
           ) : (
             <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
               {fichiers.map(f => {
                 const isImage = f.typeFichier?.includes("image");
                 const fileUrl = getFileUrl(f.downloadUrl);
                 return (
                   <div key={f.id} className="file-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F7FBF8", border: "1px solid #E0E7E3", borderRadius: "10px", padding: "12px 16px", transition: "all .2s" }}>
                     <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                       {isImage && fileUrl
                         ? <AuthImage src={fileUrl} onClick={() => handleOpenLightbox(fileUrl)} style={{ width: "40px", height: "40px", borderRadius: "6px", objectFit: "cover", border: "1px solid #E0E7E3", cursor: "pointer", flexShrink: 0 }} />
                         : <span style={{ fontSize: "22px" }}>{f.typeFichier?.includes("pdf") ? "📄" : "📎"}</span>
                       }
                       <div>
                         <p style={{ fontSize: "13px", fontWeight: "600", color: "#263238", margin: 0 }}>{f.nomFichier}</p>
                         <p style={{ fontSize: "11px", color: "#90A4AE", margin: 0 }}>
                           Par: <span style={{ color: rec.agentUsername && f.uploadeParUsername === rec.agentUsername ? "#34A853" : "#2E7D32" }}>{f.uploadeParUsername || "Utilisateur supprimé"}</span>
                           {f.tailleFichier ? ` · ${(f.tailleFichier / 1024).toFixed(1)} KB` : ""}
                         </p>
                       </div>
                     </div>
                     <div style={{ display: "flex", gap: "6px" }}>
                       {isImage && fileUrl && (
                         <button onClick={() => handleOpenLightbox(fileUrl)} style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: "8px", padding: "7px", color: "#F59E0B", display: "flex", cursor: "pointer" }}>
                           <IconZoom />
                         </button>
                       )}
                     </div>
                   </div>
                 );
               })}
             </div>
           )}
         </div>
       </div>
     )}

     {/* ══ HISTORIQUE TAB ══ */}
     {activeTab === "historique" && (
       <div style={{ animation: "fadeInUp .3s ease" }}>
         <div style={{ background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
           <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#263238", margin: "0 0 20px", display: "flex", alignItems: "center", gap: "8px" }}>
             <span style={{ color: "#34A853" }}><IconHistory /></span> Historique des statuts
           </h3>
           {historique.length === 0 ? (
             <div style={{ textAlign: "center", padding: "40px", color: "#90A4AE" }}><p style={{ fontSize: "32px" }}>🕐</p><p>Aucun historique</p></div>
           ) : (
             <div style={{ position: "relative" }}>
               <div style={{ position: "absolute", left: "19px", top: "8px", bottom: "8px", width: "2px", background: "#E0E7E3", borderRadius: "2px" }} />
               <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                 {historique.map((h, i) => {
                   const statusColor = STATUS_CONFIG[h.nouveauStatut]?.color || "#78909C";
                   return (
                     <div key={i} style={{ display: "flex", gap: "16px", alignItems: "flex-start", animation: `slideIn .3s ease ${i * 0.05}s both` }}>
                       <div style={{ width: "40px", height: "40px", borderRadius: "50%", flexShrink: 0, background: `${statusColor}15`, border: `2px solid ${statusColor}35`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", zIndex: 1, position: "relative" }}>
                         {h.nouveauStatut === "EN_ATTENTE" ? "⏳" : h.nouveauStatut === "EN_COURS" ? "🔄" : h.nouveauStatut === "RESOLUE" ? "✅" : h.nouveauStatut === "FERMEE" ? "🔒" : "📌"}
                       </div>
                       <div style={{ flex: 1, paddingTop: "6px" }}>
                         <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                           {h.ancienStatut && (<><span style={{ fontSize: "12px", color: "#78909C", background: "#F5F7F6", padding: "2px 8px", borderRadius: "6px" }}>{STATUS_CONFIG[h.ancienStatut]?.label || h.ancienStatut}</span><span style={{ color: "#90A4AE", fontSize: "12px" }}>→</span></>)}
                           <span style={{ fontSize: "12px", fontWeight: "700", color: statusColor, background: `${statusColor}12`, padding: "2px 8px", borderRadius: "6px" }}>{STATUS_CONFIG[h.nouveauStatut]?.label || h.nouveauStatut}</span>
                         </div>
                         <p style={{ fontSize: "12px", color: "#90A4AE", margin: "4px 0 0" }}>
                           Par: <span style={{ color: "#34A853", fontWeight: "600" }}>{h.modifiePar || h.changedByUsername || "—"}</span> · {timeAgo(h.changedAt || h.createdAt)}
                         </p>
                       </div>
                     </div>
                   );
                 })}
               </div>
             </div>
           )}
         </div>
       </div>
     )}

     {/* ══ JOURNAL TAB ══ */}
     {activeTab === "journal" && (
       <div style={{ animation: "fadeInUp .3s ease" }}>
         <div style={{ background: "#ffffff", border: "1px solid #E0E7E3", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
           <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#263238", margin: "0 0 20px", display: "flex", alignItems: "center", gap: "8px" }}>
             <span style={{ color: "#34A853" }}><IconJournal /></span> Journal d'activité
           </h3>
           {journal.length === 0 ? (
             <div style={{ textAlign: "center", padding: "40px", color: "#90A4AE" }}><p style={{ fontSize: "32px" }}>📋</p><p>Aucune activité</p></div>
           ) : (
             <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
               {journal.map((j, i) => (
                 <div key={i} style={{ display: "flex", gap: "12px", alignItems: "flex-start", padding: "12px 14px", background: "#F7FBF8", border: "1px solid #E0E7E3", borderRadius: "10px", animation: `slideIn .3s ease ${i * 0.03}s both` }}>
                   <div style={{ width: "32px", height: "32px", borderRadius: "8px", flexShrink: 0, background: "rgba(52,168,83,0.1)", border: "1px solid rgba(52,168,83,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px" }}>📝</div>
                   <div style={{ flex: 1 }}>
                     <p style={{ fontSize: "13px", color: "#263238", margin: 0, lineHeight: "1.5" }}>{j.action || j.description || j.message || "—"}</p>
                     <p style={{ fontSize: "11px", color: "#90A4AE", margin: "4px 0 0" }}>
                       {j.utilisateurUsername && <span style={{ color: "#34A853", fontWeight: "600" }}>{j.utilisateurUsername} · </span>}
                       {timeAgo(j.createdAt || j.dateAction)}
                     </p>
                   </div>
                 </div>
               ))}
             </div>
           )}
         </div>
       </div>
     )}
   </div>
 );
}