import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
MdArrowBack, MdAdminPanelSettings, MdBuild, MdSupportAgent,
MdEdit, MdToggleOn, MdToggleOff, MdClose, MdCamera,
MdVisibility, MdVisibilityOff, MdPerson, MdEmail, MdLock
} from "react-icons/md";
import { adminAPI } from "../../../services/api";

// ── Quick Edit Modal (Role + Status + Reset Password) ──
function QuickEditModal({ user, onClose, onSave }) {
const [tab, setTab] = useState("info"); // "info" | "password"
const [form, setForm] = useState({
username: user.username,
email: user.email,
role: user.role,
enabled: user.enabled,
});
const [newPassword, setNewPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);
const [loading, setLoading] = useState(false);
const [pwLoading, setPwLoading] = useState(false);
const [error, setError] = useState("");
const [pwError, setPwError] = useState("");
const [pwSuccess, setPwSuccess] = useState("");

const handleSaveInfo = async () => {
setLoading(true); setError("");
try {
const res = await adminAPI.updateUser(user.id, {
username: form.username,
email: form.email,
role: form.role,
enabled: form.enabled,
});
onSave(res.data);
} catch (err) {
setError(err.response?.data?.message || "Erreur");
} finally { setLoading(false); }
};

const handleResetPassword = async () => {
if (!newPassword || newPassword.length < 6) {
setPwError("Minimum 6 caractères"); return;
}
setPwLoading(true); setPwError(""); setPwSuccess("");
try {
await adminAPI.updateUser(user.id, {
username: form.username,
email: form.email,
role: form.role,
enabled: form.enabled,
password: newPassword,
});
setPwSuccess("Mot de passe réinitialisé!");
setNewPassword("");
} catch (err) {
setPwError(err.response?.data?.message || "Erreur");
} finally { setPwLoading(false); }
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
<motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }}
animate={{ scale: 1, opacity: 1, y: 0 }}
exit={{ scale: 0.9, opacity: 0, y: 20 }}
style={{
background: "#ffffff",
border: "1px solid rgba(52,168,83,0.2)", borderRadius: "20px", padding: "32px",
width: "100%", maxWidth: "480px", boxShadow: "0 24px 64px rgba(0,0,0,0.12)",
}}
>
{/* Header */}
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
<div>
<h2 style={{ fontSize: "18px", fontWeight: "800", color: "#263238" }}>⚙️ Modifier l"utilisateur</h2>
<p style={{ fontSize: "13px", color: "#78909C", marginTop: "4px" }}>{user.username}</p>
</div>
<button onClick={onClose} style={{
background: "rgba(211,47,47,0.08)", border: "1px solid rgba(211,47,47,0.18)",
borderRadius: "10px", padding: "8px", cursor: "pointer", color: "#C62828",
display: "flex", alignItems: "center",
}}>
<MdClose style={{ fontSize: "20px" }} />
</button>
</div>

 
    {/* Tabs */}
    <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
      {[
        { key: 'info', label: '👤 Informations' },
        { key: 'password', label: '🔐 Mot de passe' },
      ].map(t => (
        <button key={t.key} onClick={() => setTab(t.key)} style={{
          flex: 1, padding: '10px', borderRadius: '10px', cursor: 'pointer',
          fontSize: '13px', fontWeight: '700',
          background: tab === t.key ? 'rgba(52,168,83,0.12)' : '#F5F7F6',
          border: tab === t.key ? '1.5px solid #34A853' : '1.5px solid #CFD8DC',
          color: tab === t.key ? '#1E6B2E' : '#78909C',
        }}>{t.label}</button>
      ))}
    </div>

    {/* Tab: Info */}
    {tab === 'info' && (
      <div>
        {error && (
          <div style={{
            background: 'rgba(211,47,47,0.07)', border: '1px solid rgba(211,47,47,0.2)',
            borderRadius: '10px', padding: '10px 14px', marginBottom: '16px',
            color: '#C62828', fontSize: '14px',
          }}>⚠️ {error}</div>
        )}

        {/* Username */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#546E7A', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Nom d'utilisateur
          </label>
          <div style={{ position: 'relative' }}>
            <MdPerson style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#90A4AE', fontSize: '18px' }} />
            <input type="text" value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              style={{
                width: '100%', background: '#F5F7F6',
                border: '1.5px solid #CFD8DC', borderRadius: '10px',
                padding: '12px 14px 12px 44px', color: '#263238', fontSize: '14px', outline: 'none',
              }}
              onFocus={e => e.target.style.borderColor = '#34A853'}
              onBlur={e => e.target.style.borderColor = '#CFD8DC'}
            />
          </div>
        </div>

        {/* Email */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#546E7A', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Email
          </label>
          <div style={{ position: 'relative' }}>
            <MdEmail style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#90A4AE', fontSize: '18px' }} />
            <input type="email" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              style={{
                width: '100%', background: '#F5F7F6',
                border: '1.5px solid #CFD8DC', borderRadius: '10px',
                padding: '12px 14px 12px 44px', color: '#263238', fontSize: '14px', outline: 'none',
              }}
              onFocus={e => e.target.style.borderColor = '#34A853'}
              onBlur={e => e.target.style.borderColor = '#CFD8DC'}
            />
          </div>
        </div>

        {/* Role */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#546E7A', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Rôle
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['AGENT', 'TECHNICIEN', 'ADMIN'].map(r => (
              <button key={r} type="button" onClick={() => setForm({ ...form, role: r })} style={{
                flex: 1, padding: '10px', borderRadius: '10px', cursor: 'pointer',
                fontSize: '11px', fontWeight: '700',
                background: form.role === r ? 'rgba(52,168,83,0.12)' : '#F5F7F6',
                border: form.role === r ? '1.5px solid #34A853' : '1.5px solid #CFD8DC',
                color: form.role === r ? '#1E6B2E' : '#78909C',
              }}>
                {r === 'ADMIN' ? '👑' : r === 'TECHNICIEN' ? '🔧' : '👤'} {r}
              </button>
            ))}
          </div>
        </div>

        {/* Status */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#546E7A', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Statut
          </label>
          <button type="button" onClick={() => setForm({ ...form, enabled: !form.enabled })} style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '12px 16px', borderRadius: '10px', width: '100%',
            background: form.enabled ? 'rgba(52,168,83,0.1)' : 'rgba(211,47,47,0.07)',
            border: `1.5px solid ${form.enabled ? 'rgba(52,168,83,0.3)' : 'rgba(211,47,47,0.2)'}`,
            cursor: 'pointer', color: form.enabled ? '#2E7D32' : '#C62828',
            fontSize: '14px', fontWeight: '600',
          }}>
            {form.enabled
              ? <MdToggleOn style={{ fontSize: '24px' }} />
              : <MdToggleOff style={{ fontSize: '24px' }} />}
            {form.enabled ? 'Compte Actif' : 'Compte Inactif'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={onClose} style={{
            flex: 1, padding: '13px', background: '#ECEFF1',
            border: '1.5px solid #CFD8DC', borderRadius: '12px',
            cursor: 'pointer', color: '#546E7A', fontSize: '14px', fontWeight: '600',
          }}>Annuler</button>
          <button onClick={handleSaveInfo} disabled={loading} style={{
            flex: 2, padding: '13px',
            background: 'linear-gradient(135deg, #34A853, #1E8449)',
            border: 'none', borderRadius: '12px',
            cursor: loading ? 'not-allowed' : 'pointer',
            color: '#ffffff', fontSize: '14px', fontWeight: '700',
            opacity: loading ? 0.7 : 1,
            boxShadow: '0 4px 16px rgba(52,168,83,0.25)',
          }}>
            {loading ? 'Enregistrement...' : '✅ Enregistrer'}
          </button>
        </div>
      </div>
    )}

    {/* Tab: Password */}
    {tab === 'password' && (
      <div>
        {pwSuccess && (
          <div style={{
            background: 'rgba(52,168,83,0.1)', border: '1px solid rgba(52,168,83,0.25)',
            borderRadius: '10px', padding: '10px 14px', marginBottom: '16px',
            color: '#2E7D32', fontSize: '14px',
          }}>✅ {pwSuccess}</div>
        )}
        {pwError && (
          <div style={{
            background: 'rgba(211,47,47,0.07)', border: '1px solid rgba(211,47,47,0.2)',
            borderRadius: '10px', padding: '10px 14px', marginBottom: '16px',
            color: '#C62828', fontSize: '14px',
          }}>⚠️ {pwError}</div>
        )}

        <p style={{ fontSize: '13px', color: '#78909C', marginBottom: '16px', lineHeight: '1.5' }}>
          🔐 Réinitialisez le mot de passe de <strong style={{ color: '#2E7D32' }}>{user.username}</strong> directement sans connaître l'ancien.
        </p>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#546E7A', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Nouveau mot de passe
          </label>
          <div style={{ position: 'relative' }}>
            <MdLock style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#90A4AE', fontSize: '18px' }} />
            <input
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="Minimum 6 caractères"
              style={{
                width: '100%', background: '#F5F7F6',
                border: '1.5px solid #CFD8DC', borderRadius: '10px',
                padding: '12px 44px 12px 44px', color: '#263238', fontSize: '14px', outline: 'none',
              }}
              onFocus={e => e.target.style.borderColor = '#34A853'}
              onBlur={e => e.target.style.borderColor = '#CFD8DC'}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
              position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer', color: '#90A4AE', display: 'flex',
            }}>
              {showPassword ? <MdVisibilityOff style={{ fontSize: '18px' }} /> : <MdVisibility style={{ fontSize: '18px' }} />}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={onClose} style={{
            flex: 1, padding: '13px', background: '#ECEFF1',
            border: '1.5px solid #CFD8DC', borderRadius: '12px',
            cursor: 'pointer', color: '#546E7A', fontSize: '14px', fontWeight: '600',
          }}>Annuler</button>
          <button onClick={handleResetPassword} disabled={pwLoading} style={{
            flex: 2, padding: '13px',
            background: 'linear-gradient(135deg, #34A853, #1E8449)',
            border: 'none', borderRadius: '12px',
            cursor: pwLoading ? 'not-allowed' : 'pointer',
            color: '#ffffff', fontSize: '14px', fontWeight: '700',
            opacity: pwLoading ? 0.7 : 1,
            boxShadow: '0 4px 16px rgba(52,168,83,0.25)',
          }}>
            {pwLoading ? 'Réinitialisation...' : '🔐 Réinitialiser'}
          </button>
        </div>
      </div>
    )}
  </motion.div>
