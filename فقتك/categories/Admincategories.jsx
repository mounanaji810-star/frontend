import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MdAdd, MdEdit, MdDelete, MdCategory, MdLabel } from "react-icons/md";
import { adminAPI } from "../../../services/api";
import CategoryModal from "./CategoryModal";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getAllCategories();
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette catégorie?")) return;
    setDeletingId(id);
    try {
      await adminAPI.deleteCategorie(id);
      await fetchCategories();
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <p style={{ fontSize: "14px", color: "#2d6a4f" }}>
          Gérer les catégories de réclamations
        </p>
      </motion.div>

      {/* Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{
          background: "linear-gradient(145deg, #ffffff, #f4faf7)",
          border: "1px solid rgba(14,159,110,0.18)",
          borderRadius: "16px", overflow: "hidden",
          boxShadow: "0 4px 24px rgba(14,159,110,0.07)",
        }}
      >
        {/* Section Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "20px 24px", borderBottom: "1px solid rgba(14,159,110,0.12)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "40px", height: "40px", borderRadius: "10px",
              background: "rgba(14,159,110,0.1)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <MdCategory style={{ fontSize: "22px", color: "#0e9f6e" }} />
            </div>
            <div>
              <h2 style={{ fontSize: "16px", fontWeight: "700", color: "#1a3c2e" }}>
                Catégories de Réclamations
              </h2>
              <p style={{ fontSize: "12px", color: "#2d6a4f" }}>
                {categories.length} catégorie{categories.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <button
            onClick={() => { setEditCat(null); setShowModal(true); }}
            style={{
              display: "flex", alignItems: "center", gap: "6px",
              background: "linear-gradient(135deg, #0e9f6e, #057a55)",
              border: "none", borderRadius: "10px", padding: "10px 16px",
              cursor: "pointer", color: "#ffffff", fontSize: "13px", fontWeight: "700",
              boxShadow: "0 4px 12px rgba(14,159,110,0.25)", transition: "all 0.2s",
            }}
          >
            <MdAdd style={{ fontSize: "18px" }} /> Ajouter
          </button>
        </div>

        {/* Grid */}
        <div style={{ padding: "20px 24px" }}>
          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "60px", color: "#2d6a4f" }}>
              <div style={{
                width: "24px", height: "24px",
                border: "2px solid rgba(14,159,110,0.25)",
                borderTopColor: "#0e9f6e", borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }} />
            </div>
          ) : categories.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px", color: "#2d6a4f", fontSize: "14px" }}>
              Aucune catégorie. Créez votre première catégorie.
            </div>
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: "12px",
            }}>
              {categories.map((cat, i) => (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  style={{
                    background: "#ffffff",
                    border: "1px solid rgba(14,159,110,0.15)",
                    borderRadius: "12px", padding: "16px", transition: "all 0.2s",
                    boxShadow: "0 2px 8px rgba(14,159,110,0.05)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.border = "1px solid rgba(14,159,110,0.35)";
                    e.currentTarget.style.boxShadow = "0 4px 16px rgba(14,159,110,0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.border = "1px solid rgba(14,159,110,0.15)";
                    e.currentTarget.style.boxShadow = "0 2px 8px rgba(14,159,110,0.05)";
                  }}
                >
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "flex-start", marginBottom: "8px",
                  }}>
                    <div style={{
                      width: "32px", height: "32px", borderRadius: "8px",
                      background: "rgba(14,159,110,0.1)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <MdLabel style={{ fontSize: "18px", color: "#0e9f6e" }} />
                    </div>
                    <div style={{ display: "flex", gap: "4px" }}>
                      <button
                        onClick={() => { setEditCat(cat); setShowModal(true); }}
                        style={{
                          background: "rgba(217,119,6,0.08)", border: "1px solid rgba(217,119,6,0.2)",
                          borderRadius: "6px", padding: "5px", cursor: "pointer", color: "#d97706",
                          display: "flex", alignItems: "center",
                        }}
                      >
                        <MdEdit style={{ fontSize: "14px" }} />
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id)}
                        disabled={deletingId === cat.id}
                        style={{
                          background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
                          borderRadius: "6px", padding: "5px", cursor: "pointer", color: "#ef4444",
                          display: "flex", alignItems: "center",
                        }}
                      >
                        <MdDelete style={{ fontSize: "14px" }} />
                      </button>
                    </div>
                  </div>
                  <p style={{ fontSize: "14px", fontWeight: "700", color: "#1a3c2e", marginBottom: "4px" }}>
                    {cat.nom}
                  </p>
                  <p style={{ fontSize: "12px", color: "#2d6a4f", lineHeight: "1.4" }}>
                    {cat.description || "Aucune description"}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <CategoryModal
            category={editCat}
            onClose={() => { setShowModal(false); setEditCat(null); }}
            onSave={() => { setShowModal(false); setEditCat(null); fetchCategories(); }}
          />
        )}
      </AnimatePresence>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}