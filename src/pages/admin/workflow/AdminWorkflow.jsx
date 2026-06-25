import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdHistory, MdAssignment, MdPerson,
  MdSearch, MdRefresh, MdClose,
  MdTimeline, MdSwapVert, MdBook
} from 'react-icons/md';
import { adminAPI } from '../../../services/api';

const BASE_URL = 'http://localhost:8081';

const toArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data?.content && Array.isArray(data.content)) return data.content;
  if (data?.data && Array.isArray(data.data)) return data.data;
  if (data?.items && Array.isArray(data.items)) return data.items;
  return [];
};

// ── Design Tokens ────────────────────────────
const C = {
  bg:          '#F0F7F2',
  surface:     '#FFFFFF',
  surfaceAlt:  '#F7FBF8',
  border:      'rgba(34,139,80,0.15)',
  borderMed:   'rgba(34,139,80,0.25)',
  primary:     '#1A8A4A',
  primarySoft: 'rgba(26,138,74,0.08)',
  primaryMid:  'rgba(26,138,74,0.15)',
  mint:        '#2ECC7A',
  mintSoft:    'rgba(46,204,122,0.1)',
  accent:      '#D4A017',
  accentSoft:  'rgba(212,160,23,0.1)',
  textMain:    '#1A2E22',
  textSub:     '#3D5C47',
  textMuted:   '#5A7A64',
  textLight:   '#8AADA0',
  danger:      '#E53E3E',
  dangerSoft:  'rgba(229,62,62,0.08)',
  shadow:      '0 2px 12px rgba(26,138,74,0.08)',
  shadowMd:    '0 8px 32px rgba(26,138,74,0.12)',
  shadowLg:    '0 24px 64px rgba(26,138,74,0.15)',
};

// ── UserAvatar — يدعم صورة البروفايل ─────────────────
function UserAvatar({ name, profilePictureUrl, size = 26, gradient }) {
  const [imgError, setImgError] = useState(false);
  const defaultGradient = gradient || `linear-gradient(135deg, ${C.primary}, ${C.mint})`;

  if (profilePictureUrl && !imgError) {
    const fullUrl = profilePictureUrl.startsWith('http')
      ? profilePictureUrl
      : `${BASE_URL}${profilePictureUrl}`;
    return (
      <img
        src={fullUrl}
        alt={name}
        onError={() => setImgError(true)}
        style={{
          width: `${size}px`, height: `${size}px`,
          borderRadius: '50%', objectFit: 'cover',
          flexShrink: 0,
          border: `1.5px solid ${C.border}`,
          boxShadow: `0 2px 6px ${C.primaryMid}`,
        }}
      />
    );
  }

  return (
    <div style={{
      width: `${size}px`, height: `${size}px`, borderRadius: '50%',
      background: defaultGradient,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: `${size * 0.43}px`, fontWeight: '700', color: '#fff',
      boxShadow: `0 2px 6px ${C.primaryMid}`,
      flexShrink: 0,
    }}>
      {name?.charAt(0).toUpperCase()}
    </div>
  );
}

// ── Tab Button ───────────────────────────────
function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '10px 18px', borderRadius: '10px',
        border: active ? `1.5px solid ${C.primary}` : `1.5px solid ${C.border}`,
        background: active ? C.primaryMid : C.surface,
        color: active ? C.primary : C.textMuted,
        cursor: 'pointer', fontSize: '13px', fontWeight: '600',
        transition: 'all 0.2s',
        boxShadow: active ? `0 2px 8px ${C.primaryMid}` : C.shadow,
      }}
    >
      <Icon style={{ fontSize: '18px' }} />
      {label}
    </button>
  );
}

// ── Status Badge ─────────────────────────────
const STATUS_CONFIG = {
  EN_ATTENTE: { label: 'En attente', color: '#D97706' },
  EN_COURS:   { label: 'En cours',   color: '#1A8A4A' },
  RESOLUE:    { label: 'Résolue',    color: '#16A34A' },
  FERMEE:     { label: 'Fermée',     color: '#5A7A64' },
};

