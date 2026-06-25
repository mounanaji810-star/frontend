import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MdAdd, MdEdit, MdDelete, MdTimer, MdWarning } from "react-icons/md";
import { adminAPI } from "../../../services/api";
import SLAModal from "./SLAModal";

const PRIORITY_COLORS = {
FAIBLE: "#6b9e85",NORMAL:  "#033014", MOYENNE: "#d97706",
HAUTE: "#f59e0b", CRITIQUE: "#ef4444",
};

export default function AdminSLA() {
const [slaList, setSlaList] = useState([]);
const [loading, setLoading] = useState(true);
const [showModal, setShowModal] = useState(false);
const [editSLA, setEditSLA] = useState(null);

useEffect(() => { fetchSLA(); }, []);

const fetchSLA = async () => {
setLoading(true);
try {
const res = await adminAPI.getAllSLA();
setSlaList(res.data);
} catch (err) {
console.error(err);
} finally {
setLoading(false);
}
};

const handleDelete = async (id) => {
if (!window.confirm("Supprimer ce SLA?")) return;
try {
await adminAPI.deleteSLA(id);
await fetchSLA();
} catch (err) {
console.error(err);
}
};

return (
<div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

 
  {/* Header */}
  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
    <p style={{ fontSize: '14px', color: '#6b9e85' }}>
      Gérer les délais de résolution par priorité
    </p>
  </motion.div>

  {/* Section */}
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.1 }}
    style={{
      background: 'linear-gradient(145deg, #ffffff, #f4faf7)',
      border: '1px solid rgba(217,119,6,0.18)',
      borderRadius: '16px', overflow: 'hidden',
      boxShadow: '0 4px 24px rgba(14,159,110,0.07)',
    }}
  >
    {/* Section Header */}
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '20px 24px', borderBottom: '1px solid rgba(217,119,6,0.12)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '10px',
          background: 'rgba(217,119,6,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <MdTimer style={{ fontSize: '22px', color: '#d97706' }} />
        </div>
        <div>
          <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#1a3c2e' }}>
            Service Level Agreement (SLA)
          </h2>
          <p style={{ fontSize: '12px', color: '#6b9e85' }}>
            Délais de résolution par priorité
          </p>
        </div>
      </div>
      <button
        onClick={() => { setEditSLA(null); setShowModal(true); }}
        style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          background: 'linear-gradient(135deg, #d97706, #b45309)',
          border: 'none', borderRadius: '10px', padding: '10px 16px',
          cursor: 'pointer', color: '#ffffff', fontSize: '13px', fontWeight: '700',
          boxShadow: '0 4px 12px rgba(217,119,6,0.25)', transition: 'all 0.2s',
        }}
      >
        <MdAdd style={{ fontSize: '18px' }} /> Ajouter SLA
      </button>
    </div>

    {/* Grid */}
    <div style={{ padding: '20px 24px' }}>
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px', color: '#6b9e85' }}>
          <div style={{
            width: '24px', height: '24px',
            border: '2px solid rgba(14,159,110,0.25)',
            borderTopColor: '#0e9f6e', borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
        </div>
      ) : slaList.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#6b9e85', fontSize: '14px' }}>
          Aucun SLA configuré.
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '12px',
        }}>
          {slaList.map((sla, i) => {
            const color = PRIORITY_COLORS[sla.priorite] || '#d97706';
            return (
              <motion.div
                key={sla.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                style={{
                  background: '#ffffff',
                  border: `1px solid ${color}30`,
                  borderRadius: '14px', padding: '20px',
                  position: 'relative', overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(14,159,110,0.05)',
                }}
              >
                <div style={{
                  position: 'absolute', top: '-20px', right: '-20px',
                  width: '80px', height: '80px', borderRadius: '50%',
                  background: `radial-gradient(circle, ${color}18 0%, transparent 70%)`,
                }} />

                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', marginBottom: '16px',
                }}>
                  <span style={{
                    padding: '4px 12px', borderRadius: '20px',
                    background: `${color}12`, color,
                    fontSize: '12px', fontWeight: '800',
                    border: `1px solid ${color}30`, letterSpacing: '0.5px',
                  }}>{sla.priorite}</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      onClick={() => { setEditSLA(sla); setShowModal(true); }}
                      style={{
                        background: 'rgba(217,119,6,0.08)', border: '1px solid rgba(217,119,6,0.2)',
                        borderRadius: '6px', padding: '5px', cursor: 'pointer', color: '#d97706', display: 'flex',
                      }}
                    >
                      <MdEdit style={{ fontSize: '14px' }} />
                    </button>
                    <button
                      onClick={() => handleDelete(sla.id)}
                      style={{
                        background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                        borderRadius: '6px', padding: '5px', cursor: 'pointer', color: '#ef4444', display: 'flex',
                      }}
                    >
                      <MdDelete style={{ fontSize: '14px' }} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MdTimer style={{ color, fontSize: '16px' }} />
                      <span style={{ fontSize: '12px', color: '#8db8a4' }}>Résolution</span>
                    </div>
                    <span style={{ fontSize: '18px', fontWeight: '800', color }}>
                      {sla.delaiResolutionHeures}h
                    </span>
                  </div>
                  <div style={{
                    height: '4px', borderRadius: '2px',
                    background: 'rgba(14,159,110,0.12)', overflow: 'hidden',
                  }}>
                    <div style={{
                      height: '100%', borderRadius: '2px', background: color,
                      width: `${Math.min((sla.delaiResolutionHeures / 72) * 100, 100)}%`,
                    }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MdWarning style={{ color: '#8db8a4', fontSize: '16px' }} />
                      <span style={{ fontSize: '12px', color: '#8db8a4' }}>Réponse</span>
                    </div>
                    <span style={{ fontSize: '16px', fontWeight: '700', color: '#6b9e85' }}>
                      {sla.delaiReponseHeures}h
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  </motion.div>

  {/* Modal */}
  <AnimatePresence>
    {showModal && (
      <SLAModal
        sla={editSLA}
        onClose={() => { setShowModal(false); setEditSLA(null); }}
        onSave={() => { setShowModal(false); setEditSLA(null); fetchSLA(); }}
      />
    )}
  </AnimatePresence>

  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
</div>
 

);
}