</motion.div>
 

);
}

// ── Main ────────────────────────────────────────
export default function AdminUserDetail() {
const { id } = useParams();
const navigate = useNavigate();
const fileInputRef = useRef(null);

const [user, setUser] = useState(null);
const [loading, setLoading] = useState(true);
const [showEdit, setShowEdit] = useState(false);
const [uploadLoading, setUploadLoading] = useState(false);
const [imgError, setImgError] = useState(false);

useEffect(() => {
adminAPI.getUserById(id)
.then(res => setUser(res.data))
.catch(err => console.error(err))
.finally(() => setLoading(false));
}, [id]);

const handleSave = (updatedUser) => {
setUser(updatedUser);
setShowEdit(false);
};

const handleUploadPhoto = async (e) => {
const file = e.target.files[0];
if (!file) return;
if (!file.type.startsWith("image/")) return;
setUploadLoading(true);
try {
await adminAPI.uploadProfilePicture(user.id, file);
const pictureUrl = `http://localhost:8081/profile-pictures/${user.id}?t=${Date.now()}`;
setUser(prev => ({ ...prev, profilePictureUrl: pictureUrl }));
setImgError(false);
} catch (err) {
console.error(err);
} finally {
setUploadLoading(false);
e.target.value = "";
}
};

if (loading) return (
<div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "300px", gap: "12px" }}>
<div style={{ width: "24px", height: "24px", border: "2px solid rgba(52,168,83,0.25)", borderTopColor: "#34A853", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
<span style={{ color: "#78909C" }}>Chargement...</span>
</div>
);

if (!user) return (
<div style={{ textAlign: "center", padding: "60px", color: "#90A4AE" }}>
<p style={{ fontSize: "48px" }}>👤</p>
<p>Utilisateur introuvable</p>
</div>
);

const roleConfig = {
ADMIN:      { color: "#1E6B2E", bg: "rgba(30,107,46,0.1)",  icon: MdAdminPanelSettings, label: "Admin" },
AGENT:      { color: "#34A853", bg: "rgba(52,168,83,0.1)",  icon: MdSupportAgent,       label: "Agent" },
TECHNICIEN: { color: "#2E7D32", bg: "rgba(46,125,50,0.12)", icon: MdBuild,              label: "Technicien" },
};
const rc = roleConfig[user.role] || roleConfig.AGENT;

const avatarUrl = !imgError && user.profilePictureUrl
? (user.profilePictureUrl.startsWith("http") ? user.profilePictureUrl : `http://localhost:8081${user.profilePictureUrl}`)
: null;

return (
<div style={{ maxWidth: "600px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "20px" }}>

 
  {/* Back */}
  <button onClick={() => navigate('/admin/users')} style={{
    display: 'flex', alignItems: 'center', gap: '8px',
    background: '#ffffff', border: '1px solid #CFD8DC',
    borderRadius: '10px', padding: '10px 16px', cursor: 'pointer',
    color: '#546E7A', fontSize: '14px', fontWeight: '600', width: 'fit-content',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
  }}>
    <MdArrowBack style={{ fontSize: '18px' }} /> Retour
  </button>

  {/* Avatar Card */}
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    style={{
      background: '#ffffff',
      border: '1px solid #E0E7E3', borderRadius: '16px', padding: '32px',
      display: 'flex', alignItems: 'center', gap: '24px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    }}
  >
    {/* Avatar avec upload */}
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <div style={{
        width: '90px', height: '90px', borderRadius: '50%',
        background: avatarUrl ? 'transparent' : 'linear-gradient(135deg, #34A853, #1E8449)',
        border: '3px solid rgba(52,168,83,0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '36px', fontWeight: '800', color: '#ffffff', overflow: 'hidden',
      }}>
        {avatarUrl
          ? <img src={avatarUrl} alt={user.username}
              onError={() => setImgError(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : user.username?.charAt(0).toUpperCase()
        }
      </div>
      {/* Camera button */}
      <button onClick={() => fileInputRef.current?.click()} disabled={uploadLoading}
        title="Changer la photo"
        style={{
          position: 'absolute', bottom: 0, right: 0,
          width: '28px', height: '28px', borderRadius: '50%',
          background: '#34A853', border: '2px solid #ffffff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', boxShadow: '0 2px 6px rgba(52,168,83,0.3)',
        }}>
        {uploadLoading
          ? <span style={{ width: '10px', height: '10px', border: '1.5px solid rgba(255,255,255,0.4)', borderTopColor: '#ffffff', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
          : <MdCamera style={{ fontSize: '14px', color: '#ffffff' }} />
        }
      </button>
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleUploadPhoto} style={{ display: 'none' }} />
    </div>

    {/* Info */}
    <div style={{ flex: 1 }}>
      <h1 style={{ fontSize: '22px', fontWeight: '800', color: '#263238', marginBottom: '4px' }}>
        {user.username}
      </h1>
      <p style={{ fontSize: '14px', color: '#78909C', marginBottom: '10px' }}>{user.email}</p>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '4px',
          padding: '4px 12px', borderRadius: '20px',
          background: rc.bg, color: rc.color, fontSize: '12px', fontWeight: '600',
          border: `1px solid ${rc.color}40`,
        }}>
          <rc.icon style={{ fontSize: '13px' }} /> {rc.label}
        </span>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          padding: '4px 12px', borderRadius: '20px',
          background: user.enabled ? 'rgba(52,168,83,0.1)' : 'rgba(211,47,47,0.07)',
          color: user.enabled ? '#2E7D32' : '#C62828',
          fontSize: '12px', fontWeight: '600',
          border: `1px solid ${user.enabled ? 'rgba(52,168,83,0.3)' : 'rgba(211,47,47,0.2)'}`,
        }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: user.enabled ? '#34A853' : '#EF5350' }} />
          {user.enabled ? 'Actif' : 'Inactif'}
        </span>
      </div>
    </div>

    {/* Edit button */}
    <button onClick={() => setShowEdit(true)} style={{
      display: 'flex', alignItems: 'center', gap: '6px',
      background: 'rgba(52,168,83,0.1)', border: '1px solid rgba(52,168,83,0.25)',
      borderRadius: '10px', padding: '10px 14px', cursor: 'pointer',
      color: '#1E6B2E', fontSize: '13px', fontWeight: '600', flexShrink: 0,
    }}>
      <MdEdit style={{ fontSize: '16px' }} /> Modifier
    </button>
  </motion.div>

  {/* Info Card — READ ONLY */}
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
    style={{
      background: '#ffffff',
      border: '1px solid #E0E7E3', borderRadius: '16px', padding: '24px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    }}
  >
    <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#263238', marginBottom: '16px' }}>
      Informations
    </h3>
    {[
      { label: "Nom d'utilisateur", value: user.username },
      { label: 'Email',             value: user.email },
      { label: 'Rôle',              value: user.role },
      { label: 'Statut',            value: user.enabled ? 'Actif' : 'Inactif' },
    ].map(({ label, value }) => (
      <div key={label} style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 0', borderBottom: '1px solid #F0F4F2',
      }}>
        <span style={{ fontSize: '13px', color: '#78909C' }}>{label}</span>
        <span style={{ fontSize: '13px', color: '#263238', fontWeight: '600' }}>{value}</span>
      </div>
    ))}
  </motion.div>

  {/* Modal */}
  <AnimatePresence>
    {showEdit && (
      <QuickEditModal
        user={user}
        onClose={() => setShowEdit(false)}
        onSave={handleSave}
      />
    )}
  </AnimatePresence>

</div>
 

);
}