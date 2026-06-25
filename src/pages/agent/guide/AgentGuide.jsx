import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdAdd, MdAssignment, MdComputer, MdNotifications,
  MdPerson, MdSearch, MdCheckCircle, MdHelp,
  MdKeyboardArrowDown, MdArrowForward, MdStar,
  MdWarning, MdChat, MdAttachFile, MdFilterList,
} from 'react-icons/md';

// ── Data ─────────────────────────────────────────

const STEPS = [
  {
    number: '01', icon: MdAdd, color: '#10B981',
    title: 'Créer une réclamation',
    description: 'Cliquez sur "Nouvelle réclamation" dans la barre latérale ou depuis le tableau de bord.',
    substeps: [
      'Saisissez un titre clair et précis décrivant le problème',
      'Choisissez le type : Matériel, Logiciel, Réseau ou Accès',
      'Sélectionnez la priorité selon l\'urgence du problème',
      'Rédigez une description détaillée du problème rencontré',
      'Ajoutez des pièces jointes (captures d\'écran, documents) si nécessaire',
      'Cliquez sur "Soumettre" pour envoyer la réclamation',
    ],
    link: '/agent/reclamations/new', linkLabel: 'Créer maintenant',
  },
  {
    number: '02', icon: MdSearch, color: '#B45309',
    title: 'Suivre vos réclamations',
    description: 'Consultez l\'état de toutes vos réclamations et filtrez selon vos besoins.',
    substeps: [
      'Accédez à "Mes Réclamations" dans le menu latéral',
      'Utilisez la barre de recherche pour trouver une réclamation spécifique',
      'Filtrez par statut : En attente, En cours, Résolue, Fermée',
      'Filtrez par priorité pour voir les réclamations critiques en premier',
      'Activez "Trier par priorité" pour les urgences',
      'Cliquez sur 👁 pour voir les détails complets',
    ],
    link: '/agent/reclamations', linkLabel: 'Voir mes réclamations',
  },
  {
    number: '03', icon: MdChat, color: '#059669',
    title: 'Communiquer avec le technicien',
    description: 'Échangez des messages directement dans chaque réclamation pour suivre la résolution.',
    substeps: [
      'Ouvrez la réclamation en cliquant sur l\'icône 👁',
      'Cliquez sur l\'onglet "Commentaires"',
      'Rédigez votre message dans le champ de texte',
      'Appuyez sur Ctrl+Entrée ou le bouton d\'envoi pour envoyer',
      'Les nouveaux messages du technicien s\'affichent automatiquement',
      'Une notification apparaît si un message arrive pendant votre navigation',
    ],
    link: '/agent/reclamations', linkLabel: 'Voir mes réclamations',
  },
  {
    number: '04', icon: MdComputer, color: '#0D9488',
    title: 'Consulter vos équipements',
    description: 'Visualisez le matériel et les logiciels qui vous sont assignés par l\'administration.',
    substeps: [
      'Accédez à "Mes Équipements" dans le menu latéral',
      'Onglet "Matériels" : vos appareils (PC, imprimante, etc.)',
      'Onglet "Logiciels" : vos licences applicatives',
      'Onglet "Départements" : structure de votre organisation',
      'Onglet "Localisations" : emplacements disponibles',
      'Utilisez la barre de recherche pour filtrer rapidement',
    ],
    link: '/agent/assets', linkLabel: 'Voir mes équipements',
  },
  {
    number: '05', icon: MdNotifications, color: '#F59E0B',
    title: 'Gérer vos notifications',
    description: 'Restez informé de chaque changement sur vos réclamations en temps réel.',
    substeps: [
      'Le badge rouge sur la cloche indique les notifications non lues',
      'Cliquez sur la cloche ou "Notifications" dans le menu',
      'Cliquez sur une notification pour la marquer comme lue',
      'Utilisez "Tout lire" pour marquer toutes comme lues',
      'Les notifications couvrent : assignation, changement de statut, nouveaux commentaires',
      'Les notifications se rafraîchissent automatiquement toutes les 30 secondes',
    ],
    link: '/agent/notifications', linkLabel: 'Voir mes notifications',
  },
];

