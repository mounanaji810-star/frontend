import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { technicienAPI } from '../../../services/api';
import useAuthStore from '../../../store/authStore';

// ── Constants ─────────────────────────────────────
const STATUS_CONFIG = {
  EN_ATTENTE: { label: 'En attente', color: '#F59E0B' },
  EN_COURS:   { label: 'En cours',   color: '#059669' },
  RESOLUE:    { label: 'Résolue',    color: '#10B981' },
  FERMEE:     { label: 'Fermée',     color: '#6B9E84' },
};

const STATUS_OPTIONS = [
  { value: 'EN_COURS', label: ' En cours', color: '#059669' },
  { value: 'RESOLUE',  label: ' Résolue',  color: '#10B981' },
];

const PRIORITY_COLORS = {
  FAIBLE: '#6B9E84',NORMAL:'#033014', MOYENNE: '#B45309', HAUTE: '#F59E0B', CRITIQUE: '#EF4444',
};

const PRIORITY_OPTIONS = ['FAIBLE', 'NORMAL', 'MOYENNE', 'HAUTE', 'CRITIQUE'];
const POLL_INTERVAL = 30_000;
const BASE_URL = 'http://localhost:8081';

// ── Helpers ───────────────────────────────────────
function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
  if (diff < 60)    return "À l'instant";
  if (diff < 3600)  return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
  return new Date(dateStr).toLocaleDateString('fr-FR');
}

const getFileUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${BASE_URL}${url}`;
};

async function fetchBlobUrl(url) {
  const token = localStorage.getItem('accessToken');
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error('fetch failed');
  return URL.createObjectURL(await res.blob());
}

function useAuthenticatedUrl(url) {
  const [blobUrl, setBlobUrl] = useState(null);
  useEffect(() => {
    if (!url) return;
    let objectUrl = null;
    let cancelled = false;
    const token = localStorage.getItem('accessToken');
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => { if (!res.ok) throw new Error(); return res.blob(); })
      .then(blob => { if (!cancelled) { objectUrl = URL.createObjectURL(blob); setBlobUrl(objectUrl); } })
      .catch(() => { if (!cancelled) setBlobUrl(null); });
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [url]);
  return blobUrl;
}

function AuthImage({ src, style, onClick }) {
  const blobUrl = useAuthenticatedUrl(src);
  if (!blobUrl) return (
    <div style={{ ...style, background: '#E8F5EE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>🖼️</div>
  );
  return <img src={blobUrl} style={style} onClick={onClick} alt="preview" />;
}

// ── UserAvatar ✅ مع دعم صورة البروفيل ────────────
function UserAvatar({ username, profilePictureUrl, size = 32, gradient = "linear-gradient(135deg, #059669, #10B981)" }) {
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
const IconEdit     = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>;
const IconSwap     = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M16 17.01V10h-2v7.01h-3L15 21l4-3.99h-3zM9 3L5 6.99h3V14h2V6.99h3L9 3z"/></svg>;
const IconCheck    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>;
const IconZoom     = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zm2.5-4h-2v2H9v-2H7V9h2V7h1v2h2v1z"/></svg>;

// ── Lightbox ──────────────────────────────────────
function Lightbox({ url, onClose }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(0,0,0,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <button onClick={onClose} style={{ position: 'absolute', top: '20px', right: '20px', background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', fontSize: '20px' }}>✕</button>
      <img src={url} alt="preview" onClick={e => e.stopPropagation()} style={{ maxWidth: '90vw', maxHeight: '85vh', borderRadius: '12px', objectFit: 'contain', boxShadow: '0 24px 80px rgba(0,0,0,0.5)' }} />
    </div>
  );
}

// ── Confirm Modal ─────────────────────────────────
function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div onClick={onCancel} style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(15,40,25,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div onClick={e => e.stopPropagation()} style={{ background: '#FFFFFF', border: '1px solid #C8E6D4', borderRadius: '16px', padding: '28px 24px', maxWidth: '360px', width: '100%', boxShadow: '0 16px 48px rgba(5,100,60,0.12)' }}>
        <p style={{ fontSize: '15px', color: '#1A3D2B', marginBottom: '20px', lineHeight: '1.6', textAlign: 'center', margin: '0 0 20px' }}>{message}</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onCancel} style={{ flex: 1, padding: '10px', background: '#F0F7F4', border: '1px solid #C8E6D4', borderRadius: '10px', color: '#6B9E84', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>Annuler</button>
          <button onClick={onConfirm} style={{ flex: 1, padding: '10px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '10px', color: '#DC2626', cursor: 'pointer', fontWeight: '700', fontSize: '14px' }}>Confirmer</button>
        </div>
      </div>
    </div>
  );
}

// ── Priority Modal ────────────────────────────────
function PriorityModal({ current, onSelect, onClose }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(15,40,25,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div onClick={e => e.stopPropagation()} style={{ background: '#FFFFFF', border: '1px solid #C8E6D4', borderRadius: '16px', padding: '24px', maxWidth: '340px', width: '100%', boxShadow: '0 16px 48px rgba(5,100,60,0.12)' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1A3D2B', marginBottom: '16px', marginTop: 0 }}> Modifier la priorité</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {PRIORITY_OPTIONS.map(p => {
            const pc = PRIORITY_COLORS[p];
            const active = current === p;
            return (
              <button key={p} onClick={() => onSelect(p)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '10px', cursor: 'pointer', background: active ? `${pc}12` : '#F8FAF9', border: `1.5px solid ${active ? pc : '#D1E8DF'}`, transition: 'all 0.2s' }}>
                <span style={{ fontSize: '14px', fontWeight: '600', color: active ? pc : '#6B9E84' }}>{p}</span>
                {active && <span style={{ color: pc }}><IconCheck /></span>}
              </button>
            );
          })}
        </div>
        <button onClick={onClose} style={{ marginTop: '14px', width: '100%', padding: '10px', background: 'transparent', border: '1px solid #C8E6D4', borderRadius: '10px', color: '#6B9E84', cursor: 'pointer', fontSize: '13px' }}>Annuler</button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════
export default function TechnicienReclamationDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [rec, setRec]                   = useState(null);
  const [fichiers, setFichiers]         = useState([]);
  const [commentaires, setCommentaires] = useState([]);
  const [loading, setLoading]           = useState(true);

  const [activeTab, setActiveTab]           = useState('info');
  const [newComment, setNewComment]         = useState('');
  const [sendingComment, setSendingComment] = useState(false);
  const [uploadLoading, setUploadLoading]   = useState(false);
  const [statusLoading, setStatusLoading]   = useState(false);
  const [deletingFile, setDeletingFile]     = useState(null);
  const [lightboxUrl, setLightboxUrl]       = useState(null);

  const [editingComment, setEditingComment]   = useState(null);
  const [editText, setEditText]               = useState('');
  const [deletingComment, setDeletingComment] = useState(null);

  const [confirmDeleteComment, setConfirmDeleteComment] = useState(null);
  const [confirmDeleteFile, setConfirmDeleteFile]       = useState(null);
  const [showPriorityModal, setShowPriorityModal]       = useState(false);

  const [newCommentsCount, setNewCommentsCount] = useState(0);
  const [showToast, setShowToast]               = useState(false);
  const lastCommentIdRef = useRef(null);
  const pollIntervalRef  = useRef(null);
  const commentsEndRef   = useRef(null);
  const isOnCommentsTab  = useRef(false);

  const scrollToBottom = () =>
    setTimeout(() => commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);

  useEffect(() => { fetchAll(); return () => stopPolling(); }, [id]);

  useEffect(() => {
    if (activeTab === 'comments') {
      isOnCommentsTab.current = true;
      startPolling();
      scrollToBottom();
    } else {
      isOnCommentsTab.current = false;
      stopPolling();
    }
    return () => stopPolling();
  }, [activeTab, id]);

  useEffect(() => {
    const h = () => { if (document.hidden) stopPolling(); else if (activeTab === 'comments') startPolling(); };
    document.addEventListener('visibilitychange', h);
    return () => document.removeEventListener('visibilitychange', h);
  }, [activeTab]);

  useEffect(() => {
    if (showToast) { const t = setTimeout(() => setShowToast(false), 5000); return () => clearTimeout(t); }
  }, [showToast]);

  const startPolling = useCallback(() => {
    stopPolling();
    pollIntervalRef.current = setInterval(pollComments, POLL_INTERVAL);
  }, [id]);

  const stopPolling = () => {
    if (pollIntervalRef.current) { clearInterval(pollIntervalRef.current); pollIntervalRef.current = null; }
  };

  const pollComments = async () => {
    try {
      const res  = await technicienAPI.getCommentaires(id);
      const data = res.data;
      if (!data?.length) return;
      const latestId = data[data.length - 1]?.id;
      if (lastCommentIdRef.current !== null && latestId !== lastCommentIdRef.current) {
        const newOnes = data.filter(c => c.id > lastCommentIdRef.current && c.auteurUsername !== user?.username && c.auteurUsername !== user?.email);
        if (newOnes.length > 0) {
          setCommentaires(data);
          lastCommentIdRef.current = latestId;
          if (isOnCommentsTab.current) { scrollToBottom(); }
          else { setNewCommentsCount(p => p + newOnes.length); setShowToast(true); }
        }
      } else {
        if (lastCommentIdRef.current === null && data.length > 0) lastCommentIdRef.current = latestId;
        setCommentaires(data);
      }
    } catch (err) { console.error('Polling:', err); }
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [recRes, fichRes, commRes] = await Promise.all([
        technicienAPI.getReclamationById(id),
        technicienAPI.getFichiers(id),
        technicienAPI.getCommentaires(id),
      ]);
      setRec(recRes.data); setFichiers(fichRes.data); setCommentaires(commRes.data);
      if (commRes.data.length > 0) lastCommentIdRef.current = commRes.data[commRes.data.length - 1].id;
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleStatusChange = async (status) => {
    setStatusLoading(true);
    try { await technicienAPI.updateStatus(id, { status }); await fetchAll(); }
    catch (e) { console.error(e); } finally { setStatusLoading(false); }
  };

  const handleChangePriority = async (priorite) => {
    setShowPriorityModal(false);
    try { await technicienAPI.updatePriorite(id, { priorite }); await fetchAll(); }
    catch (e) { console.error(e); }
  };

  const handleSendComment = async () => {
    if (!newComment.trim() || sendingComment) return;
    setSendingComment(true);
    try {
      await technicienAPI.addCommentaire(id, { contenu: newComment.trim() });
      setNewComment('');
      const r = await technicienAPI.getCommentaires(id);
      setCommentaires(r.data);
      if (r.data.length > 0) lastCommentIdRef.current = r.data[r.data.length - 1].id;
      scrollToBottom();
    } catch (e) { console.error(e); } finally { setSendingComment(false); }
  };

  const handleEditComment = async (commentId) => {
    if (!editText.trim()) return;
    try {
      await technicienAPI.updateCommentaire(id, commentId, { contenu: editText.trim() });
      const r = await technicienAPI.getCommentaires(id);
      setCommentaires(r.data);
    } catch (e) { console.error(e); } finally { setEditingComment(null); setEditText(''); }
  };

  const handleDeleteComment = async (commentId) => {
    setDeletingComment(commentId); setConfirmDeleteComment(null);
    try {
      await technicienAPI.deleteCommentaire(id, commentId);
      setCommentaires(p => p.filter(c => c.id !== commentId));
    } catch (e) { console.error(e); } finally { setDeletingComment(null); }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setUploadLoading(true);
    try {
      await technicienAPI.uploadFichier(id, file);
      const r = await technicienAPI.getFichiers(id); setFichiers(r.data);
    } catch (e) { console.error(e); } finally { setUploadLoading(false); e.target.value = ''; }
  };

  const handleDeleteFile = async (fichierId) => {
    setConfirmDeleteFile(null); setDeletingFile(fichierId);
    try {
      await technicienAPI.deleteFichier(fichierId);
      setFichiers(prev => prev.filter(f => f.id !== fichierId));
    } catch (e) { console.error(e); } finally { setDeletingFile(null); }
  };

  const handleOpenLightbox = async (fileUrl) => {
    try { setLightboxUrl(await fetchBlobUrl(fileUrl)); }
    catch (e) { console.error(e); }
  };

  const handleDownload = async (fileUrl, fileName) => {
    try {
      const url = await fetchBlobUrl(fileUrl);
      const a = document.createElement('a'); a.href = url; a.download = fileName || 'fichier'; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { console.error(e); }
  };

  // ── Loading ───────────────────────────────────────
  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', color: '#6B9E84', gap: '12px', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ width: '32px', height: '32px', border: '3px solid #C8E6D4', borderTopColor: '#059669', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      Chargement…
    </div>
  );
  if (!rec) return null;

  const sc       = STATUS_CONFIG[rec.status] || STATUS_CONFIG.EN_ATTENTE;
  const pc       = PRIORITY_COLORS[rec.priorite] || '#6B9E84';
  const isClosed = rec.status === 'FERMEE';
  const typeEmoji = rec.type === 'MATERIEL' ? '' : rec.type === 'LOGICIEL' ? '' : rec.type === 'RESEAU' ? '' : '';

  const card = {
    background: 'linear-gradient(145deg, #F0F7F4, #E8F5EE)',
    border: '1px solid #C8E6D4',
    borderRadius: '16px',
    boxShadow: '0 2px 8px rgba(5,100,60,0.06)',
  };

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.6;transform:scale(.9)} }
        @keyframes slideDown { from{opacity:0;transform:translateX(-50%) translateY(-20px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeInLeft { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:translateX(0)} }
        @keyframes fadeInRight { from{opacity:0;transform:translateX(16px)} to{opacity:1;transform:translateX(0)} }
        .tab-btn:hover { opacity: .85; }
        .action-btn:hover { background: rgba(5,150,105,0.08) !important; border-color: #A7D5BF !important; }
        .file-row:hover { background: rgba(5,150,105,0.08) !important; }
        .cmnt-wrap:hover .cmnt-actions { opacity: 1 !important; pointer-events: auto !important; }
      `}</style>

      {/* ── Modals ── */}
      {lightboxUrl && <Lightbox url={lightboxUrl} onClose={() => { URL.revokeObjectURL(lightboxUrl); setLightboxUrl(null); }} />}
      {confirmDeleteComment && <ConfirmModal message="Supprimer ce commentaire définitivement ?" onConfirm={() => handleDeleteComment(confirmDeleteComment)} onCancel={() => setConfirmDeleteComment(null)} />}
      {confirmDeleteFile && <ConfirmModal message="Supprimer ce fichier définitivement ?" onConfirm={() => handleDeleteFile(confirmDeleteFile)} onCancel={() => setConfirmDeleteFile(null)} />}
      {showPriorityModal && <PriorityModal current={rec.priorite} onSelect={handleChangePriority} onClose={() => setShowPriorityModal(false)} />}

      {/* ── Toast ── */}
      {showToast && (
        <div onClick={() => { setShowToast(false); setNewCommentsCount(0); setActiveTab('comments'); scrollToBottom(); }}
          style={{ position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, background: 'linear-gradient(135deg, #059669, #10B981)', border: '1px solid rgba(16,185,129,0.4)', borderRadius: '14px', padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 8px 32px rgba(5,150,105,0.25)', cursor: 'pointer', animation: 'slideDown .3s ease' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>💬</div>
          <div>
            <p style={{ fontSize: '13px', fontWeight: '700', color: '#FFFFFF', margin: 0 }}>{newCommentsCount} nouveau{newCommentsCount > 1 ? 'x' : ''} commentaire{newCommentsCount > 1 ? 's' : ''}</p>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,.8)', margin: 0 }}>Cliquez pour voir</p>
          </div>
          <span style={{ fontSize: '20px' }}>🔔</span>
        </div>
      )}

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px', animation: 'fadeInUp .4s ease' }}>
        <button onClick={() => navigate(-1)} style={{ background: '#F0F7F4', border: '1px solid #C8E6D4', borderRadius: '10px', padding: '10px', cursor: 'pointer', color: '#6B9E84', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <IconArrow />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 12px', borderRadius: '20px', background: `${sc.color}15`, color: sc.color, fontSize: '12px', fontWeight: '700', border: `1px solid ${sc.color}35` }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: sc.color, animation: 'pulse 2s infinite' }} />
              {sc.label}
            </span>
            <span style={{ padding: '4px 12px', borderRadius: '20px', background: `${pc}15`, color: pc, fontSize: '12px', fontWeight: '700', border: `1px solid ${pc}35` }}>{rec.priorite}</span>
            {rec.slaBreached && <span style={{ padding: '4px 12px', borderRadius: '20px', background: 'rgba(239,68,68,0.08)', color: '#DC2626', fontSize: '12px', fontWeight: '600', border: '1px solid rgba(239,68,68,0.2)' }}>⚠️ SLA Dépassé</span>}
            {isClosed && <span style={{ padding: '4px 12px', borderRadius: '20px', background: 'rgba(107,158,132,0.1)', color: '#6B9E84', fontSize: '12px', fontWeight: '600', border: '1px solid rgba(107,158,132,0.2)' }}>🔒 Clôturée</span>}
          </div>
          <p style={{ fontSize: '13px', color: '#030303', marginTop: '3px', marginBottom: 0 }}>
            Agent: <span style={{ color: '#050606', fontWeight: '600' }}>{rec.agentUsername}</span>
            <span style={{ color: '#060606' }}> · {new Date(rec.createdAt).toLocaleDateString('fr-FR')}</span>
          </p>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { key: 'info',     icon: <IconInfo />,   label: 'Détails' },
          { key: 'comments', icon: <IconChat />,   label: 'Commentaires', badge: newCommentsCount },
          { key: 'files',    icon: <IconAttach />, label: `Fichiers (${fichiers.length})` },
        ].map(({ key, icon, label, badge }) => (
          <button key={key} className="tab-btn" onClick={() => {
            setActiveTab(key);
            if (key === 'comments') { setNewCommentsCount(0); setShowToast(false); scrollToBottom(); }
          }} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', borderRadius: '10px', cursor: 'pointer', border: activeTab === key ? '1.5px solid #059669' : '1.5px solid #C8E6D4', background: activeTab === key ? 'rgba(5,150,105,0.08)' : '#F8FAF9', color: activeTab === key ? '#059669' : '#6B9E84', fontSize: '13px', fontWeight: '600', transition: 'all 0.2s' }}>
            {icon} {label}
            {badge > 0 && <span style={{ background: '#EF4444', color: 'white', borderRadius: '10px', padding: '1px 7px', fontSize: '11px', fontWeight: '800', animation: 'pulse 1.5s infinite' }}>{badge}</span>}
          </button>
        ))}
      </div>

      {/* ══ INFO TAB ══ */}
      {activeTab === 'info' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeInUp .3s ease' }}>

          <div style={{ ...card, padding: '24px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1A3D2B', marginTop: 0, marginBottom: '12px' }}>{rec.titre}</h2>
            <div style={{ fontSize: '14px', color: '#4A7A60', lineHeight: '1.7', background: 'rgba(5,150,105,0.04)', borderRadius: '10px', padding: '14px', border: '1px solid #D1E8DF' }}>
              {rec.description}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {[
              { icon: <IconPerson />, label: 'Agent',       value: rec.agentUsername,                                                         color: '#059669',  profilePic: rec.agentProfilePictureUrl },
              { icon: <IconEng />,   label: 'Technicien',   value: rec.technicienUsername || 'Non assigné',                                   color: rec.technicienUsername ? '#10B981' : '#6B9E84', profilePic: rec.technicienProfilePictureUrl },
              { icon: <IconCat />,   label: 'Catégorie',    value: rec.categorieNom || '—',                                                   color: '#B45309',  profilePic: undefined },
              { icon: <IconClock />, label: 'SLA Deadline', value: rec.slaDeadline ? new Date(rec.slaDeadline).toLocaleString('fr-FR') : '—', color: rec.slaBreached ? '#DC2626' : '#B45309', profilePic: undefined },
            ].map(item => (
              <div key={item.label} style={{ ...card, padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* ✅ صورة البروفيل للـ Agent والـ Technicien في بطاقة المعلومات */}
                {item.profilePic !== undefined ? (
                  <UserAvatar
                    username={item.value}
                    profilePictureUrl={item.profilePic}
                    size={36}
                    gradient={item.label === 'Agent' ? 'linear-gradient(135deg, #057a55, #0e9f6e)' : 'linear-gradient(135deg, #B45309, #F59E0B)'}
                  />
                ) : (
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${item.color}12`, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color }}>
                    {item.icon}
                  </div>
                )}
                <div>
                  <p style={{ fontSize: '11px', color: '#6B9E84', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 2px' }}>{item.label}</p>
                  <p style={{ fontSize: '13px', fontWeight: '600', color: item.color, margin: 0 }}>{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ ...card, padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '24px' }}>{typeEmoji}</span>
            <div>
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#059669', margin: 0 }}>{rec.type}</p>
            </div>
          </div>

          {!isClosed && (
            <div style={{ ...card, padding: '20px 24px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1A3D2B', marginBottom: '14px', marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: '#B45309' }}><IconSwap /></span> Changer le statut
              </h3>
              <div style={{ display: 'flex', gap: '10px' }}>
                {STATUS_OPTIONS.map(opt => (
                  <button key={opt.value} onClick={() => handleStatusChange(opt.value)} disabled={statusLoading || rec.status === opt.value} style={{ flex: 1, padding: '12px', borderRadius: '10px', cursor: statusLoading || rec.status === opt.value ? 'not-allowed' : 'pointer', background: rec.status === opt.value ? `${opt.color}12` : '#F8FAF9', border: `1.5px solid ${rec.status === opt.value ? opt.color : '#C8E6D4'}`, color: rec.status === opt.value ? opt.color : '#6B9E84', fontSize: '14px', fontWeight: '600', transition: 'all 0.2s', opacity: statusLoading ? 0.6 : 1 }}>
                    {opt.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button onClick={() => setShowPriorityModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', background: 'rgba(180,83,9,0.07)', border: '1px solid rgba(180,83,9,0.2)', color: '#B45309', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                   Modifier priorité
                </button>
              </div>
              {rec.status === 'RESOLUE' && (
                <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: '10px', background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '16px' }}></span>
                  <p style={{ fontSize: '12px', color: '#059669', margin: 0, fontWeight: '500' }}>
                    Réclamation marquée comme résolue. L'agent validera et clôturera le ticket.
                  </p>
                </div>
              )}
            </div>
          )}

          <button className="action-btn" onClick={() => { setActiveTab('comments'); scrollToBottom(); }}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#F0F7F4', border: '1px dashed #A7D5BF', borderRadius: '12px', padding: '14px 18px', cursor: 'pointer', color: '#6B9E84', transition: 'all 0.2s', width: '100%' }}>
            <span style={{ color: '#059669', display: 'flex' }}><IconChat /></span>
            <div style={{ textAlign: 'left' }}>
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#1A3D2B', margin: 0 }}>
                {commentaires.length > 0 ? `${commentaires.length} commentaire${commentaires.length > 1 ? 's' : ''} — Voir la conversation` : "Démarrer une conversation avec l'agent"}
              </p>
              <p style={{ fontSize: '12px', color: '#6B9E84', margin: 0 }}>Ctrl+Entrée pour envoyer rapidement</p>
            </div>
            <span style={{ marginLeft: 'auto', color: '#059669', fontSize: '18px' }}>→</span>
          </button>
        </div>
      )}

      {/* ══ COMMENTS TAB ══ */}
      {activeTab === 'comments' && (
        <div style={{ animation: 'fadeInUp .3s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px', marginBottom: '10px' }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10B981', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: '11px', color: '#6B9E84' }}>Mise à jour automatique toutes les 30s</span>
          </div>

          <div style={{ background: '#FFFFFF', border: '1px solid #D1E8DF', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 12px rgba(5,100,60,0.06)' }}>
            <div style={{ minHeight: '300px', maxHeight: '420px', overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {commentaires.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '220px', color: '#6B9E84' }}>
                  <p style={{ fontSize: '40px', marginBottom: '12px' }}>💬</p>
                  <p style={{ fontSize: '15px', fontWeight: '600', color: '#1A3D2B', marginBottom: '4px' }}>Aucun commentaire</p>
                  <p style={{ fontSize: '13px', margin: 0 }}>Commencez la conversation avec l'agent</p>
                </div>
              ) : commentaires.map(c => {
                const isMe     = c.auteurUsername === user?.username || c.auteurUsername === user?.email;
                const isEditMe = editingComment === c.id;
                const isDelMe  = deletingComment === c.id;
                return (
                  <div key={c.id} className="cmnt-wrap" style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', animation: isMe ? 'fadeInRight .3s ease' : 'fadeInLeft .3s ease', opacity: isDelMe ? 0.4 : 1, transition: 'opacity 0.2s' }}>
                    <div style={{ maxWidth: '75%', display: 'flex', flexDirection: isMe ? 'row-reverse' : 'row', gap: '8px', alignItems: 'flex-end' }}>
                      {/* ✅ صورة البروفيل في الـ comments */}
                      <UserAvatar
                        username={c.auteurUsername}
                        profilePictureUrl={c.auteurProfilePictureUrl}
                        size={32}
                        gradient={isMe ? 'linear-gradient(135deg, #059669, #10B981)' : 'linear-gradient(135deg, #A7D5BF, #6B9E84)'}
                      />
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '10px', color: '#6B9E84', marginBottom: '4px', marginTop: 0, fontWeight: '600', textAlign: isMe ? 'right' : 'left' }}>
                          {isMe ? 'Vous (Technicien)' : c.auteurUsername} · {timeAgo(c.createdAt)}
                        </p>
                        {isEditMe ? (
                          <div>
                            <textarea value={editText} onChange={e => setEditText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleEditComment(c.id); if (e.key === 'Escape') setEditingComment(null); }} autoFocus rows={2} style={{ width: '100%', boxSizing: 'border-box', background: '#F8FAF9', border: '1.5px solid #B45309', borderRadius: '10px', padding: '8px 12px', color: '#1A3D2B', fontSize: '14px', outline: 'none', resize: 'none', fontFamily: 'inherit' }} />
                            <div style={{ display: 'flex', gap: '6px', marginTop: '6px', justifyContent: 'flex-end' }}>
                              <button onClick={() => setEditingComment(null)} style={{ padding: '5px 10px', background: 'transparent', border: '1px solid #C8E6D4', borderRadius: '7px', color: '#6B9E84', cursor: 'pointer', fontSize: '12px' }}>Annuler</button>
                              <button onClick={() => handleEditComment(c.id)} style={{ padding: '5px 10px', background: 'linear-gradient(135deg, #059669, #10B981)', border: 'none', borderRadius: '7px', color: '#FFFFFF', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>Enregistrer</button>
                            </div>
                          </div>
                        ) : (
                          <div style={{ position: 'relative' }}>
                            
                            <div style={{ background: isMe ? 'linear-gradient(135deg, #059669, #10B981)' : '#F0F7F4', border: isMe ? '1px solid rgba(16,185,129,0.3)' : '1px solid #C8E6D4', borderRadius: isMe ? '16px 4px 16px 16px' : '4px 16px 16px 16px', padding: '10px 14px', color: isMe ? '#FFFFFF' : '#1A3D2B', fontSize: '14px', lineHeight: '1.6', wordBreak: 'break-word' }}>
                              {c.contenu}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={commentsEndRef} />
            </div>

            {!isClosed ? (
              <div style={{ borderTop: '1px solid #D1E8DF', padding: '14px 16px', display: 'flex', gap: '10px', alignItems: 'flex-end', background: '#F8FAF9' }}>
                <div style={{ flex: 1 }}>
                  <textarea value={newComment} onChange={e => setNewComment(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSendComment(); }} placeholder="Écrire un message sur votre intervention... (Ctrl+Entrée pour envoyer)" rows={2} style={{ width: '100%', boxSizing: 'border-box', background: '#FFFFFF', border: '1.5px solid #C8E6D4', borderRadius: '12px', padding: '11px 14px', color: '#1A3D2B', fontSize: '14px', outline: 'none', resize: 'none', fontFamily: 'inherit', lineHeight: '1.5' }} onFocus={e => e.target.style.borderColor = '#059669'} onBlur={e => e.target.style.borderColor = '#C8E6D4'} />
                  <p style={{ fontSize: '10px', color: '#A7C4B5', marginTop: '4px', marginBottom: 0, textAlign: 'right' }}>Ctrl + Entrée pour envoyer</p>
                </div>
                <button onClick={handleSendComment} disabled={!newComment.trim() || sendingComment} style={{ background: newComment.trim() ? 'linear-gradient(135deg, #059669, #10B981)' : '#C8E6D4', border: 'none', borderRadius: '12px', padding: '12px', cursor: newComment.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginBottom: '22px', boxShadow: newComment.trim() ? '0 4px 12px rgba(5,150,105,0.25)' : 'none', transition: 'all .2s' }}>
                  {sendingComment ? <div style={{ width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.35)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> : <span style={{ color: newComment.trim() ? '#FFFFFF' : '#6B9E84', display: 'flex' }}><IconSend /></span>}
                </button>
              </div>
            ) : (
              <div style={{ borderTop: '1px solid #D1E8DF', padding: '16px 20px', textAlign: 'center', color: '#6B9E84', fontSize: '13px', background: '#F8FAF9' }}>
                🔒 Réclamation clôturée — les commentaires sont désactivés
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══ FILES TAB ══ */}
      {activeTab === 'files' && (
        <div style={{ animation: 'fadeInUp .3s ease' }}>
          <div style={{ ...card, padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1A3D2B', margin: 0 }}>Pièces jointes ({fichiers.length})</h3>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#F0F7F4', border: '1px solid #C8E6D4', borderRadius: '8px', padding: '8px 14px', cursor: 'pointer', color: '#059669', fontSize: '13px', fontWeight: '600' }}>
                {uploadLoading ? <div style={{ width: '14px', height: '14px', border: '2px solid #C8E6D4', borderTopColor: '#059669', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> : <span style={{ display: 'flex' }}><IconAttach /></span>}
                Ajouter
                <input type="file" onChange={handleUpload} style={{ display: 'none' }} accept="image/*,.pdf,.doc,.docx" />
              </label>
            </div>

            {fichiers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6B9E84' }}>
                <p style={{ fontSize: '36px', marginBottom: '10px' }}></p>
                <p style={{ fontSize: '15px', fontWeight: '600', color: '#1A3D2B', marginBottom: '4px' }}>Aucune pièce jointe</p>
                <p style={{ fontSize: '13px' }}>Ajoutez des captures d'écran ou documents</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {fichiers.map(f => {
                  const isImage = f.typeFichier?.includes('image');
                  const fileUrl = getFileUrl(f.downloadUrl);
                  const isDelF  = deletingFile === f.id;
                  return (
                    <div key={f.id} className="file-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#F8FAF9', border: '1px solid #D1E8DF', borderRadius: '10px', padding: '12px 16px', transition: 'all .2s', opacity: isDelF ? 0.5 : 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {isImage && fileUrl ? (
                          <AuthImage src={fileUrl} onClick={() => handleOpenLightbox(fileUrl)} style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover', border: '1px solid #C8E6D4', cursor: 'pointer', flexShrink: 0 }} />
                        ) : (
                          <span style={{ fontSize: '22px' }}>{f.typeFichier?.includes('pdf') ? '' : ''}</span>
                        )}
                        <div>
                          <p style={{ fontSize: '13px', fontWeight: '600', color: '#1A3D2B', margin: 0 }}>{f.nomFichier}</p>
                          <p style={{ fontSize: '11px', color: '#6B9E84', margin: 0 }}>
                            Par: {f.uploadeParUsername}
                            {f.tailleFichier ? ` · ${(f.tailleFichier / 1024).toFixed(1)} KB` : ''}
                          </p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {isImage && fileUrl && (
                          <button onClick={() => handleOpenLightbox(fileUrl)} style={{ background: 'rgba(180,83,9,0.07)', border: '1px solid rgba(180,83,9,0.2)', borderRadius: '8px', padding: '7px', color: '#B45309', display: 'flex', cursor: 'pointer' }}>
                            <IconZoom />
                          </button>
                        )}
                        <button onClick={() => handleDownload(fileUrl, f.nomFichier)} style={{ background: '#F0F7F4', border: '1px solid #C8E6D4', borderRadius: '8px', padding: '7px', color: '#059669', display: 'flex', cursor: 'pointer' }}>
                          <IconDownload />
                        </button>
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