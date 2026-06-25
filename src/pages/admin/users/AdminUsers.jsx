import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  MdAdd, MdEdit, MdDelete, MdSearch,
  MdPerson, MdEmail, MdAdminPanelSettings,
  MdBuild, MdSupportAgent, MdToggleOn, MdToggleOff,
  MdClose, MdVisibility, MdVisibilityOff
} from "react-icons/md";
import { adminAPI } from "../../../services/api";

// ── Cache خارج الـ component لمنع إعادة الجلب عند كل mount ──
let usersCache = null;

// ── Avatar ──────────────────────────────────────
function UserAvatar({ user, size = 38, onClick }) {
  const [imgError, setImgError] = useState(false);

  const rawUrl = user.profilePictureUrl;
  const hasPhoto = rawUrl && !imgError;
  const src = hasPhoto
    ? (rawUrl.startsWith("http") ? rawUrl : `http://localhost:8081${rawUrl}`)
    : null;

  return (
    <div
      onClick={onClick}
      title="Voir le profil"
      style={{
        width: `${size}px`, height: `${size}px`,
        borderRadius: "50px", overflow: "hidden",
        flexShrink: 0,
        cursor: onClick ? "pointer" : "default",
        transition: "border-color 0.2s, transform 0.2s",
        background: "linear-gradient(135deg, #34A853, #1E8449)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = "#34A853";
          e.currentTarget.style.transform = "scale(1.08)";
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(52,168,83,0.35)";
        e.currentTarget.style.transform = "scale(1)";
      }}
    >
      {hasPhoto ? (
        <img
          src={src}
          alt={user.username}
          onError={() => setImgError(true)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <span style={{ fontSize: `${size * 0.42}px`, fontWeight: "700", color: "#ffffff" }}>
          {user.username?.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

// ── Role Badge ──────────────────────────────────
function RoleBadge({ role }) {
  const config = {
    ADMIN:      { color: "#1E6B2E", bg: "rgba(30,107,46,0.1)",   icon: MdAdminPanelSettings, label: "Admin" },
    AGENT:      { color: "#34A853", bg: "rgba(52,168,83,0.1)",   icon: MdSupportAgent,       label: "Agent" },
    TECHNICIEN: { color: "#2E7D32", bg: "rgba(46,125,50,0.12)",  icon: MdBuild,              label: "Technicien" },
  };
  const c = config[role] || config.AGENT;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "4px",
      padding: "4px 10px", borderRadius: "20px",
      background: c.bg, color: c.color,
      fontSize: "12px", fontWeight: "600",
      border: `1px solid ${c.color}40`,
      width: "fit-content", // ← التعديل
    }}>
      <c.icon style={{ fontSize: "13px" }} />
      {c.label}
    </span>
  );
}

// ── Status Badge ────────────────────────────────
function StatusBadge({ enabled }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "4px",
      padding: "4px 10px", borderRadius: "20px",
      background: enabled ? "rgba(52,168,83,0.1)" : "rgba(211,47,47,0.08)",
      color: enabled ? "#2E7D32" : "#C62828",
      fontSize: "12px", fontWeight: "600",
      border: `1px solid ${enabled ? 'rgba(52,168,83,0.3)' : 'rgba(198,40,40,0.25)'}`,
      width: "fit-content", // ← التعديل
    }}>
      <div style={{
        width: "6px", height: "6px", borderRadius: "50%",
        background: enabled ? "#34A853" : "#EF5350",
      }} />
      {enabled ? "Actif" : "Inactif"}
    </span>
  );
}

