import { useState, useEffect } from "react";
import { notificationsAPI } from "../../../services/api";

const TYPE_ICON = {
  TICKET_CREATED: "📋",
  ASSIGNED:       "👤",
  STATUS_CHANGED: "🔄",
  COMMENT_ADDED:  "💬",
};

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60)    return `${diff}s ago`;
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function AdminNotifications() {
  const [notifications, setNotifications]   = useState([]);
  const [loading, setLoading]               = useState(true);
  const [search, setSearch]                 = useState("");
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const res = await notificationsAPI.getAll();
      setNotifications(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // ✅ markAsRead فقط — بدون أي تنقل
  const markRead = async (id) => {
    try {
      await notificationsAPI.markAsRead(id);
      setNotifications(ns =>
        ns.map(n => n.id === id ? { ...n, isRead: true } : n)
      );
    } catch (e) { console.error(e); }
  };

  const markAll = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(ns => ns.map(n => ({ ...n, isRead: true })));
    } catch (e) { console.error(e); }
  };

  const filtered = notifications.filter(n => {
    if (showUnreadOnly && n.isRead) return false;
    if (search && !n.message.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300, color: "#64947a" }}>
      <span style={{ fontSize: 32, marginRight: 12 }}>🔔</span> Chargement…
    </div>
  );

  return (
    <div style={{ color: "#fff", maxWidth: 860, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>Notifications</h1>
          <p style={{ fontSize: 13, color: "#64947a", margin: "4px 0 0" }}>
            {unreadCount > 0
              ? <><span style={{ color: "#C9A84C" }}>{unreadCount} non lues</span> · </>
              : null}
            {notifications.length} total
          </p>
        </div>
        <button
          onClick={markAll}
          disabled={unreadCount === 0}
          style={{
            background: "rgba(27,107,58,0.2)",
            border: "1px solid rgba(27,107,58,0.4)",
            color: unreadCount === 0 ? "#3a5a45" : "#C9A84C",
            borderRadius: 10, padding: "8px 18px",
            cursor: unreadCount === 0 ? "default" : "pointer",
            fontSize: 13, fontWeight: 600,
          }}
        >
          ✓ Tout marquer comme lu
        </button>
      </div>

      {/* Search & Filter */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Rechercher..."
          style={{
            flex: 1, background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(27,107,58,0.3)",
            borderRadius: 10, padding: "10px 16px",
            color: "#fff", fontSize: 14, outline: "none",
          }}
        />
        <button
          onClick={() => setShowUnreadOnly(!showUnreadOnly)}
          style={{
            background: showUnreadOnly ? "rgba(201,168,76,0.15)" : "rgba(255,255,255,0.05)",
            border: `1px solid ${showUnreadOnly ? "rgba(201,168,76,0.4)" : "rgba(255,255,255,0.1)"}`,
            color: showUnreadOnly ? "#C9A84C" : "#8E8E93",
            borderRadius: 10, padding: "10px 16px",
            cursor: "pointer", fontSize: 13, fontWeight: 600,
          }}
        >
          {showUnreadOnly ? "● Non lues" : "○ Toutes"}
        </button>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: "#3a5a45" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
          <p style={{ fontSize: 15 }}>Aucune notification</p>
        </div>
      ) : (
        filtered.map(n => (
          <div
            key={n.id}
            onClick={() => !n.isRead && markRead(n.id)}
            style={{
              display: "flex", gap: 16, alignItems: "flex-start",
              background: n.isRead ? "rgba(255,255,255,0.02)" : "rgba(27,107,58,0.08)",
              border: `1px solid ${n.isRead ? "rgba(255,255,255,0.06)" : "rgba(27,107,58,0.3)"}`,
              borderLeft: `4px solid ${n.isRead ? "transparent" : "#C9A84C"}`,
              borderRadius: 12, padding: "16px 20px",
              marginBottom: 10,
              cursor: n.isRead ? "default" : "pointer",
              transition: "all 0.2s",
            }}
          >
            <div style={{
              width: 40, height: 40, borderRadius: 10, flexShrink: 0,
              background: "rgba(27,107,58,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 20,
            }}>
              {TYPE_ICON[n.type] || "🔔"}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{
                  fontSize: 11, fontWeight: 700, color: "#C9A84C",
                  background: "rgba(201,168,76,0.1)",
                  padding: "2px 10px", borderRadius: 6, letterSpacing: "0.5px",
                }}>
                  {n.type?.replace(/_/g, " ")}
                </span>
                <span style={{ fontSize: 12, color: "#64947a" }}>
                  {timeAgo(n.createdAt)}
                </span>
              </div>
              <p style={{
                fontSize: 14, margin: 0,
                color: n.isRead ? "#8E8E93" : "#F8FAFC",
                lineHeight: 1.5,
              }}>
                {n.message}
              </p>
            </div>

            {!n.isRead && (
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: "#C9A84C", flexShrink: 0, marginTop: 6,
              }} />
            )}
          </div>
        ))
      )}
    </div>
  );
}