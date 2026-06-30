import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuthStore from '../../store/authStore';
import { useTranslation } from 'react-i18next';

export default function Unauthorized() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const getHomeLink = () => {
    if (user?.role === 'ADMIN') return '/admin/dashboard';
    if (user?.role === 'AGENT') return '/agent/dashboard';
    if (user?.role === 'TECHNICIEN') return '/technicien/dashboard';
    return '/login';
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0A1F13, #132E1C)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
    }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ textAlign: 'center', maxWidth: '480px' }}
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          style={{
            fontSize: '120px', fontWeight: '900',
            lineHeight: '1', marginBottom: '16px',
            background: 'linear-gradient(135deg, #EF4444, #C9A84C)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          403
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <p style={{ fontSize: '32px', marginBottom: '12px' }}>🚫</p>
          <h1 style={{
            fontSize: '24px', fontWeight: '800',
            color: '#F8FAFC', marginBottom: '8px',
          }}>
            {t("errors.unauthorized.title")}
          </h1>
          <p style={{
            fontSize: '15px', color: '#64947a',
            marginBottom: '32px', lineHeight: '1.6',
          }}>
            {t("errors.unauthorized.subtitle")}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button
              onClick={() => navigate(-1)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                background: 'rgba(27,107,58,0.15)',
                border: '1px solid rgba(27,107,58,0.3)',
                color: '#94A3B8', padding: '14px 24px',
                borderRadius: '12px', fontSize: '15px', fontWeight: '600',
                cursor: 'pointer', transition: 'all 0.2s',
              }}
            >
              ← {t("errors.unauthorized.back")}
            </button>
            <Link
              to={getHomeLink()}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                background: 'linear-gradient(135deg, #1B6B3A, #2D8653)',
                color: '#F8FAFC', textDecoration: 'none',
                padding: '14px 24px', borderRadius: '12px',
                fontSize: '15px', fontWeight: '700',
                boxShadow: '0 8px 24px rgba(27,107,58,0.4)',
              }}
            >
              🏠 {t("errors.unauthorized.dashboard")}
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}