function StatusBadge({ status }) {
  const c = STATUS_CONFIG[status] || { label: status, color: C.textMuted };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      padding: '3px 10px', borderRadius: '20px',
      background: `${c.color}12`, color: c.color,
      fontSize: '12px', fontWeight: '600',
      border: `1px solid ${c.color}30`,
      width: 'fit-content',
    }}>
      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: c.color }} />
      {c.label}
    </span>
  );
}

// ── Spinner ──────────────────────────────────
function Spinner() {
  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      padding: '60px', color: C.textMuted, gap: '12px',
    }}>
      <div style={{
        width: '24px', height: '24px',
        border: `2px solid ${C.border}`,
        borderTopColor: C.primary, borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      Chargement...
    </div>
  );
}

// ── Empty State ──────────────────────────────
function Empty({ msg }) {
  return (
    <div style={{ padding: '60px', textAlign: 'center', color: C.textLight, fontSize: '14px' }}>
      {msg}
    </div>
  );
}

// ── Modal Shell ──────────────────────────────
function ModalShell({ title, onClose, children }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(26,46,34,0.35)',
        backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        style={{
          background: C.surface,
          border: `1px solid ${C.borderMed}`,
          borderRadius: '20px', padding: '32px',
          width: '100%', maxWidth: '520px',
          maxHeight: '80vh', overflowY: 'auto',
          boxShadow: C.shadowLg,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: C.textMain }}>{title}</h2>
          <button onClick={onClose} style={{
            background: C.dangerSoft,
            border: `1px solid rgba(229,62,62,0.2)`,
            borderRadius: '8px', padding: '8px',
            cursor: 'pointer', color: C.danger, display: 'flex',
          }}>
            <MdClose style={{ fontSize: '18px' }} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

// ── Historique Modal ─────────────────────────
function HistoriqueModal({ reclamationId, onClose }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getHistoriqueStatut(reclamationId)
      .then(res => setData(toArray(res.data)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [reclamationId]);

  return (
    <ModalShell title="📊 Historique des Statuts" onClose={onClose}>
      {loading ? <Spinner /> : data.length === 0 ? <Empty msg="Aucun historique" /> : (
        <div style={{ position: 'relative' }}>
          <div style={{
            position: 'absolute', left: '16px', top: 0, bottom: 0,
            width: '2px',
            background: `linear-gradient(to bottom, ${C.mint}, ${C.primary})`,
            opacity: 0.3,
          }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {data.map((h, i) => (
              <motion.div
                key={h.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                style={{ display: 'flex', gap: '16px', paddingLeft: '40px', position: 'relative' }}
              >
                <div style={{
                  position: 'absolute', left: '8px', top: '12px',
                  width: '18px', height: '18px', borderRadius: '50%',
                  background: C.surface,
                  border: `2px solid ${C.accent}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 0 0 3px ${C.accentSoft}`,
                }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: C.accent }} />
                </div>
                <div style={{
                  flex: 1, background: C.surfaceAlt,
                  border: `1px solid ${C.border}`,
                  borderRadius: '12px', padding: '14px 16px',
                  boxShadow: C.shadow,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <StatusBadge status={h.ancienStatut} />
                    <span style={{ color: C.accent, fontSize: '16px', fontWeight: '700' }}>→</span>
                    <StatusBadge status={h.nouveauStatut} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {/* ✅ صورة البروفايل في الـ modal */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <UserAvatar
                        name={h.modifieParUsername}
                        profilePictureUrl={h.modifieParProfilePictureUrl}
                        size={22}
                      />
                      <span style={{ fontSize: '12px', color: C.textMuted }}>
                        Par: <strong style={{ color: C.textSub }}>{h.modifieParUsername}</strong>
                      </span>
                    </div>
                    <span style={{ fontSize: '11px', color: C.textLight }}>
                      {h.createdAt ? new Date(h.createdAt).toLocaleString('fr-FR') : '—'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </ModalShell>
  );
}

// ── Journal Modal ────────────────────────────
function JournalModal({ reclamationId, onClose }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getJournal(reclamationId)
      .then(res => setData(toArray(res.data)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [reclamationId]);

  const ACTION_COLORS = {
    TICKET_CREATED:        '#16A34A',
    AFFECTATION:           '#D4A017',
    STATUS_CHANGE:         '#1A8A4A',
    COMMENT_ADDED:         '#2ECC7A',
    TICKET_UPDATED:        '#D97706',
    TICKET_CANCELLED:      '#E53E3E',
    INTERVENTION:          '#5A7A64',
    INTERVENTION_TERMINEE: '#16A34A',
  };

  return (
    <ModalShell title="📓 Journal d'Activité" onClose={onClose}>
      {loading ? <Spinner /> : data.length === 0 ? <Empty msg="Aucune activité" /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {data.map((j, i) => {
            const color = ACTION_COLORS[j.action] || C.textMuted;
            return (
              <motion.div
                key={j.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                style={{
                  background: `${color}08`,
                  border: `1px solid ${color}25`,
                  borderRadius: '12px', padding: '14px 16px',
                  borderLeft: `3px solid ${color}`,
                  boxShadow: C.shadow,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{
                    fontSize: '11px', fontWeight: '800', color,
                    background: `${color}15`,
                    padding: '2px 8px', borderRadius: '6px',
                    letterSpacing: '0.5px',
                  }}>
                    {j.action}
                  </span>
                  <span style={{ fontSize: '11px', color: C.textLight }}>
                    {j.createdAt ? new Date(j.createdAt).toLocaleString('fr-FR') : '—'}
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: C.textSub }}>{j.details}</p>
                {/* ✅ صورة البروفايل في journal modal */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                  <UserAvatar
                    name={j.username}
                    profilePictureUrl={j.profilePictureUrl}
                    size={20}
                  />
                  <p style={{ fontSize: '11px', color: C.textMuted, margin: 0 }}>
                    Par: <strong style={{ color: C.accent }}>{j.username}</strong>
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </ModalShell>
  );
}

// ── Main Component ───────────────────────────
export default function AdminWorkflow() {
  const [activeTab, setActiveTab] = useState('journal');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [reclamations, setReclamations] = useState([]);
  const [journal, setJournal] = useState([]);
  const [historiqueRec, setHistoriqueRec] = useState(null);
  const [journalRec, setJournalRec] = useState(null);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [recRes, journalRes] = await Promise.all([
        adminAPI.getAllReclamations(),
        adminAPI.getAllJournal(),
      ]);
      setReclamations(toArray(recRes.data));
      setJournal(toArray(journalRes.data));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const ACTION_COLORS = {
    TICKET_CREATED:        '#16A34A',
    AFFECTATION:           '#D4A017',
    STATUS_CHANGE:         '#1A8A4A',
    COMMENT_ADDED:         '#2ECC7A',
    TICKET_UPDATED:        '#D97706',
    TICKET_CANCELLED:      '#E53E3E',
    INTERVENTION:          '#5A7A64',
    INTERVENTION_TERMINEE: '#16A34A',
  };

  const filteredJournal = journal.filter(j =>
    !search ||
    j.action?.toLowerCase().includes(search.toLowerCase()) ||
    j.username?.toLowerCase().includes(search.toLowerCase()) ||
    j.details?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredRec = reclamations.filter(r =>
    !search ||
    r.titre?.toLowerCase().includes(search.toLowerCase()) ||
    r.agentUsername?.toLowerCase().includes(search.toLowerCase()) ||
    r.technicienUsername?.toLowerCase().includes(search.toLowerCase())
  );

  const rowHover = {
    onMouseEnter: (e) => e.currentTarget.style.background = C.primarySoft,
    onMouseLeave: (e) => e.currentTarget.style.background = 'transparent',
  };

  const IconBtn = ({ onClick, title, icon: Icon, color, bg, border }) => (
    <button
      onClick={onClick}
      title={title}
      style={{
        background: bg, border, borderRadius: '8px', padding: '7px',
        cursor: 'pointer', color, display: 'flex', transition: 'all 0.2s',
        boxShadow: C.shadow,
      }}
    >
      <Icon style={{ fontSize: '15px' }} />
    </button>
  );

  const colHeaders = (labels, cols) => (
    <div style={{
      display: 'grid', gridTemplateColumns: cols,
      padding: '13px 20px',
      background: C.primaryMid,
      borderBottom: `1px solid ${C.border}`,
    }}>
      {labels.map(h => (
        <span key={h} style={{
          fontSize: '11px', fontWeight: '700',
          color: C.primary, textTransform: 'uppercase', letterSpacing: '0.8px',
        }}>
          {h}
        </span>
      ))}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
      >
        <div>
          <p style={{ fontSize: '14px', color: C.textMuted }}>
            Journal d'activité, historique et affectations
          </p>
        </div>
        <button
          onClick={fetchAll}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: C.surface, border: `1px solid ${C.borderMed}`,
            borderRadius: '10px', padding: '10px 14px',
            color: C.primary, cursor: 'pointer',
            fontSize: '13px', fontWeight: '600', transition: 'all 0.2s',
            boxShadow: C.shadow,
          }}
        >
          <MdRefresh style={{ fontSize: '18px' }} />
          Actualiser
        </button>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}
      >
        <TabButton active={activeTab === 'journal'}      onClick={() => setActiveTab('journal')}      icon={MdBook}       label="Journal Global" />
        <TabButton active={activeTab === 'historique'}   onClick={() => setActiveTab('historique')}   icon={MdSwapVert}   label="Historique Statuts" />
        <TabButton active={activeTab === 'affectations'} onClick={() => setActiveTab('affectations')} icon={MdAssignment} label="Affectations" />
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} style={{ position: 'relative' }}>
        <MdSearch style={{
          position: 'absolute', left: '14px', top: '50%',
          transform: 'translateY(-50%)', color: C.textLight, fontSize: '20px',
        }} />
        <input
          type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher..."
          style={{
            width: '100%', background: C.surface,
            border: `1.5px solid ${C.border}`, borderRadius: '12px',
            padding: '12px 14px 12px 44px',
            color: C.textMain, fontSize: '14px', outline: 'none',
            boxShadow: C.shadow, boxSizing: 'border-box',
          }}
          onFocus={(e) => e.target.style.borderColor = C.primary}
          onBlur={(e) => e.target.style.borderColor = C.border}
        />
      </motion.div>

      {/* Content Card */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{
          background: C.surface, border: `1px solid ${C.border}`,
          borderRadius: '16px', overflow: 'hidden', boxShadow: C.shadowMd,
        }}
      >

        {/* ── Journal Tab ──────────────────── */}
        {activeTab === 'journal' && (
          <div>
            {colHeaders(['Action', 'Détails', 'Utilisateur', 'Date'], '1.5fr 2fr 1fr 1fr')}

            {loading ? <Spinner /> : filteredJournal.length === 0 ? (
              <Empty msg="Aucune activité" />
            ) : (
              filteredJournal.map((j, index) => {
                const color = ACTION_COLORS[j.action] || C.textMuted;
                return (
                  <motion.div
                    key={j.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    {...rowHover}
                    style={{
                      display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1fr',
                      padding: '14px 20px',
                      borderBottom: index < filteredJournal.length - 1 ? `1px solid ${C.border}` : 'none',
                      alignItems: 'center',
                      borderLeft: `3px solid ${color}`,
                      transition: 'background 0.2s',
                    }}
                  >
                    <span style={{
                      fontSize: '11px', fontWeight: '800', color,
                      background: `${color}12`,
                      padding: '3px 8px', borderRadius: '6px',
                      display: 'inline-block', width: 'fit-content',
                    }}>
                      {j.action}
                    </span>
                    <span style={{
                      fontSize: '13px', color: C.textSub,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {j.details}
                    </span>
                    {/* ✅ صورة البروفايل في Journal */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <UserAvatar
                        name={j.username}
                        profilePictureUrl={j.profilePictureUrl}
                        size={26}
                      />
                      <span style={{ fontSize: '12px', color: C.textSub }}>{j.username}</span>
                    </div>
                    <span style={{ fontSize: '12px', color: C.textMuted }}>
                      {j.createdAt ? new Date(j.createdAt).toLocaleDateString('fr-FR') : '—'}
                    </span>
                  </motion.div>
                );
              })
            )}
          </div>
        )}

        {/* ── Historique Tab ───────────────── */}
        {activeTab === 'historique' && (
          <div>
            {colHeaders(['Réclamation', 'Statut', 'Priorité', 'Agent', 'Actions'], '2fr 1fr 1fr 1fr 1fr')}

            {loading ? <Spinner /> : filteredRec.length === 0 ? (
              <Empty msg="Aucune réclamation" />
            ) : (
              filteredRec.map((rec, index) => (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.02 }}
                  {...rowHover}
                  style={{
                    display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
                    padding: '14px 20px',
                    borderBottom: index < filteredRec.length - 1 ? `1px solid ${C.border}` : 'none',
                    alignItems: 'center', transition: 'background 0.2s',
                  }}
                >
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '600', color: C.textMain, marginBottom: '2px' }}>
                      {rec.titre}
                    </p>
                    <p style={{ fontSize: '11px', color: C.textLight }}>#{rec.id}</p>
                  </div>
                  <StatusBadge status={rec.status} />
                  <span style={{
                    fontSize: '12px', fontWeight: '600',
                    color: rec.priorite === 'CRITIQUE' ? '#E53E3E'
                      : rec.priorite === 'HAUTE'    ? '#D97706'
                      : rec.priorite === 'MOYENNE'  ? '#D4A017'
                      : C.textMuted,
                  }}>
                    {rec.priorite}
                  </span>
                  {/* ✅ صورة Agent في Historique */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <UserAvatar
                      name={rec.agentUsername}
                      profilePictureUrl={rec.agentProfilePictureUrl}
                      size={26}
                    />
                    <span style={{ fontSize: '13px', color: C.textSub }}>{rec.agentUsername}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <IconBtn
                      onClick={() => setHistoriqueRec(rec.id)}
                      title="Historique statuts"
                      icon={MdSwapVert}
                      color={C.primary}
                      bg={C.primarySoft}
                      border={`1px solid ${C.border}`}
                    />
                    <IconBtn
                      onClick={() => setJournalRec(rec.id)}
                      title="Journal activité"
                      icon={MdBook}
                      color={C.accent}
                      bg={C.accentSoft}
                      border={`1px solid rgba(212,160,23,0.2)`}
                    />
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}

        {/* ── Affectations Tab ─────────────── */}
        {activeTab === 'affectations' && (
          <div>
            {colHeaders(['Réclamation', 'Statut', 'Technicien', 'Agent', 'Actions'], '2fr 1fr 1fr 1fr 1fr')}

            {loading ? <Spinner /> : (
              filteredRec.filter(r => r.technicienUsername).map((rec, index) => (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.02 }}
                  {...rowHover}
                  style={{
                    display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
                    padding: '14px 20px',
                    borderBottom: `1px solid ${C.border}`,
                    alignItems: 'center', transition: 'background 0.2s',
                  }}
                >
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '600', color: C.textMain }}>{rec.titre}</p>
                    <p style={{ fontSize: '11px', color: C.textLight }}>#{rec.id}</p>
                  </div>
                  <StatusBadge status={rec.status} />
                  {/* ✅ صورة Technicien في Affectations */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <UserAvatar
                      name={rec.technicienUsername}
                      profilePictureUrl={rec.technicienProfilePictureUrl}
                      size={26}
                      gradient={`linear-gradient(135deg, ${C.mint}, ${C.primary})`}
                    />
                    <span style={{ fontSize: '13px', color: C.textSub }}>{rec.technicienUsername}</span>
                  </div>
                  {/* ✅ صورة Agent في Affectations */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <UserAvatar
                      name={rec.agentUsername}
                      profilePictureUrl={rec.agentProfilePictureUrl}
                      size={26}
                    />
                    <span style={{ fontSize: '13px', color: C.textSub }}>{rec.agentUsername}</span>
                  </div>
                  <IconBtn
                    onClick={() => setHistoriqueRec(rec.id)}
                    icon={MdTimeline}
                    color={C.primary}
                    bg={C.primarySoft}
                    border={`1px solid ${C.border}`}
                  />
                </motion.div>
              ))
            )}
          </div>
        )}
      </motion.div>

      {/* Modals */}
      <AnimatePresence>
        {historiqueRec && (
          <HistoriqueModal reclamationId={historiqueRec} onClose={() => setHistoriqueRec(null)} />
        )}
        {journalRec && (
          <JournalModal reclamationId={journalRec} onClose={() => setJournalRec(null)} />
        )}
      </AnimatePresence>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}