// ─────────────────────────────────────────────
// AdminMaterielDetail.jsx  (thème clair)
// ─────────────────────────────────────────────
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  MdComputer, MdArrowBack, MdPerson, MdLocationOn,
  MdHistory, MdInfo, MdCalendarToday, MdQrCode, MdBusiness,
} from "react-icons/md";
import { adminAPI } from "../../../services/api";
import { StatusBadge, ErrorBox, spinStyle } from "./assetsShared";

const TABS = [
  { id: "informations", label: "Informations", icon: MdInfo    },
  { id: "historique",   label: "Historique",   icon: MdHistory },
];

const fmt = (d) => d ? new Date(d).toLocaleDateString("fr-FR") : "—";

function InfoRow({ icon: Icon, label, value, accent = false }) {
  return (
    <div style={{
      display: "flex", alignItems: "flex-start", gap: "12px",
      padding: "14px 0",
      borderBottom: "1px solid rgba(14,159,110,0.08)",
    }}>
      <div style={{
        width: "34px", height: "34px", borderRadius: "9px", flexShrink: 0,
        background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.18)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon style={{ fontSize: "17px", color: "#0e9f6e" }} />
      </div>
      <div style={{ flex: 1 }}>
        <p style={{
          fontSize: "11px", color: "#6b9e85", fontWeight: "600",
          textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "3px",
        }}>
          {label}
        </p>
        <p style={{
          fontSize: "14px", fontWeight: accent ? "700" : "500",
          color: accent ? "#1a3c2e" : "#6b9e85",
        }}>
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

function TabInformations({ materiel }) {
  const { t } = useTranslation();
  
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      {/* Header card */}
      <div style={{
        background: "rgba(14,159,110,0.06)", border: "1px solid rgba(14,159,110,0.18)",
        borderRadius: "14px", padding: "20px 24px", marginBottom: "20px",
        display: "flex", alignItems: "center", gap: "16px",
      }}>
        <div style={{
          width: "56px", height: "56px", borderRadius: "14px",
          background: "rgba(14,159,110,0.1)", border: "1.5px solid rgba(14,159,110,0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <MdComputer style={{ fontSize: "28px", color: "#0e9f6e" }} />
        </div>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "800", color: "#1a3c2e" }}>
            {materiel.nom}
          </h2>
          <p style={{ fontSize: "13px", color: "#6b9e85" }}>
            {materiel.marque} · {materiel.modele || "—"}
          </p>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <StatusBadge status={materiel.status} />
        </div>
      </div>

      {/* Infos grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 32px" }}>
        <div>
          <InfoRow icon={MdQrCode}        label={t("ui.labels.serialNumber")}    value={materiel.numeroSerie} accent />
          <InfoRow icon={MdBusiness}      label={t("ui.labels.brand")}             value={materiel.marque} />
          <InfoRow icon={MdComputer}      label={t("ui.labels.model")}             value={materiel.modele} />
          <InfoRow icon={MdInfo}          label={t("ui.labels.type")}               value={materiel.type} />
        </div>
        <div>
          <InfoRow icon={MdCalendarToday} label={t("ui.labels.acquisitionDate")} value={fmt(materiel.dateAcquisition)} />
          <InfoRow icon={MdCalendarToday} label={t("ui.labels.warrantyDate")}   value={fmt(materiel.dateGarantie)} />
          <InfoRow icon={MdPerson}        label={t("pages.adminmaterieldetail.assigne_a")}          value={materiel.assigneAUsername} />
          <InfoRow icon={MdLocationOn}    label={t("ui.labels.location")}       value={materiel.localisationNom} />
        </div>
      </div>
    </motion.div>
  );
}

function TabHistorique({ materielId }) {
  const { t } = useTranslation();
  
  const [historique, setHistorique] = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    adminAPI.getHistoriqueMateriel(materielId)
      .then((res) => setHistorique(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [materielId]);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center",
        padding: "60px", gap: "12px", color: "#6b9e85" }}>
        <div style={{
          width: "24px", height: "24px",
          border: "2px solid rgba(14,159,110,0.25)", borderTopColor: "#0e9f6e",
          borderRadius: "50%", animation: "spin 0.8s linear infinite",
        }} />
        Chargement de l'historique…
      </div>
    );
  }

  if (historique.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "60px", color: "#6b9e85", fontSize: "14px" }}>
        <MdHistory style={{ fontSize: "40px", marginBottom: "12px", opacity: 0.4 }} />
        <p>{t("pages.adminmaterieldetail.aucun_historique_disponible")}</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div style={{ position: "relative", paddingLeft: "24px" }}>
        <div style={{
          position: "absolute", left: "7px", top: "8px", bottom: "8px", width: "2px",
          background: "linear-gradient(to bottom, rgba(14,159,110,0.35), transparent)",
        }} />

        {historique.map((h, i) => (
          <motion.div
            key={h.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            style={{ position: "relative", marginBottom: "16px" }}
          >
            <div style={{
              position: "absolute", left: "-21px", top: "12px",
              width: "10px", height: "10px", borderRadius: "50%",
              background: "#0e9f6e", border: "2px solid #ffffff",
              boxShadow: "0 0 8px rgba(14,159,110,0.4)",
            }} />

            <div style={{
              background: "rgba(14,159,110,0.05)",
              border: "1px solid rgba(14,159,110,0.15)",
              borderRadius: "12px", padding: "14px 16px",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between",
                alignItems: "flex-start", marginBottom: "6px" }}>
                <span style={{
                  fontSize: "12px", fontWeight: "700", color: "#d97706",
                  background: "rgba(217,119,6,0.1)", padding: "2px 10px",
                  borderRadius: "6px",
                }}>
                  {h.action}
                </span>
                <span style={{ fontSize: "11px", color: "#8db8a4" }}>
                  {fmt(h.createdAt)}
                </span>
              </div>
              {h.details && (
                <p style={{ fontSize: "13px", color: "#6b9e85", lineHeight: "1.5" }}>
                  {h.details}
                </p>
              )}
              {h.effectueParUsername && (
                <div style={{ display: "flex", alignItems: "center", gap: "5px", marginTop: "8px" }}>
                  <MdPerson style={{ fontSize: "13px", color: "#8db8a4" }} />
                  <span style={{ fontSize: "11px", color: "#8db8a4" }}>
                    {h.effectueParUsername}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export default function AdminMaterielDetail() {
  const { t } = useTranslation();
  
  const { id }   = useParams();
  const navigate = useNavigate();

  const [materiel,  setMateriel]  = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState("informations");
  const [error,     setError]     = useState("");

  useEffect(() => { fetchAll(); }, [id]);

  const fetchAll = async () => {
    setLoading(true); setError("");
    try {
      const matRes = await adminAPI.getAllMateriels();
      const found  = matRes.data.find((m) => String(m.id) === String(id));
      if (!found) { setError(t("pages.adminmaterieldetail.materiel_introuvable")); return; }
      setMateriel(found);
    } catch (err) {
      setError(t("pages.adminmaterieldetail.erreur_lors_du_chargement"));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center",
        height: "300px", gap: "12px", color: "#6b9e85", fontSize: "14px" }}>
        <div style={{
          width: "28px", height: "28px",
          border: "2px solid rgba(14,159,110,0.25)", borderTopColor: "#0e9f6e",
          borderRadius: "50%", animation: "spin 0.8s linear infinite",
        }} />
        Chargement du matériel…
      </div>
    );
  }

  if (error || !materiel) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <p style={{ color: "#ef4444", marginBottom: "16px" }}>{error || t("pages.adminmaterieldetail.materiel_introuvable")}</p>
        <button
          onClick={() => navigate("/admin/assets/materiels")}
          style={{
            background: "rgba(14,159,110,0.08)", border: "1px solid rgba(14,159,110,0.2)",
            borderRadius: "10px", padding: "10px 20px", color: "#0e9f6e",
            cursor: "pointer", fontSize: "14px", fontWeight: "600",
          }}
        >
          ← Retour à la liste
        </button>
      </div>
    );
  }

  return (
    <>
      <style>{spinStyle}</style>

      {/* Back button */}
      <motion.button
        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate("/admin/assets/materiels")}
        style={{
          display: "inline-flex", alignItems: "center", gap: "6px",
          background: "rgba(14,159,110,0.07)", border: "1px solid rgba(14,159,110,0.18)",
          borderRadius: "10px", padding: "8px 14px", color: "#6b9e85",
          cursor: "pointer", fontSize: "13px", fontWeight: "600",
          marginBottom: "20px", transition: "all 0.2s",
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = "#0e9f6e"}
        onMouseLeave={(e) => e.currentTarget.style.color = "#6b9e85"}
      >
        <MdArrowBack style={{ fontSize: "16px" }} /> Retour à la liste
      </motion.button>

      {/* Page title */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "22px", fontWeight: "800", color: "#1a3c2e" }}>
          Fiche matériel
        </h1>
        <p style={{ fontSize: "13px", color: "#6b9e85", marginTop: "2px" }}>
          {materiel.marque} · {materiel.numeroSerie}
        </p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        style={{
          display: "flex", gap: "4px",
          background: "rgba(14,159,110,0.06)", border: "1px solid rgba(14,159,110,0.15)",
          borderRadius: "14px", padding: "5px", marginBottom: "24px",
          width: "fit-content",
        }}
      >
        {TABS.map((tab) => {
          const Icon     = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: "flex", alignItems: "center", gap: "7px",
                padding: "9px 16px", borderRadius: "10px", cursor: "pointer",
                border: "none", fontSize: "13px", fontWeight: "600",
                background: isActive ? "linear-gradient(135deg, #0e9f6e, #057a55)" : "transparent",
                color: isActive ? "#ffffff" : "#6b9e85",
                boxShadow: isActive ? "0 2px 12px rgba(14,159,110,0.25)" : "none",
                transition: "all 0.2s",
              }}
            >
              <Icon style={{ fontSize: "16px" }} />
              {tab.label}
            </button>
          );
        })}
      </motion.div>

      {/* Tab content */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        style={{
          background: "linear-gradient(145deg, #ffffff, #f4faf7)",
          border: "1px solid rgba(14,159,110,0.15)",
          borderRadius: "16px", padding: "28px",
          boxShadow: "0 4px 24px rgba(14,159,110,0.07)",
        }}
      >
        <AnimatePresence mode="wait">
          {activeTab === "informations" && <TabInformations key="info" materiel={materiel} />}
          {activeTab === "historique"   && <TabHistorique   key="hist" materielId={materiel.id} />}
        </AnimatePresence>
      </motion.div>
    </>
  );
}