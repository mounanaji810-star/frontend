import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  MdPerson, MdEmail, MdLock,
  MdEdit, MdSave, MdCamera,
  MdVisibility, MdVisibilityOff
} from 'react-icons/md';
import useAuthStore from '../../../store/authStore';
import { usersAPI } from '../../../services/api';

export default function TechnicienProfile() {
  const { user, setUser } = useAuthStore();
  const fileInputRef = useRef(null);

  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    email: user?.email || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false, new: false, confirm: false,
  });
  const [loading, setLoading]         = useState(false);
  const [pwLoading, setPwLoading]     = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [success, setSuccess]         = useState('');
  const [error, setError]             = useState('');
  const [pwError, setPwError]         = useState('');
  const [pwSuccess, setPwSuccess]     = useState('');

  const getAvatarUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:8081${url}`;
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    if (form.email === user?.email) {
      setError('Aucune modification détectée');
      setLoading(false);
      return;
    }
    try {
      const res = await usersAPI.updateProfile(form);
      setUser(res.data);
      setSuccess('Profil mis à jour avec succès!');
      setEditMode(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPwError('Les mots de passe ne correspondent pas');
      return;
    }
    setPwLoading(true); setPwError(''); setPwSuccess('');
    try {
      await usersAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPwSuccess('Mot de passe changé avec succès!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwError(err.response?.data?.message || 'Erreur');
    } finally {
      setPwLoading(false);
    }
  };

  const handleUploadPicture = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Veuillez sélectionner une image valide'); return; }
    if (file.size > 10 * 1024 * 1024) { setError("L'image ne doit pas dépasser 10MB"); return; }
    setUploadLoading(true); setError('');
    try {
      await usersAPI.uploadProfilePicture(file);
      const pictureUrl = `http://localhost:8081/profile-pictures/${user.id}?t=${Date.now()}`;
      setUser({ ...user, profilePictureUrl: pictureUrl });
      setSuccess('Photo de profil mise à jour!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors du téléchargement de la photo');
      console.error(err);
    } finally {
      setUploadLoading(false);
      e.target.value = '';
    }
  };

  // ── Shared styles ──────────────────────────────
  const card = {
    background: 'linear-gradient(145deg, #F0F7F4, #E8F5EE)',
    border: '1px solid #C8E6D4',
    borderRadius: '16px',
    boxShadow: '0 2px 12px rgba(5,100,60,0.06)',
  };

  const labelStyle = {
    display: 'block', fontSize: '12px', fontWeight: '600',
    color: '#6B9E84', marginBottom: '6px',
    textTransform: 'uppercase', letterSpacing: '0.5px',
  };

  const inputStyle = (active = true) => ({
    width: '100%', boxSizing: 'border-box',
    background: active ? '#F8FAF9' : '#F0F7F4',
    border: '1.5px solid #C8E6D4',
    borderRadius: '10px', padding: '12px 14px 12px 42px',
    color: active ? '#1A3D2B' : '#6B9E84',
    fontSize: '14px', outline: 'none',
    opacity: active ? 1 : 0.75,
  });

  const iconStyle = {
    position: 'absolute', left: '14px', top: '50%',
    transform: 'translateY(-50%)',
    color: '#6B9E84', fontSize: '18px',
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: '24px' }}
      >
        <h1 style={{ fontSize: '22px', fontWeight: '800', color: '#1A3D2B', marginBottom: '4px' }}>
          Mon Profil 🔧
        </h1>
        <p style={{ fontSize: '14px', color: '#6B9E84' }}>
          Gérer vos informations personnelles
        </p>
      </motion.div>

      {/* ── Avatar Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{ ...card, padding: '28px', display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '16px' }}
      >
        <div style={{ position: 'relative' }}>
          <div style={{
            width: '80px', height: '80px', borderRadius: '50%',
            background: user?.profilePictureUrl
              ? 'transparent'
              : 'linear-gradient(135deg, #10B981, #059669)',
            border: '3px solid #A7D5BF',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '32px', fontWeight: '800', color: '#FFFFFF',
            overflow: 'hidden',
          }}>
            {user?.profilePictureUrl ? (
              <img
                src={getAvatarUrl(user.profilePictureUrl)}
                alt="avatar"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            ) : (
              user?.username?.charAt(0).toUpperCase()
            )}
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadLoading}
            style={{
              position: 'absolute', bottom: 0, right: 0,
              width: '26px', height: '26px', borderRadius: '50%',
              background: '#059669', border: '2px solid #FFFFFF',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {uploadLoading ? (
              <span style={{
                width: '10px', height: '10px',
                border: '1.5px solid rgba(255,255,255,0.4)',
                borderTopColor: '#FFFFFF', borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
                display: 'inline-block',
              }} />
            ) : (
              <MdCamera style={{ fontSize: '13px', color: '#FFFFFF' }} />
            )}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleUploadPicture} style={{ display: 'none' }} />
        </div>

        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#1A3D2B' }}>
            {user?.username}
          </h2>
          <p style={{ fontSize: '14px', color: '#6B9E84' }}>
            {user?.email}
          </p>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            marginTop: '6px', padding: '3px 10px', borderRadius: '20px',
            background: 'rgba(5,150,105,0.1)', color: '#059669',
            fontSize: '12px', fontWeight: '600',
            border: '1px solid rgba(5,150,105,0.2)',
          }}>
            🔧 Technicien
          </span>
        </div>
      </motion.div>

      {/* ── Edit Profile ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{ ...card, padding: '24px', marginBottom: '16px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1A3D2B' }}>
            Informations personnelles
          </h3>
          <button
            onClick={() => setEditMode(!editMode)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              background: editMode ? 'rgba(239,68,68,0.07)' : 'rgba(5,150,105,0.08)',
              border: `1px solid ${editMode ? 'rgba(239,68,68,0.2)' : '#C8E6D4'}`,
              borderRadius: '8px', padding: '8px 12px', cursor: 'pointer',
              color: editMode ? '#DC2626' : '#059669',
              fontSize: '13px', fontWeight: '600',
            }}
          >
            <MdEdit style={{ fontSize: '16px' }} />
            {editMode ? 'Annuler' : 'Modifier'}
          </button>
        </div>

        {success && (
          <div style={{ background: 'rgba(5,150,105,0.07)', border: '1px solid rgba(5,150,105,0.2)', borderRadius: '8px', padding: '10px 14px', marginBottom: '16px', color: '#059669', fontSize: '14px' }}>
            ✅ {success}
          </div>
        )}
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', padding: '10px 14px', marginBottom: '16px', color: '#DC2626', fontSize: '14px' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleUpdateProfile}>
          {/* Username - Fixed / Read Only */}
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Nom d'utilisateur</label>
            <div style={{ position: 'relative' }}>
              <MdPerson style={iconStyle} />
              <input
                type="text"
                value={user?.username || ''}
                disabled={true}
                style={{
                  ...inputStyle(false),
                  cursor: 'not-allowed',
                  paddingRight: '80px',
                }}
              />
              <span style={{
                position: 'absolute', right: '12px', top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '11px', color: '#6B9E84',
                background: '#E8F5EE', padding: '2px 8px',
                borderRadius: '20px', border: '1px solid #C8E6D4',
                fontWeight: '600', whiteSpace: 'nowrap',
              }}>
                🔒 Fixe
              </span>
            </div>
          </div>

          {/* Email */}
          <div style={{ marginBottom: editMode ? '20px' : '0' }}>
            <label style={labelStyle}>Email</label>
            <div style={{ position: 'relative' }}>
              <MdEmail style={iconStyle} />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                disabled={!editMode}
                style={inputStyle(editMode)}
                onFocus={(e) => { if (editMode) e.target.style.borderColor = '#059669'; }}
                onBlur={(e) => { e.target.style.borderColor = '#C8E6D4'; }}
              />
            </div>
          </div>

          {editMode && (
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '12px',
                background: loading ? '#A7D5BF' : 'linear-gradient(135deg, #059669, #10B981)',
                border: 'none', borderRadius: '10px',
                cursor: loading ? 'not-allowed' : 'pointer',
                color: '#FFFFFF', fontSize: '14px', fontWeight: '700',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                boxShadow: loading ? 'none' : '0 4px 16px rgba(5,150,105,0.25)',
              }}
            >
              {loading ? (
                <>
                  <span style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.35)', borderTopColor: '#FFFFFF', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
                  Enregistrement...
                </>
              ) : (
                <><MdSave style={{ fontSize: '18px' }} /> Sauvegarder</>
              )}
            </button>
          )}
        </form>
      </motion.div>

      {/* ── Change Password ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={{ ...card, padding: '24px' }}
      >
        <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1A3D2B', marginBottom: '20px' }}>
          Changer le mot de passe 🔐
        </h3>

        {pwSuccess && (
          <div style={{ background: 'rgba(5,150,105,0.07)', border: '1px solid rgba(5,150,105,0.2)', borderRadius: '8px', padding: '10px 14px', marginBottom: '16px', color: '#059669', fontSize: '14px' }}>
            ✅ {pwSuccess}
          </div>
        )}
        {pwError && (
          <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', padding: '10px 14px', marginBottom: '16px', color: '#DC2626', fontSize: '14px' }}>
            ⚠️ {pwError}
          </div>
        )}

        <form onSubmit={handleChangePassword}>
          {[
            { key: 'currentPassword', label: 'Mot de passe actuel', showKey: 'current' },
            { key: 'newPassword',     label: 'Nouveau mot de passe', showKey: 'new'     },
            { key: 'confirmPassword', label: 'Confirmer',            showKey: 'confirm' },
          ].map((field) => (
            <div key={field.key} style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>{field.label}</label>
              <div style={{ position: 'relative' }}>
                <MdLock style={iconStyle} />
                <input
                  type={showPasswords[field.showKey] ? 'text' : 'password'}
                  value={passwordForm[field.key]}
                  onChange={(e) => setPasswordForm({ ...passwordForm, [field.key]: e.target.value })}
                  placeholder="••••••••"
                  style={{ ...inputStyle(true), padding: '12px 42px 12px 42px' }}
                  onFocus={(e) => e.target.style.borderColor = '#059669'}
                  onBlur={(e) => e.target.style.borderColor = '#C8E6D4'}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(prev => ({ ...prev, [field.showKey]: !prev[field.showKey] }))}
                  style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#6B9E84', fontSize: '18px', display: 'flex' }}
                >
                  {showPasswords[field.showKey] ? <MdVisibilityOff /> : <MdVisibility />}
                </button>
              </div>
            </div>
          ))}

          <button
            type="submit"
            disabled={pwLoading}
            style={{
              width: '100%', padding: '12px',
              background: pwLoading ? '#A7D5BF' : 'linear-gradient(135deg, #059669, #10B981)',
              border: 'none', borderRadius: '10px',
              cursor: pwLoading ? 'not-allowed' : 'pointer',
              color: '#FFFFFF', fontSize: '14px', fontWeight: '700',
              marginTop: '8px',
              boxShadow: pwLoading ? 'none' : '0 4px 16px rgba(5,150,105,0.25)',
            }}
          >
            {pwLoading ? 'Changement...' : 'Changer le mot de passe'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}