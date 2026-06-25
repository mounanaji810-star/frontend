import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MdDoneAll, MdRefresh, MdNotificationsOff } from "react-icons/md";
import { notificationsAPI } from "../../../services/api";

// ── Type config ───────────────────────────────
const TYPE_CONFIG = {
  TICKET_CREATED: { icon: "📋", color: "#34A853", label: "Ticket créé"   },
  ASSIGNED:       { icon: "🔧", color: "#F59E0B", label: "Affectation"   },
  STATUS_CHANGED: { icon: "🔄", color: "#2563EB", label: "Statut changé" },
  COMMENT_ADDED:  { icon: "💬", color: "#0D9488", label: "Commentaire"   },
};

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
  if (diff < 60)     return "À l'instant";
  if (diff < 3600)   return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400)  return `Il y a ${Math.floor(diff / 3600)}h`;
  if (diff < 604800) return `Il y a ${Math.floor(diff / 86400)} j`;
  return new Date(dateStr).toLocaleDateString("fr-FR");
}

function isRead(n) {
  return n.isRead === true || n.read === true;
}

export default function TechnicienNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [markingAll, setMarkingAll]       = useState(false);
  const [markingId, setMarkingId]         = useState(null);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await notificationsAPI.getAll();
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (n) => {
    if (isRead(n) || markingId === n.id) return;
    setMarkingId(n.id);
    try {
      await notificationsAPI.markAsRead(n.id);
      setNotifications(prev =>
        prev.map(x => x.id === n.id ? { ...x, isRead: true, read: true } : x)
      );
    } catch (err) {
      console.error(err);
    } finally {
      setMarkingId(null);
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(prev =>
        prev.map(x => ({ ...x, isRead: true, read: true }))
      );
    } catch (err) {
      console.error(err);
    } finally {
      setMarkingAll(false);
    }
  };

  // ✅ markAsRead فقط — بدون أي تنقل
  const handleClick = async (n) => {
    await handleMarkRead(n);
  };

  const unreadCount = notifications.filter(n => !isRead(n)).length;

  return (
    <div style={{
      maxWidth: "700px", margin: "0 auto",
      fontFamily: '"Segoe UI", system-ui, sans-serif',
    }}>
      <style>{`
        @keyframes spin  { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
        .notif-row:hover      { background: rgba(52,168,83,0.06) !important; }
        .notif-row-read:hover { background: rgba(52,168,83,0.03) !important; }
      `}</style>

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <h1 style={{ fontSize: '22px', fontWeight: '800', color: '#263238', margin: 0 }}>
              Notifications
            </h1>
            <AnimatePresence>
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                  style={{
                    background: '#34A853', color: '#ffffff',
                    borderRadius: '20px', padding: '2px 10px',
                    fontSize: '12px', fontWeight: '800',
                    animation: 'pulse 2s infinite',
                  }}
                >
                  {unreadCount} nouvelle{unreadCount > 1 ? 's' : ''}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <p style={{ fontSize: '13px', color: '#78909C', margin: 0 }}>
            {notifications.length} notification{notifications.length > 1 ? 's' : ''} au total
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={fetchAll} title="Actualiser" style={{
            background: '#ffffff', border: '1px solid #CFD8DC',
            borderRadius: '10px', padding: '10px', cursor: 'pointer',
            color: '#34A853', display: 'flex', alignItems: 'center',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)', transition: 'all 0.2s',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#F1F8F4'; e.currentTarget.style.borderColor = 'rgba(52,168,83,0.3)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.borderColor = '#CFD8DC'; }}
          >
            <MdRefresh style={{ fontSize: '20px' }} />
          </button>

          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead} disabled={markingAll} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.22)',
              borderRadius: '10px', padding: '10px 16px',
              cursor: markingAll ? 'wait' : 'pointer',
              color: '#F59E0B', fontSize: '13px', fontWeight: '600',
              opacity: markingAll ? 0.6 : 1, transition: 'opacity .2s',
            }}>
              {markingAll ? (
                <div style={{
                  width: '16px', height: '16px',
                  border: '2px solid rgba(245,158,11,0.2)',
                  borderTopColor: '#F59E0B', borderRadius: '50%',
                  animation: 'spin .8s linear infinite',
                }} />
              ) : (
                <MdDoneAll style={{ fontSize: '18px' }} />
              )}
              Tout marquer lu
            </button>
          )}
        </div>
      </motion.div>

      {/* ── Loading ── */}
      {loading ? (
        <div style={{
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          padding: '80px', gap: '12px', color: '#78909C',
        }}>
          <div style={{
            width: '28px', height: '28px',
            border: '3px solid rgba(52,168,83,0.2)',
            borderTopColor: '#34A853', borderRadius: '50%',
            animation: 'spin .8s linear infinite',
          }} />
          Chargement...
        </div>

      /* ── Empty ── */
      ) : notifications.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          style={{
            background: '#F7FBF8',
            border: '1px solid #E0E7E3',
            borderRadius: '16px', padding: '80px 40px',
            textAlign: 'center', color: '#90A4AE',
          }}
        >
          <MdNotificationsOff style={{ fontSize: '48px', marginBottom: '12px', opacity: .4, color: '#78909C' }} />
          <p style={{ fontSize: '16px', fontWeight: '600', color: '#263238', margin: '0 0 6px' }}>
            Aucune notification
          </p>
          <p style={{ fontSize: '13px', margin: 0 }}>
            Vous êtes à jour !
          </p>
        </motion.div>

      /* ── List ── */
      ) : (
        <div style={{
          background: '#ffffff',
          border: '1px solid #E0E7E3',
          borderRadius: '16px', overflow: 'hidden',
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        }}>
          {notifications.map((n, index) => {
            const tc   = TYPE_CONFIG[n.type] || { icon: '🔔', color: '#78909C', label: n.type };
            const read = isRead(n);

            return (
              <motion.div
                key={n.id}
                className={read ? 'notif-row-read' : 'notif-row'}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.04, 0.3) }}
                onClick={() => !read && handleClick(n)}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: '14px',
                  padding: '18px 20px',
                  borderBottom: index < notifications.length - 1
                    ? '1px solid #F0F4F2' : 'none',
                  background: read ? 'transparent' : 'rgba(52,168,83,0.03)',
                  borderLeft: read ? '3px solid transparent' : `3px solid ${tc.color}`,
                  cursor: read ? 'default' : 'pointer',
                  transition: 'background .15s',
                  position: 'relative',
                }}
              >
                {/* Icon */}
                <div style={{
                  width: '42px', height: '42px', borderRadius: '12px',
                  background: `${tc.color}10`, border: `1px solid ${tc.color}25`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '20px', flexShrink: 0,
                  opacity: read ? 0.45 : 1,
                }}>
                  {tc.icon}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  {/* Top row */}
                  <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', marginBottom: '5px', gap: '8px',
                  }}>
                    <span style={{
                      fontSize: '11px', fontWeight: '700',
                      color: read ? '#B0BEC5' : tc.color,
                      textTransform: 'uppercase', letterSpacing: '0.6px',
                    }}>
                      {tc.label}
                    </span>
                    <span style={{ fontSize: '11px', color: '#B0BEC5', flexShrink: 0 }}>
                      {timeAgo(n.createdAt)}
                    </span>
                  </div>

                  {/* Message */}
                  <p style={{
                    fontSize: '14px', lineHeight: '1.55', margin: 0,
                    color: read ? '#90A4AE' : '#263238',
                    fontWeight: read ? '400' : '500',
                  }}>
                    {n.message}
                  </p>
                </div>

                {/* Unread dot */}
                {!read && (
                  <div style={{
                    width: '9px', height: '9px', borderRadius: '50%',
                    background: tc.color, flexShrink: 0, marginTop: '5px',
                    animation: 'pulse 2s infinite',
                    boxShadow: `0 0 6px ${tc.color}50`,
                  }} />
                )}

                {/* Spinner while marking */}
                {markingId === n.id && (
                  <div style={{
                    position: 'absolute', top: '50%', right: '16px',
                    transform: 'translateY(-50%)',
                    width: '16px', height: '16px',
                    border: '2px solid #E0E7E3',
                    borderTopColor: tc.color, borderRadius: '50%',
                    animation: 'spin .7s linear infinite',
                  }} />
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}