// ── Create/Edit User Modal ───────────────────────────
function UserModal({ user, onClose, onSave }) {
  const isEdit = !!user?.id;
  const [form, setForm] = useState({
    username: user?.username || "",
    email: user?.email || "",
    role: user?.role || "AGENT",
    enabled: user?.enabled ?? false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState(user?.categorieIds || []);

  useEffect(() => {
    adminAPI.getAllCategories().then(res => setCategories(res.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.role === 'TECHNICIEN' && selectedCategories.length === 0) {
      setError('Un technicien doit avoir au moins une catégorie');
      return;
    }

    setLoading(true);
    try {
      if (isEdit) {
        const res = await adminAPI.updateUser(user.id, {
          username: form.username,
          email: form.email,
          role: form.role,
          enabled: form.enabled,
          categorieIds: form.role === 'TECHNICIEN' ? selectedCategories : [],
        });
        onSave(res.data);
      } else {
        await adminAPI.createUser({
          username: form.username,
          email: form.email,
          role: form.role,
          categorieIds: form.role === 'TECHNICIEN' ? selectedCategories : [],
        });
        onSave(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(55,71,79,0.45)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        style={{
          background: "#ffffff",
          border: "1px solid rgba(52,168,83,0.2)", borderRadius: "20px", padding: "32px",
          width: "100%", maxWidth: "480px", boxShadow: "0 24px 64px rgba(0,0,0,0.12)",
          maxHeight: "90vh", overflowY: "auto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px" }}>
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#263238" }}>
              {isEdit ? " Modifier l'utilisateur" : " Nouvel utilisateur"}
            </h2>
            <p style={{ fontSize: "13px", color: "#78909C", marginTop: "4px" }}>
              {isEdit ? "Modifier les informations" : "Créer un nouveau compte"}
            </p>
          </div>
          <button onClick={onClose} style={{
            background: "rgba(211,47,47,0.08)", border: "1px solid rgba(211,47,47,0.18)",
            borderRadius: "10px", padding: "8px", cursor: "pointer", color: "#C62828",
            display: "flex", alignItems: "center",
          }}>
            <MdClose style={{ fontSize: "20px" }} />
          </button>
        </div>

        {error && (
          <div style={{
            background: 'rgba(211,47,47,0.07)', border: '1px solid rgba(211,47,47,0.2)',
            borderRadius: '10px', padding: '12px 16px', marginBottom: '20px',
            color: '#C62828', fontSize: '14px',
          }}> {error}</div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block', fontSize: '12px', fontWeight: '700', color: '#546E7A',
              marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px',
            }}>Nom d'utilisateur</label>
            <div style={{ position: 'relative' }}>
              <MdPerson style={{
                position: 'absolute', left: '14px', top: '50%',
                transform: 'translateY(-50%)', color: '#90A4AE', fontSize: '18px',
              }} />
              <input type="text" value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required style={{
                  width: '100%', background: '#F5F7F6',
                  border: '1.5px solid #CFD8DC', borderRadius: '10px',
                  padding: '12px 14px 12px 44px', color: '#263238', fontSize: '14px', outline: 'none',
                }}
                onFocus={(e) => e.target.style.borderColor = '#34A853'}
                onBlur={(e) => e.target.style.borderColor = '#CFD8DC'}
              />
            </div>
          </div>

          {/* Email */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block', fontSize: '12px', fontWeight: '700', color: '#546E7A',
              marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px',
            }}>Email</label>
            <div style={{ position: 'relative' }}>
              <MdEmail style={{
                position: 'absolute', left: '14px', top: '50%',
                transform: 'translateY(-50%)', color: '#90A4AE', fontSize: '18px',
              }} />
              <input type="email" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required style={{
                  width: '100%', background: '#F5F7F6',
                  border: '1.5px solid #CFD8DC', borderRadius: '10px',
                  padding: '12px 14px 12px 44px', color: '#263238', fontSize: '14px', outline: 'none',
                }}
                onFocus={(e) => e.target.style.borderColor = '#34A853'}
                onBlur={(e) => e.target.style.borderColor = '#CFD8DC'}
              />
            </div>
          </div>

          {/* Role */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block', fontSize: '12px', fontWeight: '700', color: '#546E7A',
              marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px',
            }}>Rôle</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {['AGENT', 'TECHNICIEN', 'ADMIN'].map((r) => (
                <button key={r} type="button"
                  onClick={() => {
                    setForm({ ...form, role: r });
                    if (r !== 'TECHNICIEN') setSelectedCategories([]);
                  }}
                  style={{
                    flex: 1, padding: '10px', borderRadius: '10px', cursor: 'pointer',
                    fontSize: '12px', fontWeight: '700',
                    background: form.role === r ? 'rgba(52,168,83,0.12)' : '#F5F7F6',
                    border: form.role === r ? '1.5px solid #34A853' : '1.5px solid #CFD8DC',
                    color: form.role === r ? '#1E6B2E' : '#78909C',
                  }}>
                  {r === 'ADMIN' ? '' : r === 'TECHNICIEN' ? '' : ''} {r}
                </button>
              ))}
            </div>
          </div>

          {/* Categories */}
          {form.role === 'TECHNICIEN' && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block', fontSize: '12px', fontWeight: '700', color: '#546E7A',
                marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px',
              }}>Catégories <span style={{ color: '#EF5350' }}>*</span></label>
              {categories.length === 0 ? (
                <p style={{ color: '#90A4AE', fontSize: '13px' }}>Aucune catégorie disponible</p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {categories.map((cat) => {
                    const selected = selectedCategories.includes(cat.id);
                    return (
                      <button key={cat.id} type="button"
                        onClick={() => setSelectedCategories(prev =>
                          selected ? prev.filter(id => id !== cat.id) : [...prev, cat.id]
                        )}
                        style={{
                          padding: '8px 14px', borderRadius: '20px', cursor: 'pointer',
                          fontSize: '13px', fontWeight: '600',
                          background: selected ? 'rgba(52,168,83,0.12)' : '#F5F7F6',
                          border: selected ? '1.5px solid #34A853' : '1.5px solid #CFD8DC',
                          color: selected ? '#1E6B2E' : '#78909C',
                        }}>
                        {selected ? '✓ ' : ''}{cat.nom}
                      </button>
                    );
                  })}
                </div>
              )}
              {selectedCategories.length === 0 && (
                <p style={{ fontSize: '12px', color: '#F59E0B', marginTop: '6px' }}>
                   Sélectionnez au moins une catégorie
                </p>
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="button" onClick={onClose} style={{
              flex: 1, padding: '13px', background: '#ECEFF1',
              border: '1.5px solid #CFD8DC', borderRadius: '12px',
              cursor: 'pointer', color: '#546E7A', fontSize: '14px', fontWeight: '600',
            }}>Annuler</button>
            <button type="submit" disabled={loading} style={{
              flex: 2, padding: '13px',
              background: 'linear-gradient(135deg, #34A853, #1E8449)',
              border: 'none', borderRadius: '12px',
              cursor: loading ? 'not-allowed' : 'pointer',
              color: '#ffffff', fontSize: '14px', fontWeight: '700',
              opacity: loading ? 0.7 : 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              boxShadow: '0 4px 16px rgba(52,168,83,0.25)',
            }}>
              {loading ? 'Enregistrement...' : (isEdit ? ' Enregistrer' : ' Créer')}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Delete Confirm Modal ────────────────────────
function DeleteModal({ user, onClose, onConfirm, loading }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(55,71,79,0.45)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
      }}
    >
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        style={{
          background: "#ffffff",
          border: "1px solid rgba(211,47,47,0.15)", borderRadius: "20px", padding: "32px",
          width: "100%", maxWidth: "400px", textAlign: "center",
          boxShadow: "0 24px 64px rgba(0,0,0,0.1)",
        }}
      >
        <div style={{
          width: "64px", height: "64px", borderRadius: "50%",
          background: "rgba(211,47,47,0.08)", border: "2px solid rgba(211,47,47,0.18)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 20px", fontSize: "28px",
        }}>🗑️</div>
        <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#263238", marginBottom: "8px" }}>
          Supprimer l'utilisateur?
        </h3>
        <p style={{ fontSize: "14px", color: "#78909C", marginBottom: "24px" }}>
          Êtes-vous sûr de vouloir supprimer{" "}
          <strong style={{ color: "#2E7D32" }}>{user?.username}</strong>?
          Cette action est irréversible.
        </p>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "12px", background: "#ECEFF1",
            border: "1.5px solid #CFD8DC", borderRadius: "12px",
            cursor: "pointer", color: "#546E7A", fontSize: "14px", fontWeight: "600",
          }}>Annuler</button>
          <button onClick={onConfirm} disabled={loading} style={{
            flex: 1, padding: "12px",
            background: "linear-gradient(135deg, #d32f2f, #EF5350)",
            border: "none", borderRadius: "12px",
            cursor: loading ? "not-allowed" : "pointer",
            color: "white", fontSize: "14px", fontWeight: "700",
            opacity: loading ? 0.7 : 1,
            boxShadow: "0 4px 16px rgba(211,47,47,0.2)",
          }}>
            {loading ? "Suppression…" : "Supprimer"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main Component ──────────────────────────────
export default function AdminUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState(usersCache || []);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(!usersCache);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [showModal, setShowModal] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (!usersCache) fetchUsers();
  }, []);

  useEffect(() => {
    let result = users;
    if (search) {
      result = result.filter(u =>
        u.username.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (roleFilter !== "ALL") {
      result = result.filter(u => u.role === roleFilter);
    }
    setFiltered(result);
  }, [users, search, roleFilter]);

  const fetchUsers = async () => {
    try {
      const res = await adminAPI.getAllUsers();
      usersCache = res.data;
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (user) => {
    try {
      const res = await adminAPI.toggleUser(user.id);
      setUsers(prev => prev.map(u => u.id === user.id ? res.data : u));
      usersCache = null;
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await adminAPI.deleteUser(selectedUser.id);
      const updated = users.filter(u => u.id !== selectedUser.id);
      usersCache = updated;
      setUsers(updated);
      setShowDelete(false);
      setSelectedUser(null);
    } catch (err) {
      console.error("❌ Delete failed:", err.response?.status, err.response?.data);
      alert("فشل الحذف: " + (err.response?.data?.message || err.message));
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSaveUser = (updatedUser) => {
    setShowModal(false);
    setSelectedUser(null);
    if (updatedUser) {
      const updated = users.map(u => u.id === updatedUser.id ? updatedUser : u);
      usersCache = updated;
      setUsers(updated);
    } else {
      usersCache = null;
      fetchUsers();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '14px', color: '#78909C' }}>
            {users.length} utilisateur{users.length > 1 ? 's' : ''} au total
          </p>
        </div>
        <button
          onClick={() => { setSelectedUser(null); setShowModal(true); }}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'linear-gradient(135deg, #34A853, #1E8449)',
            border: 'none', borderRadius: '12px', padding: '12px 20px',
            cursor: 'pointer', color: '#ffffff', fontSize: '14px', fontWeight: '700',
            boxShadow: '0 4px 16px rgba(52,168,83,0.25)', transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <MdAdd style={{ fontSize: '20px' }} />
          Nouvel utilisateur
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <MdSearch style={{
            position: 'absolute', left: '14px', top: '50%',
            transform: 'translateY(-50%)', color: '#90A4AE', fontSize: '20px',
          }} />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou email..."
            style={{
              width: '100%', background: '#ffffff',
              border: '1.5px solid #CFD8DC', borderRadius: '12px',
              padding: '12px 14px 12px 44px', color: '#263238', fontSize: '14px', outline: 'none',
              boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            }}
            onFocus={(e) => e.target.style.borderColor = '#34A853'}
            onBlur={(e) => e.target.style.borderColor = '#CFD8DC'}
          />
        </div>
        {['ALL', 'ADMIN', 'AGENT', 'TECHNICIEN'].map((role) => (
          <button key={role} onClick={() => setRoleFilter(role)} style={{
            padding: '10px 16px', borderRadius: '10px', cursor: 'pointer',
            fontSize: '13px', fontWeight: '600', transition: 'all 0.2s',
            background: roleFilter === role ? 'rgba(52,168,83,0.12)' : '#ffffff',
            border: roleFilter === role ? '1.5px solid #34A853' : '1.5px solid #CFD8DC',
            color: roleFilter === role ? '#1E6B2E' : '#78909C',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          }}>
            {role === 'ALL' ? 'Tous' : role}
          </button>
        ))}
      </div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={{
          background: '#ffffff',
          border: '1px solid #E0E7E3', borderRadius: '16px', overflow: 'hidden',
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        }}
      >
        {/* Table Header */}
        <div style={{
          display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 100px',
          padding: '14px 24px', background: '#F1F8F4',
          borderBottom: '1px solid #E0E7E3',
        }}>
          {['Utilisateur', 'Email', 'Rôle', 'Statut', 'Actions'].map((h) => (
            <span key={h} style={{
              fontSize: '11px', fontWeight: '700', color: '#78909C',
              textTransform: 'uppercase', letterSpacing: '0.5px',
            }}>{h}</span>
          ))}
        </div>

        {loading ? (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '60px', gap: '12px',
          }}>
            <div style={{
              width: '24px', height: '24px',
              border: '2px solid rgba(52,168,83,0.25)',
              borderTopColor: '#34A853', borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }} />
            <span style={{ color: '#90A4AE', fontSize: '14px' }}>Chargement...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#90A4AE', fontSize: '14px' }}>
            <p style={{ fontSize: '32px', marginBottom: '8px' }}>👤</p>
            <p>Aucun utilisateur trouvé</p>
          </div>
        ) : (
          filtered.map((user, index) => (
            <motion.div key={user.id}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              style={{
                display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 100px',
                padding: '16px 24px', borderBottom: '1px solid #F0F4F2',
                alignItems: 'center', transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#F7FBF8'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              {/* Utilisateur */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <UserAvatar
                  user={user}
                  size={38}
                  onClick={() => navigate(`/admin/users/${user.id}`)}
                />
                <div>
                  <p
                    onClick={() => navigate(`/admin/users/${user.id}`)}
                    style={{ fontSize: '14px', fontWeight: '600', color: '#263238', cursor: 'pointer' }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#34A853'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#263238'}
                  >{user.username}</p>
                  
                </div>
              </div>

              {/* Email */}
              <p style={{
                fontSize: '13px', color: '#546E7A',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>{user.email}</p>

              {/* Role */}
              <RoleBadge role={user.role} />

              {/* Status */}
              <StatusBadge enabled={user.enabled} />

              {/* Actions */}
              <div style={{ display: 'flex', gap: '6px' }}>
                {/* Toggle */}
                <button onClick={() => handleToggle(user)}
                  title={user.enabled ? 'Désactiver' : 'Activer'}
                  style={{
                    width: '32px', height: '32px', borderRadius: '8px',
                    background: user.enabled ? 'rgba(52,168,83,0.2)' : 'rgba(211,47,47,0.2)',
                    border: `1px solid ${user.enabled ?  'rgba(52,168,83,0.2)' : 'rgba(211,47,47,0.2)'}`,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: user.enabled ? '#34A853' : '#ef211aa4', transition: 'all 0.2s',
                  }}>
                  {user.enabled ? <MdToggleOff style={{ fontSize: '16px' }} /> : <MdToggleOn style={{ fontSize: '16px' }} />}
                </button>

                {/* Edit */}
                <button onClick={() => { setSelectedUser(user); setShowModal(true); }}
                  title="Modifier" style={{
                    width: '32px', height: '32px', borderRadius: '8px',
                    background: 'rgba(52,168,83,0.1)', border: '1px solid rgba(52,168,83,0.22)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#1E6B2E', transition: 'all 0.2s',
                  }}>
                  <MdEdit style={{ fontSize: '16px' }} />
                </button>

                {/* Delete */}
                <button onClick={() => { setSelectedUser(user); setShowDelete(true); }}
                  title="Supprimer" style={{
                    width: '32px', height: '32px', borderRadius: '8px',
                    background: 'rgba(211,47,47,0.07)', border: '1px solid rgba(211,47,47,0.18)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#C62828', transition: 'all 0.2s',
                  }}>
                  <MdDelete style={{ fontSize: '16px' }} />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Modals */}
      <AnimatePresence>
        {showModal && (
          <UserModal
            user={selectedUser}
            onClose={() => { setShowModal(false); setSelectedUser(null); }}
            onSave={handleSaveUser}
          />
        )}
        {showDelete && (
          <DeleteModal
            user={selectedUser}
            onClose={() => { setShowDelete(false); setSelectedUser(null); }}
            onConfirm={handleDelete}
            loading={deleteLoading}
          />
        )}
      </AnimatePresence>

    </div>
  );
}