const FEATURES = [
  {
    icon: '🎯', title: 'Priorités', color: '#EF4444',
    items: [
      { label: '🔴 Critique', desc: 'Problème bloquant — panne totale' },
      { label: '🟠 Haute',    desc: 'Impact fort — résolution urgente' },
      { label: '🟡 Moyenne',  desc: 'Gêne partielle — à traiter' },
      { label: '🟢 Faible',   desc: 'Mineur — peut attendre' },
    ],
  },
  {
    icon: '📊', title: 'Statuts', color: '#059669',
    items: [
      { label: '⏳ En attente', desc: 'Soumise, en attente d\'assignation' },
      { label: '⚙️ En cours',   desc: 'Technicien en train de traiter' },
      { label: '✅ Résolue',    desc: 'Problème résolu par le technicien' },
      { label: '🔒 Fermée',    desc: 'Réclamation clôturée définitivement' },
    ],
  },
  {
    icon: '📁', title: 'Types', color: '#B45309',
    items: [
      { label: '🖥️ Matériel', desc: 'PC, imprimante, écran, clavier…' },
      { label: '💾 Logiciel', desc: 'Application, licence, mise à jour…' },
      { label: '🌐 Réseau',   desc: 'Connexion, Wi-Fi, accès réseau…' },
      { label: '📌 Accès',    desc: 'Droits, mots de passe, portails…' },
    ],
  },
];

const FAQS = [
  { q: 'Comment annuler une réclamation que j\'ai soumise ?', a: 'Vous pouvez annuler une réclamation uniquement si elle est encore "En attente". Allez dans "Mes Réclamations", trouvez la réclamation concernée et cliquez sur l\'icône ❌ rouge. Une confirmation vous sera demandée avant l\'annulation définitive.' },
  { q: 'Pourquoi mon bouton "Modifier" a disparu ?', a: 'La modification n\'est possible que pour les réclamations avec le statut "En attente". Une fois qu\'un technicien prend en charge votre réclamation (statut "En cours"), elle ne peut plus être modifiée pour préserver l\'intégrité du suivi.' },
  { q: 'Que signifie l\'alerte "⚠️ SLA Dépassé" ?', a: 'Le SLA (Service Level Agreement) est le délai maximum dans lequel votre réclamation devrait être traitée. Si ce délai est dépassé, une alerte apparaît pour signaler le retard à l\'administration. Contactez votre responsable si cette situation persiste.' },
  { q: 'Comment joindre une capture d\'écran à ma réclamation ?', a: 'Lors de la création, cliquez sur "Cliquer pour joindre des fichiers" et sélectionnez vos fichiers (images, PDF, Word). Vous pouvez aussi ajouter des pièces jointes après coup en ouvrant la réclamation → onglet "Fichiers" → bouton "Ajouter".' },
  { q: 'Le technicien ne répond pas, que faire ?', a: 'Si votre réclamation est "En cours" sans réponse depuis plus de 24h, vous pouvez laisser un commentaire pour relancer le technicien. Si le SLA est dépassé, contactez directement votre responsable ou l\'administration pour escalader le problème.' },
  { q: 'Puis-je voir les réclamations de mes collègues ?', a: 'Non. Pour des raisons de confidentialité et de sécurité, chaque agent ne voit que ses propres réclamations. Les administrateurs ont accès à toutes les réclamations pour la gestion globale.' },
  { q: 'Comment changer mon mot de passe ?', a: 'Cliquez sur votre nom en haut à droite → "Mon Profil" → section "Changer le mot de passe". Entrez votre mot de passe actuel, puis le nouveau deux fois pour confirmation.' },
  { q: 'Je n\'arrive pas à me connecter, que faire ?', a: 'Utilisez le lien "Mot de passe oublié" sur la page de connexion. Un email de réinitialisation vous sera envoyé. Si le problème persiste, contactez l\'administrateur système de votre organisation.' },
];

// ── Sub-components ────────────────────────────────

function StepCard({ step, index, isActive, onToggle }) {
  const Icon = step.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      style={{
        background: isActive ? '#FFFFFF' : 'linear-gradient(145deg, #F0F7F4, #E8F5EE)',
        border: isActive ? `1.5px solid ${step.color}50` : '1px solid #C8E6D4',
        borderRadius: '16px', overflow: 'hidden',
        transition: 'all 0.3s',
        boxShadow: isActive ? `0 8px 32px ${step.color}12` : '0 1px 4px rgba(5,100,60,0.05)',
      }}
    >
      {/* Header */}
      <button
        onClick={onToggle}
        style={{
          width: '100%', padding: '20px 24px',
          display: 'flex', alignItems: 'center', gap: '16px',
          background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
        }}
      >
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div style={{
            width: '52px', height: '52px', borderRadius: '14px',
            background: `${step.color}12`, border: `1px solid ${step.color}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon style={{ fontSize: '24px', color: step.color }} />
          </div>
          <div style={{
            position: 'absolute', top: '-6px', left: '-6px',
            width: '22px', height: '22px', borderRadius: '50%',
            background: step.color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '9px', fontWeight: '800', color: '#FFFFFF',
          }}>
            {step.number}
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '15px', fontWeight: '700', color: '#1A3D2B', marginBottom: '3px' }}>
            {step.title}
          </p>
          <p style={{ fontSize: '13px', color: '#6B9E84', lineHeight: '1.4' }}>
            {step.description}
          </p>
        </div>

        <MdKeyboardArrowDown style={{
          fontSize: '22px', color: '#6B9E84', flexShrink: 0,
          transform: isActive ? 'rotate(180deg)' : 'rotate(0)',
          transition: 'transform 0.3s',
        }} />
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ padding: '0 24px 24px', borderTop: `1px solid ${step.color}20` }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: '16px 0 20px' }}>
                {step.substeps.map((sub, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}
                  >
                    <div style={{
                      width: '22px', height: '22px', borderRadius: '50%',
                      background: `${step.color}15`, border: `1px solid ${step.color}35`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '10px', fontWeight: '800', color: step.color,
                      flexShrink: 0, marginTop: '1px',
                    }}>
                      {i + 1}
                    </div>
                    <p style={{ fontSize: '14px', color: '#4A7A60', lineHeight: '1.5' }}>
                      {sub}
                    </p>
                  </motion.div>
                ))}
              </div>

              <Link
                to={step.link}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  background: `${step.color}10`, border: `1px solid ${step.color}35`,
                  borderRadius: '10px', padding: '10px 16px',
                  color: step.color, textDecoration: 'none',
                  fontSize: '13px', fontWeight: '700', transition: 'all 0.2s',
                }}
              >
                {step.linkLabel}
                <MdArrowForward style={{ fontSize: '16px' }} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FaqItem({ faq, index, isOpen, onToggle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      style={{
        background: isOpen ? '#FFFFFF' : 'linear-gradient(145deg, #F0F7F4, #E8F5EE)',
        border: isOpen ? '1.5px solid #A7D5BF' : '1px solid #C8E6D4',
        borderRadius: '12px', overflow: 'hidden', transition: 'all 0.3s',
        boxShadow: isOpen ? '0 4px 16px rgba(5,100,60,0.08)' : 'none',
      }}
    >
      <button
        onClick={onToggle}
        style={{
          width: '100%', padding: '16px 20px',
          display: 'flex', alignItems: 'center', gap: '12px',
          background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
        }}
      >
        <MdHelp style={{
          fontSize: '18px', flexShrink: 0,
          color: isOpen ? '#059669' : '#6B9E84',
          transition: 'color 0.2s',
        }} />
        <p style={{
          flex: 1, fontSize: '14px', fontWeight: '600',
          color: isOpen ? '#1A3D2B' : '#4A7A60', lineHeight: '1.4',
        }}>
          {faq.q}
        </p>
        <MdKeyboardArrowDown style={{
          fontSize: '20px', color: '#6B9E84', flexShrink: 0,
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0)',
          transition: 'transform 0.3s',
        }} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{
              padding: '14px 20px 18px 50px',
              borderTop: '1px solid #D1E8DF',
            }}>
              <p style={{ fontSize: '14px', color: '#4A7A60', lineHeight: '1.7' }}>
                {faq.a}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────
export default function AgentGuide() {
  const [activeStep, setActiveStep]       = useState(0);
  const [openFaq, setOpenFaq]             = useState(null);
  const [activeSection, setActiveSection] = useState('steps');

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>

      {/* ── Hero ── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'linear-gradient(135deg, #E8F5EE 0%, #F0F7F4 50%, #D4EDE2 100%)',
          border: '1px solid #C8E6D4',
          borderRadius: '20px', padding: '36px 32px',
          marginBottom: '24px', position: 'relative', overflow: 'hidden',
          boxShadow: '0 4px 24px rgba(5,100,60,0.08)',
        }}
      >
        {/* Background glow */}
        <div style={{
          position: 'absolute', top: '-40px', right: '-40px',
          width: '200px', height: '200px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(5,150,105,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px',
            background: 'linear-gradient(135deg, #059669, #10B981)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '26px',
            boxShadow: '0 8px 24px rgba(5,150,105,0.2)',
          }}>
            📖
          </div>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#1A3D2B', marginBottom: '4px' }}>
              Guide d'utilisation
            </h1>
            <p style={{ fontSize: '13px', color: '#6B9E84' }}>
              Système de gestion des réclamations — Espace Agent
            </p>
          </div>
        </div>

        <p style={{ fontSize: '14px', color: '#4A7A60', lineHeight: '1.7', maxWidth: '560px' }}>
          Bienvenue sur la plateforme de gestion des réclamations. Ce guide vous accompagne
          pas à pas pour soumettre, suivre et gérer efficacement vos demandes d'assistance technique.
        </p>

        {/* Quick stats */}
        <div style={{ display: 'flex', gap: '20px', marginTop: '20px', flexWrap: 'wrap' }}>
          {[
            { icon: '📋', label: '5 étapes',   desc: 'Pour maîtriser le système', color: '#059669' },
            { icon: '⚡', label: 'Temps réel', desc: 'Notifications automatiques', color: '#B45309' },
            { icon: '🔒', label: 'Sécurisé',   desc: 'Vos données privées',        color: '#0D9488' },
          ].map((stat) => (
            <div key={stat.label} style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: '#FFFFFF', border: '1px solid #C8E6D4',
              borderRadius: '10px', padding: '8px 14px',
              boxShadow: '0 1px 4px rgba(5,100,60,0.06)',
            }}>
              <span style={{ fontSize: '18px' }}>{stat.icon}</span>
              <div>
                <p style={{ fontSize: '12px', fontWeight: '700', color: stat.color }}>{stat.label}</p>
                <p style={{ fontSize: '11px', color: '#6B9E84' }}>{stat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Section nav ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}
      >
        {[
          { key: 'steps',    label: '📋 Étapes'    },
          { key: 'features', label: '📚 Référence' },
          { key: 'faq',      label: '❓ FAQ'        },
        ].map((s) => (
          <button
            key={s.key}
            onClick={() => setActiveSection(s.key)}
            style={{
              padding: '10px 20px', borderRadius: '10px', cursor: 'pointer',
              border: activeSection === s.key ? '1.5px solid #059669' : '1.5px solid #C8E6D4',
              background: activeSection === s.key ? 'rgba(5,150,105,0.08)' : '#F8FAF9',
              color: activeSection === s.key ? '#059669' : '#6B9E84',
              fontSize: '13px', fontWeight: '600', transition: 'all 0.2s',
            }}
          >
            {s.label}
          </button>
        ))}
      </motion.div>

      {/* ══ STEPS ════════════════════════════════ */}
      <AnimatePresence mode="wait">
        {activeSection === 'steps' && (
          <motion.div
            key="steps"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            <p style={{ fontSize: '13px', color: '#6B9E84', marginBottom: '4px' }}>
              Cliquez sur chaque étape pour voir les détails
            </p>
            {STEPS.map((step, i) => (
              <StepCard
                key={i} step={step} index={i}
                isActive={activeStep === i}
                onToggle={() => setActiveStep(activeStep === i ? null : i)}
              />
            ))}
          </motion.div>
        )}

        {/* ══ FEATURES ═════════════════════════════ */}
        {activeSection === 'features' && (
          <motion.div
            key="features"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
          >
            {FEATURES.map((feat, fi) => (
              <motion.div
                key={fi}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: fi * 0.1 }}
                style={{
                  background: 'linear-gradient(145deg, #F0F7F4, #E8F5EE)',
                  border: '1px solid #C8E6D4',
                  borderRadius: '16px', padding: '24px',
                  boxShadow: '0 2px 8px rgba(5,100,60,0.05)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '22px' }}>{feat.icon}</span>
                  <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1A3D2B' }}>
                    {feat.title}
                  </h3>
                </div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '10px',
                }}>
                  {feat.items.map((item, ii) => (
                    <div key={ii} style={{
                      background: '#FFFFFF', border: '1px solid #D1E8DF',
                      borderRadius: '10px', padding: '12px 14px',
                      boxShadow: '0 1px 4px rgba(5,100,60,0.04)',
                    }}>
                      <p style={{ fontSize: '13px', fontWeight: '700', color: '#1A3D2B', marginBottom: '4px' }}>
                        {item.label}
                      </p>
                      <p style={{ fontSize: '12px', color: '#6B9E84', lineHeight: '1.4' }}>
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}

            {/* Keyboard shortcuts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{
                background: 'linear-gradient(145deg, #F0F7F4, #E8F5EE)',
                border: '1px solid rgba(180,83,9,0.2)',
                borderRadius: '16px', padding: '24px',
                boxShadow: '0 2px 8px rgba(5,100,60,0.05)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <span style={{ fontSize: '22px' }}>⌨️</span>
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1A3D2B' }}>
                  Raccourcis utiles
                </h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { key: 'Ctrl + Entrée', action: 'Envoyer un commentaire rapidement' },
                  { key: 'Ctrl + R',      action: 'Actualiser la page' },
                  { key: 'Echap',         action: 'Fermer les modales et menus' },
                ].map((sc) => (
                  <div key={sc.key} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px',
                  }}>
                    <kbd style={{
                      background: 'rgba(180,83,9,0.07)', border: '1px solid rgba(180,83,9,0.25)',
                      borderRadius: '6px', padding: '4px 10px',
                      fontSize: '12px', fontWeight: '700', color: '#B45309',
                      fontFamily: 'monospace', whiteSpace: 'nowrap',
                    }}>
                      {sc.key}
                    </kbd>
                    <p style={{ fontSize: '13px', color: '#4A7A60', flex: 1, textAlign: 'right' }}>
                      {sc.action}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* ══ FAQ ══════════════════════════════════ */}
        {activeSection === 'faq' && (
          <motion.div
            key="faq"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
          >
            <p style={{ fontSize: '13px', color: '#6B9E84', marginBottom: '4px' }}>
              {FAQS.length} questions fréquemment posées
            </p>
            {FAQS.map((faq, i) => (
              <FaqItem
                key={i} faq={faq} index={i}
                isOpen={openFaq === i}
                onToggle={() => setOpenFaq(openFaq === i ? null : i)}
              />
            ))}

            {/* Contact admin */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              style={{
                background: 'rgba(180,83,9,0.04)',
                border: '1px dashed rgba(180,83,9,0.3)',
                borderRadius: '14px', padding: '20px 24px',
                display: 'flex', alignItems: 'center', gap: '16px',
                marginTop: '8px',
              }}
            >
              <span style={{ fontSize: '28px' }}>💡</span>
              <div>
                <p style={{ fontSize: '14px', fontWeight: '700', color: '#1A3D2B', marginBottom: '4px' }}>
                  Vous n'avez pas trouvé votre réponse ?
                </p>
                <p style={{ fontSize: '13px', color: '#6B9E84', lineHeight: '1.5' }}>
                  Contactez votre administrateur système ou laissez un commentaire
                  dans votre réclamation pour obtenir de l'aide directement du technicien.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}